"""(b) Dip trade: buy a close in the bottom 20% of the day's range with 2-day RSI under 20;
sell after the first close above the prior day's high.

The three entry settings are freqtrade hyperopt parameters, so `freqtrade hyperopt` can tune them.
"""
from pandas import DataFrame

import talib.abstract as ta
from freqtrade.strategy import DecimalParameter, IntParameter, IStrategy

import lab_common as lab


class DipTrade(IStrategy):
    INTERFACE_VERSION = 3
    timeframe = "1d"
    can_short = False
    minimal_roi = {"0": 1000000}   # no profit target (a +100,000,000% target is never reached)
    stoploss = -0.99           # no stop-loss
    use_exit_signal = True
    process_only_new_candles = True
    startup_candle_count = lab.SHORT_STARTUP
    order_types = {"entry": "market", "exit": "market", "stoploss": "market", "stoploss_on_exchange": False}

    buy_range = DecimalParameter(0.05, 0.50, decimals=2, default=lab.RANGE, space="buy")
    buy_rsi_len = IntParameter(2, 6, default=lab.RSILEN, space="buy")
    buy_rsi = IntParameter(5, 40, default=int(lab.RSI), space="buy")

    def populate_indicators(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        dataframe["range_pos"] = lab.range_pos(dataframe)
        for n in range(2, 7):
            dataframe[f"rsi_{n}"] = ta.RSI(dataframe, timeperiod=n)
        dataframe["prior_high"] = dataframe["high"].shift(1)
        return dataframe

    def populate_entry_trend(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        sig = (dataframe["range_pos"] < self.buy_range.value) & (
            dataframe[f"rsi_{self.buy_rsi_len.value}"] < self.buy_rsi.value
        )
        dataframe.loc[lab.adjust(sig) & (dataframe["volume"] > 0), "enter_long"] = 1
        return dataframe

    def populate_exit_trend(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        sig = dataframe["close"] > dataframe["prior_high"]
        dataframe.loc[lab.adjust(sig), "exit_long"] = 1
        return dataframe
