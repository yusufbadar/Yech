#!/usr/bin/env python3
"""COORDINATOR ONLY. Opens the locked quarter once and runs exactly the frozen rules on a date range.

    python3 run_locked.py 2025-08-16 2026-12-31        # dates are UTC, start inclusive, end exclusive

The research session that wrote this never ran it. It downloads the contracts that close inside the range into
./data_locked (never committed), runs the frozen rules listed in frozen_rules.json with the same code and settings as
the open periods (analyze.evaluate), and prints one line per rule. Every planned test is also written to
out_locked/locked_results.json for information.
"""
import json
import os
import sys

import pm


def main():
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    start, end = (pm.ts(d + "T00:00:00Z") for d in sys.argv[1:3])
    os.environ["PM_RUN_LOCKED"] = "1"
    pm.DATA = os.path.join(pm.HERE, "data_locked")
    pm.OUT = os.path.join(pm.HERE, "out_locked")
    os.makedirs(pm.DATA, exist_ok=True)
    os.makedirs(pm.OUT, exist_ok=True)
    import analyze
    import fetch
    fetch.gate()
    fetch.download(windows=[("range", start, end)], out_dir=pm.DATA, hours=12.0)
    recs = [r for r in pm._records("markets_*.jsonl") if start <= r["close_ts"] < end]
    fetch.trades(out_dir=pm.DATA, groups={"range": recs})
    tapes = [t for t in pm._records("trades_*.jsonl") if start <= t["close_ts"] < end]
    fees = pm.load_fees()
    res = analyze.evaluate(recs, tapes, fees)
    for r in res.values():
        r.pop("dayvals", None)
    with open(os.path.join(pm.OUT, "locked_results.json"), "w") as f:
        json.dump({"range": sys.argv[1:3], "contracts": len(recs), "results": res, "fees": fees}, f, indent=1, default=float)

    with open(os.path.join(pm.HERE, "frozen_rules.json")) as f:
        frozen = json.load(f)
    print(analyze.banner_for(fees))
    print("range %s to %s: %d contracts, %d events" % (sys.argv[1], sys.argv[2], len(recs), len(analyze.by_event(recs))))
    if not frozen["rules"]:
        print("No rule was frozen (%s)" % frozen["note"])
    for rule in frozen["rules"]:
        x = res[rule["id"]]
        if rule["id"].startswith("S1"):
            side = x[rule["side"]]
            share = side["share_pos"]
            print("%-22s %s: above zero after fee in %s of %d events -> %s" % (
                rule["id"], rule["signal"], analyze.pct(share), side["n"],
                "STAY OUT HOLDS (under %.0f%%)" % (100 * analyze.S1_MIN_SHARE) if share is None or share < analyze.S1_MIN_SHARE
                else "STAY OUT CONTRADICTED (%.0f%% or more)" % (100 * analyze.S1_MIN_SHARE)))
            continue
        same = analyze.sign(x["mean"]) == rule["expected_sign"]
        edge = bool(same and (x.get("net") or -1) > 0 and x["t"] is not None and abs(x["t"]) >= 2)
        if rule.get("kind") == "stay_out":       # the frozen statement is "there is no edge here"
            word = "STAY OUT CONTRADICTED (an edge shows up)" if edge else "STAY OUT HOLDS (no edge)"
        else:
            word = "HOLDS" if edge else "DOES NOT HOLD"
        print("%-22s %s: mean %s cents, t %s, %d days, after fee %s, at double fee %s -> %s" % (
            rule["id"], rule["signal"], analyze.f(x["mean"]), analyze.f(x["t"]), x["days"], analyze.f(x.get("net")),
            analyze.f(x.get("net2")), word))

if __name__ == "__main__":
    main()
