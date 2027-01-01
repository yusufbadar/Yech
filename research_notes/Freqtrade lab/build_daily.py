"""Build data set "H": daily candles made from OKX's hourly candles, with dead stretches cut (PLAN.md amendments 2, 3).

    python build_daily.py

Reads user_data/data/okx/*-1h.feather (as downloaded). Writes, in freqtrade's own file format,
user_data/data_h2d/okx/*-1d.feather (built daily candles) and *-1h.feather (the same hourly candles, same start).

Daily candle = UTC day: first open, highest high, lowest low, last close, summed volume. The unfinished first and last
day of each pair are dropped. Then the dead-candle rule: a pair is used only from the day after its LAST run of 7 or more
consecutive dead days (volume zero, or high equal to low).

Prints per pair what was cut and how far the built candles are from OKX's own daily candles on the days both have.
"""
import os
from pathlib import Path

import pandas as pd

HERE = Path(__file__).resolve().parent
# run_locked.py points these two elsewhere through FTLAB_SRC / FTLAB_DST
src = Path(os.environ.get("FTLAB_SRC", HERE / "user_data" / "data" / "okx"))
dst = Path(os.environ.get("FTLAB_DST", HERE / "user_data" / "data_h2d" / "okx"))
dst.mkdir(parents=True, exist_ok=True)
DEAD_RUN = 7


def save(df: pd.DataFrame, path: Path):
    out = df.reset_index()
    out["date"] = out["date"].astype("datetime64[ms, UTC]")
    out.to_feather(path, compression_level=9, compression="lz4")


print(f"{'pair':10s} {'hourly from':11s} {'dead days':>9s} {'used from':10s} {'to':10s} {'days':>5s} | vs OKX daily: "
      f"{'days':>5s} {'median diff':>11s} {'max diff':>9s} {'days>0.5%':>9s}")
for f in sorted(src.glob("*-1h.feather")):
    h = pd.read_feather(f).set_index("date")
    g = h.resample("1D")
    d = g.agg({"open": "first", "high": "max", "low": "min", "close": "last", "volume": "sum"})
    n = g["open"].count()
    d, n = d[n > 0], n[n > 0]
    if n.iloc[0] < 24:
        d, n = d.iloc[1:], n.iloc[1:]
    if n.iloc[-1] < 24:
        d, n = d.iloc[:-1], n.iloc[:-1]
    first_raw = d.index[0]
    dead = (d["volume"] <= 0) | (d["high"] == d["low"])
    run_id = (dead != dead.shift()).cumsum()
    run_len = dead.groupby(run_id).transform("size")
    long_dead = dead & (run_len >= DEAD_RUN)
    if long_dead.any():
        d = d[d.index > long_dead[long_dead].index[-1]]
    h = h[(h.index >= d.index[0]) & (h.index < d.index[-1] + pd.Timedelta(days=1))]
    save(d, dst / f.name.replace("-1h", "-1d"))
    save(h, dst / f.name)
    cmp = ""
    nat = src / f.name.replace("-1h", "-1d")
    if nat.exists():
        o = pd.read_feather(nat).set_index("date")
        j = d.join(o.add_suffix("_n"), how="inner")
        rel = pd.concat([(j[c] / j[c + "_n"] - 1).abs() for c in ["open", "high", "low", "close"]], axis=1).max(axis=1)
        cmp = f"{len(j):5d} {rel.median():11.2e} {rel.max():9.2e} {int((rel > 0.005).sum()):9d}"
    print(f"{f.name.split('-')[0]:10s} {first_raw:%Y-%m-%d}  {int(dead.sum()):9d} {d.index[0]:%Y-%m-%d} {d.index[-1]:%Y-%m-%d} {len(d):5d} |               {cmp}")
