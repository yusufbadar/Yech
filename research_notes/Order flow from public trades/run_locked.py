"""Run exactly the frozen rules on a range of months. Called by run_locked.sh (which sets OF_UNLOCK=1).

    python3 run_locked.py 2025-08 2026-11            # the sampled months inside the range (every third month)
    python3 run_locked.py 2025-08 2026-11 --every    # every calendar month inside the range
"""
import os
import sys

import numpy as np
import pandas as pd

import build_bars as B
import config as C
import frozen as F
import study as ST


def months_between(a, b, every):
    out = []
    y, m = int(a[:4]), int(a[5:7])
    while f"{y:04d}-{m:02d}" <= b:
        out.append(f"{y:04d}-{m:02d}")
        y, m = y + (m == 12), m % 12 + 1
    if every:
        return out
    sampled = set(C.DISCOVER + C.CONFIRM + C.LOCK)
    return [x for x in out if x in sampled]


def main(a, b, every=False):
    months = months_between(a, b, every)
    if not months:
        raise SystemExit("no months in that range (sampled months are every third month; add --every for all)")
    print("months:", " ".join(months))
    for ym in months:
        for s in C.SYMBOLS:
            print(f"{s} {ym}: {B.one(s, ym)}", flush=True)
    have = [ym for ym in months if all(os.path.exists(C.bar_path(s, ym)) for s in C.SYMBOLS)]
    if not have:
        raise SystemExit("no month could be downloaded")
    hs = ST.typical_half_spread(have)
    half = max(hs.values())
    df, missing = F.run(have, f"{a}..{b}", half)
    os.makedirs(C.RESULTS, exist_ok=True)
    out = os.path.join(C.RESULTS, f"locked_{a}_{b}{'_every' if every else ''}.csv")
    df.to_csv(out, index=False, float_format="%.6g")
    pd.set_option("display.width", 250)
    cheap = 2 * (C.FEE_CHEAP + half)
    print(f"\nmonths used: {' '.join(have)}   missing: {sorted(set(months) - set(have))}")
    print(f"typical half spread {100 * half:.5f}%   cheap round-trip cost {100 * cheap:.3f}%\n")
    print("Claims written down before these months were opened (RESULTS.md, Frozen rules):")
    print("  A. the fade effect is still there: all events, minus normal, positive with t >= 2")
    print("  B. it is still far below cost: gross per trade below the cheap round-trip cost\n")
    for name, Bz, h, side in F.FROZEN:
        rule = f"{name} {Bz}m hold {h}m side {side:+d}"
        r = df[df.rule == rule].set_index("cost")
        ev, one, net = r.loc["all events, minus normal"], r.loc["gross"], r.loc["cheap"]
        A = ev.gross_per_trade > 0 and ev.t_gross >= 2
        Bc = ev.gross_per_trade < cheap and one.gross_per_trade < cheap
        print(f"{rule}")
        print(f"  all events: {int(ev.trades)} events on {int(ev.days)} days, gross minus normal {100 * ev.gross_per_trade:+.4f}% "
              f"per trade, t {ev.t_gross:+.1f}   -> claim A {'HOLDS' if A else 'FAILS'}")
        print(f"  one position at a time: {int(one.trades)} trades, gross {100 * one.gross_per_trade:+.4f}% per trade (t {one.t_gross:+.1f}), "
              f"break-even cost per side {100 * one.gross_per_trade / 2:.4f}%   -> claim B {'HOLDS' if Bc else 'FAILS'}")
        print(f"  after cheap cost: {100 * net.net_per_trade:+.4f}% per trade, {100 * net.win_rate:.0f}% winners, "
              f"sum of log returns per year {100 * net.ret_per_year:+.0f}%, alpha vs holding t {net.alpha_t:+.1f}; "
              f"holding made {100 * net.hold_ret_per_year:+.0f}% a year in these months")
    print(f"\nfull table: {out}")


if __name__ == "__main__":
    args = [x for x in sys.argv[1:] if not x.startswith("--")]
    main(args[0], args[1], "--every" in sys.argv)
