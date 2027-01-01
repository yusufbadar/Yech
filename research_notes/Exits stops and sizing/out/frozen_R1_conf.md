## Frozen rules on 20070101 to 20161231

Data mode: dev. Calendar ends 20161230. Days scored: 2518. Markets: 118.

### Rule 1 (BUY): washout dip, sell after 5 days, no stop

**Rule 1 and what a stop does to it** (dip entries, identical trades for every row; t = equal-risk difference from the first row, one number per day)

| Exit | Trades | Average trade | Win rate | Won per $1 lost | Worst trade | Days held | Sharpe | Worst drop at equal risk | t vs first row | ETF only | Stocks only | At double cost |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T5: sell at the open 5 days after entry, no stop, no target | 26987 | 0.61% | 57.4% | 1.47 | -88% | 5.0 | 0.68 | -13.7% | (first row) |  |  |  |
| S_a2_T5: same, plus a 2-ATR stop resting in the market | 26987 | 0.43% | 55.5% | 1.30 | -49% | 4.6 | 0.58 | -16.3% | -1.24 | -1.04 | -1.33 | -1.49 |
| S_p5_T5: same, plus a 5% stop resting in the market | 26987 | 0.34% | 54.2% | 1.24 | -32% | 4.6 | 0.55 | -20.6% | -0.93 | -0.79 | -0.98 | -1.26 |

**Rule 1** as one account (dip entries, T5; one position per market, stake = account / number of markets; all figures over T-bills, after costs)

|  | Return per year | Volatility | Sharpe | Worst drop (compounded) | Days with a position | Average share invested | Return at the volatility of holding the panel | Alpha vs holding the panel (t) | Alpha vs holding SPY (t) |
|---|---|---|---|---|---|---|---|---|---|
| the rule (18501 trades) | 7.25% | 12.16% | 0.60 | -23.4% | 33% | 33% | 11.67% | +2.51% (0.88), beta 0.42 | +4.03% (1.42), beta 0.39 |
| holding every market in the panel equally | 11.37% | 19.58% | 0.58 | -47.8% | 100% | 100% | 11.37% |  |  |
| holding SPY | 8.17% | 20.84% | 0.39 | -56.1% | 100% | 100% |  |  |  |

Predictions written before the locked years were opened: Rule 1 row 1 keeps a positive alpha against holding the panel, and rows 2 and 3 (the stops) have t at or below zero. Rule 2: the default has t near zero against the time exit and above zero against the textbook bracket. Rule 3: t below zero on both entries.
