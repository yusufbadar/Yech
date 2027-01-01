"""Universe rule from PLAN.md (amendment 1). Reads trimmed daily candle files and prints the 12 pairs.

    python pick_universe.py <dir_with_1d_feather_files> [--write]

BTC and ETH, plus the 10 other USDT pairs with the largest traded value (close x volume) over 2020-01-01..2020-03-31
among pairs with daily candles from 2020-01-01 or earlier and through 2023-12-30, stablecoins removed.
Only dates and 2020-Q1 volumes are read. --write saves universe.json.
"""
import json
import sys
from pathlib import Path

import pandas as pd

STABLE = {"USDC", "TUSD", "DAI", "PAX", "USDP", "USDK", "FDUSD", "BUSD", "USDD", "PYUSD", "EURT", "EURC", "USDE", "USDG"}
src = Path(sys.argv[1])
rows = []
for f in sorted(src.glob("*_USDT-1d.feather")):
    base = f.name.split("_")[0]
    df = pd.read_feather(f, columns=["date", "close", "volume"])
    if df.empty or base in STABLE:
        continue
    first, last = df["date"].iloc[0], df["date"].iloc[-1]
    if first > pd.Timestamp("2020-01-01", tz="UTC") or last < pd.Timestamp("2023-12-30", tz="UTC"):
        continue
    w = df[(df["date"] >= "2020-01-01") & (df["date"] <= "2020-03-31")]
    rows.append((base, str(first.date()), str(last.date()), len(df), float((w["close"] * w["volume"]).sum())))
t = pd.DataFrame(rows, columns=["base", "first_candle", "last_candle", "candles", "traded_value_2020Q1_usdt"]).sort_values(
    "traded_value_2020Q1_usdt", ascending=False).reset_index(drop=True)
print(f"candidates (candles from 2020-01-01 or earlier, through 2023-12-30, no stablecoins): {len(t)}")
print(t.head(20).to_string(formatters={"traded_value_2020Q1_usdt": "{:,.0f}".format}))
picked = ["BTC", "ETH"] + [b for b in t["base"] if b not in ("BTC", "ETH")][:10]
pairs = [f"{b}/USDT" for b in picked]
print("UNIVERSE:", " ".join(pairs))
if "--write" in sys.argv:
    Path(__file__).with_name("universe.json").write_text(json.dumps({"exchange": "okx", "pairs": pairs,
        "rule": "PLAN.md amendment 1", "ranking": t.head(20).to_dict("records")}, indent=1))
