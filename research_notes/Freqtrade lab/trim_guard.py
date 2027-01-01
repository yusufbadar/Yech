"""Move freshly downloaded candle files from a memory folder to disk, cutting everything from LOCK_FROM onward.

Only the date column is inspected. No price is printed. Usage:
    python trim_guard.py <src_dir> <dst_dir> [lock_from=2024-01-01]
Prints per file: first date, last date kept, rows kept, rows dropped.
"""
import sys
from pathlib import Path

import pandas as pd

src, dst = Path(sys.argv[1]), Path(sys.argv[2])
lock = pd.Timestamp(sys.argv[3] if len(sys.argv) > 3 else "2024-01-01", tz="UTC")
dst.mkdir(parents=True, exist_ok=True)
tot_drop = 0
for f in sorted(src.glob("*.feather")):
    df = pd.read_feather(f)
    keep = df[df["date"] < lock].reset_index(drop=True)
    drop = len(df) - len(keep)
    tot_drop += drop
    if len(keep):
        keep.to_feather(dst / f.name, compression_level=9, compression="lz4")
        print(f"{f.name:28s} {keep['date'].iloc[0]:%Y-%m-%d %H:%M} -> {keep['date'].iloc[-1]:%Y-%m-%d %H:%M}  kept {len(keep):6d}  dropped {drop}")
    else:
        print(f"{f.name:28s} empty after trim (dropped {drop})")
print(f"TOTAL rows dropped as locked: {tot_drop}")
