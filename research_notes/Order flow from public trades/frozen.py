"""The frozen rules, traded one position at a time, against holding.

    python3 frozen.py discover confirm          # the two open parts
    (LOCK months are run only through run_locked.sh)

A rule = (signal name, bar size in minutes, holding time in minutes, side multiplier).
side = +1 trades the signal as written in PLAN.md, -1 trades it the other way round.
"""
import json
import os
import sys

import numpy as np
import pandas as pd

import config as C
import study as ST

# Frozen after CONFIRM, before LOCK. See RESULTS.md "Frozen rules".
FROZEN = [
    ("count|k=2.0", 1, 5, -1),      # rule 1: fade a trade-count burst, hold 5 minutes
    ("large|q=0.5", 1, 15, -1),     # rule 2: fade a large-order bar, hold 15 minutes
    ("cvd15|k=2.0", 5, 1, -1),      # rule 3: fade a 15-minute delta extreme, hold 1 minute
]


def simulate(P, key, h, side, fee):
    """Non-overlapping trades per symbol: enter at the first trade of the minute after the signal bar,
    leave h minutes later, ignore signals while in a trade. Returns per-trade and per-day numbers."""
    daily = {}
    trades = []
    days_all = set()
    hold = {}
    for s, d in P.sym.items():
        sig = d["sig"][key]
        f = d["fwd"][h]
        ev = np.flatnonzero(sig)
        ev = ev[np.isfinite(f[ev])]
        free = -1
        pnl = {}
        for t in ev:
            if t <= free:
                continue
            r = side * sig[t] * f[t] - 2 * fee
            trades.append((s, int(d["day"][t]), float(side * sig[t] * f[t]), float(r), float(d["abn"][h][t] * side * sig[t])))
            pnl[int(d["day"][t])] = pnl.get(int(d["day"][t]), 0.0) + r
            free = t + h - 1
        daily[s] = pnl
        hold[s] = d["hold_day"]
        days_all |= set(d["hold_day"].keys())
    days = sorted(days_all)
    rule = np.array([np.mean([daily[s].get(dd, 0.0) for s in daily]) for dd in days])
    hld = np.array([np.mean([hold[s].get(dd, 0.0) for s in hold]) for dd in days])
    tr = pd.DataFrame(trades, columns=["sym", "day", "gross", "net", "abn"])
    return tr, rule, hld, days


def describe(P, key, h, side, fee):
    tr, rule, hld, days = simulate(P, key, h, side, fee)
    n = len(tr)
    out = {"trades": n, "days": len(days)}
    if n == 0:
        return out
    mu, t, _, _ = ST.ct(tr.gross.values, tr.day.values)
    mua, ta, _, _ = ST.ct(tr["abn"].values, tr.day.values)
    out.update(gross_per_trade=mu, t_gross=t, abn_per_trade=mua, t_abn=ta, net_per_trade=float(tr.net.mean()),
               win_rate=float((tr.net > 0).mean()))
    yr = 365.0
    out["ret_per_year"] = float(rule.mean() * yr)
    out["vol_per_year"] = float(rule.std(ddof=1) * np.sqrt(yr))
    out["sharpe"] = out["ret_per_year"] / out["vol_per_year"] if out["vol_per_year"] > 0 else np.nan
    eq = np.cumsum(rule)
    out["worst_drop"] = float(np.min(eq - np.maximum.accumulate(np.concatenate([[0], eq]))[1:]))
    out["time_invested"] = float(n * h / (len(days) * 1440 * len(P.sym)))
    out["hold_ret_per_year"] = float(hld.mean() * yr)
    out["hold_vol_per_year"] = float(hld.std(ddof=1) * np.sqrt(yr))
    out["hold_sharpe"] = out["hold_ret_per_year"] / out["hold_vol_per_year"]
    eqh = np.cumsum(hld)
    out["hold_worst_drop"] = float(np.min(eqh - np.maximum.accumulate(np.concatenate([[0], eqh]))[1:]))
    # alpha against holding: daily rule return = alpha + beta * daily hold return
    X = np.column_stack([np.ones(len(hld)), hld])
    beta, res, _, _ = np.linalg.lstsq(X, rule, rcond=None)
    e = rule - X @ beta
    cov = np.linalg.inv(X.T @ X) * (e @ e) / (len(rule) - 2)
    out["alpha_per_year"] = float(beta[0] * yr)
    out["alpha_t"] = float(beta[0] / np.sqrt(cov[0, 0]))
    out["beta"] = float(beta[1])
    return out


def add_hold(P, months):
    """Daily return of simply holding, per symbol and UTC day (first trade of the day to first trade of the next)."""
    for s, d in P.sym.items():
        hd = {}
        for ym in months:
            b = ST.load_block(s, ym)
            if b is None:
                continue
            o = b["o"].reshape(-1, 1440)
            day0 = int(b["t0"][0] // ST.DAY_MS)
            for i in range(1, o.shape[0]):                       # day 0 of each month is warm-up
                a = o[i, 0]
                z = o[i + 1, 0] if i + 1 < o.shape[0] else b["c"][(i + 1) * 1440 - 1]
                if np.isfinite(a) and np.isfinite(z):
                    hd[day0 + i] = float(np.log(z / a))
        d["hold_day"] = hd


def run(months, label, half_spread):
    names = {(n, B) for n, B, _, _ in FROZEN}
    P = ST.Period(months, names=names)
    add_hold(P, months)
    rows = []
    for name, B, h, side in FROZEN:
        for cost_name, fee in (("gross", 0.0), ("cheap", C.FEE_CHEAP + half_spread), ("standard", C.FEE_STD + half_spread),
                               ("double", C.FEE_DOUBLE + half_spread)):
            r = describe(P, (name, B), h, side, fee)
            r.update(part=label, rule=f"{name} {B}m hold {h}m side {side:+d}", cost=cost_name, cost_per_side=fee)
            rows.append(r)
        # every event (overlapping), as in the search, for the same months
        x, day, _, _ = P.events((name, B), h)
        mu, t, n, G = ST.ct(side * x, day)
        rows.append({"part": label, "rule": f"{name} {B}m hold {h}m side {side:+d}", "cost": "all events, minus normal",
                     "trades": n, "days": G, "gross_per_trade": mu, "t_gross": t})
    return pd.DataFrame(rows), P.missing


def main(argv):
    hs = json.load(open(os.path.join(C.RESULTS, "luck.json")))["half_spread"]
    half = max(hs.values())
    out = []
    for part in argv:
        months = {"discover": C.DISCOVER, "confirm": C.CONFIRM}[part]
        df, missing = run(months, part.upper(), half)
        out.append(df)
    df = pd.concat(out)
    df.to_csv(os.path.join(C.RESULTS, "frozen_open_parts.csv"), index=False, float_format="%.6g")
    print(df.to_string(index=False))


if __name__ == "__main__":
    main(sys.argv[1:] or ["discover", "confirm"])
