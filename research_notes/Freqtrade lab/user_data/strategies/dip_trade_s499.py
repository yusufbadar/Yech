"""Copy of rule (b) under its own name, so that `freqtrade hyperopt` saves its tuned settings for this run
in dip_trade_s499.json (next to this file) without touching the untuned DipTrade. See run_hyperopt.sh."""
from dip_trade import DipTrade


class DipTradeS499(DipTrade):
    pass
