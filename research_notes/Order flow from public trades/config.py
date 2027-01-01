"""Shared settings. Everything here was fixed in PLAN.md before the first test."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.environ.get("OF_DATA", os.path.join(HERE, "data"))          # never committed (.gitignore: data/)
RESULTS = os.path.join(HERE, "results")

SYMBOLS = ["BTCUSDT", "ETHUSDT"]
URL = "https://data.binance.vision/data/futures/um/monthly/aggTrades/{sym}/{sym}-aggTrades-{ym}.zip"
KLINE_URL = "https://data.binance.vision/data/futures/um/monthly/klines/{sym}/1m/{sym}-1m-{ym}.zip"

DISCOVER = ["2021-02", "2021-05", "2021-08", "2021-11", "2022-02", "2022-05",
            "2022-08", "2022-11", "2023-02", "2023-05", "2023-08", "2023-11"]
CONFIRM = ["2024-02", "2024-05", "2024-08", "2024-11", "2025-02", "2025-05"]
LOCK = ["2025-08", "2025-11", "2026-02", "2026-05", "2026-08", "2026-11"]
LOCK_FROM = "2025-06"            # any month from here on is locked, sampled or not

HORIZONS = [1, 5, 15, 60, 240]   # minutes
BAR_SIZES = [1, 5]               # minutes
PROFILE_BIN = 0.0005             # volume-profile bin, as a share of price (log)
VA_LEVELS = [60, 70, 80]         # value-area percentages
LARGE_PCT = 99.0                 # large order = at or above this percentile of yesterday's orders
FLIP_MS = 100                    # spread estimate: side flips at most this many ms apart
BAD_BEFORE, BAD_AFTER = 5, 60    # minutes dropped around a bad minute
TOD_SLOT = 15                    # minutes per time-of-day slot for the normal return

FEE_CHEAP, FEE_STD, FEE_DOUBLE = 0.0005, 0.0010, 0.0020   # taker fee per side
T_DISC, T_CONF, T_NEIGH = 4.0, 2.0, 2.0
SLIDES = [7, 11, 17, 23, 31, 41, 53, 61, 73, 89]          # days, each used forward and backward


def is_locked(ym):
    return ym >= LOCK_FROM


def bar_path(sym, ym):
    return os.path.join(DATA, "bars", f"{sym}-{ym}.npz")
