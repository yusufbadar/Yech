"""Independent check of freqtrade's backtester: rebuild the trade lists of rules (a) and (b) with plain pandas
(no freqtrade code, only TA-Lib's RSI) and compare them, trade by trade, with what freqtrade exported.

    python verify_trades.py        # CONFIRM period, set H, fee 0.1%

Rule of the game being checked: a signal on the candle that just closed is traded at the next candle's open.
"""
import json
import zipfile
from pathlib import Path

import pandas as pd
import talib

HERE = Path(__file__).resolve().parent
PAIRS = json.loads((HERE / "universe.json").read_text())["pairs"]
START, END = pd.Timestamp("2021-01-01", tz="UTC"), pd.Timestamp("2023-12-31", tz="UTC")


def candles(pair):
    return pd.read_feather(HERE / "user_data" / "data_h2d" / "okx" / f"{pair.replace('/', '_')}-1d.feather")


def simulate(df, enter, exit_):
    """enter/exit_: true/false per candle. Returns [(open_date, open_price, close_date, close_price)]."""
    m = (df["date"] >= START) & (df["date"] <= END)
    d, en, ex = df[m].reset_index(drop=True), enter[m].to_numpy(), exit_[m].to_numpy()
    trades, pos = [], None
    for i in range(1, len(d)):
        e, x = bool(en[i - 1]), bool(ex[i - 1])
        if pos is not None and x and not e:
            trades.append((pos[0], pos[1], d["date"][i], d["open"][i]))
            pos = None
        elif pos is None and e and not x:
            pos = (d["date"][i], d["open"][i])
    if pos is not None:  # freqtrade force-closes what is still open at the last candle's open
        trades.append((pos[0], pos[1], d["date"].iloc[-1], d["open"].iloc[-1]))
    return trades


def mine(rule):
    out = set()
    for p in PAIRS:
        df = candles(p)
        if rule == "a":
            want = df["close"] > df["close"].rolling(200).mean()
            tr = simulate(df, want, ~want)
        else:
            span = (df["high"] - df["low"]).where(df["high"] > df["low"])
            enter = ((df["close"] - df["low"]) / span < 0.20) & (pd.Series(talib.RSI(df["close"].to_numpy(), 2)) < 20)
            tr = simulate(df, enter, df["close"] > df["high"].shift(1))
        out |= {(p, str(a)[:10], round(float(b), 10), str(c)[:10], round(float(e), 10)) for a, b, c, e in tr}
    return out


def theirs(run_id):
    z = sorted((HERE / "user_data" / "backtest_results" / run_id).glob("*.zip"))[-1]
    with zipfile.ZipFile(z) as zf:
        name = [n for n in zf.namelist() if n.endswith(".json") and "config" not in n][0]
        trades = list(json.loads(zf.read(name))["strategy"].values())[0]["trades"]
    return {(t["pair"], t["open_date"][:10], round(t["open_rate"], 10), t["close_date"][:10], round(t["close_rate"], 10)) for t in trades}


for rule, run_id in [("a", "H_main_a_C_f10"), ("b", "H_main_b_C_f10")]:
    a, b = mine(rule), theirs(run_id)
    print(f"rule ({rule}): pandas {len(a)} trades, freqtrade {len(b)} trades, identical (pair, dates, prices): {len(a & b)}, "
          f"only pandas: {len(a - b)}, only freqtrade: {len(b - a)}")
    for t in sorted(a - b)[:3]:
        print("   only pandas   ", t)
    for t in sorted(b - a)[:3]:
        print("   only freqtrade", t)
