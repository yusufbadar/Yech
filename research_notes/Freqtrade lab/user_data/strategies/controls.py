"""Two deliberately WRONG strategies, used only to see whether freqtrade's lookahead-analysis catches cheating.
Never trade these. Their backtest returns mean nothing."""
from pandas import DataFrame

from freqtrade.strategy import IStrategy


class _Base(IStrategy):
    INTERFACE_VERSION = 3
    timeframe = "1d"
    can_short = False
    minimal_roi = {"0": 1000000}  # no profit target
    stoploss = -0.99
    use_exit_signal = True
    process_only_new_candles = True
    startup_candle_count = 30
    order_types = {"entry": "market", "exit": "market", "stoploss": "market", "stoploss_on_exchange": False}

    def populate_entry_trend(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        dataframe.loc[dataframe["want"] & (dataframe["volume"] > 0), "enter_long"] = 1
        return dataframe

    def populate_exit_trend(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        dataframe.loc[~dataframe["want"], "exit_long"] = 1
        return dataframe


class PeekControl(_Base):
    """Cheat 1: looks at tomorrow's close."""

    def populate_indicators(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        dataframe["tomorrow"] = dataframe["close"].shift(-1)
        dataframe["want"] = dataframe["tomorrow"] > dataframe["close"]
        return dataframe


class WholeSampleControl(_Base):
    """Cheat 2: compares with the average of the whole file, which includes the future."""

    def populate_indicators(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        dataframe["all_time_mean"] = dataframe["close"].mean()
        dataframe["want"] = dataframe["close"] < dataframe["all_time_mean"]
        return dataframe
