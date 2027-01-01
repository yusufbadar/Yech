"""
propsim.py: Monte Carlo simulator of a prop firm challenge and of the funded phase.

Money is measured relative to the starting balance (start = 0). Everything is vectorised over paths.
One "phase" is either the challenge (mode="eval") or the funded account (mode="funded").

Phase rule keys (all dollars):
  max_loss      distance from the high-water mark (or from the start) to the level that closes the account
  dd            "static" | "eod" (trails the end-of-day balance) | "intraday" (trails the best point reached,
                unrealised profit included)
  lock          level where a trailing limit stops rising (0 = starting balance). None = trails for ever.
  dll           daily loss limit or None;  dll_mode "pause" (default) or "fail" (only matters for the
                fixed-size models: the binary trader never bets more than the room left in the day)
  target        (eval) profit target
  consistency   (eval) c: best day may be at most c x target. The trader obeys it with a daily profit cap.
  min_days      (eval) minimum trading days
  payout        (funded) dict: split; min_days / win_days / win_day_min (days needed since the last payout);
                min_balance (profit needed before a request); min_cycle_profit (profit since last payout);
                keep (profit that must stay in the account); frac (largest share of the balance per request);
                min, cap (number or list per payout number); consistency (best day <= c x profit since last
                payout); max_payouts; floor_after (level the loss limit jumps to after a payout)

Trade models:
  Binary(edge, b, streak)   lose 1 risk unit or win b units; win rate p = (1 + edge) / (1 + b)
  Dist(sampler, per_day)    fixed-size strategy: sampler(rng, n) returns dollar results per trade
"""
import math
import numpy as np

EPS = 1e-9
DAYS_PER_MONTH = 21


class Binary:
    kind = "binary"

    def __init__(self, edge=0.0, b=1.0, streak=False, swing=0.10, mean_len=20):
        self.edge, self.b, self.streak = edge, b, streak
        self.p = (1.0 + edge) / (1.0 + b)
        self.swing, self.switch = swing, 1.0 / mean_len
        if not (0 < self.p - (swing if streak else 0) and self.p + (swing if streak else 0) < 1):
            raise ValueError("win rate out of range")


class Dist:
    kind = "dist"

    def __init__(self, sampler, per_day=1.0, sigma=None):
        # sigma: dollar spread of one trade; used to sample the lowest and highest point reached inside the trade
        self.sampler, self.per_day, self.sigma = sampler, per_day, sigma


def _cap_at(seq_or_val, k):
    """payout cap for payout number k (0-based); accepts a number, None, or a list (last value repeats)"""
    if seq_or_val is None:
        return np.full(k.shape, np.inf)
    if isinstance(seq_or_val, (list, tuple)) and len(seq_or_val) == 0:
        return np.full(k.shape, np.inf)
    if np.isscalar(seq_or_val):
        return np.full(k.shape, float(seq_or_val))
    arr = np.array([np.inf if v is None else v for v in seq_or_val], dtype=float)
    return arr[np.minimum(k, len(arr) - 1)]


def _paid_share(po, a, eq, cum):
    """trader's share of a withdrawal `a` taken from an account with profit `eq` after `cum` withdrawn so far"""
    sp_ = po.get("split_by_profit", None)  # [[upper bound of profit in the account, share], ...]
    sm = po.get("split_marginal", None)    # [[upper bound of cumulative gross, share], ...]
    share, lo_b = np.zeros(len(a)), 0.0
    if sp_:
        # the withdrawal comes off the top of the account's profit: each slice is paid at the rate of the profit
        # band it is taken from
        for hi_b, rate in sp_:
            hi_b = np.inf if hi_b is None else hi_b
            share += rate * np.clip(np.minimum(eq, hi_b) - np.maximum(eq - a, lo_b), 0.0, None)
            lo_b = hi_b
        return share
    if sm:
        for hi_b, rate in sm:
            hi_b = np.inf if hi_b is None else hi_b
            share += rate * np.clip(np.minimum(cum + a, hi_b) - np.maximum(cum, lo_b), 0.0, None)
            lo_b = hi_b
        return share
    return a * po.get("split", 1.0)


def run_phase(ph, model, n, rng, mode="eval", r=0.1, tpd=2, horizon=None, keep_cushion=1.0, cap_to_target=True):
    """
    Returns a dict of per-path arrays.
      eval:   passed, days (trading days used), timeout
      funded: paid (trader's share, $), gross (withdrawn before split), npay, first_pay_day (-1 if none),
              life (trading days alive, = horizon if still alive), alive_end, final_eq
    """
    L = float(ph["max_loss"])
    dd = ph.get("dd", "static")
    lock = ph.get("lock", None)
    dll = ph.get("dll", None)
    dll_fail = ph.get("dll_mode", "pause") == "fail"
    binary = model.kind == "binary"
    if mode == "eval":
        T = float(ph["target"])
        min_days = int(ph.get("min_days", 1) or 1)
        c = ph.get("consistency", None)
        day_cap = c * T if c else None
        horizon = horizon or int(ph.get("max_days") or 2000)
    else:
        po = ph["payout"]
        day_cap = ph.get("day_profit_cap", None)
        horizon = horizon or 252

    # state (compact: only paths still running)
    orig = np.arange(n)
    eq = np.zeros(n)
    peak = np.zeros(n)
    floor = np.full(n, -L)
    reg = (rng.random(n) < 0.5) if (binary and model.streak) else None
    if mode == "eval":
        best_day = np.zeros(n)
        T_eff = np.full(n, T)       # a best day above c x target raises the target (fixed-size models only)
    if mode == "funded":
        cyc_days = np.zeros(n, dtype=np.int32)
        cyc_win = np.zeros(n, dtype=np.int32)
        cyc_best = np.zeros(n)
        cyc_start = np.zeros(n)
        npay_s = np.zeros(n, dtype=np.int32)
        cum = np.zeros(n)           # gross amount withdrawn so far
        reached = np.zeros(n, dtype=bool)
        lockv = np.full(n, np.inf if lock is None else float(lock))
        stop_win = binary and bool(np.max(po.get("win_days", 0))) and po.get("win_day_min", 0) > 0
    # results
    res = {}
    if mode == "eval":
        res["passed"] = np.zeros(n, dtype=bool)
        res["days"] = np.zeros(n, dtype=np.int32)
        res["timeout"] = np.zeros(n, dtype=bool)
    else:
        res["paid"] = np.zeros(n)
        res["gross"] = np.zeros(n)
        res["npay"] = np.zeros(n, dtype=np.int32)
        res["first_pay_day"] = np.full(n, -1, dtype=np.int32)
        res["life"] = np.full(n, horizon, dtype=np.int32)
        res["alive_end"] = np.zeros(n, dtype=bool)
        res["concluded"] = np.zeros(n, dtype=bool)   # closed by the firm's payout limit (or moved to a live account)
        res["final_eq"] = np.zeros(n)

    if binary:
        b = model.b
        base_risk = r * L
        k_whole, k_frac = int(math.floor(tpd)), tpd - math.floor(tpd)
    else:
        k_whole, k_frac = int(math.floor(model.per_day)), model.per_day - math.floor(model.per_day)

    for day in range(1, horizon + 1):
        m = eq.shape[0]
        if m == 0:
            break
        day_start = eq.copy()
        dead = np.zeros(m, dtype=bool)
        paused = np.zeros(m, dtype=bool)
        slots = k_whole + (1 if k_frac > 0 else 0)
        for j in range(slots):
            has = ~dead & ~paused
            if j >= k_whole:
                has &= rng.random(m) < k_frac
            day_pnl = eq - day_start
            if mode == "funded" and stop_win:
                has &= ~((cyc_win < _cap_at(po["win_days"], npay_s)) & (day_pnl >= po["win_day_min"] - EPS))
            if binary:
                risk = np.minimum(base_risk, eq - floor)
                if dll:
                    risk = np.minimum(risk, dll + day_pnl)
                if day_cap is not None:
                    risk = np.minimum(risk, (day_cap - day_pnl) / b)
                if mode == "eval" and cap_to_target:
                    risk = np.minimum(risk, (T - eq) / b)
                elif mode == "eval":
                    risk = np.where(eq >= T - EPS, 0.0, risk)
                act = has & (risk > EPS)
                if model.streak:
                    flip = rng.random(m) < model.switch
                    reg = np.where(act & flip, ~reg, reg)
                    p = np.where(reg, model.p + model.swing, model.p - model.swing)
                else:
                    p = model.p
                win = rng.random(m) < p
                risk = np.where(act, risk, 0.0)
                if dd == "intraday":
                    u = rng.random(m)
                    best = np.where(win, b, b * (1 - u) / (1 + u * b))  # best point reached inside the trade
                    peak = np.maximum(peak, eq + best * risk)
                eq = eq + np.where(win, b * risk, -risk)
            else:
                act = has.copy()
                if mode == "eval":
                    act &= eq < T_eff - EPS
                pnl = model.sampler(rng, m)
                room_f = eq - floor
                room = np.minimum(room_f, dll + day_pnl) if dll else room_f
                if model.sigma:
                    # lowest point inside the trade, given where it ends (Brownian bridge): a trade that ends fine
                    # can still have touched the loss limit or the daily limit on the way
                    sq = np.sqrt(pnl * pnl - 2.0 * model.sigma ** 2 * np.log(np.maximum(rng.random(m), 1e-300)))
                    low = 0.5 * (pnl - sq)
                    high = 0.5 * (pnl + np.sqrt(pnl * pnl - 2.0 * model.sigma ** 2 * np.log(np.maximum(rng.random(m), 1e-300))))
                else:
                    low, high = np.minimum(pnl, 0.0), np.maximum(pnl, 0.0)
                hit = act & (low <= -room)
                pnl = np.where(hit, -room, pnl)
                if dll:
                    by_dll = hit & (room < room_f - EPS)
                    if dll_fail:
                        dead |= by_dll
                    else:
                        paused |= by_dll
                pnl = np.where(act, pnl, 0.0)
                if dd == "intraday":
                    peak = np.maximum(peak, eq + np.where(act & ~hit, high, 0.0))
                eq = eq + pnl
            if dd == "intraday":
                floor = peak - L
                if mode == "funded":
                    floor = np.minimum(floor, lockv)
                elif lock is not None:
                    floor = np.minimum(floor, lock)
            dead |= eq <= floor + EPS

        # ---- end of day ----
        day_pnl = eq - day_start
        if dd == "eod":
            peak = np.maximum(peak, eq)
            newf = peak - L
            if mode == "funded":
                newf = np.minimum(newf, lockv)
            elif lock is not None:
                newf = np.minimum(newf, lock)
            floor = np.where(dead, floor, np.maximum(floor, newf))

        if mode == "eval":
            if c:
                best_day = np.maximum(best_day, day_pnl)
                T_eff = np.maximum(T, best_day / c)
            done = ~dead & (eq >= T_eff - EPS) & (day >= min_days)
            fin = dead | done
            if day == horizon:
                res["timeout"][orig[~fin]] = True
                fin = np.ones(m, dtype=bool)
            res["passed"][orig[done]] = True
            res["days"][orig[fin]] = day
        else:
            dl = po.get("deadline_days", None)  # the balance must reach deadline_balance by this day or the account ends
            if dl is not None:
                reached |= eq >= po.get("deadline_balance", 0.0) - EPS
                if day >= dl:
                    dead |= ~reached
            cyc_days += 1
            cyc_win += day_pnl >= po.get("win_day_min", 0.01)
            cyc_best = np.maximum(cyc_best, day_pnl)
            # payout request
            ok = ~dead & (cyc_days >= po.get("min_days", 0)) & (cyc_win >= _cap_at(po.get("win_days", 0), npay_s))
            ok &= eq >= po.get("min_balance", 0.0)
            ok &= (eq - cyc_start) >= po.get("min_cycle_profit", 0.0) - EPS
            cons = po.get("consistency", None)
            if cons:
                ok &= cyc_best <= cons * (eq - cyc_start) + EPS
            avail = eq - max(po.get("keep", 0.0), 0.0)
            avail = np.minimum(avail, eq - floor - keep_cushion * L)  # the trader's own choice of what to leave
            if po.get("frac", None):
                avail = np.minimum(avail, po["frac"] * (eq - po.get("frac_base", 0.0)))
            amt = np.minimum(avail, _cap_at(po.get("cap", None), npay_s))
            tc = po.get("total_cap", None)
            if tc is not None:
                amt = np.minimum(amt, tc - cum)
            ok &= amt >= max(po.get("min", 0.0), 1.0)
            mp = po.get("max_payouts", None)
            if mp is not None:
                ok &= npay_s < mp
            if ok.any():
                a = np.where(ok, amt, 0.0)
                o = orig[ok]
                res["gross"][o] += a[ok]
                res["paid"][o] += _paid_share(po, a, eq, cum)[ok]
                cum = cum + a
                first = res["first_pay_day"][o] < 0
                res["first_pay_day"][o[first]] = day
                res["npay"][o] += 1
                eq = eq - a
                npay_s = npay_s + ok
                cyc_days[ok] = 0
                cyc_win[ok] = 0
                cyc_best[ok] = 0.0
                cyc_start = np.where(ok, eq, cyc_start)
                fa = po.get("floor_after", None)  # e.g. 0: after a payout the limit sits at the starting balance
                if fa is not None:
                    lockv = np.where(ok, np.minimum(lockv, fa), lockv)
                    floor = np.where(ok, np.maximum(floor, fa), floor)
                    peak = np.where(ok, np.maximum(peak, fa + L), peak)
                if po.get("peak_reset", False) and dd != "static":
                    # trailing level is recomputed from the balance left after the withdrawal
                    peak = np.where(ok, np.maximum(eq, 0.0), peak)
            dead |= eq <= floor + EPS          # withdrew down to the limit: the account is finished
            conc = np.zeros(m, dtype=bool)
            if mp is not None:
                conc |= ~dead & (npay_s >= mp)
            if tc is not None:
                conc |= ~dead & (cum >= tc - EPS)
            gc = po.get("gross_cap", None)  # the firm reviews the account once profit in it plus payouts reach this
            if gc is not None:
                hit = ~dead & ~conc & (eq + cum >= gc - EPS)
                if hit.any():
                    # profit above the cap is forfeited; what is left in the account up to the cap is paid out
                    a = np.where(hit, np.clip(np.minimum(eq, gc - cum), 0.0, None), 0.0)
                    res["gross"][orig[hit]] += a[hit]
                    res["paid"][orig[hit]] += _paid_share(po, a, np.minimum(eq, gc - cum), cum)[hit]
                    first = hit & (res["first_pay_day"][orig] < 0) & (a > 0)
                    res["first_pay_day"][orig[first]] = day
                    res["npay"][orig[hit & (a > 0)]] += 1
                    cum = cum + a
                    eq = eq - np.where(hit, eq, 0.0)
                    conc |= hit
            res["concluded"][orig[conc]] = True
            fin = dead | conc
            res["life"][orig[fin]] = day
            if day == horizon:
                res["alive_end"][orig[~fin]] = True
                fin = np.ones(m, dtype=bool)
            res["final_eq"][orig[fin]] = eq[fin]

        if fin.any():
            keep = ~fin
            orig, eq, peak, floor = orig[keep], eq[keep], peak[keep], floor[keep]
            if mode == "eval":
                best_day, T_eff = best_day[keep], T_eff[keep]
            if reg is not None:
                reg = reg[keep]
            if mode == "funded":
                cyc_days, cyc_win, cyc_best, cyc_start = cyc_days[keep], cyc_win[keep], cyc_best[keep], cyc_start[keep]
                npay_s, lockv, cum, reached = npay_s[keep], lockv[keep], cum[keep], reached[keep]
    return res


# ----------------------------------------------------------------------------------------------------------
# Summaries and money
# ----------------------------------------------------------------------------------------------------------

def eval_summary(ev, fees):
    """Pass odds and what the challenge costs. fees: type monthly|once, price, reset (None = buy a new one), activation."""
    P = float(ev["passed"].mean())
    n = len(ev["passed"])
    se = math.sqrt(max(P * (1 - P), 1e-12) / n)
    days = ev["days"].astype(float)
    renew_per_attempt = 0.0
    if fees.get("type", "once") == "monthly":
        renew_per_attempt = float((np.ceil(days / DAYS_PER_MONTH) - 1).mean()) * fees["price"]
    retry = fees["price"] if fees.get("reset") is None else min(fees["reset"], fees["price"])
    out = {
        "P": P, "se": se,
        "days_pass": float(days[ev["passed"]].mean()) if ev["passed"].any() else float("nan"),
        "days_all": float(days.mean()),
        "timeout": float(ev["timeout"].mean()),
    }
    if P > 0:
        attempts = 1.0 / P
        out["attempts"] = attempts
        out["fees_paid"] = attempts + (renew_per_attempt / fees["price"]) / P if fees["price"] else attempts
        out["eval_cost"] = fees["price"] + (attempts - 1) * retry + renew_per_attempt / P
        out["days_to_pass_total"] = out["days_all"] / P  # trading days spent in challenges per pass
    else:
        out.update(attempts=float("inf"), fees_paid=float("inf"), eval_cost=float("inf"), days_to_pass_total=float("inf"))
    return out


def funded_summary(fu, fees, horizon):
    paid = fu["paid"]
    life = fu["life"].astype(float)
    alive_at = lambda d: float(((fu["life"] > d) | fu["alive_end"]).mean())
    monthly = fees.get("funded_monthly", 0.0) or 0.0
    months_alive = np.ceil(life / DAYS_PER_MONTH)
    got = fu["first_pay_day"] >= 0
    return {
        "pay_mean": float(paid.mean()),
        "pay_se": float(paid.std() / math.sqrt(len(paid))),
        "p_any_payout": float(got.mean()),
        "first_pay_day": float(fu["first_pay_day"][got].mean()) if got.any() else float("nan"),
        "npay": float(fu["npay"].mean()),
        "life_median": float(np.median(life)),
        "alive_1m": alive_at(21), "alive_3m": alive_at(63), "alive_6m": alive_at(126), "alive_12m": alive_at(252),
        "funded_fees": float(months_alive.mean()) * monthly,
        "p_concluded": float(fu["concluded"].mean()),
        "p_breached": float((~fu["concluded"] & ~fu["alive_end"]).mean()),
        "pay_median": float(np.median(paid)),
        "pay_p90": float(np.quantile(paid, 0.9)),
    }


def money(es, fs, fees):
    """Expected value per funded account won, and per challenge attempt."""
    net_funded = fs["pay_mean"] - fees.get("activation", 0.0) - fs["funded_fees"]
    ev_pass = net_funded - es["eval_cost"]
    return {"net_funded": net_funded, "ev_per_pass": ev_pass, "ev_per_attempt": ev_pass * es["P"] if es["P"] > 0 else -fees["price"],
            "cost_per_pass": es["eval_cost"] + fees.get("activation", 0.0)}


# ----------------------------------------------------------------------------------------------------------
# Closed forms used to check the simulator
# ----------------------------------------------------------------------------------------------------------

def static_no_edge(T, L):
    return L / (T + L)


def static_with_edge(T, L, risk, p):
    """gambler's ruin, win or lose one unit of `risk`"""
    if abs(p - 0.5) < 1e-12:
        return L / (T + L)
    q = (1 - p) / p
    return (1 - q ** (L / risk)) / (1 - q ** ((L + T) / risk))


def trailing_no_edge(T, L, lock=None):
    """continuous limit: reach +T before falling L below the running peak. With a lock at the start balance
    (lock=0) the limit stops trailing once the peak has reached +L."""
    if lock is None or T <= L + lock:
        return math.exp(-T / L)
    reach = L + lock            # peak needed for the limit to sit at `lock`
    return math.exp(-reach / L) * (reach - lock) / (T - lock)
