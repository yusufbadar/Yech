# Tables (made by make_tables.py from results/backtests.csv)

### T0. Scoreboard (t = t-value of alpha against holding the same pairs; judged data set H; D / C = discovery / confirmation)

| Idea | Discovery t | Confirmation t | Luck check | After costs (D / C) | Verdict |
|---|---|---|---|---|---|
| a trend | -0.18 | +0.54 | 3 of 5 slid runs at or above the real t; 0 reach 3 | alpha -2.0% / +11.0% a year at 0.1%; -3.8% / +7.4% at 0.5% | FAIL |
| b dip | -0.63 | -0.57 | 4 of 5 slid runs at or above the real t; 0 reach 3 | alpha -8.8% / -8.7% a year at 0.1%; -17.5% / -23.0% at 0.5% | FAIL |
| c trend or dip | +0.17 | +0.58 | 2 of 5 slid runs at or above the real t; 0 reach 3 | alpha +1.5% / +10.0% a year at 0.1%; -3.3% / -0.0% at 0.5% | FAIL |
| d washout | +0.14 | -0.50 | 1 of 5 slid runs at or above the real t; 0 reach 3 | alpha +2.0% / -10.8% a year at 0.1%; -8.3% / -29.7% at 0.5% | FAIL |
| e1 SampleStrategy (1h), as shipped | -4.77 | -2.28 | not run (nothing to protect) | loses 26% / 14% a year at 0.1%; 45% / 39% at 0.5% | FAIL |
| e2 GeneratedMinimal (1h), as shipped | -4.90 | -2.54 | not run (nothing to protect) | loses 32% / 19% a year at 0.1%; 54% / 49% at 0.5% | FAIL |
| b dip, hyperopt-tuned entry (300 trials) | +1.20 | -1.04 | 3 of 5 tunings of meaningless slid signals had a higher discovery t; 4 of 5 a higher Sharpe | total return +36% in discovery, -9% in confirmation at 0.1%; +30% / -16% at 0.5% | FAIL |
| b dip, hyperopt-tuned entry + stop + profit table (300 trials) | +1.19 | -0.62 | 3 of 5 tunings of meaningless slid signals had a higher discovery t; 3 of 5 a higher Sharpe | total return +34% in discovery, -5% in confirmation at 0.1%; +30% / -9% at 0.5% | FAIL |

### T1. Every main backtest against holding the same pairs (judged data: set H, cleaned; e1 and e2 on hourly candles)

"Hold" is freqtrade's own backtest of `HoldAll` over the same days and fee. Alpha is what the rule earned beyond its share of the hold return; t is its t-value (one observation per day, Newey-West).

| Rule | Period | Fee per side | Days tested | Trades | Rule % a year | Hold % a year | Rule Sharpe | Hold Sharpe | Rule worst drop % | Hold worst drop % | Money invested % | Alpha % a year | Alpha t |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a trend | DISCOVER | 0.1% | 2018-07-31 to 2020-12-31 | 91 | +10.9 | +18.7 | 0.47 | 0.61 | -36 | -41 | 36 | -2.0 | -0.18 |
| a trend | DISCOVER | 0.5% | 2018-07-31 to 2020-12-31 | 91 | +8.7 | +18.3 | 0.41 | 0.60 | -37 | -41 | 36 | -3.8 | -0.33 |
| a trend | CONFIRM | 0.1% | 2021-01-01 to 2023-12-30 | 215 | +39.2 | +37.9 | 0.84 | 0.81 | -70 | -85 | 52 | +11.0 | +0.54 |
| a trend | CONFIRM | 0.5% | 2021-01-01 to 2023-12-30 | 215 | +34.1 | +37.7 | 0.78 | 0.81 | -72 | -85 | 53 | +7.4 | +0.36 |
| b dip | DISCOVER | 0.1% | 2018-02-11 to 2020-12-31 | 371 | -1.8 | +14.7 | 0.15 | 0.55 | -51 | -64 | 16 | -8.8 | -0.63 |
| b dip | DISCOVER | 0.5% | 2018-02-11 to 2020-12-31 | 371 | -9.9 | +14.4 | -0.09 | 0.55 | -58 | -64 | 16 | -17.5 | -1.27 |
| b dip | CONFIRM | 0.1% | 2021-01-01 to 2023-12-30 | 616 | +4.1 | +37.9 | 0.30 | 0.81 | -41 | -85 | 24 | -8.7 | -0.57 |
| b dip | CONFIRM | 0.5% | 2021-01-01 to 2023-12-30 | 616 | -9.3 | +37.7 | -0.07 | 0.81 | -51 | -85 | 24 | -23.0 | -1.53 |
| c trend or dip | DISCOVER | 0.1% | 2018-07-31 to 2020-12-31 | 212 | +18.2 | +18.7 | 0.61 | 0.61 | -41 | -41 | 44 | +1.5 | +0.17 |
| c trend or dip | DISCOVER | 0.5% | 2018-07-31 to 2020-12-31 | 212 | +12.4 | +18.3 | 0.49 | 0.60 | -42 | -41 | 45 | -3.3 | -0.38 |
| c trend or dip | CONFIRM | 0.1% | 2021-01-01 to 2023-12-30 | 523 | +44.4 | +37.9 | 0.88 | 0.81 | -74 | -85 | 66 | +10.0 | +0.58 |
| c trend or dip | CONFIRM | 0.5% | 2021-01-01 to 2023-12-30 | 523 | +30.7 | +37.7 | 0.74 | 0.81 | -77 | -85 | 66 | -0.0 | -0.00 |
| d washout | DISCOVER | 0.1% | 2018-02-11 to 2020-12-31 | 438 | +5.4 | +14.7 | 0.33 | 0.55 | -46 | -64 | 12 | +2.0 | +0.14 |
| d washout | DISCOVER | 0.5% | 2018-02-11 to 2020-12-31 | 438 | -4.6 | +14.4 | -0.04 | 0.55 | -55 | -64 | 12 | -8.3 | -0.59 |
| d washout | CONFIRM | 0.1% | 2021-01-01 to 2023-12-30 | 816 | -3.3 | +37.9 | 0.14 | 0.81 | -57 | -85 | 22 | -10.8 | -0.50 |
| d washout | CONFIRM | 0.5% | 2021-01-01 to 2023-12-30 | 816 | -19.3 | +37.7 | -0.29 | 0.81 | -67 | -85 | 23 | -29.7 | -1.39 |
| e1 SampleStrategy (1h) | DISCOVER | 0.1% | 2018-01-20 to 2020-12-31 | 1209 | -26.3 | +25.8 | -2.12 | 0.71 | -60 | -63 | 7 | -34.5 | -4.77 |
| e1 SampleStrategy (1h) | DISCOVER | 0.5% | 2018-01-20 to 2020-12-31 | 1126 | -45.1 | +25.6 | -3.11 | 0.70 | -83 | -63 | 11 | -65.3 | -6.71 |
| e1 SampleStrategy (1h) | CONFIRM | 0.1% | 2021-01-01 to 2023-12-31 | 1731 | -13.8 | +39.7 | -0.83 | 0.82 | -47 | -85 | 12 | -19.3 | -2.28 |
| e1 SampleStrategy (1h) | CONFIRM | 0.5% | 2021-01-01 to 2023-12-31 | 1619 | -39.2 | +39.4 | -2.21 | 0.82 | -80 | -85 | 18 | -56.6 | -5.19 |
| e2 GeneratedMinimal (1h) | DISCOVER | 0.1% | 2018-01-13 to 2020-12-31 | 1771 | -31.8 | +25.8 | -2.11 | 0.71 | -69 | -63 | 9 | -43.5 | -4.90 |
| e2 GeneratedMinimal (1h) | DISCOVER | 0.5% | 2018-01-13 to 2020-12-31 | 1608 | -53.7 | +25.6 | -3.39 | 0.70 | -90 | -63 | 14 | -83.7 | -7.68 |
| e2 GeneratedMinimal (1h) | CONFIRM | 0.1% | 2021-01-01 to 2023-12-31 | 2610 | -19.0 | +39.7 | -0.86 | 0.82 | -56 | -85 | 15 | -27.7 | -2.54 |
| e2 GeneratedMinimal (1h) | CONFIRM | 0.5% | 2021-01-01 to 2023-12-31 | 2363 | -49.4 | +39.4 | -2.32 | 0.82 | -88 | -85 | 21 | -77.6 | -5.84 |

### T2. The same daily rules on OKX's own daily candles (set N: ten of the twelve pairs only exist from 2020)

| Rule | Period | Fee per side | Days tested | Trades | Rule % a year | Hold % a year | Rule Sharpe | Hold Sharpe | Rule worst drop % | Hold worst drop % | Money invested % | Alpha % a year | Alpha t |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a trend | DISCOVER | 0.1% | 2018-07-30 to 2020-12-31 | 55 | +20.7 | +23.9 | 0.75 | 0.80 | -25 | -28 | 29 | +0.1 | +0.02 |
| a trend | DISCOVER | 0.5% | 2018-07-30 to 2020-12-31 | 55 | +19.3 | +23.6 | 0.72 | 0.79 | -25 | -29 | 29 | -0.8 | -0.12 |
| a trend | CONFIRM | 0.1% | 2021-01-01 to 2023-12-30 | 215 | +39.2 | +37.9 | 0.84 | 0.81 | -70 | -85 | 52 | +11.0 | +0.54 |
| a trend | CONFIRM | 0.5% | 2021-01-01 to 2023-12-30 | 215 | +34.1 | +37.7 | 0.78 | 0.81 | -72 | -85 | 53 | +7.4 | +0.36 |
| b dip | DISCOVER | 0.1% | 2018-02-10 to 2020-12-31 | 268 | +0.7 | +16.8 | 0.21 | 0.59 | -47 | -63 | 11 | -7.2 | -0.56 |
| b dip | DISCOVER | 0.5% | 2018-02-10 to 2020-12-31 | 268 | -5.4 | +16.5 | 0.01 | 0.58 | -51 | -64 | 11 | -13.5 | -1.08 |
| b dip | CONFIRM | 0.1% | 2021-01-01 to 2023-12-30 | 616 | +4.1 | +37.9 | 0.29 | 0.81 | -41 | -85 | 24 | -8.7 | -0.57 |
| b dip | CONFIRM | 0.5% | 2021-01-01 to 2023-12-30 | 616 | -9.3 | +37.7 | -0.07 | 0.81 | -51 | -85 | 24 | -23.0 | -1.53 |
| c trend or dip | DISCOVER | 0.1% | 2018-07-30 to 2020-12-31 | 108 | +25.3 | +23.9 | 0.84 | 0.80 | -25 | -28 | 34 | +2.3 | +0.44 |
| c trend or dip | DISCOVER | 0.5% | 2018-07-30 to 2020-12-31 | 108 | +22.3 | +23.6 | 0.76 | 0.79 | -25 | -29 | 34 | +0.1 | +0.01 |
| c trend or dip | CONFIRM | 0.1% | 2021-01-01 to 2023-12-30 | 523 | +44.3 | +37.9 | 0.88 | 0.81 | -74 | -85 | 66 | +10.0 | +0.58 |
| c trend or dip | CONFIRM | 0.5% | 2021-01-01 to 2023-12-30 | 523 | +30.6 | +37.7 | 0.74 | 0.81 | -77 | -85 | 66 | -0.0 | -0.00 |
| d washout | DISCOVER | 0.1% | 2018-02-10 to 2020-12-31 | 156 | +23.2 | +16.8 | 1.10 | 0.59 | -18 | -63 | 4 | +17.9 | +1.68 |
| d washout | DISCOVER | 0.5% | 2018-02-10 to 2020-12-31 | 156 | +18.9 | +16.5 | 0.92 | 0.58 | -19 | -64 | 4 | +14.1 | +1.37 |
| d washout | CONFIRM | 0.1% | 2021-01-01 to 2023-12-30 | 816 | -3.3 | +37.9 | 0.14 | 0.81 | -57 | -85 | 22 | -10.8 | -0.50 |
| d washout | CONFIRM | 0.5% | 2021-01-01 to 2023-12-30 | 816 | -19.3 | +37.7 | -0.29 | 0.81 | -67 | -85 | 23 | -29.7 | -1.39 |

### T3. The benchmark itself: `HoldAll` as backtested by freqtrade

| Data | Candles | Warm-up | Period | Fee | Days | Final balance from 1,000 | % a year | Volatility % | Sharpe | Worst drop % | Money invested % |
|---|---|---|---|---|---|---|---|---|---|---|---|
| H | 1d | 200 | CONFIRM | 0.1% | 2021-01-01 to 2023-12-30 | 2618 | +37.9 | 93 | 0.81 | -85 | 100 |
| H | 1d | 200 | CONFIRM | 0.5% | 2021-01-01 to 2023-12-30 | 2604 | +37.7 | 93 | 0.81 | -85 | 100 |
| H | 1d | 200 | DISCOVER | 0.1% | 2018-07-31 to 2020-12-31 | 1513 | +18.7 | 45 | 0.61 | -41 | 56 |
| H | 1d | 200 | DISCOVER | 0.5% | 2018-07-31 to 2020-12-31 | 1503 | +18.3 | 45 | 0.60 | -41 | 57 |
| H | 1d | 30 | CONFIRM | 0.1% | 2021-01-01 to 2023-12-30 | 2618 | +37.9 | 93 | 0.81 | -85 | 100 |
| H | 1d | 30 | CONFIRM | 0.5% | 2021-01-01 to 2023-12-30 | 2604 | +37.7 | 93 | 0.81 | -85 | 100 |
| H | 1d | 30 | DISCOVER | 0.1% | 2018-02-11 to 2020-12-31 | 1485 | +14.7 | 57 | 0.55 | -64 | 61 |
| H | 1d | 30 | DISCOVER | 0.5% | 2018-02-11 to 2020-12-31 | 1475 | +14.4 | 57 | 0.55 | -64 | 62 |
| H | 1h | 200 | CONFIRM | 0.1% | 2021-01-01 to 2023-12-31 | 2723 | +39.7 | 93 | 0.82 | -85 | 100 |
| H | 1h | 200 | CONFIRM | 0.5% | 2021-01-01 to 2023-12-31 | 2708 | +39.4 | 93 | 0.82 | -85 | 100 |
| H | 1h | 200 | DISCOVER | 0.1% | 2018-01-20 to 2020-12-31 | 1969 | +25.8 | 60 | 0.71 | -63 | 63 |
| H | 1h | 200 | DISCOVER | 0.5% | 2018-01-20 to 2020-12-31 | 1957 | +25.6 | 60 | 0.70 | -63 | 64 |
| N | 1d | 200 | CONFIRM | 0.1% | 2021-01-01 to 2023-12-30 | 2618 | +37.9 | 93 | 0.81 | -85 | 100 |
| N | 1d | 200 | CONFIRM | 0.5% | 2021-01-01 to 2023-12-30 | 2604 | +37.7 | 93 | 0.81 | -85 | 100 |
| N | 1d | 200 | DISCOVER | 0.1% | 2018-07-30 to 2020-12-31 | 1682 | +23.9 | 34 | 0.80 | -28 | 37 |
| N | 1d | 200 | DISCOVER | 0.5% | 2018-07-30 to 2020-12-31 | 1672 | +23.6 | 35 | 0.79 | -29 | 37 |
| N | 1d | 30 | CONFIRM | 0.1% | 2021-01-01 to 2023-12-30 | 2618 | +37.9 | 93 | 0.81 | -85 | 100 |
| N | 1d | 30 | CONFIRM | 0.5% | 2021-01-01 to 2023-12-30 | 2604 | +37.7 | 93 | 0.81 | -85 | 100 |
| N | 1d | 30 | DISCOVER | 0.1% | 2018-02-10 to 2020-12-31 | 1565 | +16.8 | 50 | 0.59 | -63 | 45 |
| N | 1d | 30 | DISCOVER | 0.5% | 2018-02-10 to 2020-12-31 | 1555 | +16.5 | 51 | 0.58 | -64 | 45 |

### T4. Neighbours and one bar late, fee 0.1%, set H

| Rule | Setting | Trades D | Alpha % a year D | t D | Trades C | Alpha % a year C | t C |
|---|---|---|---|---|---|---|---|
| a trend | as planned | 91 | -2.0 | -0.18 | 215 | +11.0 | +0.54 |
| a trend | sma=100 | 172 | -1.8 | -0.14 | 281 | +21.5 | +0.97 |
| a trend | sma=150 | 119 | +2.8 | +0.23 | 221 | +17.0 | +0.81 |
| a trend | sma=250 | 86 | -5.0 | -0.46 | 171 | -10.2 | -0.48 |
| a trend | sma=300 | 81 | -3.9 | -0.38 | 145 | -20.2 | -0.94 |
| a trend | one bar late | 91 | +0.6 | +0.06 | 215 | +11.0 | +0.53 |
| b dip | as planned | 371 | -8.8 | -0.63 | 616 | -8.7 | -0.57 |
| b dip | range=0.1 | 209 | -4.1 | -0.36 | 355 | -7.9 | -0.61 |
| b dip | range=0.3 | 488 | -10.9 | -0.77 | 807 | -9.7 | -0.56 |
| b dip | rsi=10 | 212 | -8.7 | -0.70 | 370 | -5.9 | -0.49 |
| b dip | rsi=30 | 456 | -11.1 | -0.79 | 804 | -12.6 | -0.75 |
| b dip | rsilen=3 | 224 | -10.2 | -0.75 | 359 | -7.1 | -0.58 |
| b dip | one bar late | 370 | -16.7 | -1.22 | 615 | -19.9 | -1.35 |
| c trend or dip | as planned | 212 | +1.5 | +0.17 | 523 | +10.0 | +0.58 |
| c trend or dip | sma=150 | 241 | +6.1 | +0.62 | 552 | +16.7 | +0.98 |
| c trend or dip | sma=250 | 233 | -0.0 | -0.00 | 500 | -11.3 | -0.58 |
| c trend or dip | one bar late | 212 | -5.4 | -0.69 | 525 | +1.7 | +0.10 |
| d washout | as planned | 438 | +2.0 | +0.14 | 816 | -10.8 | -0.50 |
| d washout | hold=2 | 469 | -7.0 | -0.56 | 876 | -0.7 | -0.04 |
| d washout | hold=5 | 355 | -18.6 | -1.04 | 696 | +4.4 | +0.20 |
| d washout | share=0.6 | 515 | +16.3 | +1.07 | 912 | -5.7 | -0.26 |
| d washout | share=0.8 | 367 | -2.2 | -0.16 | 636 | -0.7 | -0.03 |
| d washout | one bar late | 438 | -28.3 | -1.37 | 816 | -33.6 | -1.44 |

### T5. Neighbours and one bar late, fee 0.1%, set N

| Rule | Setting | Trades D | Alpha % a year D | t D | Trades C | Alpha % a year C | t C |
|---|---|---|---|---|---|---|---|
| a trend | as planned | 55 | +0.1 | +0.02 | 215 | +11.0 | +0.54 |
| a trend | sma=100 | 105 | -0.8 | -0.10 | 281 | +21.5 | +0.97 |
| a trend | sma=150 | 74 | +4.6 | +0.63 | 221 | +17.0 | +0.81 |
| a trend | sma=250 | 47 | -1.4 | -0.20 | 171 | -10.2 | -0.48 |
| a trend | sma=300 | 50 | +0.3 | +0.05 | 145 | -20.2 | -0.94 |
| a trend | one bar late | 55 | +2.9 | +0.47 | 215 | +11.0 | +0.53 |
| b dip | as planned | 268 | -7.2 | -0.56 | 616 | -8.7 | -0.57 |
| b dip | range=0.1 | 153 | -1.9 | -0.18 | 355 | -7.9 | -0.61 |
| b dip | range=0.3 | 349 | -8.3 | -0.65 | 808 | -9.6 | -0.55 |
| b dip | rsi=10 | 154 | -8.5 | -0.75 | 370 | -6.0 | -0.49 |
| b dip | rsi=30 | 327 | -8.0 | -0.63 | 804 | -12.6 | -0.75 |
| b dip | rsilen=3 | 160 | -10.6 | -0.83 | 359 | -7.1 | -0.58 |
| b dip | one bar late | 267 | -16.5 | -1.30 | 615 | -19.9 | -1.35 |
| c trend or dip | as planned | 108 | +2.3 | +0.44 | 523 | +10.0 | +0.58 |
| c trend or dip | sma=150 | 128 | +6.0 | +0.97 | 552 | +16.7 | +0.98 |
| c trend or dip | sma=250 | 119 | +0.4 | +0.06 | 500 | -11.3 | -0.58 |
| c trend or dip | one bar late | 109 | -0.9 | -0.18 | 525 | +1.7 | +0.10 |
| d washout | as planned | 156 | +17.9 | +1.68 | 816 | -10.8 | -0.50 |
| d washout | hold=2 | 156 | +13.1 | +1.38 | 876 | -0.7 | -0.04 |
| d washout | hold=5 | 120 | -12.2 | -0.74 | 696 | +4.4 | +0.20 |
| d washout | share=0.6 | 204 | +20.3 | +1.84 | 912 | -5.7 | -0.26 |
| d washout | share=0.8 | 120 | +11.9 | +1.21 | 636 | -0.7 | -0.03 |
| d washout | one bar late | 156 | -24.6 | -1.24 | 816 | -33.6 | -1.44 |

### T6. Luck check, DISCOVER, fee 0.1%: the real rule next to the same rule with its signals slid by 97, 193, 293, 397, 499 days

| Data | Rule | Real alpha t | Slid alpha t (five runs) | Slid runs at or above real | Slid runs with |t| of 3 or more |
|---|---|---|---|---|---|
| H | a trend | -0.18 | +0.03, +0.72, -0.21, -1.37, +1.26 | 3 | 0 |
| H | b dip | -0.63 | +0.20, +0.56, -0.59, +1.21, -1.98 | 4 | 0 |
| H | c trend or dip | +0.17 | +0.37, +1.06, -0.22, -0.96, -0.92 | 2 | 0 |
| H | d washout | +0.14 | -0.69, -0.40, -2.13, +1.37, -0.82 | 1 | 0 |
| N | a trend | +0.02 | -0.08, +0.84, +0.21, -2.25, +0.09 | 3 | 0 |
| N | b dip | -0.56 | +0.04, +0.50, +1.11, +0.56, -0.62 | 4 | 0 |
| N | c trend or dip | +0.44 | +0.41, +1.04, +0.80, -1.98, -0.38 | 2 | 0 |
| N | d washout | +1.68 | -0.24, +0.44, -0.24, +0.55, +1.09 | 0 | 0 |

### T7. Entry-day study for (b) and (d), before fees: trade return minus the same pair's average return over the same number of days

| Data | Rule | Period | Entry days | Trades | Avg days held | Trade return % | Normal return % | Excess % | t |
|---|---|---|---|---|---|---|---|---|---|
| H | b dip | CONFIRM | 223 | 616 | 5.2 | -0.06 | +1.21 | -1.27 | -1.93 |
| H | b dip | DISCOVER | 161 | 371 | 5.6 | +0.41 | +0.99 | -0.59 | -0.65 |
| H | d washout | CONFIRM | 68 | 816 | 3.6 | +0.43 | +0.77 | -0.35 | -0.33 |
| H | d washout | DISCOVER | 58 | 438 | 3.4 | -0.21 | +0.50 | -0.71 | -0.61 |
| N | b dip | CONFIRM | 223 | 616 | 5.2 | -0.06 | +1.21 | -1.27 | -1.93 |
| N | b dip | DISCOVER | 125 | 268 | 5.2 | +0.44 | +1.26 | -0.83 | -0.80 |
| N | d washout | CONFIRM | 68 | 816 | 3.6 | +0.43 | +0.77 | -0.35 | -0.33 |
| N | d washout | DISCOVER | 13 | 156 | 3.2 | +5.32 | +0.68 | +4.64 | +1.97 |

### T8. Longer history cross-check: Bitfinex BTC/USD and LTC/USD, fee 0.1% (secondary; Bitfinex is not on freqtrade's Supported list)

| Rule | Period | Fee per side | Days tested | Trades | Rule % a year | Hold % a year | Rule Sharpe | Hold Sharpe | Rule worst drop % | Hold worst drop % | Money invested % | Alpha % a year | Alpha t |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a trend | DISCOVER | 0.1% | 2013-10-17 to 2020-12-31 | 65 | +89.2 | +89.7 | 1.26 | 1.20 | -69 | -85 | 55 | +25.0 | +1.47 |
| a trend | CONFIRM | 0.1% | 2021-01-01 to 2023-12-31 | 31 | -5.4 | +0.2 | 0.15 | 0.37 | -73 | -81 | 46 | -6.2 | -0.31 |
| b dip | DISCOVER | 0.1% | 2013-04-30 to 2020-12-31 | 230 | +8.3 | +89.7 | 0.37 | 1.20 | -58 | -85 | 22 | -11.7 | -0.88 |
| b dip | CONFIRM | 0.1% | 2021-01-01 to 2023-12-31 | 113 | +20.1 | +0.2 | 0.67 | 0.37 | -43 | -81 | 23 | +17.0 | +0.95 |
| c trend or dip | DISCOVER | 0.1% | 2013-10-17 to 2020-12-31 | 154 | +84.7 | +89.7 | 1.18 | 1.20 | -79 | -85 | 68 | +13.3 | +0.88 |
| c trend or dip | CONFIRM | 0.1% | 2021-01-01 to 2023-12-31 | 92 | +12.5 | +0.2 | 0.50 | 0.37 | -67 | -81 | 61 | +10.4 | +0.63 |

### T9. Hyperopt honesty test on rule (b): tuned on DISCOVER, then run once on CONFIRM (set H)

| Settings | Fee | Trades D | Total return % D | Sharpe D | Alpha t D | Trades C | Total return % C | Sharpe C | Alpha t C |
|---|---|---|---|---|---|---|---|---|---|
| untuned (range 0.20, RSI 2 < 20) | 0.1% | 371 | -5.0 | 0.15 | -0.63 | 616 | +12.7 | 0.30 | -0.57 |
| untuned (range 0.20, RSI 2 < 20) | 0.5% | 371 | -25.9 | -0.09 | -1.27 | 616 | -25.4 | -0.07 | -1.53 |
| H1 tuned entry | 0.1% | 78 | +36.4 | 0.72 | +1.20 | 126 | -8.6 | -0.09 | -1.04 |
| H1 tuned entry | 0.5% | 78 | +29.6 | 0.61 | +0.92 | 126 | -15.9 | -0.26 | -1.43 |
| H2 tuned entry + stop + profit table | 0.1% | 53 | +33.7 | 0.89 | +1.19 | 70 | -4.8 | -0.06 | -0.62 |
| H2 tuned entry + stop + profit table | 0.5% | 53 | +29.7 | 0.81 | +1.07 | 70 | -9.1 | -0.18 | -0.88 |
| slid 97 days, tuned entry (meaningless) | 0.1% | 276 | +46.0 | 0.86 | +1.13 | 535 | +3.6 | 0.18 | -0.55 |
| slid 193 days, tuned entry (meaningless) | 0.1% | 511 | +85.8 | 0.94 | +1.31 | 889 | +72.8 | 0.68 | +0.42 |
| slid 293 days, tuned entry (meaningless) | 0.1% | 284 | +56.9 | 1.13 | +1.89 | 500 | +40.6 | 0.54 | +0.20 |
| slid 397 days, tuned entry (meaningless) | 0.1% | 21 | +12.3 | 0.96 | +2.07 | 8 | -0.8 | -0.17 | -0.55 |
| slid 499 days, tuned entry (meaningless) | 0.1% | 24 | +7.1 | 0.61 | +1.01 | 9 | -2.4 | -0.57 | -0.76 |

### T10. Check of freqtrade's arithmetic

- Backtests analysed: 202. Final balance rebuilt from the exported trade list equals freqtrade's own final balance (to 0.01) in 202 of 202.
- My daily Sharpe against freqtrade's own "Sharpe (daily wallet balance)", 190 daily-candle backtests: median difference 0.002, largest 0.164. Worst drop against freqtrade's wallet-based drawdown: median difference 0.03 points, largest 0.66 points.
- Freqtrade's headline figures are computed from CLOSED trades and miss what happens while a trade is open. Example, `HoldAll`, CONFIRM, 0.1%: headline max drawdown 2.0%, wallet-based drawdown 85.3%; headline Sharpe 0.18, wallet-based Sharpe 0.81.
- The largest Sharpe difference is `H_hyper_H2_D_f10` (mine 0.89, freqtrade 0.73): cause not tracked down; that run's tuned profit table sells inside the day, which a once-a-day valuation dates differently. Both figures are given in RESULTS.md.
- In the exported file, `wallet_stats.max_drawdown_account` is the drop that was largest in money, and `max_relative_drawdown` the drop that was largest in percent. They differ in 4 of 202 backtests by more than one point; largest gap `long_b_D_f10`: 54.7% against 57.7%.
