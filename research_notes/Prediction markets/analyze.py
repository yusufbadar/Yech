#!/usr/bin/env python3
"""Every test of PLAN.md on DISCOVER and CONFIRM. Writes out/results.json and the markdown tables in out/.

    python3 analyze.py            # real data in ./data (downloaded by fetch.py)
    python3 analyze.py --luck 200 # number of luck-check re-runs (default 200)

All prices are quotes in cents. "After fee" always means: buy at the ask (or at 100 - bid for NO), pay the taker fee.
"""
import json
import math
import os
import sys

import numpy as np

import pm

BAR_DISC, BAR_CONF, MIN_DAYS = 3.5, 2.0, 30
HORIZONS = [1, 24, 168]
LATE = {24: 23, 168: 167}                      # one bar late; the 1-hour horizon has no later hourly bar
C_CUTS = [15, 10, 20]                          # first is the planned setting, the rest are neighbours
S2_WINDOWS = [(24, 1), (6, 1)]
S2_LATE = {(24, 1): (23, 1), (6, 1): (5, 1)}
S2_CUTS = [60, 55, 65]
S3_SIZES = [200, 100, 400]
S1_MIN_SHARE = 0.05


# ------------------------------------------------------------------ frames for the calibration tests
class Frame:
    """Contracts of one period that have a strict two-sided quote at h hours before close and a yes/no result."""

    def __init__(self, recs, h, fees):
        rows = []
        for r in recs:
            q = pm.quote(r, h)
            if q is None or r["result"] not in (0, 1):
                continue
            rows.append((r["event"], r["rank"], r, q))
        rows.sort(key=lambda x: (x[0], x[1]))
        ev_id, cd_id = {}, {}
        n = len(rows)
        self.n = n
        self.cat = np.zeros(n, int)
        self.ev = np.zeros(n, int)
        self.bid = np.zeros(n)
        self.ask = np.zeros(n)
        self.res = np.zeros(n)
        self.mx = np.zeros(n, bool)
        self.fee_no = np.zeros(n)
        self.fee_yes = np.zeros(n)
        ev_cd = []
        self.cd_day = []
        for i, (event, _, r, (bid, ask)) in enumerate(rows):
            c = pm.CATS.index(r["cat"])
            day = r["close_ts"] // 86400
            if event not in ev_id:
                ev_id[event] = len(ev_id)
                key = (c, day)
                if key not in cd_id:
                    cd_id[key] = len(cd_id)
                    self.cd_day.append(day)
                ev_cd.append(cd_id[key])
            self.cat[i], self.ev[i] = c, ev_id[event]
            self.bid[i], self.ask[i], self.res[i] = bid, ask, r["result"]
            self.mx[i] = bool(r.get("mx"))
            self.fee_no[i] = pm.fee_cents(100 - bid, r.get("fee_mult") or 1.0, fees)
            self.fee_yes[i] = pm.fee_cents(ask, r.get("fee_mult") or 1.0, fees)
        self.mid = (self.bid + self.ask) / 2
        self.n_ev, self.n_cd = len(ev_id), len(cd_id)
        self.ev_cd = np.array(ev_cd, int)
        self.cd_day = np.array(self.cd_day, int)
        days, self.ev_day = np.unique(self.cd_day[self.ev_cd], return_inverse=True) if n else (np.zeros(0, int), np.zeros(0, int))
        self.n_day = len(days)
        # within-event cumulative mids, for drawing one winner per mutually exclusive event (PLAN 8, A3)
        if n:
            cs = np.cumsum(self.mid)
            first = np.r_[True, self.ev[1:] != self.ev[:-1]]
            offset = np.maximum.accumulate(np.where(first, cs - self.mid, 0))
            cum = cs - offset
            tot = np.bincount(self.ev, weights=self.mid, minlength=self.n_ev)[self.ev]
            self.lo, self.hi = (cum - self.mid) / tot, cum / tot
            self.one_winner = self.mx & (tot >= 90) & (tot <= 110)
        else:
            self.lo = self.hi = np.zeros(0)
            self.one_winner = np.zeros(0, bool)

    def cluster(self, val, mask, pooled=False):
        """One number per event, then one per (category, day), or per calendar day across categories when pooled;
        returns the day numbers and how many events."""
        if not mask.any():
            return np.zeros(0), 0, np.zeros(0, int)
        s = np.bincount(self.ev[mask], weights=val[mask], minlength=self.n_ev)
        c = np.bincount(self.ev[mask], minlength=self.n_ev)
        ok = c > 0
        em = s[ok] / c[ok]
        key, nk = (self.ev_day, self.n_day) if pooled else (self.ev_cd, self.n_cd)
        ds = np.bincount(key[ok], weights=em, minlength=nk)
        dc = np.bincount(key[ok], minlength=nk)
        dok = dc > 0
        return ds[dok] / dc[dok], int(ok.sum()), (np.zeros(0, int) if pooled else self.cd_day[dok])

    def redraw(self, rng):
        """Results redrawn from the mids: the world where every price is exactly fair."""
        res = (rng.random(self.n) * 100 < self.mid).astype(float)
        ue = rng.random(self.n_ev)[self.ev]
        win = (ue >= self.lo) & (ue < self.hi)
        res[self.one_winner] = win[self.one_winner]
        return res


def stat(vals, events=None):
    vals = np.asarray(vals, float)
    n = len(vals)
    out = {"mean": None, "t": None, "days": n, "events": int(events if events is not None else n)}
    if n:
        out["mean"] = float(vals.mean())
    if n > 1:
        se = vals.std(ddof=1) / math.sqrt(n)
        if se > 0:
            out["t"] = float(vals.mean() / se)
    return out


def c_test(F, cat, leg, cut, res=None, light=False):
    """Favourite-longshot leg. L: YES mid <= cut. F: YES mid >= 100 - cut. Number = 100 x result - mid."""
    res = F.res if res is None else res
    pooled = cat is None                      # cat None = all categories pooled (amendment A7)
    m = (np.ones(F.n, bool) if pooled else (F.cat == cat)) & ((F.mid <= cut) if leg == "L" else (F.mid >= 100 - cut))
    dv, ne, _ = F.cluster(100 * res - F.mid, m, pooled)
    out = stat(dv, ne)
    if light:
        return out
    if leg == "L":      # tradable form: buy NO at 100 - bid
        gross, fee = 100 * (1 - res) - (100 - F.bid), F.fee_no
    else:               # tradable form: buy YES at the ask
        gross, fee = 100 * res - F.ask, F.fee_yes
    for name, v in (("net", gross - fee), ("net2", gross - 2 * fee), ("fee", fee), ("half_spread", (F.ask - F.bid) / 2)):
        d, _, _ = F.cluster(v, m, pooled)
        out[name] = float(d.mean()) if len(d) else None
    out["contracts"] = int(m.sum())
    return out


def calibration_table(F, cat, rng=None, runs=300):
    """5-cent buckets of YES mid. cat None = all categories pooled (one number per event, then per calendar day)."""
    rows = []
    base = np.ones(F.n, bool) if cat is None else (F.cat == cat)
    for b in range(20):
        m = base & (np.minimum(F.mid // 5, 19) == b)
        if not m.any():
            continue
        cols = {}
        for name, v in (("diff", 100 * F.res - F.mid), ("mid", F.mid), ("win", 100 * F.res),
                        ("yes_net", 100 * F.res - F.ask - F.fee_yes),
                        ("no_net", 100 * (1 - F.res) - (100 - F.bid) - F.fee_no)):
            dv, ne, _ = F.cluster(v, m, cat is None)
            cols[name] = stat(dv, ne)
        p = None
        if rng is not None and cols["diff"]["mean"] is not None:
            hits = 0
            for _ in range(runs):
                dv, _, _ = F.cluster(100 * F.redraw(rng) - F.mid, m, cat is None)
                hits += abs(dv.mean()) >= abs(cols["diff"]["mean"]) - 1e-12
            p = hits / runs
        rows.append({"bucket": "%d-%d" % (5 * b, 5 * b + 5), "luck_p": p, "contracts": int(m.sum()), "events": cols["diff"]["events"],
                     "days": cols["diff"]["days"], "mid": cols["mid"]["mean"], "win": cols["win"]["mean"],
                     "diff": cols["diff"]["mean"], "t": cols["diff"]["t"],
                     "yes_net": cols["yes_net"]["mean"], "no_net": cols["no_net"]["mean"]})
    return rows


# ------------------------------------------------------------------ S1: does the set cost more than a sure thing?
def by_event(recs):
    ev = {}
    for r in recs:
        ev.setdefault(r["event"], []).append(r)
    return ev


def s1_test(recs, cat, h, fees):
    sell, buy, sell2, buy2, bids, asks = [], [], [], [], [], []
    skipped = {"not_all_strikes_on_disk": 0, "stale_or_missing_bar": 0, "not_exactly_one_yes": 0}
    n_events = 0
    for event, rs in by_event(recs).items():
        r0 = rs[0]
        if (cat != "all" and r0["cat"] != cat) or not r0.get("mx") or r0["n_event"] < 3:
            continue
        n_events += 1
        if len(rs) != r0["n_event"]:
            skipped["not_all_strikes_on_disk"] += 1
            continue
        if sum(1 for r in rs if r["result"] == 1) != 1 or any(r["result"] not in (0, 1) for r in rs):
            skipped["not_exactly_one_yes"] += 1
            continue
        snaps = [r["snaps"].get(str(h)) for r in rs]
        if any(s is None or s[2] is None or s[2] > pm.max_age(h) for s in snaps):
            skipped["stale_or_missing_bar"] += 1
            continue
        day = r0["close_ts"] // 86400
        s_gross = s_fee = b_gross = b_fee = msum = 0.0
        can_buy = True
        for r, s in zip(rs, snaps):
            bid = s[0] if s[0] is not None and s[0] >= 1 else 0.0
            ask = s[1] if s[1] is not None and s[1] <= 99 else None
            mult = r.get("fee_mult") or 1.0
            if bid > 0:
                s_gross += bid
                s_fee += pm.fee_cents(100 - bid, mult, fees)
            if ask is None:
                can_buy = False
            else:
                b_gross += ask
                b_fee += pm.fee_cents(ask, mult, fees)
        sell.append((day, event, s_gross - 100 - s_fee))
        sell2.append(s_gross - 100 - 2 * s_fee)
        bids.append(s_gross)
        if can_buy:
            buy.append((day, event, 100 - b_gross - b_fee))
            buy2.append(100 - b_gross - 2 * b_fee)
            asks.append(b_gross)

    def side(rows, rows2):
        v = [x[2] for x in rows]
        st = pm.day_stats(rows)
        st.update({"n": len(v), "share_pos": (sum(1 for x in v if x > 0) / len(v)) if v else None,
                   "share_pos2": (sum(1 for x in rows2 if x > 0) / len(rows2)) if rows2 else None,
                   "mean_when_pos": (sum(x for x in v if x > 0) / max(1, sum(1 for x in v if x > 0))) if v else None})
        return st
    return {"flagged_events": n_events, "skipped": skipped, "sell": side(sell, sell2), "buy": side(buy, buy2),
            "sum_bid_mean": (sum(bids) / len(bids)) if bids else None,
            "sum_ask_mean": (sum(asks) / len(asks)) if asks else None}


def ladder_count(recs, cat, h):
    """Threshold ladders: adjacent strikes where the one that must be cheaper is bid above the other's ask."""
    pairs = crossed = 0
    for event, rs in by_event(recs).items():
        if (cat != "all" and rs[0]["cat"] != cat) or rs[0].get("mx") or len(rs) < 2:
            continue
        kinds = {r.get("stype") for r in rs}
        if len(kinds) != 1 or next(iter(kinds)) not in ("greater", "greater_or_equal", "less", "less_or_equal"):
            continue
        up = next(iter(kinds)).startswith("greater")       # YES gets cheaper as the strike rises
        rs = sorted(rs, key=lambda r: r["rank"])
        for a, b in zip(rs, rs[1:]):
            qa, qb = pm.quote(a, h), pm.quote(b, h)
            if not qa or not qb:
                continue
            pairs += 1
            cheap, dear = (qb, qa) if up else (qa, qb)
            crossed += cheap[0] > dear[1]
    return {"pairs": pairs, "crossed": crossed}


# ------------------------------------------------------------------ S2: drift in the final hours
def s2_rows(recs, cat, h0, h1, cut, fees):
    stat_rows, net_rows, net2_rows = [], [], []
    dropped = 0
    for r in recs:
        if cat != "all" and r["cat"] != cat:
            continue
        q0 = pm.quote(r, h0)
        if q0 is None:
            continue
        q1 = pm.loose_quote(r, h1)
        if q1 is None:
            dropped += 1
            continue
        (b0, a0), (b1, a1) = q0, q1
        if (b0 + a0) / 2 < 50:                       # favourite is NO: restate everything in NO prices
            b0, a0, b1, a1 = 100 - a0, 100 - b0, 100 - a1, 100 - b1
        fav0, fav1 = (b0 + a0) / 2, (b1 + a1) / 2
        if fav0 < cut:
            continue
        day, mult = r["close_ts"] // 86400, r.get("fee_mult") or 1.0
        stat_rows.append((day, r["event"], fav1 - fav0))
        f = pm.fee_cents(a0, mult, fees) + (pm.fee_cents(b1, mult, fees) if b1 > 0 else 0.0)
        net_rows.append((day, r["event"], b1 - a0 - f))
        net2_rows.append((day, r["event"], b1 - a0 - 2 * f))
    return stat_rows, net_rows, net2_rows, dropped


def s2_test(recs, cat, h0, h1, cut, fees):
    a, b, c, dropped = s2_rows(recs, cat, h0, h1, cut, fees)
    out = pm.day_stats(a)
    out["dayvals"] = pm.day_values(a)
    out["net"], out["net2"] = pm.day_stats(b)["mean"], pm.day_stats(c)["mean"]
    out["contracts"], out["dropped_no_end_quote"] = len(a), dropped
    return out


# ------------------------------------------------------------------ S3: large trades
def s3_test(tapes, cat, size_min, fees):
    rows, net_rows, net2_rows = [], [], []
    n_large = 0
    for tp in tapes:
        if cat != "all" and tp["cat"] != cat:
            continue
        prints = sorted(tp["prints"])                 # [ts, yes price in cents, contracts, +1 taker bought YES / -1 NO]
        if len(prints) < 3:
            continue
        sizes = sorted(p[2] for p in prints)
        med = sizes[len(sizes) // 2]
        bars = tp.get("bars") or []
        day, mult = tp["close_ts"] // 86400, tp.get("fee_mult") or 1.0
        j = 0
        for i in range(1, len(prints)):
            t, p, n, d = prints[i]
            if n < size_min or n < 10 * med or d * (p - prints[i - 1][1]) < 3 or t > tp["close_ts"] - 7200:
                continue
            j = max(j, i + 1)
            while j < len(prints) and prints[j][0] <= t + 300:
                j += 1
            k, num, den = j, 0.0, 0.0
            while k < len(prints) and prints[k][0] <= t + 3600:
                num += prints[k][1] * prints[k][2]
                den += prints[k][2]
                k += 1
            if den == 0:
                continue
            n_large += 1
            rev = -d * (num / den - p)                 # above zero: the price came back
            rows.append((day, tp["event"], rev))
            spread = None
            for end, bid, ask in bars:                 # the hourly bar that contains the later prints
                if end >= t + 300:
                    if bid is not None and ask is not None and ask > bid:
                        spread = ask - bid
                    break
            if spread is not None:
                f = pm.fee_cents(p, mult, fees)
                net_rows.append((day, tp["event"], rev - f - spread / 2))
                net2_rows.append((day, tp["event"], rev - 2 * f - spread / 2))
    out = pm.day_stats(rows)
    out["dayvals"] = pm.day_values(rows)
    out["net"], out["net2"] = pm.day_stats(net_rows)["mean"], pm.day_stats(net2_rows)["mean"]
    out["large_trades"] = n_large
    return out


# ------------------------------------------------------------------ one period, every test
def evaluate(recs, tapes, fees, frames=None):
    """All tests of the plan on one period's contracts. Returns {test id: numbers}."""
    frames = frames or {h: Frame(recs, h, fees) for h in HORIZONS + list(LATE.values())}
    res = {}
    for ci, cat in [(i, c) for i, c in enumerate(pm.CATS)] + [(None, "all")]:
        for h in HORIZONS:
            for leg in "LF":
                tid = "C|%s|%dh|%s" % (cat, h, leg)
                res[tid] = c_test(frames[h], ci, leg, C_CUTS[0])
                res[tid]["neighbours"] = {str(c): c_test(frames[h], ci, leg, c)["mean"] for c in C_CUTS[1:]}
                if h in LATE:
                    late = c_test(frames[LATE[h]], ci, leg, C_CUTS[0])
                    res[tid]["late"] = {"mean": late["mean"], "net": late["net"]}
            tid = "S1|%s|%dh" % (cat, h)
            res[tid] = s1_test(recs, cat, h, fees)
            res[tid]["ladder"] = ladder_count(recs, cat, h)
            if h in LATE:
                late = s1_test(recs, cat, LATE[h], fees)
                res[tid]["late"] = {"sell": late["sell"]["share_pos"], "buy": late["buy"]["share_pos"]}
        for w in S2_WINDOWS:
            tid = "S2|%s|%d-%dh" % (cat, w[0], w[1])
            res[tid] = s2_test(recs, cat, w[0], w[1], S2_CUTS[0], fees)
            res[tid]["neighbours"] = {str(c): s2_test(recs, cat, w[0], w[1], c, fees)["mean"] for c in S2_CUTS[1:]}
            lw = S2_LATE[w]
            late = s2_test(recs, cat, lw[0], lw[1], S2_CUTS[0], fees)
            res[tid]["late"] = {"mean": late["mean"], "net": late["net"]}
        tid = "S3|%s" % cat
        res[tid] = s3_test(tapes, cat, S3_SIZES[0], fees)
        res[tid]["neighbours"] = {str(s): s3_test(tapes, cat, s, fees)["mean"] for s in S3_SIZES[1:]}
    return res


def sign(x):
    return 0 if x is None or x == 0 else (1 if x > 0 else -1)


def reaches(d, c):
    """(reaches the discovery mark, also confirmed) for a t-test."""
    td, tc = d.get("t"), c.get("t")
    disc = td is not None and abs(td) >= BAR_DISC and d["days"] >= MIN_DAYS
    conf = disc and tc is not None and abs(tc) >= BAR_CONF and sign(tc) == sign(td) and c["days"] >= MIN_DAYS
    return disc, conf


def verdict(tid, d, c, luck_ok):
    if tid.startswith("S1"):
        ok = lambda side: all(x[side]["n"] >= MIN_DAYS and (x[side]["share_pos"] or 0) >= S1_MIN_SHARE
                              and (x[side]["share_pos2"] or 0) >= S1_MIN_SHARE for x in (d, c))
        late_ok = lambda side: all((x.get("late") or {}).get(side) is None or x["late"][side] >= S1_MIN_SHARE for x in (d, c))
        if min(d["sell"]["n"], c["sell"]["n"]) < MIN_DAYS:
            return "too few to judge"
        return "PASS" if (ok("sell") and late_ok("sell")) or (ok("buy") and late_ok("buy")) else "fail"
    if d["days"] < MIN_DAYS or c["days"] < MIN_DAYS:
        return "too few to judge"
    disc, conf = reaches(d, c)
    if not disc:
        return "fail"
    if not conf:
        return "fail (not confirmed)"
    if not luck_ok:
        return "fail (luck check)"
    s = sign(d["mean"])
    for x in (d, c):
        if any(sign(v) != s for v in (x.get("neighbours") or {}).values()):
            return "fail (neighbours disagree)"
        if x.get("late") and sign(x["late"]["mean"]) != s:
            return "fail (one bar late)"
    usable = all((x.get("net") or -1) > 0 and (x.get("net2") or -1) > 0 for x in (d, c))
    return "PASS" if usable else "real but not usable (smaller than fee plus spread)"


# ------------------------------------------------------------------ luck check
def luck_check(frames_d, frames_c, res_d, res_c, runs, seed=20261231):
    rng = np.random.default_rng(seed)
    c_disc, c_both, s_disc, s_both = [], [], [], []
    extreme = {}                                   # per C test: re-runs whose mean is at least as far from zero as the real one
    s_ids = [t for t in res_d if t.startswith(("S2", "S3"))]
    for _ in range(runs):
        nd = nb = 0
        for h in HORIZONS:
            rd, rc = frames_d[h].redraw(rng), frames_c[h].redraw(rng)
            for ci in list(range(len(pm.CATS))) + [None]:
                for leg in "LF":
                    sd, sc = c_test(frames_d[h], ci, leg, C_CUTS[0], rd, True), c_test(frames_c[h], ci, leg, C_CUTS[0], rc, True)
                    a, b = reaches(sd, sc)
                    nd, nb = nd + a, nb + b
                    tid = "C|%s|%dh|%s" % ("all" if ci is None else pm.CATS[ci], h, leg)
                    e = extreme.setdefault(tid, [0, 0])
                    for k, (sim, real) in enumerate(((sd, res_d[tid]), (sc, res_c[tid]))):
                        if real["mean"] is not None and sim["mean"] is not None and abs(sim["mean"]) >= abs(real["mean"]) - 1e-12:
                            e[k] += 1
        c_disc.append(nd)
        c_both.append(nb)
        nd = nb = 0
        for t in s_ids:
            vd, vc = np.array(res_d[t]["dayvals"]), np.array(res_c[t]["dayvals"])
            a, b = reaches(stat(vd * rng.choice([-1, 1], len(vd))), stat(vc * rng.choice([-1, 1], len(vc))))
            nd, nb = nd + a, nb + b
        s_disc.append(nd)
        s_both.append(nb)
    summ = lambda v: {"mean": float(np.mean(v)), "max": int(np.max(v))} if v else {"mean": None, "max": None}
    return {"runs": runs, "p": {t: {"discover": e[0] / runs, "confirm": e[1] / runs} for t, e in extreme.items()},
            "C": {"discovery": summ(c_disc), "confirmed": summ(c_both)},
            "S2S3": {"discovery": summ(s_disc), "confirmed": summ(s_both)}}


# ------------------------------------------------------------------ writing
def f(x, nd=2):
    return "n/a" if x is None else ("%." + str(nd) + "f") % x


def write_outputs(R, out_dir, banner):
    os.makedirs(out_dir, exist_ok=True)
    with open(os.path.join(out_dir, "results.json"), "w") as fh:
        json.dump(R, fh, indent=1, default=float)
    L = [banner, "", "# Scoreboard", "",
         "Test names: C = calibration leg (L: YES quoted at 15 cents or less; F: YES quoted at 85 or more), by category and "
         "time before close. S2 = drift of the favourite between two times before close. S3 = price coming back after a "
         "large trade. Mean = cents per contract, one number per event, then one per day. t = day-clustered. "
         "After fee = the tradable form (buy at the ask, pay the taker fee), cents per contract; x2 = at double fee. "
         "Cost = average fee plus half the quoted spread for that leg in DISCOVER.", "",
         "Luck p = for calibration legs only, the share of re-runs with results redrawn from exactly fair prices whose "
         "mean was at least as far from zero as the real one (D / C). A t-value is not trustworthy when nearly every "
         "contract in a leg ended the same way (cheap ones all losing, dear ones all winning); the luck p is.", "",
         "| Test | Discover mean | t | days | Confirm mean | t | days | Luck p D / C | After fee D / C | x2 fee D / C | Cost | Verdict |",
         "|---|---|---|---|---|---|---|---|---|---|---|---|"]
    for tid in R["order"]:
        d, c = R["discover"][tid], R["confirm"][tid]
        if tid.startswith("S1"):
            continue
        cost = None if d.get("fee") is None or d.get("half_spread") is None else d["fee"] + d["half_spread"]
        lp = R["luck"].get("p", {}).get(tid)
        lps = "n/a" if not lp or d["mean"] is None else "%s / %s" % (f(lp["discover"]), f(lp["confirm"]) if c["mean"] is not None else "n/a")
        L.append("| %s | %s | %s | %d | %s | %s | %d | %s | %s / %s | %s / %s | %s | %s |" % (
            tid.replace("|", "\\|"), f(d["mean"]), f(d["t"]), d["days"], f(c["mean"]), f(c["t"]), c["days"], lps,
            f(d.get("net")), f(c.get("net")), f(d.get("net2")), f(c.get("net2")), f(cost), R["verdict"][tid]))
    L += ["", "## S1: does the whole set of an event's strikes cost more (or less) than a sure thing?", "",
          "Events = mutually exclusive events with 3 or more strikes, every strike with a fresh bar, exactly one winner. "
          "Sum of bids = what selling one of every strike would bring in (a sure thing pays out 100). Sum of asks = what buying "
          "one of every strike would cost (only events where every strike has an ask). Sell-set = sum of bids - 100 - fees; "
          "buy-set = 100 - sum of asks - fees. '> 0' = share of events where that locked-in number is above zero.", "",
          "| Test | Events D / C | Sum of bids D / C | Sell-set > 0, D / C | same at x2 fee | Events with all asks D / C | Sum of asks D / C | Buy-set > 0, D / C | Verdict |",
          "|---|---|---|---|---|---|---|---|---|"]
    for tid in R["order"]:
        if not tid.startswith("S1"):
            continue
        d, c = R["discover"][tid], R["confirm"][tid]
        L.append("| %s | %d / %d | %s / %s | %s / %s | %s / %s | %d / %d | %s / %s | %s / %s | %s |" % (
            tid.replace("|", "\\|"), d["sell"]["n"], c["sell"]["n"], f(d["sum_bid_mean"], 1), f(c["sum_bid_mean"], 1),
            pct(d["sell"]["share_pos"]), pct(c["sell"]["share_pos"]), pct(d["sell"]["share_pos2"]), pct(c["sell"]["share_pos2"]),
            d["buy"]["n"], c["buy"]["n"], f(d["sum_ask_mean"], 1), f(c["sum_ask_mean"], 1),
            pct(d["buy"]["share_pos"]), pct(c["buy"]["share_pos"]), R["verdict"][tid]))
    lk = R["luck"]
    L += ["", "## Luck check (%d re-runs)" % lk["runs"], "",
          "| Family | Tests | Real: reach discovery mark | Real: also confirmed | Luck: discovery, average (worst) | Luck: confirmed, average (worst) |",
          "|---|---|---|---|---|---|"]
    for fam, name in (("C", "Calibration legs (results redrawn from fair prices)"), ("S2S3", "Drift and large trades (signs flipped)")):
        L.append("| %s | %d | %d | %d | %s (%s) | %s (%s) |" % (
            name, R["real_counts"][fam]["tests"], R["real_counts"][fam]["discovery"], R["real_counts"][fam]["confirmed"],
            f(lk[fam]["discovery"]["mean"]), lk[fam]["discovery"]["max"], f(lk[fam]["confirmed"]["mean"]), lk[fam]["confirmed"]["max"]))
    L += ["", "## Counts", "", "```", json.dumps(R["counts"], indent=1), "```"]
    with open(os.path.join(out_dir, "scoreboard.md"), "w") as fh:
        fh.write("\n".join(L) + "\n")

    L = [banner, "", "# Calibration tables (5-cent buckets of the YES mid quote)", "",
         "Win % should equal the mid if prices are fair. Diff = win % minus mid, in cents, with its day-clustered t. "
         "Luck p = share of re-runs, with results redrawn from exactly fair prices, whose Diff was at least as large; "
         "a t-value means little when every contract in a bucket ended the same way. "
         "The last two columns are what a small order made per contract, in cents, after the fee: "
         "buying YES at the ask, and buying NO at 100 minus the bid."]
    for period in ("discover", "confirm"):
        for h in HORIZONS:
            for cat in ["all"] + pm.CATS:
                rows = R["calibration"][period][str(h)].get(cat) or []
                if not rows:
                    continue
                L += ["", "## %s, %s before close, %s" % (period.upper(), {1: "1 hour", 24: "1 day", 168: "1 week"}[h], cat), "",
                      "| Mid bucket | Contracts | Events | Days | Mean mid | Win % | Diff | t | Luck p | Buy YES after fee | Buy NO after fee |",
                      "|---|---|---|---|---|---|---|---|---|---|---|"]
                for r in rows:
                    L.append("| %s | %d | %d | %d | %s | %s | %s | %s | %s | %s | %s |" % (
                        r["bucket"], r["contracts"], r["events"], r["days"], f(r["mid"], 1), f(r["win"], 1), f(r["diff"]),
                        f(r["t"]), f(r.get("luck_p")), f(r["yes_net"]), f(r["no_net"])))
    with open(os.path.join(out_dir, "calibration.md"), "w") as fh:
        fh.write("\n".join(L) + "\n")


def pct(x):
    return "n/a" if x is None else "%.1f%%" % (100 * x)


def run(disc, conf, tapes_d, tapes_c, fees, runs=200, counts=None):
    late_h = HORIZONS + list(LATE.values())
    fd = {h: Frame(disc, h, fees) for h in late_h}
    fc = {h: Frame(conf, h, fees) for h in late_h}
    rd, rc = evaluate(disc, tapes_d, fees, fd), evaluate(conf, tapes_c, fees, fc)
    luck = luck_check(fd, fc, rd, rc, runs)
    real = {}
    for fam, pre in (("C", ("C",)), ("S2S3", ("S2", "S3"))):
        ids = [t for t in rd if t.startswith(pre)]
        flags = [reaches(rd[t], rc[t]) for t in ids]
        real[fam] = {"tests": len(ids), "discovery": sum(a for a, _ in flags), "confirmed": sum(b for _, b in flags)}
    luck_ok = {fam: real[fam]["confirmed"] > luck[fam]["confirmed"]["max"] for fam in real}
    verd = {t: verdict(t, rd[t], rc[t], luck_ok["C" if t.startswith("C") else "S2S3"]) for t in rd}
    crng = np.random.default_rng(7)
    cal = {p: {str(h): dict([("all", calibration_table(fr[h], None, crng))] +
                            [(cat, calibration_table(fr[h], ci, crng)) for ci, cat in enumerate(pm.CATS)]) for h in HORIZONS}
           for p, fr in (("discover", fd), ("confirm", fc))}
    for r in (rd, rc):
        for t in r:
            r[t].pop("dayvals", None)
    return {"order": list(rd), "discover": rd, "confirm": rc, "verdict": verd, "luck": luck, "real_counts": real,
            "luck_ok": luck_ok, "calibration": cal, "counts": counts or {}, "fees": fees}


def banner_for(fees, extra=""):
    b = "" if fees.get("verified") is True else (
        "**Fee: taker fee = 0.07 x price x (1 - price) x the series' fee multiplier, per contract. The coefficient is confirmed "
        "by one worked example in the exchange's API manual; the fee schedule PDF itself could not be read (browser check). "
        "Treat after-fee figures as 'at the fee formula as far as it could be checked'.**" if fees.get("verified") == "partly" else
        "**FEE NOT VERIFIED: the fee coefficient is a recollection. No after-fee number below counts.**")
    return (extra + ("\n\n" if extra and b else "") + b).strip()


def main():
    runs = int(sys.argv[sys.argv.index("--luck") + 1]) if "--luck" in sys.argv else 200
    split, fees = pm.load_split(), pm.load_fees()
    disc, conf = pm.load("discover", split), pm.load("confirm", split)
    tapes_d, tapes_c = pm.load("discover", split, kind="trades"), pm.load("confirm", split, kind="trades")
    counts = {"split": split, "contracts_discover": len(disc), "contracts_confirm": len(conf),
              "events_discover": len(by_event(disc)), "events_confirm": len(by_event(conf))}
    census = os.path.join(pm.DATA, "census.json")
    if os.path.exists(census):
        with open(census) as fh:
            counts["census"] = json.load(fh)
    R = run(disc, conf, tapes_d, tapes_c, fees, runs, counts)
    write_outputs(R, pm.OUT, banner_for(fees))
    print("wrote", pm.OUT)
    for t, v in R["verdict"].items():
        if v == "PASS" or v.startswith("real"):
            print(t, v)
    print("real counts", R["real_counts"], "luck", R["luck"])


if __name__ == "__main__":
    main()
