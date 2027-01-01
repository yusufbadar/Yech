"""Step 4: the copy rules of PLAN.md, with coverage counted for every rule and quarter.

All portfolio logic is pure (holdings in, weights out) so that selftest.py can check it on made-up data.
"""
import json
import math
import os
import random
import sys

from common import DATA, OUT, deadline_day, quarter_ends, save, trade_index, tstat

SPLIT = 20070101            # holding periods ending before this date are discovery, the rest confirmation
MIN_NAMES = 5
COV_MIN, REPORTABLE_SHARE = 0.90, 0.80
M50Q, M50Y = -0.5, -(1 - 0.5 ** 0.25)      # missing names lose 50% each quarter / 50% over a year


class Book:
    """H[manager][str(quarter)] = {'filed': yyyymmdd, 'rows': {cusip: [value, shares]}}."""

    def __init__(self, H, quarters, shift=0):
        self.H, self.Q, self.shift = H, quarters, shift

    def filing(self, mid, q, cutoff):
        """Rows a manager reported for quarter q, if that filing was public on or before `cutoff`; else None."""
        if self.shift:                                  # luck check: an old quarter's holdings stand in for this one
            i = self.Q.index(q) - self.shift
            f = self.H.get(mid, {}).get(str(self.Q[i])) if i >= 0 else None
            return f["rows"] if f else None
        f = self.H.get(mid, {}).get(str(q))
        return f["rows"] if f and f["filed"] <= cutoff else None

    def truncated(self, cutoff):
        """A physical copy with every filing dated after `cutoff` deleted (for the peek test)."""
        return Book({m: {q: f for q, f in qs.items() if f["filed"] <= cutoff} for m, qs in self.H.items()}, self.Q, self.shift)


def wts(rows):
    t = sum(v[0] for v in rows.values())
    return {c: v[0] / t for c, v in rows.items()} if t > 0 else {}


def equal(names):
    names = sorted(set(names))
    return {c: 1 / len(names) for c in names} if names else {}


def r_top(book, q, pq, cut, mids, n):
    out, M = {}, 0
    for m in mids:
        rows = book.filing(m, q, cut)
        if not rows:
            continue
        top = sorted(rows, key=lambda c: (-rows[c][0], c))[:n]
        M += 1
        for c in top:
            out[c] = out.get(c, 0) + 1 / len(top)
    return {c: w / M for c, w in out.items()}


def r_new(book, q, pq, cut, mids, thr):
    names = []
    for m in mids:
        rows, prev = book.filing(m, q, cut), book.filing(m, pq, cut) if pq else None
        if rows and prev:
            names += [c for c, w in wts(rows).items() if w >= thr and c not in prev]
    return equal(names)


def r_sold(book, q, pq, cut, mids, thr):
    names = []
    for m in mids:
        rows, prev = book.filing(m, q, cut), book.filing(m, pq, cut) if pq else None
        if rows and prev:
            names += [c for c, w in wts(prev).items() if w >= thr and c not in rows]
    return equal(names)


def r_consensus(book, q, pq, cut, mids, n):
    cnt, sw = {}, {}
    for m in mids:
        rows = book.filing(m, q, cut)
        for c, w in wts(rows or {}).items():
            if w >= 0.01:
                cnt[c] = cnt.get(c, 0) + 1
                sw[c] = sw.get(c, 0) + w
    return equal(sorted(cnt, key=lambda c: (-cnt[c], -sw[c], c))[:n])


def r_all(book, q, pq, cut, mids, thr):
    names = []
    for m in mids:
        names += [c for c, w in wts(book.filing(m, q, cut) or {}).items() if w >= thr]
    return equal(names)


def r_universe(book, q, pq, cut, mids, n):
    agg = {}
    for m in mids:
        for c, v in (book.filing(m, q, cut) or {}).items():
            agg[c] = agg.get(c, 0) + v[0]
    return equal(sorted(agg, key=lambda c: (-agg[c], c))[:n])


def share_change(book, q, pq, cut, mid, px=None, d0=None, d1=None):
    """(names whose share count rose by half or more, names whose count fell by half or more, exits included)."""
    rows, prev = book.filing(mid, q, cut), book.filing(mid, pq, cut) if pq else None
    up, down = [], []
    if rows and prev:
        for c, v in prev.items():
            f = px.split(c, d0, d1) if px else 1.0          # a 2-for-1 split is not a purchase
            now = rows.get(c, [0, 0])[1] / f
            if now >= 1.5 * v[1]:
                up.append(c)
            elif now <= 0.5 * v[1]:
                down.append(c)
    return equal(up), equal(down)


RULES = {"R1_TOP": r_top, "R2_NEW": r_new, "R3_CONSENSUS": r_consensus, "R4_BEST": r_top, "R5_SOLD": r_sold,
         "RT1_ALL": r_all, "RT2_TOP": r_top, "RT3_NEW": r_new, "EW500": r_universe}


def build(book, cal, rule, mids, setting):
    """One portfolio per quarter (dict cusip -> weight, possibly empty), using only filings public by each deadline."""
    out = []
    for i, q in enumerate(book.Q):
        k = deadline_day(q, cal)
        out.append(RULES[rule](book, q, book.Q[i - 1] if i else None, cal[k], mids, setting) if k is not None else {})
    return out


def peek_mismatches(book, cal, rule, mids, setting):
    """Rebuild every quarter's portfolio from a book with all later filings deleted. Any difference is a peek."""
    full, bad = build(book, cal, rule, mids, setting), 0
    for i, q in enumerate(book.Q):
        k = deadline_day(q, cal)
        if k is None:
            continue
        t = book.truncated(cal[k])
        bad += RULES[rule](t, q, book.Q[i - 1] if i else None, cal[k], mids, setting) != full[i]
    return bad


def evaluate(ports, px, cal, tidx, cost=0.0005):
    """Per holding period: return on the priced names, coverage, and the pessimistic versions. None where not tradable."""
    res, prev = [], {}
    for i in range(len(ports) - 1):
        w, t0, t1 = ports[i], tidx[i], tidx[i + 1]
        if t0 is None or t1 is None or len(w) < MIN_NAMES:
            res.append(None)
            continue
        cov = s = s_end = 0.0
        for c, x in w.items():
            r = px.ret(c, cal[t0], cal[t1])
            if r is None:
                continue
            cov += x
            s += x * r[0]
            s_end += x * (M50Q if r[1] else r[0])
        turn = sum(abs(w.get(c, 0) - prev.get(c, 0)) for c in set(w) | set(prev))
        prev = w
        res.append({"d0": cal[t0], "d1": cal[t1], "n": len(w), "cov": cov, "turn": turn,
                    "r": s / cov - cost * turn if cov > 0 else None,          # priced names only
                    "r2": s / cov - 2 * cost * turn if cov > 0 else None,     # double cost
                    "r_m50q": s + (1 - cov) * M50Q - cost * turn, "r_m50y": s + (1 - cov) * M50Y - cost * turn,
                    "r_end50": (s_end / cov - cost * turn) if cov > 0 else None})
    return res


def spy_series(px_spy, cal, tidx, n):
    ix = {d: i for i, d in enumerate(px_spy["d"])}
    out = []
    for i in range(n - 1):
        t0, t1 = tidx[i], tidx[i + 1]
        out.append(None if t0 is None or t1 is None else px_spy["a"][ix[cal[t1]]] / px_spy["a"][ix[cal[t0]]] - 1)
    return out


def summarize(rule_res, bench_res, spy, field="r"):
    """Excess over the comparison basket per period. Only quarters where both sides are at least 90% priced count."""
    out = {}
    for name, lo, hi in (("discovery", 0, SPLIT), ("confirmation", SPLIT, 99999999), ("all", 0, 99999999)):
        have = [(a, b, s) for a, b, s in zip(rule_res, bench_res, spy) if a and b and lo <= a["d1"] < hi]
        ok = [(a, b, s) for a, b, s in have if a["cov"] >= COV_MIN and b["cov"] >= COV_MIN and a[field] is not None]
        ex = [a[field] - b["r"] for a, b, s in ok]
        exs = [a[field] - s for a, b, s in ok]
        rr = [a[field] for a, b, s in ok]
        o = {"quarters": len(have), "reportable": len(ok), "mean_cov": sum(a["cov"] for a, b, s in have) / len(have) if have else None,
             "min_cov": min((a["cov"] for a, b, s in have), default=None)}
        o["measurable"] = bool(have) and len(ok) >= REPORTABLE_SHARE * len(have) and len(ok) >= 8
        if o["measurable"]:
            o.update({"ret_yr": math.prod(1 + x for x in rr) ** (4 / len(rr)) - 1, "vol_yr": _sd(rr) * 2,
                      "excess_q": sum(ex) / len(ex), "t": tstat(ex), "excess_spy_q": sum(exs) / len(exs), "t_spy": tstat(exs),
                      "worst_drop": _maxdd(rr), "turnover_q": sum(a["turn"] for a, b, s in ok) / len(ok)})
        out[name] = o
    return out


def _sd(x):
    m = sum(x) / len(x)
    return (sum((v - m) ** 2 for v in x) / (len(x) - 1)) ** 0.5 if len(x) > 1 else float("nan")


def _maxdd(rr):
    eq = peak = 1.0
    dd = 0.0
    for r in rr:
        eq *= 1 + r
        peak = max(peak, eq)
        dd = min(dd, eq / peak - 1)
    return dd


def random_percentile(rule_res, uni_ports, bench_res, px, cal, tidx, draws=1000, seed=7):
    """Where the rule's average excess sits among baskets of the same size drawn at random from the comparison basket."""
    rng, per_q = random.Random(seed), []
    for i, (a, b) in enumerate(zip(rule_res, bench_res)):
        if not (a and b and a["cov"] >= COV_MIN and b["cov"] >= COV_MIN):
            continue
        rets = [r[0] for r in (px.ret(c, cal[tidx[i]], cal[tidx[i + 1]]) for c in uni_ports[i]) if r]
        if len(rets) >= a["n"]:
            per_q.append((a["r"] - b["r"], a["n"], rets, sum(rets) / len(rets)))
    if len(per_q) < 8:
        return None
    real = sum(p[0] for p in per_q) / len(per_q)
    sims = [sum(sum(rng.sample(rets, n)) / n - m for _, n, rets, m in per_q) / len(per_q) for _ in range(draws)]
    return sum(s < real for s in sims) / draws


# ---- the fixed test list of PLAN section 10: (test id, rule, main setting, neighbour settings)
TESTS = [("R1_TOP", 10, [5, 20]), ("R2_NEW", 0.01, [0.005, 0.02]), ("R3_CONSENSUS", 20, [10, 30]), ("R4_BEST", 1, []), ("R5_SOLD", 0.01, [0.005, 0.02])]
RT = [("RT1_ALL", 0.005), ("RT2_TOP", 10), ("RT3_NEW", 0.005)]
SHIFTS = [8, 12, 16, 20, 24]
RENTECH = "A25"


def load_book():
    H = {}
    d = os.path.join(DATA, "holdings")
    if not os.path.isdir(d) or not os.listdir(d):
        print("NOT RUN: no holdings on disk (the filings could not be downloaded). Run fetch_filings.py where the archive is reachable.")
        sys.exit(3)
    for fn in sorted(os.listdir(d)):
        with open(os.path.join(d, fn)) as f:
            H[fn[:-5]] = json.load(f)
    return H


def verdict(S, sens, shifts_t, pct, peeks, other_list_sign, want=+1):
    """PLAN section 10. `want` is +1 for rules that should beat the comparison, -1 for the 'avoid' basket."""
    d, c, a = S["discovery"], S["confirmation"], S["all"]
    if not (d["measurable"] and c["measurable"]):
        return "CANNOT BE MEASURED (coverage)"
    sg = lambda x: (x > 0) - (x < 0)
    checks = [sg(d["excess_q"]) == want and sg(c["excess_q"]) == want, abs(d["t"]) >= 1.5 and abs(c["t"]) >= 1.5, want * a["t"] >= 3.0,
              all(v is not None and sg(v) == want for v in sens.values()),
              all(want * a["t"] > want * t for t in shifts_t if t == t) and pct is not None and (pct >= 0.95 if want > 0 else pct <= 0.05),
              other_list_sign in (None, want), peeks == 0]
    return "PASS" if all(checks) else "FAIL"


def run(first=None, last=None, only=None, tag=""):
    from prices import Prices, calendar_days, fetch_px
    cal = calendar_days()
    Q = quarter_ends()
    H = load_book()
    meta = json.load(open(os.path.join(DATA, "filings.json")))
    lists = {"A": [m for m in H if meta[m]["list"] == "A"], "B": [m for m in H if meta[m]["list"] == "B"]}
    lists["AB"] = lists["A"] + lists["B"]
    book = Book(H, Q)
    jobs = []                                              # (label, rule, mids, setting, main?, list)
    for rule, main, nb in TESTS:
        for L in ("A", "B", "AB"):
            for s in [main] + nb:
                jobs.append((f"{rule}[{s}] list {L}", rule, lists[L], s, s == main, L))
    for rule, s in RT:
        jobs.append((f"{rule}[{s}] Renaissance", rule, [RENTECH], s, True, "RT"))
    if only:
        jobs = [j for j in jobs if j[0] in only]
    ports = {j[0]: build(book, cal, j[1], j[2], j[3]) for j in jobs}
    uni = build(book, cal, "EW500", lists["AB"], 500)
    shifted = {(j[0], k): build(Book(H, Q, k), cal, j[1], j[2], j[3]) for j in jobs if j[4] for k in SHIFTS}
    need, implied = set(), {}
    for P in list(ports.values()) + [uni] + list(shifted.values()):
        for w in P:
            need |= set(w)
    rt_rows = H.get(RENTECH, {})
    for q, f in rt_rows.items():                           # RT4 needs every Renaissance line
        need |= set(f["rows"])
    for m, qs in H.items():
        for q, f in qs.items():
            for c, v in f["rows"].items():
                if c in need and v[1] > 0:
                    implied.setdefault(c, []).append((int(q), v[0] * 1000 / v[1]))
    px = Prices(sorted(need), implied)
    spy_px = fetch_px("SPY")
    tidx = [trade_index(q, cal) for q in Q]
    tlate = [trade_index(q, cal, 1) for q in Q]
    spy = spy_series(spy_px, cal, tidx, len(Q))
    bench, bench_late = evaluate(uni, px, cal, tidx, 0.0), evaluate(uni, px, cal, tlate, 0.0)
    in_range = lambda r: r and (first is None or r["d0"] >= first) and (last is None or r["d1"] <= last)
    clip = lambda res: [r if in_range(r) else None for r in res]
    board, cov_table = [], {}
    signs = {}
    for label, rule, mids, s, main, L in jobs:
        res = clip(evaluate(ports[label], px, cal, tidx))
        S = summarize(res, bench, spy)
        cov_table[label] = [[r["d0"], r["n"], round(r["cov"], 4)] if r else None for r in res]
        row = {"test": label, "rule": rule, "setting": s, "list": L, "main": main, "summary": S}
        if main:
            late = summarize(clip(evaluate(ports[label], px, cal, tlate)), bench_late, spy_series(spy_px, cal, tlate, len(Q)))
            sens = {"double_cost": summarize(res, bench, spy, "r2")["all"].get("excess_q"), "one_bar_late": late["all"].get("excess_q"),
                    "missing_lose_50pct_a_year": summarize(res, bench, spy, "r_m50y")["all"].get("excess_q"),
                    "ended_early_lose_50pct": summarize(res, bench, spy, "r_end50")["all"].get("excess_q")}
            row["sens"] = sens
            row["missing_lose_50pct_each_quarter"] = summarize(res, bench, spy, "r_m50q")["all"].get("excess_q")
            row["shift_t"] = [summarize(clip(evaluate(shifted[(label, k)], px, cal, tidx)), bench, spy)["all"].get("t", float("nan")) for k in SHIFTS]
            row["random_pct"] = random_percentile(res, uni, bench, px, cal, tidx)
            row["peeks"] = peek_mismatches(book, cal, rule, mids, s)
            signs[(rule, L)] = S["all"].get("excess_q")
        board.append(row)
    for row in board:
        if row["main"]:
            other = signs.get((row["rule"], "B" if row["list"] == "A" else "A")) if row["list"] in ("A", "B") else None
            osg = None if other is None else (other > 0) - (other < 0)
            row["verdict"] = verdict(row["summary"], row["sens"], row["shift_t"], row["random_pct"], row["peeks"], osg,
                                     -1 if row["rule"] == "R5_SOLD" else +1)
    # RT4: Renaissance share increases minus decreases
    if not only or "RT4" in only:
        ups, downs = [], []
        for i, q in enumerate(Q):
            k = deadline_day(q, cal)
            u, d = share_change(book, q, Q[i - 1] if i else None, cal[k], RENTECH, px, Q[i - 1] if i else 0, q) if k is not None else ({}, {})
            ups.append(u)
            downs.append(d)
        ru, rd = clip(evaluate(ups, px, cal, tidx, 0.0)), clip(evaluate(downs, px, cal, tidx, 0.0))
        board.append({"test": "RT4 rose by half minus fell by half, Renaissance", "rule": "RT4", "list": "RT", "main": True,
                      "summary": summarize(ru, rd, spy), "note": "comparison basket here is the 'fell by half' leg, not EW500"})
        cov_table["RT4 up leg"] = [[r["d0"], r["n"], round(r["cov"], 4)] if r else None for r in ru]
        cov_table["RT4 down leg"] = [[r["d0"], r["n"], round(r["cov"], 4)] if r else None for r in rd]
    cov_table["EW500"] = [[r["d0"], r["n"], round(r["cov"], 4)] if r else None for r in bench]
    unpriced = {}
    for c, w in px.why.items():
        unpriced[w.split(" (")[0]] = unpriced.get(w.split(" (")[0], 0) + 1
    save(f"scoreboard{tag}.json", {"tests": len(board), "board": board, "securities_needed": len(need), "securities_priced": len(px.S),
                                   "unpriced_reasons": unpriced, "range": [first, last]})
    save(f"coverage{tag}.json", cov_table)
    return board


if __name__ == "__main__":
    run()
