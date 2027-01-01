## Frozen rules on 19990101 to 20061231

Data mode: dev. Calendar ends 20161230. Days scored: 2011. Markets: 118.

### Rule 1 (BUY): washout dip, sell after 5 days, no stop

**Rule 1 and what a stop does to it** (dip entries, identical trades for every row; t = equal-risk difference from the first row, one number per day)

| Exit | Trades | Average trade | Win rate | Won per $1 lost | Worst trade | Days held | Sharpe | Worst drop at equal risk | t vs first row | ETF only | Stocks only | At double cost |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T5: sell at the open 5 days after entry, no stop, no target | 14712 | 0.60% | 55.3% | 1.43 | -42% | 5.0 | 0.78 | -15.8% | (first row) |  |  |  |
| S_a2_T5: same, plus a 2-ATR stop resting in the market | 14712 | 0.53% | 54.4% | 1.37 | -42% | 4.7 | 0.75 | -17.0% | -0.64 | +0.20 | -0.84 | -0.91 |
| S_p5_T5: same, plus a 5% stop resting in the market | 14712 | 0.43% | 52.6% | 1.30 | -42% | 4.6 | 0.65 | -16.3% | -1.63 | -0.82 | -1.66 | -1.99 |

**Rule 1** as one account (dip entries, T5; one position per market, stake = account / number of markets; all figures over T-bills, after costs)

|  | Return per year | Volatility | Sharpe | Worst drop (compounded) | Days with a position | Average share invested | Return at the volatility of holding the panel | Alpha vs holding the panel (t) | Alpha vs holding SPY (t) |
|---|---|---|---|---|---|---|---|---|---|
| the rule (10107 trades) | 7.99% | 10.98% | 0.73 | -19.2% | 30% | 30% | 13.49% | +3.80% (1.22), beta 0.35 | +7.41% (2.31), beta 0.34 |
| holding every market in the panel equally | 11.86% | 18.53% | 0.64 | -36.1% | 100% | 100% | 11.86% |  |  |
| holding SPY | 1.72% | 18.32% | 0.09 | -52.1% | 100% | 100% |  |  |  |

Predictions written before the locked years were opened: Rule 1 row 1 keeps a positive alpha against holding the panel, and rows 2 and 3 (the stops) have t at or below zero. Rule 2: the default has t near zero against the time exit and above zero against the textbook bracket. Rule 3: t below zero on both entries.
