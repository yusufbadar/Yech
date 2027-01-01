# Frozen rules on 20080101 to 20161231 (data set: dev; last bar loaded: 20161230)

## R1  STAY OUT. Stocks. Open at least 3 volatilities below the previous close -> out from that close to the next close.
(Expected from 2000-2016: about -0.45% the next day against normal.)

| measurement | trades | signal days | against own normal % | t | against group basket % | t | raw % |
|---|---|---|---|---|---|---|---|
| R1 as frozen: gap-day close to next close | 571 | 345 | -0.44 | -2.8 | -0.46 | -3.7 | -0.38 |
| one bar late: next open to next close | 560 | 340 | -0.23 | -1.6 | -0.20 | -1.7 | -0.20 |
| neighbour: 2 days | 571 | 345 | -0.51 | -2.3 | -0.57 | -3.2 | -0.39 |
| neighbour: threshold 2.5 | 798 | 458 | -0.38 | -3.0 | -0.39 | -3.6 | -0.32 |
| neighbour: threshold 4 | 293 | 198 | -0.74 | -3.3 | -0.74 | -3.5 | -0.68 |

Traded: every stock held equally, except out for that one day.

| rule | return %/yr | volatility | Sharpe | worst drop % | time invested % | alpha %/yr | alpha t | beta | return at holding's risk %/yr | signals |
|---|---|---|---|---|---|---|---|---|---|---|
| hold the whole group equally | 14.05 | 22.57 | 0.685 | -47.2 | 100 | 0 | NaN | 1 | 15.7 | 0 |
| R1, normal cost | 14.39 | 22.44 | 0.701 | -46.8 | 99.7 | 0.37 | 1.4 | 0.99 | 16.06 | 571 |
| R1, double cost | 14.3 | 22.44 | 0.697 | -46.9 | 99.7 | 0.28 | 1.08 | 0.99 | 15.97 | 571 |
| R1, no cost (a buyer who waits a day) | 14.49 | 22.44 | 0.705 | -46.8 | 99.7 | 0.46 | 1.7 | 0.99 | 16.15 | 571 |
| R1 one bar late (sell next open, back the open after) | 13.97 | 22.42 | 0.685 | -48.5 | 99.7 | 0.05 | 0.08 | 0.99 | 15.7 | 571 |

## R2  NOT RECOMMENDED (failed the one-bar-late and cost marks; frozen only to see whether the opening-print effect persists).
Stocks. Open 1 to 2 volatilities below the previous close -> buy that open, sell that close.
(Expected: small positive at the printed open, nothing left after double cost.)

| measurement | trades | signal days | against own normal % | t | against group basket % | t | raw % |
|---|---|---|---|---|---|---|---|
| R2 as frozen: open to close | 4794 | 1068 | 0.18 | 2.7 | 0.16 | 2.8 | 0.20 |
| one bar late: that close to next close | 4794 | 1068 | -0.07 | -1.1 | -0.06 | -1.2 | -0.01 |
| neighbour: gaps 0.5 to 1 | 15045 | 1702 | 0.11 | 2.5 | 0.13 | 3.7 | 0.14 |

Traded: each day the account is split equally among the signalling stocks; cash otherwise.

| rule | return %/yr | volatility | Sharpe | worst drop % | time invested % | alpha %/yr | alpha t | beta | return at holding's risk %/yr | signals |
|---|---|---|---|---|---|---|---|---|---|---|
| hold the whole group equally | 14.05 | 22.57 | 0.685 | -47.2 | 100 | 0 | NaN | 1 | 15.7 | 0 |
| R2, normal cost | 10.02 | 23.12 | 0.516 | -38.7 | 47.1 | 7.67 | 1.03 | 0.28 | 11.88 | 4794 |
| R2, double cost | -2.29 | 23.11 | 0.003 | -66.8 | 47.1 | -4.32 | -0.58 | 0.28 | 0.31 | 4794 |
| R2, normal cost + 0.05% slip at the open | 3.69 | 23.11 | 0.259 | -53.3 | 47.1 | 1.67 | 0.23 | 0.28 | 6.08 | 4794 |

## R3  NOT RECOMMENDED (failed the one-bar-late and sub-period checks; frozen only to see whether anything is left).
ETFs. Open at least 3 volatilities above the previous close -> do not hold from that open to that close.
(Expected: about zero, as in 2013-2016.)

| measurement | trades | signal days | against own normal % | t | against group basket % | t | raw % |
|---|---|---|---|---|---|---|---|
| R3 as frozen: open to close | 125 | 65 | -0.46 | -2.7 | -0.58 | -2.5 | -0.45 |
| one bar late: that close to next close | 125 | 65 | 0.24 | 1.3 | 0.14 | 0.7 | 0.25 |
| neighbour: threshold 2.5 | 272 | 133 | -0.22 | -2.1 | -0.31 | -2.5 | -0.21 |

Traded: every ETF held equally, except sold at that open and bought back at that close.

| rule | return %/yr | volatility | Sharpe | worst drop % | time invested % | alpha %/yr | alpha t | beta | return at holding's risk %/yr | signals |
|---|---|---|---|---|---|---|---|---|---|---|
| hold the whole group equally | 4.43 | 15.59 | 0.341 | -38.8 | 100 | 0 | NaN | 1 | 5.55 | 0 |
| R3, normal cost | 4.73 | 15.64 | 0.358 | -37.7 | 99.9 | 0.27 | 1.39 | 1 | 5.82 | 125 |
| R3, double cost | 4.71 | 15.64 | 0.357 | -37.7 | 99.9 | 0.25 | 1.3 | 1 | 5.8 | 125 |
