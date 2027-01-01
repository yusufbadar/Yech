# Frozen rules on 20000101 to 20071231 (data set: dev; last bar loaded: 20161230)

## R1  STAY OUT. Stocks. Open at least 3 volatilities below the previous close -> out from that close to the next close.
(Expected from 2000-2016: about -0.45% the next day against normal.)

| measurement | trades | signal days | against own normal % | t | against group basket % | t | raw % |
|---|---|---|---|---|---|---|---|
| R1 as frozen: gap-day close to next close | 323 | 259 | -0.48 | -2.9 | -0.46 | -3.0 | -0.42 |
| one bar late: next open to next close | 297 | 242 | -0.59 | -3.6 | -0.51 | -3.4 | -0.55 |
| neighbour: 2 days | 323 | 259 | -0.48 | -2.2 | -0.41 | -2.2 | -0.37 |
| neighbour: threshold 2.5 | 476 | 360 | -0.39 | -2.9 | -0.35 | -2.9 | -0.34 |
| neighbour: threshold 4 | 162 | 139 | -0.60 | -2.5 | -0.51 | -2.3 | -0.54 |

Traded: every stock held equally, except out for that one day.

| rule | return %/yr | volatility | Sharpe | worst drop % | time invested % | alpha %/yr | alpha t | beta | return at holding's risk %/yr | signals |
|---|---|---|---|---|---|---|---|---|---|---|
| hold the whole group equally | 12.88 | 18.58 | 0.575 | -32 | 100 | 0 | NaN | 1 | 13.85 | 0 |
| R1, normal cost | 13.24 | 18.53 | 0.593 | -31.7 | 99.8 | 0.34 | 2.36 | 1 | 14.18 | 323 |
| R1, double cost | 13.17 | 18.53 | 0.589 | -31.8 | 99.8 | 0.27 | 1.94 | 1 | 14.11 | 323 |
| R1, no cost (a buyer who waits a day) | 13.31 | 18.53 | 0.596 | -31.7 | 99.8 | 0.4 | 2.77 | 1 | 14.24 | 323 |
| R1 one bar late (sell next open, back the open after) | 13.14 | 18.54 | 0.588 | -31.9 | 99.8 | 0.25 | 1.71 | 1 | 14.09 | 323 |

## R2  NOT RECOMMENDED (failed the one-bar-late and cost marks; frozen only to see whether the opening-print effect persists).
Stocks. Open 1 to 2 volatilities below the previous close -> buy that open, sell that close.
(Expected: small positive at the printed open, nothing left after double cost.)

| measurement | trades | signal days | against own normal % | t | against group basket % | t | raw % |
|---|---|---|---|---|---|---|---|
| R2 as frozen: open to close | 3009 | 1173 | 0.25 | 4.3 | 0.26 | 5.1 | 0.29 |
| one bar late: that close to next close | 3009 | 1173 | -0.12 | -2.1 | -0.12 | -2.4 | -0.07 |
| neighbour: gaps 0.5 to 1 | 10866 | 1758 | 0.15 | 4.1 | 0.17 | 5.9 | 0.19 |

Traded: each day the account is split equally among the signalling stocks; cash otherwise.

| rule | return %/yr | volatility | Sharpe | worst drop % | time invested % | alpha %/yr | alpha t | beta | return at holding's risk %/yr | signals |
|---|---|---|---|---|---|---|---|---|---|---|
| hold the whole group equally | 12.88 | 18.58 | 0.575 | -32 | 100 | 0 | NaN | 1 | 13.85 | 0 |
| R2, normal cost | 29.42 | 24.63 | 1.042 | -57.3 | 58.4 | 21.22 | 2.56 | 0.42 | 22.53 | 3009 |
| R2, double cost | 11.74 | 24.6 | 0.445 | -62.4 | 58.4 | 6.42 | 0.78 | 0.42 | 11.43 | 3009 |
| R2, normal cost + 0.05% slip at the open | 20.26 | 24.61 | 0.744 | -59.9 | 58.4 | 13.82 | 1.67 | 0.42 | 16.99 | 3009 |

## R3  NOT RECOMMENDED (failed the one-bar-late and sub-period checks; frozen only to see whether anything is left).
ETFs. Open at least 3 volatilities above the previous close -> do not hold from that open to that close.
(Expected: about zero, as in 2013-2016.)

| measurement | trades | signal days | against own normal % | t | against group basket % | t | raw % |
|---|---|---|---|---|---|---|---|
| R3 as frozen: open to close | 52 | 46 | -1.21 | -3.4 | -1.29 | -3.9 | -1.23 |
| one bar late: that close to next close | 52 | 46 | -0.15 | -1.0 | -0.03 | -0.3 | -0.12 |
| neighbour: threshold 2.5 | 121 | 96 | -1.00 | -4.8 | -0.98 | -5.0 | -1.02 |

Traded: every ETF held equally, except sold at that open and bought back at that close.

| rule | return %/yr | volatility | Sharpe | worst drop % | time invested % | alpha %/yr | alpha t | beta | return at holding's risk %/yr | signals |
|---|---|---|---|---|---|---|---|---|---|---|
| hold the whole group equally | 5.4 | 17.02 | 0.208 | -42.3 | 100 | 0 | NaN | 1 | 6.71 | 0 |
| R3, normal cost | 5.63 | 17.01 | 0.221 | -42.5 | 99.9 | 0.22 | 2.55 | 1 | 6.93 | 52 |
| R3, double cost | 5.62 | 17.01 | 0.22 | -42.5 | 99.9 | 0.2 | 2.39 | 1 | 6.91 | 52 |
