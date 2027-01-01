"""(a) Hold a pair while its daily close is above its 200-day simple average."""
from pandas import DataFrame

import talib.abstract as ta
from freqtrade.strategy import IStrategy

import lab_common as lab


class TrendSma(IStrategy):
    INTERFACE_VERSION = 3
    timeframe = "1d"
    can_short = False
    minimal_roi = {"0": 1000000}   # no profit target (a +100,000,000% target is never reached)
    stoploss = -0.99           # no stop-loss
    use_exit_signal = True
    process_only_new_candles = True
    startup_candle_count = 200
    order_types = {"entry": "market", "exit": "market", "stoploss": "market", "stoploss_on_exchange": False}

    def populate_indicators(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        dataframe["sma"] = ta.SMA(dataframe, timeperiod=lab.SMA)
        dataframe["want"] = lab.adjust(dataframe["close"] > dataframe["sma"])
        return dataframe

    def populate_entry_trend(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        dataframe.loc[dataframe["want"] & (dataframe["volume"] > 0), "enter_long"] = 1
        return dataframe

    def populate_exit_trend(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        dataframe.loc[~dataframe["want"], "exit_long"] = 1
        return dataframe
