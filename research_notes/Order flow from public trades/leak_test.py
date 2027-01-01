"""Peek test. Rebuild every signal on data cut off at random minutes; the rebuilt values must equal the
full-data values for every bar that had already closed. Any mismatch means a signal looks ahead.

    python3 leak_test.py            # all DISCOVER + CONFIRM months, 6 cuts each
"""
import json
import os
import sys

import numpy as np

import config as C
import signals as SG
import study as ST


def check_block(b, rng, cuts=6, tail=4000):
    n = len(b["o"])
    full = {B: SG.build(b, B, mask=False) for B in C.BAR_SIZES}
    bad, compared = 0, 0
    worst = {}
    for T in rng.integers(3000, n, cuts):
        bt = {k: (v[:T] if len(v) == n else v) for k, v in b.items()}
        for B in C.BAR_SIZES:
            part = SG.build(bt, B, mask=False)
            end = (T // B) * B
            a = max(end - tail, 0)
            for name, arr in part.items():
                d = int(np.count_nonzero(arr[a:end] != full[B][name][a:end]))
                compared += end - a
                if d:
                    bad += d
                    worst[f"{name}|{B}m"] = worst.get(f"{name}|{B}m", 0) + d
    return bad, compared, worst


def main(months):
    rng = np.random.default_rng(7)
    tot_bad = tot_cmp = 0
    worst = {}
    for s in C.SYMBOLS:
        for ym in months:
            b = ST.load_block(s, ym)
            if b is None:
                continue
            bad, cmp_, w = check_block(b, rng)
            tot_bad += bad
            tot_cmp += cmp_
            for k, v in w.items():
                worst[k] = worst.get(k, 0) + v
    print(f"PEEK TEST: {tot_bad} mismatches in {tot_cmp} compared signal values" + (f"  {worst}" if worst else ""))
    os.makedirs(C.RESULTS, exist_ok=True)
    json.dump({"mismatches": int(tot_bad), "compared": int(tot_cmp), "by_signal": worst},
              open(os.path.join(C.RESULTS, "leak_test.json"), "w"), indent=1)
    return tot_bad


if __name__ == "__main__":
    months = sys.argv[1:] or (C.DISCOVER + C.CONFIRM)
    sys.exit(1 if main(months) else 0)
