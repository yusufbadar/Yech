"""Shared pieces for the lab strategies (a)-(d). Not a strategy itself.

Settings can be changed from the command line through environment variables, so the strategy files never
need editing for the neighbour, one-bar-late and luck-check runs:

    FTLAB_SMA     length of the long average, days            (default 200)
    FTLAB_RANGE   "bottom of the day's range" cut, 0..1        (default 0.20)
    FTLAB_RSILEN  RSI length, days                            (default 2)
    FTLAB_RSI     RSI level                                   (default 20)
    FTLAB_SHARE   share of pairs needed for a washout day     (default 0.70)
    FTLAB_HOLD    days a washout trade is held                (default 3)
    FTLAB_LATE    delay every signal by this many candles     (default 0)
    FTLAB_STARTUP warm-up candles of the HoldAll benchmark   (default 200; 30 for the benchmark of b and d)
    FTLAB_SLIDE   luck check: slide every signal this many candles forward, wrapping round (default 0)

Always run backtests with --cache none when using these, because freqtrade's result cache cannot see them.
"""
import json
import os
from pathlib import Path

import numpy as np
import pandas as pd
import talib.abstract as ta

SMA = int(os.environ.get("FTLAB_SMA", 200))
RANGE = float(os.environ.get("FTLAB_RANGE", 0.20))
RSILEN = int(os.environ.get("FTLAB_RSILEN", 2))
RSI = float(os.environ.get("FTLAB_RSI", 20))
SHARE = float(os.environ.get("FTLAB_SHARE", 0.70))
HOLD = int(os.environ.get("FTLAB_HOLD", 3))
LATE = int(os.environ.get("FTLAB_LATE", 0))
SLIDE = int(os.environ.get("FTLAB_SLIDE", 0))
STARTUP = int(os.environ.get("FTLAB_STARTUP", 200))
SHORT_STARTUP = 30  # warm-up of (b) and (d), which need only a few days of history
MIN_PAIRS = 5  # a washout day needs at least this many pairs with a candle

_uni = Path(os.environ.get("FTLAB_UNIVERSE", Path(__file__).resolve().parents[2] / "universe.json"))
UNIVERSE = json.loads(_uni.read_text())["pairs"] if _uni.exists() else []


def range_pos(df: pd.DataFrame) -> pd.Series:
    """Where the close sits in the candle's range: 0 = at the low, 1 = at the high. NaN if high == low."""
    span = (df["high"] - df["low"]).replace(0, np.nan)
    return (df["close"] - df["low"]) / span


def dip_entry(df: pd.DataFrame, cut: float = RANGE, rsi_len: int = RSILEN, rsi_level: float = RSI) -> pd.Series:
    return (range_pos(df) < cut) & (ta.RSI(df, timeperiod=rsi_len) < rsi_level)


def dip_exit(df: pd.DataFrame) -> pd.Series:
    return df["close"] > df["high"].shift(1)


def dip_state(df: pd.DataFrame) -> pd.Series:
    """True while a dip trade would be on: switched on by dip_entry, off by dip_exit (exit wins a tie)."""
    ev = pd.Series(np.nan, index=df.index)
    ev[dip_entry(df)] = 1.0
    ev[dip_exit(df)] = 0.0
    return ev.ffill().fillna(0.0) > 0


def adjust(sig: pd.Series) -> pd.Series:
    """Apply the one-bar-late delay and the luck-check slide to a true/false signal."""
    s = sig.fillna(False).astype(bool)
    if LATE:
        s = s.shift(LATE, fill_value=False)
    if SLIDE:
        s = pd.Series(np.roll(s.to_numpy(), SLIDE), index=s.index)
    return s
