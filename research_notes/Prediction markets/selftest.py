#!/usr/bin/env python3
"""Checks the machinery on MADE-UP data. Nothing printed here is a result about any real market.

    python3 selftest.py

1. The lock: the loader must refuse the newest quarter and any record dated inside it.
2. Fair world: prices equal the true chances. No test may pass.
3. Planted bias: contracts quoted at 15 cents or less win 5 cents less often than quoted. The cheap-YES leg must be found.
"""
import json
import os
import random
import shutil
import sys
import tempfile

TMP = tempfile.mkdtemp(prefix="pm_selftest_")
os.environ["PM_DATA"] = os.path.join(TMP, "data")
os.environ["PM_OUT"] = os.path.join(TMP, "out")
os.environ["PM_SPLIT"] = os.path.join(TMP, "split.json")
os.makedirs(os.environ["PM_DATA"])

import pm          # noqa: E402  (must come after the environment is set)
import analyze     # noqa: E402

FEES = {"verified": False, "taker_k": 0.07, "order_size": 100}       # made-up-data run: value is irrelevant to the checks
SPLIT = pm.make_split(pm.ts("2023-01-01T00:00:00Z"))


def make(bias, seed):
    """Daily events for every category: one 6-strike mutually exclusive event and one 4-strike ladder per day.

    Prices follow an exact martingale between snapshots (each step moves a little toward one strike picked with
    chances equal to the current prices), and the winner is drawn from the last prices, so every snapshot is fair.
    `bias` cents are then taken off the true chance of contracts quoted at 15 or less at the last snapshot.
    """
    rng = random.Random(seed)
    recs, tapes = [], []
    hours = sorted(pm.SNAP_HOURS, reverse=True)
    day0, day1 = SPLIT["t0"] // 86400 + 8, SPLIT["lock_start"] // 86400 - 1
    for cat in pm.CATS:
        for day in range(day0, day1):
            close = day * 86400 + 20 * 3600
            # mutually exclusive event
            w = [0.03 + rng.random() ** 3 for _ in range(6)]
            p = [x / sum(w) for x in w]
            path = {}
            for h in hours:
                path[h] = [100 * x for x in p]
                j = rng.choices(range(6), weights=p)[0]
                p = [0.96 * x + (0.04 if i == j else 0.0) for i, x in enumerate(p)]
            last = path[hours[-1]]
            true = [max(0.0, q - bias) if q <= 15 else q for q in last]
            u, acc, win = rng.random() * 100, 0.0, None            # with bias the chances sum to under 100: sometimes no winner
            for i, t in enumerate(true):
                acc += t
                if u < acc:
                    win = i
                    break
            ev = "%s-MX-%d" % (cat, day)
            for i in range(6):
                snaps = {str(h): [round(path[h][i] - 1, 3), round(path[h][i] + 1, 3), 0, 10] for h in hours}
                recs.append({"series": cat.upper(), "cat": cat, "event": ev, "ticker": "%s-%d" % (ev, i), "rank": i,
                             "n_event": 6, "mx": True, "stype": "between", "open_ts": close - 9 * 86400, "close_ts": close,
                             "result": int(i == win), "status": "settled", "vol": 1000, "fee_mult": 1.0, "snaps": snaps})
            # ladder event (not mutually exclusive): four separate fair contracts
            ev = "%s-LD-%d" % (cat, day)
            for i, q in enumerate((0.85, 0.60, 0.35, 0.10)):
                snaps = {}
                for h in hours:
                    snaps[str(h)] = [round(100 * q - 1, 3), round(100 * q + 1, 3), 0, 10]
                    last_q = 100 * q
                    q = 0.96 * q + (0.04 if rng.random() < q else 0.0)
                true = max(0.0, last_q - bias) if last_q <= 15 else last_q
                recs.append({"series": cat.upper(), "cat": cat, "event": ev, "ticker": "%s-%d" % (ev, i), "rank": i,
                             "n_event": 4, "mx": False, "stype": "greater", "open_ts": close - 9 * 86400, "close_ts": close,
                             "result": int(rng.random() * 100 < true), "status": "settled", "vol": 1000, "fee_mult": 1.0, "snaps": snaps})
            if day % 5 == 0:   # a tape with large prints and no reversion on average
                prints, p, t = [], 50.0, close - 86400
                for k in range(60):
                    big = k % 10 == 5
                    d = rng.choice([-1, 1])
                    p = max(2.0, min(98.0, p + d * (4 if big else rng.random())))
                    prints.append([t, round(p, 1), 500 if big else rng.randint(1, 20), d])
                    t += 600
                tapes.append({"cat": cat, "event": "%s-MX-%d" % (cat, day), "ticker": "x", "close_ts": close, "fee_mult": 1.0,
                              "prints": prints, "bars": [[close - 86400 + 3600 * k, 48.0, 52.0] for k in range(1, 25)]})
    return recs, tapes


def write(recs, tapes):
    for name, rows in (("markets_selftest.jsonl", recs), ("trades_selftest.jsonl", tapes)):
        with open(os.path.join(pm.DATA, name), "w") as fh:
            for r in rows:
                fh.write(json.dumps(r) + "\n")


def run_world(bias, seed, runs):
    recs, tapes = make(bias, seed)
    write(recs, tapes)
    d, c = pm.load("discover", SPLIT), pm.load("confirm", SPLIT)
    td, tc = pm.load("discover", SPLIT, kind="trades"), pm.load("confirm", SPLIT, kind="trades")
    return analyze.run(d, c, td, tc, FEES, runs)


def main():
    ok = True
    with open(pm.SPLIT_FILE, "w") as fh:
        json.dump(SPLIT, fh)

    # 1. the lock
    write([], [])
    try:
        pm.load("lock", SPLIT)
        print("FAIL  loader handed out the locked quarter")
        ok = False
    except pm.LockError:
        print("ok    loader refuses the locked quarter when asked for it")
    try:
        os.environ["PM_RUN_LOCKED"] = "1"
        pm.load("lock", SPLIT)             # the environment flag alone must not open it
        print("FAIL  environment flag alone opened the lock")
        ok = False
    except pm.LockError:
        print("ok    the environment flag alone does not open the lock")
    finally:
        os.environ.pop("PM_RUN_LOCKED", None)
    bad = {"ticker": "LOCKED-1", "event": "e", "cat": "fed", "close_ts": SPLIT["lock_start"] + 5, "snaps": {}, "result": 1}
    write([bad], [])
    try:
        pm.load("discover", SPLIT)
        print("FAIL  a locked-quarter record on disk was not noticed")
        ok = False
    except pm.LockError:
        print("ok    loader raises on a locked-quarter record found on disk")

    # 2. fair world
    R = run_world(0.0, 1, 30)
    passed = [t for t, v in R["verdict"].items() if v == "PASS" or v.startswith("real")]
    print(("ok   " if not passed else "FAIL ") + " fair made-up world: %d of %d tests pass (must be 0) %s" % (len(passed), len(R["verdict"]), passed))
    ok &= not passed
    print("      real counts %s, luck %s" % (json.dumps(R["real_counts"]), json.dumps(R["luck"])))

    # 3. planted bias of 5 cents on cheap contracts
    R = run_world(5.0, 2, 30)
    found = [t for t, v in R["verdict"].items() if t.endswith("|L") and (v == "PASS" or v.startswith("real"))]
    wrong = [t for t, v in R["verdict"].items() if not t.endswith("|L") and (v == "PASS" or v.startswith("real"))]
    n_l = sum(1 for t in R["verdict"] if t.endswith("|L"))
    need = int(0.85 * n_l)
    print(("ok   " if len(found) >= need and not wrong else "FAIL ") +
          " planted 5-cent bias: found in %d of %d cheap-YES tests (need %d), %d false passes elsewhere %s" % (len(found), n_l, need, len(wrong), wrong))
    ok &= len(found) >= need and not wrong
    t = "C|weather|24h|L"
    print("      example %s: discover mean %.2f t %.1f, confirm mean %.2f t %.1f, after fee %.2f / %.2f  (planted: up to -5.00)" % (
        t, R["discover"][t]["mean"], R["discover"][t]["t"], R["confirm"][t]["mean"], R["confirm"][t]["t"],
        R["discover"][t]["net"], R["confirm"][t]["net"]))
    analyze.write_outputs(R, pm.OUT, "**MADE-UP DATA, self-test only.**")
    print("      tables written without error to a temporary folder")

    shutil.rmtree(TMP, ignore_errors=True)
    print("SELFTEST " + ("PASSED" if ok else "FAILED") + " (made-up data; says nothing about any real market)")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
