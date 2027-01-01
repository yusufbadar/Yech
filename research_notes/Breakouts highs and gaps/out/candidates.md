# Stress checks on the three gap clusters

Effects in % per trade, one number per signal day. N = against own normal, B = against the group basket the same day, raw = plain return.

## K1. Stocks: small down-gap, buy the open, sell the close

Main cells (discovery / confirmation):

| version | trades | N % | N t | B % | B t | raw % |
|---|---|---|---|---|---|---|
| down 0.5-1, same day | 10866/15045 | 0.15 / 0.11 (pooled 0.13) | 4.1 / 2.5 (pooled 4.6) | 0.17 / 0.13 (pooled 0.15) | 5.9 / 3.7 (pooled 6.7) | 0.19 / 0.14 |
| down 1-2, same day | 3009/4794 | 0.25 / 0.18 (pooled 0.22) | 4.3 / 2.7 (pooled 5.0) | 0.26 / 0.16 (pooled 0.21) | 5.1 / 2.8 (pooled 5.6) | 0.29 / 0.20 |
| down 2-3, same day | 440/660 | 0.34 / -0.04 (pooled 0.14) | 2.2 / -0.2 (pooled 1.3) | 0.41 / 0.04 (pooled 0.21) | 2.9 / 0.3 (pooled 2.1) | 0.37 / -0.02 |
| down 3+, same day | 323/571 | 0.29 / 0.09 (pooled 0.17) | 1.2 / 0.5 (pooled 1.2) | 0.34 / 0.05 (pooled 0.18) | 1.5 / 0.3 (pooled 1.3) | 0.32 / 0.11 |

One bar late (the nearest test daily bars allow: buy that day's close instead of its open, hold one day):

| version | trades | N % | N t | B % | B t | raw % |
|---|---|---|---|---|---|---|
| down 0.5-1, from the close, 1 day | 10856/15045 | -0.05 / -0.00 (pooled -0.02) | -1.1 / -0.0 (pooled -0.8) | -0.06 / -0.02 (pooled -0.04) | -1.9 / -0.8 (pooled -2.0) | 0.00 / 0.06 |
| down 1-2, from the close, 1 day | 3009/4794 | -0.12 / -0.07 (pooled -0.10) | -2.1 / -1.1 (pooled -2.3) | -0.12 / -0.06 (pooled -0.09) | -2.4 / -1.2 (pooled -2.6) | -0.07 / -0.01 |

Neighbours:

| version | trades | N % | N t | B % | B t | raw % |
|---|---|---|---|---|---|---|
| down 0.5-1, volatility over 60 days | 9961/13494 | 0.22 / 0.08 (pooled 0.15) | 5.8 / 1.8 (pooled 5.0) | 0.22 / 0.09 (pooled 0.16) | 7.6 / 2.5 (pooled 6.7) | 0.25 / 0.11 |
| down 1-2, volatility over 60 days | 2467/4081 | 0.21 / 0.17 (pooled 0.19) | 3.1 / 2.5 (pooled 4.0) | 0.22 / 0.18 (pooled 0.20) | 3.6 / 3.1 (pooled 4.8) | 0.24 / 0.20 |
| down 0.75-1.5 | 5725/8614 | 0.20 / 0.11 (pooled 0.16) | 4.4 / 2.0 (pooled 4.4) | 0.21 / 0.13 (pooled 0.18) | 5.4 / 3.0 (pooled 5.9) | 0.24 / 0.13 |
| down 1.5-2.5 | 969/1545 | 0.34 / 0.13 (pooled 0.23) | 3.6 / 1.2 (pooled 3.1) | 0.33 / 0.12 (pooled 0.22) | 3.8 / 1.2 (pooled 3.3) | 0.38 / 0.14 |
| down 0.5-2 | 13875/19839 | 0.18 / 0.13 (pooled 0.16) | 5.1 / 3.1 (pooled 5.7) | 0.19 / 0.14 (pooled 0.17) | 7.1 / 4.3 (pooled 7.9) | 0.22 / 0.16 |

Sub-periods (N effect, with t; B in brackets):

| cell | 2000-2003 | 2004-2007 | 2008-2012 | 2013-2016 |
|---|---|---|---|---|
| down 0.5-1 | 0.06 (t 0.9; B 0.10, t 2.1; n 5425) | 0.24 (t 6.4; B 0.25, t 8.1; n 5441) | 0.17 (t 2.2; B 0.19, t 3.4; n 8692) | 0.05 (t 1.1; B 0.05, t 1.5; n 6353) |
| down 1-2 | 0.32 (t 3.2; B 0.32, t 3.7; n 1558) | 0.18 (t 3.0; B 0.20, t 3.6; n 1451) | 0.20 (t 1.8; B 0.16, t 1.8; n 2632) | 0.15 (t 2.4; B 0.15, t 2.7; n 2162) |

Concentration, down 1-2: Signal days 2241. The 10 best days supply 26% of the total effect; without them the effect is 0.16% per signal day (with them 0.22%).

By year (N effect in % per signal day, signal days): 2000: 0.25 (155), 2001: 0.24 (157), 2002: -0.18 (138), 2003: 1.10 (148), 2004: -0.03 (151), 2005: 0.19 (129), 2006: 0.22 (148), 2007: 0.22 (147), 2008: 0.74 (114), 2009: 0.27 (122), 2010: -0.10 (105), 2011: -0.07 (103), 2012: 0.06 (125), 2013: 0.19 (124), 2014: -0.04 (128), 2015: 0.13 (114), 2016: 0.37 (133)

As a traded rule (each day the account is split equally among the stocks that gap down 1 to 2 volatilities; bought at the printed open, sold at the close; cash otherwise). "slip" = entry worse than the printed open by that much.

2000-2007

| rule | return %/yr | volatility | Sharpe | worst drop % | time invested % | alpha %/yr | alpha t | beta | return at holding's risk %/yr | signals |
|---|---|---|---|---|---|---|---|---|---|---|
| hold the whole group equally | 12.88 | 18.58 | 0.575 | -32 | 100 | 0 | NaN | 1 | 13.85 | 0 |
| R2 gaps 1-2, normal cost | 29.42 | 24.63 | 1.042 | -57.3 | 58.4 | 21.22 | 2.56 | 0.42 | 22.53 | 3009 |
| R2 gaps 1-2, double cost | 11.74 | 24.6 | 0.445 | -62.4 | 58.4 | 6.42 | 0.78 | 0.42 | 11.43 | 3009 |
| R2 gaps 1-2, normal cost + 0.05% slip | 20.26 | 24.61 | 0.744 | -59.9 | 58.4 | 13.82 | 1.67 | 0.42 | 16.99 | 3009 |
| R2 gaps 1-2, normal cost + 0.10% slip | 11.74 | 24.6 | 0.445 | -62.4 | 58.4 | 6.42 | 0.78 | 0.42 | 11.43 | 3009 |
| R2 gaps 0.5-2, normal cost | 28.24 | 22.94 | 1.061 | -46.7 | 91.6 | 17.2 | 2.52 | 0.67 | 22.88 | 13875 |
| R2 gaps 0.5-2, double cost | 1.82 | 22.94 | 0.055 | -60.1 | 91.6 | -5.93 | -0.87 | 0.67 | 4.19 | 13875 |

2008-2016

| rule | return %/yr | volatility | Sharpe | worst drop % | time invested % | alpha %/yr | alpha t | beta | return at holding's risk %/yr | signals |
|---|---|---|---|---|---|---|---|---|---|---|
| hold the whole group equally | 14.05 | 22.57 | 0.685 | -47.2 | 100 | 0 | NaN | 1 | 15.7 | 0 |
| R2 gaps 1-2, normal cost | 10.02 | 23.12 | 0.516 | -38.7 | 47.1 | 7.67 | 1.03 | 0.28 | 11.88 | 4794 |
| R2 gaps 1-2, double cost | -2.29 | 23.11 | 0.003 | -66.8 | 47.1 | -4.32 | -0.58 | 0.28 | 0.31 | 4794 |
| R2 gaps 1-2, normal cost + 0.05% slip | 3.69 | 23.11 | 0.259 | -53.3 | 47.1 | 1.67 | 0.23 | 0.28 | 6.08 | 4794 |
| R2 gaps 1-2, normal cost + 0.10% slip | -2.29 | 23.11 | 0.003 | -66.8 | 47.1 | -4.32 | -0.58 | 0.28 | 0.31 | 4794 |
| R2 gaps 0.5-2, normal cost | 8.25 | 25.67 | 0.429 | -35.8 | 80.5 | 2.74 | 0.36 | 0.53 | 9.92 | 19839 |
| R2 gaps 0.5-2, double cost | -11.64 | 25.67 | -0.362 | -79.7 | 80.5 | -17.66 | -2.34 | 0.54 | -7.93 | 19839 |

2000-2016

| rule | return %/yr | volatility | Sharpe | worst drop % | time invested % | alpha %/yr | alpha t | beta | return at holding's risk %/yr | signals |
|---|---|---|---|---|---|---|---|---|---|---|
| hold the whole group equally | 13.5 | 20.79 | 0.635 | -49.5 | 100 | 0 | NaN | 1 | 14.82 | 0 |
| R2 gaps 1-2, normal cost | 18.75 | 23.84 | 0.771 | -57.3 | 52.4 | 14.05 | 2.53 | 0.33 | 17.64 | 7803 |
| R2 gaps 1-2, double cost | 4.07 | 23.82 | 0.217 | -66.8 | 52.4 | 0.74 | 0.13 | 0.34 | 6.13 | 7803 |
| R2 gaps 1-2, normal cost + 0.05% slip | 11.17 | 23.83 | 0.494 | -59.9 | 52.4 | 7.39 | 1.33 | 0.33 | 11.88 | 7803 |
| R2 gaps 1-2, normal cost + 0.10% slip | 4.07 | 23.82 | 0.217 | -66.8 | 52.4 | 0.74 | 0.13 | 0.34 | 6.13 | 7803 |
| R2 gaps 0.5-2, normal cost | 17.22 | 24.43 | 0.707 | -46.7 | 85.7 | 9.55 | 1.86 | 0.59 | 16.31 | 33714 |
| R2 gaps 0.5-2, double cost | -5.55 | 24.43 | -0.177 | -79.7 | 85.7 | -12.14 | -2.37 | 0.59 | -2.07 | 33714 |

## K2. Stocks: down-gap of 3 volatilities or more, then the next day(s) from that close

Main cells (discovery / confirmation):

| version | trades | N % | N t | B % | B t | raw % |
|---|---|---|---|---|---|---|
| down 3+, from the close, 1 day(s) | 323/571 | -0.48 / -0.44 (pooled -0.46) | -2.9 / -2.8 (pooled -4.0) | -0.46 / -0.46 (pooled -0.46) | -3.0 / -3.7 (pooled -4.8) | -0.42 / -0.38 |
| down 3+, from the close, 2 day(s) | 323/571 | -0.48 / -0.51 (pooled -0.50) | -2.2 / -2.3 (pooled -3.2) | -0.41 / -0.57 (pooled -0.50) | -2.2 / -3.2 (pooled -3.8) | -0.37 / -0.39 |
| down 3+, from the close, 3 day(s) | 323/571 | -0.46 / -0.43 (pooled -0.44) | -1.6 / -1.5 (pooled -2.2) | -0.52 / -0.51 (pooled -0.51) | -2.1 / -2.3 (pooled -3.1) | -0.30 / -0.25 |
| down 3+, from the close, 5 day(s) | 323/571 | -0.68 / -0.25 (pooled -0.43) | -1.9 / -0.7 (pooled -1.7) | -0.74 / -0.39 (pooled -0.54) | -2.6 / -1.4 (pooled -2.7) | -0.40 / 0.06 |
| down 3+, from the close, 10 day(s) | 323/571 | -0.53 / -0.77 (pooled -0.67) | -0.9 / -1.6 (pooled -1.8) | -0.77 / -0.90 (pooled -0.85) | -1.9 / -2.5 (pooled -3.1) | 0.02 / -0.16 |

One bar late (act at the next open instead of the gap day's close):

| version | trades | N % | N t | B % | B t | raw % |
|---|---|---|---|---|---|---|
| down 3+, next open to next close | 297/560 | -0.59 / -0.23 (pooled -0.38) | -3.6 / -1.6 (pooled -3.5) | -0.51 / -0.20 (pooled -0.33) | -3.4 / -1.7 (pooled -3.5) | -0.55 / -0.20 |
| down 3+, next open to the close 2 days on | 297/560 | -0.51 / -0.31 (pooled -0.40) | -2.4 / -1.5 (pooled -2.6) | -0.40 / -0.32 (pooled -0.35) | -2.0 / -1.9 (pooled -2.8) | -0.43 / -0.22 |

Neighbours:

| version | trades | N % | N t | B % | B t | raw % |
|---|---|---|---|---|---|---|
| down 3+, volatility over 60 days, 1 day | 256/489 | -0.59 / -0.44 (pooled -0.50) | -2.9 / -2.0 (pooled -3.3) | -0.50 / -0.42 (pooled -0.45) | -2.7 / -2.5 (pooled -3.7) | -0.54 / -0.38 |
| down 2-3, 1 day | 440/660 | -0.56 / -0.21 (pooled -0.37) | -4.0 / -1.0 (pooled -2.7) | -0.43 / -0.18 (pooled -0.30) | -3.5 / -1.0 (pooled -2.6) | -0.51 / -0.15 |
| down 2.5+, 1 day | 476/798 | -0.39 / -0.38 (pooled -0.38) | -2.9 / -3.0 (pooled -4.1) | -0.35 / -0.39 (pooled -0.37) | -2.9 / -3.6 (pooled -4.6) | -0.34 / -0.32 |
| down 3.5+, 1 day | 213/413 | -0.57 / -0.57 (pooled -0.57) | -2.6 / -3.0 (pooled -3.9) | -0.50 / -0.57 (pooled -0.55) | -2.5 / -3.6 (pooled -4.4) | -0.51 / -0.51 |
| down 4+, 1 day | 162/293 | -0.60 / -0.74 (pooled -0.68) | -2.5 / -3.3 (pooled -4.2) | -0.51 / -0.74 (pooled -0.65) | -2.3 / -3.5 (pooled -4.2) | -0.54 / -0.68 |
| down 3+ on high volume, 1 day | 294/536 | -0.57 / -0.45 (pooled -0.50) | -3.4 / -2.8 (pooled -4.2) | -0.51 / -0.48 (pooled -0.50) | -3.2 / -3.7 (pooled -4.9) | -0.52 / -0.39 |
| down 3+ on normal volume, 1 day | 29/35 | 0.30 / -0.18 (pooled 0.05) | 0.5 / -0.6 (pooled 0.1) | -0.08 / 0.04 (pooled -0.02) | -0.2 / 0.1 (pooled -0.1) | 0.36 / -0.13 |
| down 3+ with the 20-day trend, 1 day | 188/284 | -0.55 / -0.46 (pooled -0.50) | -2.4 / -1.5 (pooled -2.6) | -0.54 / -0.49 (pooled -0.51) | -2.4 / -2.0 (pooled -3.1) | -0.50 / -0.39 |
| down 3+ against the 20-day trend, 1 day | 135/287 | -0.51 / -0.40 (pooled -0.44) | -2.4 / -2.9 (pooled -3.8) | -0.51 / -0.41 (pooled -0.45) | -2.6 / -3.3 (pooled -4.1) | -0.45 / -0.34 |

Sub-periods (N effect, with t; B in brackets):

| cell | 2000-2003 | 2004-2007 | 2008-2012 | 2013-2016 |
|---|---|---|---|---|
| down 3+, 1 day | -0.29 (t -1.1; B -0.30, t -1.2; n 157) | -0.61 (t -3.1; B -0.59, t -3.2; n 166) | -0.44 (t -1.5; B -0.53, t -2.3; n 233) | -0.45 (t -3.1; B -0.41, t -3.3; n 338) |

Concentration, down 3+, 1 day: Signal days 604. The 10 best days supply 43% of the total effect; without them the effect is -0.26% per signal day (with them -0.46%).

By year (N effect in % per signal day, signal days): 2000: -1.01 (20), 2001: -0.65 (22), 2002: 0.27 (37), 2003: -0.28 (37), 2004: -0.95 (42), 2005: -0.12 (34), 2006: -0.86 (35), 2007: -0.43 (32), 2008: -0.67 (31), 2009: -0.39 (24), 2010: -0.77 (28), 2011: 0.37 (32), 2012: -0.69 (52), 2013: -0.97 (40), 2014: -0.53 (47), 2015: -0.40 (38), 2016: 0.04 (53)

As a traded rule (every stock held equally all the time, except: out from the close of a 3+ down-gap day to the next close).

2000-2007

| rule | return %/yr | volatility | Sharpe | worst drop % | time invested % | alpha %/yr | alpha t | beta | return at holding's risk %/yr | signals |
|---|---|---|---|---|---|---|---|---|---|---|
| hold the whole group equally | 12.88 | 18.58 | 0.575 | -32 | 100 | 0 | NaN | 1 | 13.85 | 0 |
| R1 out 1 day, normal cost | 13.24 | 18.53 | 0.593 | -31.7 | 99.8 | 0.34 | 2.36 | 1 | 14.18 | 323 |
| R1 out 1 day, double cost | 13.17 | 18.53 | 0.589 | -31.8 | 99.8 | 0.27 | 1.94 | 1 | 14.11 | 323 |
| R1 one bar late (sell next open, back the open after) | 13.14 | 18.54 | 0.588 | -31.9 | 99.8 | 0.25 | 1.71 | 1 | 14.09 | 323 |
| R1 out 2 days, normal cost | 13.34 | 18.49 | 0.598 | -31.6 | 99.5 | 0.45 | 2.32 | 0.99 | 14.28 | 323 |
| R1 threshold 2.5, normal cost | 13.21 | 18.5 | 0.592 | -31.5 | 99.6 | 0.33 | 1.98 | 1 | 14.17 | 476 |
| R1 threshold 4, normal cost | 13.08 | 18.56 | 0.585 | -31.9 | 99.9 | 0.19 | 2.52 | 1 | 14.04 | 162 |
| R1 no cost (a buyer who simply waits a day) | 13.31 | 18.53 | 0.596 | -31.7 | 99.8 | 0.4 | 2.77 | 1 | 14.24 | 323 |

2008-2016

| rule | return %/yr | volatility | Sharpe | worst drop % | time invested % | alpha %/yr | alpha t | beta | return at holding's risk %/yr | signals |
|---|---|---|---|---|---|---|---|---|---|---|
| hold the whole group equally | 14.05 | 22.57 | 0.685 | -47.2 | 100 | 0 | NaN | 1 | 15.7 | 0 |
| R1 out 1 day, normal cost | 14.39 | 22.44 | 0.701 | -46.8 | 99.7 | 0.37 | 1.4 | 0.99 | 16.06 | 571 |
| R1 out 1 day, double cost | 14.3 | 22.44 | 0.697 | -46.9 | 99.7 | 0.28 | 1.08 | 0.99 | 15.97 | 571 |
| R1 one bar late (sell next open, back the open after) | 13.97 | 22.42 | 0.685 | -48.5 | 99.7 | 0.05 | 0.08 | 0.99 | 15.7 | 571 |
| R1 out 2 days, normal cost | 13.83 | 22.34 | 0.681 | -47.3 | 99.3 | -0.05 | -0.11 | 0.99 | 15.61 | 571 |
| R1 threshold 2.5, normal cost | 14.45 | 22.42 | 0.704 | -46.8 | 99.5 | 0.44 | 1.41 | 0.99 | 16.13 | 798 |
| R1 threshold 4, normal cost | 14.26 | 22.53 | 0.694 | -47.5 | 99.8 | 0.2 | 1.43 | 1 | 15.9 | 293 |
| R1 no cost (a buyer who simply waits a day) | 14.49 | 22.44 | 0.705 | -46.8 | 99.7 | 0.46 | 1.7 | 0.99 | 16.15 | 571 |

2000-2016

| rule | return %/yr | volatility | Sharpe | worst drop % | time invested % | alpha %/yr | alpha t | beta | return at holding's risk %/yr | signals |
|---|---|---|---|---|---|---|---|---|---|---|
| hold the whole group equally | 13.5 | 20.79 | 0.635 | -49.5 | 100 | 0 | NaN | 1 | 14.82 | 0 |
| R1 out 1 day, normal cost | 13.85 | 20.7 | 0.652 | -49.3 | 99.7 | 0.35 | 2.27 | 0.99 | 15.17 | 894 |
| R1 out 1 day, double cost | 13.76 | 20.7 | 0.649 | -49.3 | 99.7 | 0.28 | 1.81 | 0.99 | 15.11 | 894 |
| R1 one bar late (sell next open, back the open after) | 13.58 | 20.69 | 0.641 | -50.9 | 99.7 | 0.14 | 0.43 | 0.99 | 14.94 | 894 |
| R1 out 2 days, normal cost | 13.6 | 20.62 | 0.643 | -49.8 | 99.4 | 0.18 | 0.66 | 0.99 | 14.98 | 894 |
| R1 threshold 2.5, normal cost | 13.87 | 20.67 | 0.654 | -49.3 | 99.6 | 0.39 | 2.12 | 0.99 | 15.21 | 1274 |
| R1 threshold 4, normal cost | 13.7 | 20.76 | 0.645 | -49.8 | 99.8 | 0.19 | 2.37 | 1 | 15.02 | 455 |
| R1 no cost (a buyer who simply waits a day) | 13.93 | 20.7 | 0.656 | -49.2 | 99.7 | 0.43 | 2.72 | 0.99 | 15.25 | 894 |

Per stock, 2000-2016, normal cost: the rule beat holding that stock in 55 of 73 names; average difference 0.32% a year.

## K3. ETFs: up-gap of 3 volatilities or more, open to close

Main cells (discovery / confirmation):

| version | trades | N % | N t | B % | B t | raw % |
|---|---|---|---|---|---|---|
| up 1-2, same day | 2411/5239 | -0.15 / 0.04 (pooled -0.03) | -4.8 / 1.7 (pooled -1.6) | -0.18 / 0.04 (pooled -0.05) | -6.9 / 1.6 (pooled -2.7) | -0.17 / 0.05 |
| up 2-3, same day | 222/523 | -0.53 / -0.03 (pooled -0.21) | -4.5 / -0.5 (pooled -3.7) | -0.50 / -0.03 (pooled -0.20) | -4.8 / -0.5 (pooled -3.5) | -0.55 / -0.03 |
| up 3+, same day | 52/125 | -1.21 / -0.46 (pooled -0.77) | -3.4 / -2.7 (pooled -4.3) | -1.29 / -0.58 (pooled -0.87) | -3.9 / -2.5 (pooled -4.6) | -1.23 / -0.45 |

One bar late (buy that day's close instead, hold one day):

| version | trades | N % | N t | B % | B t | raw % |
|---|---|---|---|---|---|---|
| up 3+, from the close, 1 day | 52/125 | -0.15 / 0.24 (pooled 0.08) | -1.0 / 1.3 (pooled 0.6) | -0.03 / 0.14 (pooled 0.07) | -0.3 / 0.7 (pooled 0.5) | -0.12 / 0.25 |

Neighbours:

| version | trades | N % | N t | B % | B t | raw % |
|---|---|---|---|---|---|---|
| up 3+, volatility over 60 days | 48/111 | -1.78 / -0.68 (pooled -1.23) | -4.5 / -2.4 (pooled -5.1) | -1.83 / -0.83 (pooled -1.33) | -4.7 / -2.8 (pooled -5.4) | -1.80 / -0.67 |
| up 2.5+ | 121/272 | -1.00 / -0.22 (pooled -0.55) | -4.8 / -2.1 (pooled -5.2) | -0.98 / -0.31 (pooled -0.59) | -5.0 / -2.5 (pooled -5.4) | -1.02 / -0.21 |
| up 3.5+ | 29/63 | -1.97 / -0.70 (pooled -1.27) | -3.7 / -2.4 (pooled -4.4) | -1.99 / -0.92 (pooled -1.40) | -3.8 / -2.2 (pooled -4.3) | -1.99 / -0.69 |

Sub-periods (N effect, with t; B in brackets):

| cell | 2000-2003 | 2004-2007 | 2008-2012 | 2013-2016 |
|---|---|---|---|---|
| up 3+, same day | 0.41 (t 0.4; B -0.07, t -0.1; n 10) | -1.60 (t -4.3; B -1.59, t -4.5; n 42) | -0.91 (t -2.9; B -1.11, t -2.4; n 56) | -0.07 (t -0.4; B -0.12, t -0.8; n 69) |
| up 2-3, same day | -0.43 (t -1.5; B -0.40, t -1.8; n 46) | -0.55 (t -4.6; B -0.53, t -4.5; n 176) | -0.09 (t -0.9; B -0.09, t -0.8; n 269) | 0.03 (t 0.5; B 0.03, t 0.4; n 254) |

Concentration, up 3+: Signal days 111. The 10 best days supply 52% of the total effect; without them the effect is -0.41% per signal day (with them -0.77%).

By year (N effect in % per signal day, signal days): 2000: 1.87 (1), 2001: 2.10 (2), 2002: -0.92 (2), 2003: -0.17 (4), 2004: -1.50 (9), 2005: -1.63 (3), 2006: -1.14 (12), 2007: -2.10 (13), 2008: -1.53 (14), 2009: 0.01 (2), 2010: -0.33 (4), 2011: -0.41 (5), 2012: -0.55 (5), 2013: 0.01 (6), 2014: -0.04 (12), 2015: -0.43 (6), 2016: 0.06 (11)

Which funds (signals 2000-2016): SHY 13, FXY 11, EWJ 10, XLF 8, XLV 8, FXI 7, EWZ 7, IEF 7, DBC 7, FXE 6, XLI 6, XLP 6, XLU 6, DIA 5, TLT 5, AGG 5, UUP 5, EFA 4, EEM 4, LQD 4, XLK 4, XLY 4, IBB 4, IWM 3, VGK 3, GLD 3, MDY 2, HYG 2, BIL 2, SLV 2, XLB 2, SMH 2, XBI 2, KRE 2, GDX 2, SPY 1, QQQ 1, USO 1, VNQ 1

The 12 worst open-to-close days among them (fund, date, gap %, open-to-close %): KRE 20080919 29.03 -21.93; XLY 20080919 10.45 -8.23; XLF 20080919 22.10 -7.52; XLK 20080919 7.40 -6.21; IWM 20021112 8.18 -6.08; XLP 20080919 6.23 -6.07; DBC 20071107 5.23 -5.45; XLI 20080919 8.68 -5.40; IWM 20080919 9.92 -4.97; EWJ 20040726 5.41 -4.65; EEM 20150825 6.19 -4.63; FXI 20150825 6.92 -4.34

As a traded rule (every ETF held equally all the time, except: sold at the open of a 3+ up-gap day and bought back at that close).

2000-2007

| rule | return %/yr | volatility | Sharpe | worst drop % | time invested % | alpha %/yr | alpha t | beta | return at holding's risk %/yr | signals |
|---|---|---|---|---|---|---|---|---|---|---|
| hold the whole group equally | 5.4 | 17.02 | 0.208 | -42.3 | 100 | 0 | NaN | 1 | 6.71 | 0 |
| R3 normal cost | 5.63 | 17.01 | 0.221 | -42.5 | 99.9 | 0.22 | 2.55 | 1 | 6.93 | 52 |
| R3 double cost | 5.62 | 17.01 | 0.22 | -42.5 | 99.9 | 0.2 | 2.39 | 1 | 6.91 | 52 |
| R3 no cost (a buyer who waits for the close) | 5.65 | 17.01 | 0.222 | -42.5 | 99.9 | 0.23 | 2.71 | 1 | 6.94 | 52 |

2008-2016

| rule | return %/yr | volatility | Sharpe | worst drop % | time invested % | alpha %/yr | alpha t | beta | return at holding's risk %/yr | signals |
|---|---|---|---|---|---|---|---|---|---|---|
| hold the whole group equally | 4.43 | 15.59 | 0.341 | -38.8 | 100 | 0 | NaN | 1 | 5.55 | 0 |
| R3 normal cost | 4.73 | 15.64 | 0.358 | -37.7 | 99.9 | 0.27 | 1.39 | 1 | 5.82 | 125 |
| R3 double cost | 4.71 | 15.64 | 0.357 | -37.7 | 99.9 | 0.25 | 1.3 | 1 | 5.8 | 125 |
| R3 no cost (a buyer who waits for the close) | 4.75 | 15.64 | 0.359 | -37.7 | 99.9 | 0.29 | 1.48 | 1 | 5.83 | 125 |

2000-2016

| rule | return %/yr | volatility | Sharpe | worst drop % | time invested % | alpha %/yr | alpha t | beta | return at holding's risk %/yr | signals |
|---|---|---|---|---|---|---|---|---|---|---|
| hold the whole group equally | 4.89 | 16.28 | 0.275 | -42.3 | 100 | 0 | NaN | 1 | 6.09 | 0 |
| R3 normal cost | 5.15 | 16.3 | 0.291 | -42.5 | 99.9 | 0.25 | 2.24 | 1 | 6.35 | 177 |
| R3 double cost | 5.13 | 16.3 | 0.29 | -42.5 | 99.9 | 0.23 | 2.09 | 1 | 6.34 | 177 |
| R3 no cost (a buyer who waits for the close) | 5.17 | 16.3 | 0.292 | -42.5 | 99.9 | 0.27 | 2.38 | 1 | 6.37 | 177 |

## Near miss. Stocks: close breakout on volume 1.5x its 50-day average, next day open to close

| breakout | trades | N % disc / conf | N t disc / conf (pooled) | B t pooled | one bar late N % (t pooled) |
|---|---|---|---|---|---|
| C20 | 2255/1965 | 0.19 / 0.09 | 3.0 / 1.3 (3.1) | 3.3 | 0.02 (0.4) |
| C55 | 1768/1572 | 0.22 / 0.14 | 3.3 / 2.3 (4.0) | 4.1 | 0.00 (0.0) |
| C100 | 1491/1359 | 0.21 / 0.05 | 3.0 / 0.9 (3.0) | 3.3 | 0.02 (0.4) |
| C250 | 1152/1057 | 0.15 / 0.06 | 1.9 / 1.1 (2.2) | 2.9 | 0.04 (0.7) |

## Peek test

Every signal (all 118 signal series per group and the three frozen rules) was rebuilt on data cut off at 8 dates (20020628, 20041231, 20070629, 20091231, 20111230, 20130628, 20141231, 20160630) and compared with the full build over the last 300 bars before each cut.
Checked 30850039 signal values: 0 mismatches, of which 0 come from the bad-open mask of the cut-off year being judged on a part-year (a data-quality mask, not a signal) and 0 from anything else.

Extra measurements made in this file (not part of the 1,048 counted cells): 52.
