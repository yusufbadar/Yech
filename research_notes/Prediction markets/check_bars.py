#!/usr/bin/env python3
"""Data-semantics check (not a test of any market idea): when an hourly bar is missing, did the quote stay put?

For 40 random contracts on disk (seeded), re-reads the hourly bars of the last 170 hours and compares each bar's OPENING
bid and ask with the previous bar's CLOSING bid and ask, separately for bars that follow directly (1 hour apart) and bars
that follow a gap. If "no bar" means "nothing changed", the two must be equal after a gap as often as without one.
Prints counts only; writes out/bar_semantics.json.
"""
import json
import os
import random

import fetch
import pm

fetch.gate()
split = pm.load_split()
recs = [r for r in pm.load("discover", split) + pm.load("confirm", split) if any(pm.quote(r, h) for h in (1, 24, 168))]
random.Random(11).shuffle(recs)
c = {"contracts": 0, "bars": 0, "adjacent_pairs": 0, "adjacent_same": 0, "gap_pairs": 0, "gap_same": 0, "gap_hours_total": 0}
for r in recs[:40]:
    bars = sorted(fetch.candles(r["series"], r["ticker"], r["close_ts"] - 170 * 3600, r["close_ts"]), key=lambda b: b["end_period_ts"])
    c["contracts"] += 1
    c["bars"] += len(bars)
    for a, b in zip(bars, bars[1:]):
        gap = (b["end_period_ts"] - a["end_period_ts"]) // 3600
        same = all(fetch.cents(b.get(side), "open") == fetch.cents(a.get(side), "close") for side in ("yes_bid", "yes_ask"))
        key = "adjacent" if gap == 1 else "gap"
        c[key + "_pairs"] += 1
        c[key + "_same"] += same
        if gap > 1:
            c["gap_hours_total"] += gap
os.makedirs(pm.OUT, exist_ok=True)
with open(os.path.join(pm.OUT, "bar_semantics.json"), "w") as f:
    json.dump(c, f, indent=1)
print(c)
for k in ("adjacent", "gap"):
    if c[k + "_pairs"]:
        print("%s: opening quote equals the previous bar's closing quote in %.1f%% of %d pairs" % (k, 100 * c[k + "_same"] / c[k + "_pairs"], c[k + "_pairs"]))
