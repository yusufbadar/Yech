#!/usr/bin/env python3
"""COORDINATOR ONLY. WRITTEN, NOT RUN. Do rate-decision and inflation contract prices lead or lag index moves?

    python3 run_locked_stock_link.py PRICES.csv [--bar-time start|end] [--start 2024-01-01] [--end 2026-12-31]
    python3 run_locked_stock_link.py --selftest        # made-up series only; checks the arithmetic, touches no market

PRICES.csv: an index or index-future price file with a header row holding `time` and `close` (extra columns are ignored).
`time` is unix seconds or ISO-8601 UTC. Bars of one hour or shorter. --bar-time says whether `time` marks the START of
each bar (TradingView exports do; this is the default) or its END. GETTING THIS WRONG SHIFTS EVERYTHING BY ONE HOUR AND
FAKES A LEAD. The built-in sanity line checks it: the strongest link must be in the same hour (lag 0).

What it measures, hour by hour:
  x(t) = change during hour t in what the contracts expect, in "strike steps", from quotes (mid of bid and ask) only:
         - a ladder of "above X" contracts: change in the sum of YES mids / 100 (the expected number of rungs passed);
         - a set of range contracts: change in the expected strike rank.
         Only strikes with a two-sided quote at both ends of the hour are used, and only the event closest to settling.
         Up means "higher rate" for the fed group and "higher inflation" for the inflation group.
  y(t) = log change of the index over hour t (only where two bars are exactly one hour apart).
  For lags k = -6..+6: the slope of y(t+k) on x(t) and its t-value, one number per UTC day.
  k > 0: the contracts moved first. k < 0: the index moved first. k = 0: same hour (expected on release days; not a lead).

Pass mark, fixed before any run: a lag other than 0 with |t| >= 3.5 in the first half of the range AND the same sign with
|t| >= 2 in the second half (24 tests: 12 lags x 2 groups). Luck check: 20 re-runs with x slid by 200 to 2000 hours.

No strike level and no price level is written anywhere; contract bars are held in memory only. This script reads contracts
that close inside the locked quarter when the range covers it, which is why only the coordinator runs it.
"""
import csv
import math
import random
import sys

LAGS = list(range(-6, 7))
GROUPS = {"fed": ["KXFED", "FED"], "inflation": ["KXCPI", "KXCPIYOY", "KXCPICORE", "KXCPICOREYOY", "CPI", "CPIYOY", "CPICORE", "CPICOREYOY"]}


# ------------------------------------------------------------------ the index side
def read_prices(path, bar_time):
    """-> {hour end (unix s): close}; the last close inside each UTC hour."""
    import pm
    out = {}
    with open(path, newline="") as f:
        for row in csv.DictReader(f):
            row = {k.strip().lower(): v for k, v in row.items() if k}
            raw = row["time"].strip()
            t = int(float(raw)) if raw.replace(".", "", 1).isdigit() else pm.ts(raw)
            end = None
            if bar_time == "end":
                end = t if t % 3600 == 0 else (t // 3600 + 1) * 3600
            else:                                   # bar start: the bar lies inside the hour that starts at floor(t)
                end = (t // 3600 + 1) * 3600
            key = (end, t)
            if end not in out or key > out[end][0]:
                out[end] = (key, float(row["close"]))
    return {end: v[1] for end, v in out.items()}


def hourly_returns(closes):
    return {t: math.log(closes[t] / closes[t - 3600]) for t in closes if t - 3600 in closes and closes[t - 3600] > 0}


# ------------------------------------------------------------------ the contract side
def contract_changes(group, start, end):
    """-> {hour end: x}. Downloads hourly quote bars of the group's events closing in [start, end)."""
    import fetch
    import pm
    info = fetch.series_info()
    events = {}
    for s in GROUPS[group]:
        if not info.get(s, {}).get("exists"):
            continue
        for e in fetch.events_of(s):
            if e["date"] and start - 2 * 86400 <= e["date"] < end + 62 * 86400:
                ms = [m for m in fetch.event_markets(e["event"]) if start <= m["close_ts"] < end]
                if ms:
                    events[(e["event"], s)] = ms
    per_event = []
    for (ev, s), ms in events.items():
        kinds = {m["stype"] for m in ms}
        if len(kinds) != 1 or len(ms) < 2:
            continue
        kind = next(iter(kinds))
        if kind not in ("greater", "greater_or_equal", "less", "less_or_equal", "between"):
            continue                                 # named outcomes (cut / hold / hike) have no order without their titles
        ms = sorted(ms, key=lambda m: m["_key"])
        close = max(m["close_ts"] for m in ms)
        bars = {m["ticker"]: fetch.candles(s, m["ticker"], max(start - 3600, close - 60 * 86400), close) for m in ms}
        mids = []                                    # per strike: {hour end: mid}
        for m in ms:
            d = {}
            for b in bars.get(m["ticker"]) or []:
                bid, ask = fetch.cents(b.get("yes_bid"), "close"), fetch.cents(b.get("yes_ask"), "close")
                if bid and ask and 1 <= bid < ask <= 99:
                    d[b["end_period_ts"]] = (bid + ask) / 2
            mids.append(d)
        x = {}
        for t in sorted(set().union(*[set(d) for d in mids])):
            both = [i for i, d in enumerate(mids) if t in d and t - 3600 in d]
            if len(both) < 2:
                continue
            if kind == "between":
                e1 = sum(i * mids[i][t] for i in both) / sum(mids[i][t] for i in both)
                e0 = sum(i * mids[i][t - 3600] for i in both) / sum(mids[i][t - 3600] for i in both)
                x[t] = e1 - e0
            else:
                d = sum(mids[i][t] - mids[i][t - 3600] for i in both) / 100.0
                x[t] = d if kind.startswith("greater") else -d
        per_event.append((close, x))
    per_event.sort(key=lambda e: e[0])
    out = {}
    for close, x in reversed(per_event):             # earlier-closing events overwrite: the front event wins each hour
        for t, v in x.items():
            if t <= close:
                out[t] = v
    return out


# ------------------------------------------------------------------ lead and lag
def lead_lag(x, y, lo, hi):
    """Slope and day-clustered t of y(t+k) on x(t) for hours t in [lo, hi)."""
    rows = {}
    for k in LAGS:
        pairs = [(t, x[t], y[t + 3600 * k]) for t in x if lo <= t < hi and t + 3600 * k in y]
        if len(pairs) < 50:
            rows[k] = {"n": len(pairs), "slope": None, "t": None, "days": 0}
            continue
        mx = sum(p[1] for p in pairs) / len(pairs)
        my = sum(p[2] for p in pairs) / len(pairs)
        sxx = sum((p[1] - mx) ** 2 for p in pairs)
        days = {}
        for t, a, b in pairs:
            days[t // 86400] = days.get(t // 86400, 0.0) + (a - mx) * (b - my)
        v = list(days.values())
        n = len(v)
        m = sum(v) / n
        sd = math.sqrt(sum((q - m) ** 2 for q in v) / (n - 1)) if n > 1 else 0.0
        rows[k] = {"n": len(pairs), "slope": (sum(v) / sxx) if sxx > 0 else None,
                   "t": (m / (sd / math.sqrt(n))) if sd > 0 else None, "days": n}
    return rows


def passes(first, second):
    out = []
    for k in LAGS:
        a, b = first[k]["t"], second[k]["t"]
        if k != 0 and a is not None and b is not None and abs(a) >= 3.5 and abs(b) >= 2 and (a > 0) == (b > 0):
            out.append(k)
    return out


def report(name, x, y, lo, hi, rng):
    mid = (lo + hi) // 2
    first, second = lead_lag(x, y, lo, mid), lead_lag(x, y, mid, hi)
    print("\n%s: %d hours with a contract change, %d hourly index returns" % (name, len(x), len(y)))
    print("lag (hours; + = contracts first) | first half: slope, t, days | second half: slope, t, days")
    for k in LAGS:
        a, b = first[k], second[k]
        fmt = lambda r: "%s, %s, %d" % ("n/a" if r["slope"] is None else "%.5f" % r["slope"], "n/a" if r["t"] is None else "%.2f" % r["t"], r["days"])
        print("%+3d | %s | %s" % (k, fmt(a), fmt(b)))
    real = passes(first, second)
    ts_abs = {k: abs(first[k]["t"] or 0) for k in LAGS}
    top = max(ts_abs, key=ts_abs.get)
    print("sanity: strongest first-half link is at lag %+d (expected 0; +1 or -1 suggests the wrong --bar-time)" % top)
    luck = []
    hours = sorted(x)
    for _ in range(20):
        shift = rng.randint(200, 2000) * 3600 * rng.choice([-1, 1])
        xs = {t + shift: x[t] for t in hours}
        luck.append(len(passes(lead_lag(xs, y, lo, mid), lead_lag(xs, y, mid, hi))))
    print("lags that pass (not counting lag 0): %s   | luck check, 20 slid re-runs: average %.2f, worst %d" % (
        real or "none", sum(luck) / len(luck), max(luck)))
    return real


def selftest():
    """Made-up series: the index follows the contracts two hours later. Lag +2 must pass and no other lag."""
    rng = random.Random(3)
    x, y, pend = {}, {}, {}
    t0 = 1_700_000_000 // 3600 * 3600
    for i in range(24 * 900):
        t = t0 + 3600 * i
        x[t] = rng.gauss(0, 0.05) if rng.random() < 0.2 else 0.0
        pend[t + 7200] = 0.004 * x[t]
        y[t] = pend.get(t, 0.0) + rng.gauss(0, 0.002)
    real = report("SELFTEST (made-up data)", x, y, t0, t0 + 3600 * 24 * 900, rng)
    ok = real == [2]
    print("SELFTEST " + ("PASSED" if ok else "FAILED") + " (made-up data; says nothing about any real market)")
    sys.exit(0 if ok else 1)


def main():
    if "--selftest" in sys.argv:
        selftest()
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    opt = {sys.argv[i]: sys.argv[i + 1] for i in range(1, len(sys.argv) - 1) if sys.argv[i].startswith("--")}
    args = [a for a in args if a not in opt.values()]
    if len(args) != 1:
        raise SystemExit(__doc__)
    import os
    os.environ["PM_RUN_LOCKED"] = "1"
    import fetch
    import pm
    fetch.gate()
    closes = read_prices(args[0], opt.get("--bar-time", "start"))
    y = hourly_returns(closes)
    lo = pm.ts(opt["--start"] + "T00:00:00Z") if "--start" in opt else min(closes)
    hi = pm.ts(opt["--end"] + "T00:00:00Z") if "--end" in opt else max(closes)
    hi = min(hi, pm.ts(pm.T1))
    rng = random.Random(11)
    for group in GROUPS:
        x = contract_changes(group, lo, hi)
        report(group, x, y, lo, hi, rng)


if __name__ == "__main__":
    main()
