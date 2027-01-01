"""(d) Market-wide washout: on a day when at least 70% of the pairs close in the bottom 20% of their own
range, buy the pair at the next open and hold it 3 days. A new washout day restarts the 3 days.

The breadth count always uses the fixed list in universe.json, whatever pairs are being traded, so the
signal is the same when freqtrade tests one pair alone (which lookahead-analysis does).
"""
import pandas as pd
from pandas import DataFrame

from freqtrade.strategy import IStrategy

import lab_common as lab


class Washout(IStrategy):
    INTERFACE_VERSION = 3
    timeframe = "1d"
    can_short = False
    minimal_roi = {"0": 1000000}  # no profit target
    stoploss = -0.99
    use_exit_signal = True
    process_only_new_candles = True
    startup_candle_count = lab.SHORT_STARTUP
    order_types = {"entry": "market", "exit": "market", "stoploss": "market", "stoploss_on_exchange": False}

    def informative_pairs(self):
        return [(p, self.timeframe) for p in lab.UNIVERSE]

    def populate_indicators(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        low_count = pd.Series(0.0, index=dataframe["date"])
        have = pd.Series(0.0, index=dataframe["date"])
        for p in lab.UNIVERSE:
            inf = self.dp.get_pair_dataframe(pair=p, timeframe=self.timeframe)
            if inf is None or inf.empty:
                continue
            pos = pd.Series(lab.range_pos(inf).to_numpy(), index=inf["date"]).reindex(dataframe["date"])
            have = have + pos.notna().astype(float)
            low_count = low_count + (pos < lab.RANGE).astype(float)
        share = (low_count / have.where(have > 0)).to_numpy()
        dataframe["pairs_seen"] = have.to_numpy()
        dataframe["share_low"] = share
        washout = (dataframe["share_low"] >= lab.SHARE) & (dataframe["pairs_seen"] >= lab.MIN_PAIRS)
        dataframe["washout"] = washout
        # in the market while a washout day is among the last HOLD candles
        recent = washout.astype(int).rolling(lab.HOLD, min_periods=1).max() > 0
        dataframe["want"] = lab.adjust(recent)
        return dataframe

    def populate_entry_trend(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        dataframe.loc[dataframe["want"] & (dataframe["volume"] > 0), "enter_long"] = 1
        return dataframe

    def populate_exit_trend(self, dataframe: DataFrame, metadata: dict) -> DataFrame:
        dataframe.loc[~dataframe["want"], "exit_long"] = 1
        return dataframe
