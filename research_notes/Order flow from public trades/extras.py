"""Descriptive extras for the frozen rules (PLAN.md "Descriptive extras"). Not part of the search.

    python3 extras.py
"""
import os

import numpy as np
import pandas as pd

import config as C
import frozen as F
import signals as SG
import study as ST


def month_vol(months):
    v = {}
    for ym in months:
        x = []
        for s in C.SYMBOLS:
            b = ST.load_block(s, ym)
            x.append(np.nanstd(np.diff(np.log(b["c"]))))
        v[ym] = float(np.mean(x))
    return v


def same_bar_move(months, name, B):
    """Mean move of the signal bar itself in the signal's direction: what the chart shows and nobody can trade."""
    xs = []
    for s in C.SYMBOLS:
        for ym in months:
            b = ST.load_block(s, ym)
            sig = SG.build(b, B)[name]
            ev = np.flatnonzero(sig)
            xs.append(sig[ev] * np.log(b["c"][ev] / b["o"][ev - B + 1]))
    x = np.concatenate(xs)
    return float(np.nanmean(x))


def main():
    names = {(n, B) for n, B, _, _ in F.FROZEN}
    PD, PC = ST.Period(C.DISCOVER, names=names), ST.Period(C.CONFIRM, names=names)
    vol = month_vol(C.DISCOVER)
    order = sorted(C.DISCOVER, key=vol.get)
    calm = {C.DISCOVER.index(m) for m in order[:6]}
    rows = []
    for name, B, h, side in F.FROZEN:
        r = {"rule": f"{name} {B}m hold {h}m side {side:+d}"}
        for lab, P in (("disc", PD), ("conf", PC)):
            x, day, s, sy = P.events((name, B), h)
            x = side * x
            r[f"{lab}_gross"], r[f"{lab}_t_day"], r[f"{lab}_n"], _ = ST.ct(x, day)
            r[f"{lab}_t_5day"] = ST.ct(x, day, width=5)[1]
            r[f"{lab}_after_buying"] = float(x[s > 0].mean())      # signal said buy (net buying), rule sells
            r[f"{lab}_after_selling"] = float(x[s < 0].mean())
            xr = side * P.events((name, B), h, raw=True)[0]
            r[f"{lab}_raw"] = float(xr.mean())
            # per month
            blk = np.concatenate([d["blk"][np.flatnonzero(d["sig"][(name, B)])][np.isfinite(d["abn"][h][np.flatnonzero(d["sig"][(name, B)])])]
                                  for d in P.sym.values()])
            pm = pd.Series(x).groupby(blk).mean()
            r[f"{lab}_months_positive"] = f"{int((pm > 0).sum())}/{len(pm)}"
            if lab == "disc":
                r["disc_calm_half"] = float(x[np.isin(blk, list(calm))].mean())
                r["disc_wild_half"] = float(x[~np.isin(blk, list(calm))].mean())
            # spread in the entry minute (mean flip size / 2) against the typical minute
            sp = np.concatenate([d["sp_next"][np.flatnonzero(d["sig"][(name, B)])] for d in P.sym.values()])
            allsp = np.concatenate([d["sp_next"] for d in P.sym.values()])
            r[f"{lab}_half_spread_at_entry"] = float(np.nanmean(sp) / 2)
            r[f"{lab}_half_spread_all_minutes"] = float(np.nanmean(allsp) / 2)
        r["disc_same_bar_move_with_signal"] = same_bar_move(C.DISCOVER, name, B)
        rows.append(r)
    df = pd.DataFrame(rows).set_index("rule").T
    df.to_csv(os.path.join(C.RESULTS, "extras.csv"), float_format="%.6g")
    pd.set_option("display.width", 250)
    print(df.to_string())
    print("calm months:", order[:6], "wild months:", order[6:])
    # the same-bar peek for the folklore signals
    out = {f"{n} {B}m": same_bar_move(C.DISCOVER, n, B) for n in ("delta|k=2.0", "burst|k=2.0", "large|q=0.5", "count|k=2.0") for B in (1, 5)}
    pd.Series(out).to_csv(os.path.join(C.RESULTS, "same_bar_peek.csv"), header=["mean move of the signal bar itself, signal direction"],
                          float_format="%.6g")
    print(pd.Series(out))


if __name__ == "__main__":
    main()
