## Frozen rules on 20070101 to 20161231

Data mode: dev. Calendar ends 20161230. Days scored: 2518. Markets: 118.

### Rule 2 (SELL): the default bracket for a long swing trade

**Rule 2 on trend entries** (trend entries, identical trades for every row; t = equal-risk difference from the first row, one number per day)

| Exit | Trades | Average trade | Win rate | Won per $1 lost | Worst trade | Days held | Sharpe | Worst drop at equal risk | t vs first row | ETF only | Stocks only | At double cost |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T60: sell after 60 days, no stop | 5036 | 2.47% | 61.9% | 1.87 | -70% | 59.2 | 0.67 | -21.4% | (first row) |  |  |  |
| DEF_c10_G3R: 10% stop checked at the close (sold next open), limit target +30%, no trailing stop, no time exit | 5036 | 5.89% | 55.4% | 2.30 | -27% | 147.8 | 0.70 | -12.9% | +0.24 | +0.02 | +0.59 | +0.35 |
| S_a2_G2R_T250: textbook bracket: 2-ATR stop resting in the market, target at 2R | 5036 | 0.57% | 39.4% | 1.24 | -21% | 19.8 | 0.48 | -19.5% | -1.28 | -1.39 | -1.10 | -1.65 |

**Rule 2 on random entries (placebo)** (random entries, identical trades for every row; t = equal-risk difference from the first row, one number per day)

| Exit | Trades | Average trade | Win rate | Won per $1 lost | Worst trade | Days held | Sharpe | Worst drop at equal risk | t vs first row | ETF only | Stocks only | At double cost |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T20: sell after 20 days, no stop | 140598 | 0.76% | 56.8% | 1.33 | -89% | 19.9 | 0.47 | -34.0% | (first row) |  |  |  |
| DEF_c10_G3R: 10% stop checked at the close (sold next open), limit target +30%, no trailing stop, no time exit | 140598 | 5.29% | 52.2% | 2.05 | -63% | 134.2 | 0.72 | -21.8% | +1.42 | +1.45 | +1.41 | +1.68 |
| S_a2_G2R_T250: textbook bracket: 2-ATR stop resting in the market, target at 2R | 140598 | 0.76% | 39.9% | 1.26 | -90% | 20.3 | 0.48 | -41.8% | +0.05 | -0.01 | +0.04 | +0.05 |

Default bracket against the textbook bracket directly, equal-risk t: trend entries +1.03, random entries +1.05 (positive = the default is better).

**Rule 2** as one account (trend entries, DEF_c10_G3R; one position per market, stake = account / number of markets; all figures over T-bills, after costs)

|  | Return per year | Volatility | Sharpe | Worst drop (compounded) | Days with a position | Average share invested | Return at the volatility of holding the panel | Alpha vs holding the panel (t) | Alpha vs holding SPY (t) |
|---|---|---|---|---|---|---|---|---|---|
| the rule (1389 trades) | 7.29% | 9.29% | 0.78 | -15.9% | 100% | 66% | 15.35% | +3.51% (1.67), beta 0.33 | +4.76% (2.24), beta 0.31 |
| holding every market in the panel equally | 11.37% | 19.58% | 0.58 | -47.8% | 100% | 100% | 11.37% |  |  |
| holding SPY | 8.17% | 20.84% | 0.39 | -56.1% | 100% | 100% |  |  |  |

### Rule 3 (STAY OUT of this exit): the 3-ATR chandelier trailing stop

**Rule 3 on trend entries** (trend entries, identical trades for every row; t = equal-risk difference from the first row, one number per day)

| Exit | Trades | Average trade | Win rate | Won per $1 lost | Worst trade | Days held | Sharpe | Worst drop at equal risk | t vs first row | ETF only | Stocks only | At double cost |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T60: sell after 60 days, no stop | 5036 | 2.47% | 61.9% | 1.87 | -70% | 59.2 | 0.67 | -21.4% | (first row) |  |  |  |
| TR_c3_T250: chandelier trailing stop, 3 x ATR(22) under the highest high | 5036 | 0.40% | 40.8% | 1.21 | -23% | 21.3 | 0.27 | -19.7% | -2.12 | -2.52 | -1.80 | -2.35 |

**Rule 3 on random entries (placebo)** (random entries, identical trades for every row; t = equal-risk difference from the first row, one number per day)

| Exit | Trades | Average trade | Win rate | Won per $1 lost | Worst trade | Days held | Sharpe | Worst drop at equal risk | t vs first row | ETF only | Stocks only | At double cost |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T20: sell after 20 days, no stop | 140598 | 0.76% | 56.8% | 1.33 | -89% | 19.9 | 0.47 | -34.0% | (first row) |  |  |  |
| TR_c3_T250: chandelier trailing stop, 3 x ATR(22) under the highest high | 140598 | 0.56% | 41.5% | 1.24 | -67% | 21.6 | 0.34 | -35.2% | -0.98 | -0.95 | -0.97 | -0.99 |

Predictions written before the locked years were opened: Rule 1 row 1 keeps a positive alpha against holding the panel, and rows 2 and 3 (the stops) have t at or below zero. Rule 2: the default has t near zero against the time exit and above zero against the textbook bracket. Rule 3: t below zero on both entries.
