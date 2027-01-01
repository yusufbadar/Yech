## Frozen rules on 19940101 to 20061231

Data mode: dev. Calendar ends 20161230. Days scored: 3274. Markets: 118.

### Rule 2 (SELL): the default bracket for a long swing trade

**Rule 2 on trend entries** (trend entries, identical trades for every row; t = equal-risk difference from the first row, one number per day)

| Exit | Trades | Average trade | Win rate | Won per $1 lost | Worst trade | Days held | Sharpe | Worst drop at equal risk | t vs first row | ETF only | Stocks only | At double cost |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T60: sell after 60 days, no stop | 4297 | 4.12% | 62.8% | 2.23 | -68% | 60.0 | 0.86 | -22.6% | (first row) |  |  |  |
| DEF_c10_G3R: 10% stop checked at the close (sold next open), limit target +30%, no trailing stop, no time exit | 4297 | 7.97% | 54.8% | 2.60 | -31% | 124.3 | 0.95 | -23.5% | +0.74 | +0.30 | +0.99 | +0.82 |
| S_a2_G2R_T250: textbook bracket: 2-ATR stop resting in the market, target at 2R | 4297 | 0.71% | 39.9% | 1.23 | -17% | 19.3 | 0.42 | -53.6% | -3.17 | -1.73 | -3.05 | -3.59 |

**Rule 2 on random entries (placebo)** (random entries, identical trades for every row; t = equal-risk difference from the first row, one number per day)

| Exit | Trades | Average trade | Win rate | Won per $1 lost | Worst trade | Days held | Sharpe | Worst drop at equal risk | t vs first row | ETF only | Stocks only | At double cost |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T20: sell after 20 days, no stop | 120831 | 1.39% | 57.2% | 1.52 | -65% | 20.0 | 0.86 | -25.6% | (first row) |  |  |  |
| DEF_c10_G3R: 10% stop checked at the close (sold next open), limit target +30%, no trailing stop, no time exit | 120831 | 7.19% | 52.2% | 2.33 | -49% | 114.0 | 0.96 | -30.3% | +0.79 | +1.00 | +0.89 | +1.18 |
| S_a2_G2R_T250: textbook bracket: 2-ATR stop resting in the market, target at 2R | 120831 | 0.94% | 40.2% | 1.26 | -47% | 20.3 | 0.56 | -41.7% | -3.33 | -2.02 | -3.26 | -3.38 |

Default bracket against the textbook bracket directly, equal-risk t: trend entries +3.13, random entries +2.65 (positive = the default is better).

**Rule 2** as one account (trend entries, DEF_c10_G3R; one position per market, stake = account / number of markets; all figures over T-bills, after costs)

|  | Return per year | Volatility | Sharpe | Worst drop (compounded) | Days with a position | Average share invested | Return at the volatility of holding the panel | Alpha vs holding the panel (t) | Alpha vs holding SPY (t) |
|---|---|---|---|---|---|---|---|---|---|
| the rule (1546 trades) | 7.29% | 9.23% | 0.79 | -27.1% | 100% | 62% | 13.98% | -0.09% (-0.07), beta 0.43 | +3.99% (2.54), beta 0.42 |
| holding every market in the panel equally | 17.15% | 17.68% | 0.97 | -36.1% | 100% | 100% | 17.15% |  |  |
| holding SPY | 7.89% | 17.40% | 0.45 | -52.1% | 100% | 100% |  |  |  |

### Rule 3 (STAY OUT of this exit): the 3-ATR chandelier trailing stop

**Rule 3 on trend entries** (trend entries, identical trades for every row; t = equal-risk difference from the first row, one number per day)

| Exit | Trades | Average trade | Win rate | Won per $1 lost | Worst trade | Days held | Sharpe | Worst drop at equal risk | t vs first row | ETF only | Stocks only | At double cost |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T60: sell after 60 days, no stop | 4297 | 4.12% | 62.8% | 2.23 | -68% | 60.0 | 0.86 | -22.6% | (first row) |  |  |  |
| TR_c3_T250: chandelier trailing stop, 3 x ATR(22) under the highest high | 4297 | 0.32% | 41.6% | 1.13 | -19% | 19.8 | 0.06 | -50.8% | -5.02 | -2.60 | -4.92 | -5.30 |

**Rule 3 on random entries (placebo)** (random entries, identical trades for every row; t = equal-risk difference from the first row, one number per day)

| Exit | Trades | Average trade | Win rate | Won per $1 lost | Worst trade | Days held | Sharpe | Worst drop at equal risk | t vs first row | ETF only | Stocks only | At double cost |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T20: sell after 20 days, no stop | 120831 | 1.39% | 57.2% | 1.52 | -65% | 20.0 | 0.86 | -25.6% | (first row) |  |  |  |
| TR_c3_T250: chandelier trailing stop, 3 x ATR(22) under the highest high | 120831 | 0.72% | 42.1% | 1.26 | -48% | 21.2 | 0.37 | -43.8% | -4.31 | -1.64 | -4.56 | -4.31 |

Predictions written before the locked years were opened: Rule 1 row 1 keeps a positive alpha against holding the panel, and rows 2 and 3 (the stops) have t at or below zero. Rule 2: the default has t near zero against the time exit and above zero against the textbook bracket. Rule 3: t below zero on both entries.
