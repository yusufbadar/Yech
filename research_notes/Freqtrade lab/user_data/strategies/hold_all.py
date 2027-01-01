"""Benchmark: buy every pair on its first tradable candle and never sell."""
from pandas import DataFrame

from freqtrade.strategy import IStrategy

import lab_common as lab


class HoldAll(IStrategy):
    INTERFACE_VERSION = 3
    timeframe = "1d"
    can_short = False
    minimal_roi = {"0": 1000000}  # no profit target
    stoploss = -0.99
    use_exit_signal = False
    process_only_new_candles = True
    startup_candle_count = lab.STARTUP  # 200 next to (a) and (c), 30 next to (b) and (d): same first day as the rule
    order_types = {"entry": "market", "exit": "market", "stoploss": "market", "stoploss_on_exchange": False}

    def populate_indicators(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        return dataframe

    def populate_entry_trend(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        dataframe.loc[dataframe["volume"] > 0, "enter_long"] = 1
        return dataframe

    def populate_exit_trend(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        return dataframe
