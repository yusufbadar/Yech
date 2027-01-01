# Scoreboard (one row per idea; every single cell is in scoreboard_full.md)

For each idea the strongest of its cells is shown (strongest = largest pooled |t| on the weaker of the two yardsticks), so these are the best cases, not typical ones. N = against the market's own normal, B = against the equal-weight basket of its group on the same days. "Soft" = same sign everywhere, |t| >= 1.5 in each period and pooled |t| >= 3; "winner" = |t| >= 2 in each period and pooled |t| >= 4.0. Luck = the most soft cells the same idea produced in any of the 8 slid runs. Net = pooled size of the N effect minus a round trip at normal cost, and at double cost in brackets.

| group | idea | cells | strongest cell | N % disc / conf | N t disc / conf | B t disc / conf | soft (winner) cells | luck | net % (2x) | result |
|---|---|---|---|---|---|---|---|---|---|---|
| stock | A1 close above the highest close of 20/55/100/250 days | 24 | C55, 10d | -0.55 / -0.28 | -2.6 / -1.4 | -2.9 / -1.4 | 0 (0) | 0 | 0.33 (0.23) | FAIL: nothing |
| stock | A1 close above the highest high of 20/55/100/250 days | 24 | H55, 10d | -0.48 / -0.31 | -2.1 / -1.5 | -2.6 / -1.3 | 0 (0) | 1 | 0.30 (0.20) | FAIL: nothing |
| stock | A2 within 2% of the 52-week high | 6 | near.within2, 3d | -0.18 / -0.08 | -2.9 / -1.6 | -3.2 / -0.7 | 0 (0) | 0 | 0.04 (-0.06) | FAIL: nothing |
| stock | A2 2-10% below the 52-week high | 6 | near.2to10, 5d | -0.02 / -0.15 | -0.2 / -1.4 | -0.8 / -1.6 | 0 (0) | 0 | -0.03 (-0.13) | FAIL: nothing |
| stock | A2 10-25% below the 52-week high | 6 | near.10to25, 1d | -0.02 / -0.01 | -1.2 / -0.4 | -2.9 / -1.0 | 0 (0) | 0 | -0.08 (-0.18) | FAIL: nothing |
| stock | A2 more than 25% below the 52-week high | 6 | near.over25, 1d | -0.03 / 0.00 | -1.0 / 0.1 | -2.1 / -1.9 | 0 (0) | 0 | -0.08 (-0.18) | FAIL: nothing |
| stock | A3 first 52-week closing high after 3 or 6 months without one | 12 | drought63, 1d | 0.13 / 0.07 | 1.3 / 1.1 | 2.0 / 2.2 | 0 (0) | 0 | 0.00 (-0.10) | FAIL: nothing |
| stock | A4 breakout + volume 1.5x its 50-day average | 24 | C55.VOL.on, 1d | 0.22 / 0.14 | 3.3 / 2.3 | 3.3 / 2.5 | 1 (0) | 0 | 0.08 (-0.02) | FAIL: no cell clears the bar (near miss) |
| stock | A4 breakout + narrowest range of 4 days the day before | 24 | C55.NR4.on, 10d | -0.47 / -0.23 | -1.9 / -1.1 | -2.2 / -0.8 | 0 (0) | 0 | 0.26 (0.16) | FAIL: nothing |
| stock | A4 breakout + narrowest range of 7 days the day before | 24 | C20.NR7.on, 5d | -0.44 / -0.04 | -3.1 / -0.3 | -3.1 / -0.0 | 0 (0) | 0 | 0.16 (0.06) | FAIL: nothing |
| stock | A4 breakout + tight 10-day range against 60-day range | 24 | C55.TIGHT.on, 1d | 0.08 / 0.02 | 1.8 / 0.6 | 2.4 / 1.2 | 0 (0) | 0 | -0.05 (-0.15) | FAIL: nothing |
| stock | A4 breakout + market above its 200-day average | 24 | C55.MKT.on, 1d | 0.06 / 0.05 | 1.6 / 1.9 | 2.9 / 3.1 | 0 (0) | 0 | -0.05 (-0.15) | FAIL: nothing |
| stock | A4 breakout + stronger than the market over 3 months | 24 | C55.RS3.on, 10d | -0.55 / -0.23 | -2.5 / -1.1 | -2.7 / -0.6 | 0 (0) | 0 | 0.31 (0.21) | FAIL: nothing |
| stock | A4 breakout + stronger than the market over 6 months | 24 | C55.RS6.on, 10d | -0.49 / -0.27 | -2.2 / -1.2 | -2.3 / -0.9 | 0 (0) | 0 | 0.29 (0.19) | FAIL: nothing |
| stock | A5 failed breakout (back below the level within 3 days) | 24 | C250.FAIL, 1d | -0.05 / -0.05 | -1.1 / -1.6 | -1.2 / -1.3 | 0 (0) | 0 | -0.05 (-0.15) | FAIL: nothing |
| stock | A5 breakout that held for 3 days | 24 | C55.HELD, 5d | -0.30 / -0.18 | -2.3 / -1.6 | -2.2 / -1.9 | 0 (0) | 0 | 0.15 (0.05) | FAIL: nothing |
| stock | B1 gap up 0.5-2 volatilities, open to close | 6 | up.0.5-1.all, open to close | -0.10 / -0.07 | -2.9 / -1.9 | -3.7 / -2.7 | 2 (0) | 0 | -0.02 (-0.12) | FAIL: no cell clears the bar (near miss) |
| stock | B1 gap up 2+ volatilities, open to close | 6 | up.2-3.against, open to close | -0.09 / -0.73 | -0.6 / -2.9 | -0.3 / -3.1 | 0 (0) | 0 | 0.30 (0.20) | FAIL: nothing |
| stock | B1 gap down 0.5-2 volatilities, open to close | 6 | dn.0.5-1.against, open to close | 0.20 / 0.13 | 5.1 / 2.9 | 6.1 / 4.8 | 4 (4) | 0 | 0.06 (-0.04) | FAIL as a trade: clears the t bar, but sign flips one bar late and nothing is left at double cost in 2008-2016 |
| stock | B1 gap down 2+ volatilities, open to close | 6 | dn.2-3.against, open to close | 0.39 / 0.03 | 1.9 / 0.2 | 2.1 / 0.8 | 0 (0) | 0 | 0.08 (-0.02) | FAIL: nothing |
| stock | B3 gap up 0.5-1 volatilities, next 1-10 days from the close | 25 | up.0.5-1.with, 10d | -0.31 / -0.29 | -1.2 / -1.2 | -0.9 / -1.8 | 0 (0) | 0 | 0.20 (0.10) | FAIL: nothing |
| stock | B3 gap up 1-2 volatilities, next 1-10 days from the close | 25 | up.1-2.against, 3d | 0.44 / 0.35 | 3.1 / 1.9 | 3.3 / 2.7 | 4 (0) | 0 | 0.30 (0.20) | FAIL: no cell clears the bar (near miss) |
| stock | B3 gap up 2-3 volatilities, next 1-10 days from the close | 25 | up.2-3.normvol, 2d | 0.08 / -0.51 | 0.4 / -1.5 | -0.0 / -2.0 | 0 (0) | 0 | 0.10 (0.00) | FAIL: nothing |
| stock | B3 gap up 3+ volatilities, next 1-10 days from the close | 25 | up.3+.all, 5d | 1.09 / 0.32 | 2.7 / 1.1 | 3.3 / 1.6 | 0 (0) | 0 | 0.53 (0.43) | FAIL: nothing |
| stock | B3 gap down 0.5-1 volatilities, next 1-10 days from the close | 25 | dn.0.5-1.against, 2d | -0.11 / -0.07 | -1.6 / -1.0 | -2.6 / -1.5 | 0 (0) | 0 | -0.01 (-0.11) | FAIL: nothing |
| stock | B3 gap down 1-2 volatilities, next 1-10 days from the close | 25 | dn.1-2.against, 1d | -0.25 / -0.04 | -4.0 / -0.7 | -3.6 / -0.1 | 0 (0) | 0 | 0.05 (-0.05) | FAIL: nothing |
| stock | B3 gap down 2-3 volatilities, next 1-10 days from the close | 25 | dn.2-3.against, 5d | -1.21 / -0.26 | -2.6 / -1.1 | -2.7 / -2.0 | 0 (0) | 0 | 0.57 (0.47) | FAIL: nothing |
| stock | B3 gap down 3+ volatilities, next 1-10 days from the close | 25 | dn.3+.hivol, 1d | -0.57 / -0.45 | -3.4 / -2.8 | -3.2 / -3.7 | 7 (2) | 0 | 0.40 (0.30) | PASS as STAY OUT (1 day), narrowly |
| etf | A1 close above the highest close of 20/55/100/250 days | 24 | C250, 1d | -0.05 / -0.03 | -1.3 / -1.7 | -0.2 / -1.4 | 0 (0) | 0 | -0.02 (-0.08) | FAIL: nothing |
| etf | A1 close above the highest high of 20/55/100/250 days | 24 | H55, 3d | -0.25 / -0.08 | -2.9 / -1.5 | -2.2 / -1.1 | 0 (0) | 0 | 0.07 (0.01) | FAIL: nothing |
| etf | A2 within 2% of the 52-week high | 6 | near.within2, 5d | -0.22 / -0.01 | -2.4 / -0.2 | -1.4 / -0.1 | 0 (0) | 0 | 0.02 (-0.04) | FAIL: nothing |
| etf | A2 2-10% below the 52-week high | 6 | near.2to10, 1d | -0.03 / -0.01 | -1.7 / -1.0 | -0.5 / -0.8 | 0 (0) | 0 | -0.04 (-0.10) | FAIL: nothing |
| etf | A2 10-25% below the 52-week high | 6 | near.10to25, 60d | -0.65 / -1.15 | -0.4 / -0.9 | -0.1 / -1.9 | 0 (0) | 0 | 0.89 (0.83) | FAIL: nothing |
| etf | A2 more than 25% below the 52-week high | 6 | near.over25, 1d | 0.07 / 0.00 | 1.0 / 0.1 | 0.6 / -1.1 | 0 (0) | 0 | -0.04 (-0.10) | FAIL: nothing |
| etf | A3 first 52-week closing high after 3 or 6 months without one | 12 | drought126, 1d | -0.04 / -0.10 | -0.3 / -1.5 | 0.1 / -2.0 | 0 (0) | 0 | 0.02 (-0.04) | FAIL: nothing |
| etf | A4 breakout + volume 1.5x its 50-day average | 24 | C250.VOL.on, 1d | -0.12 / -0.08 | -1.8 / -1.8 | -0.7 / -1.4 | 0 (0) | 0 | 0.03 (-0.03) | FAIL: nothing |
| etf | A4 breakout + narrowest range of 4 days the day before | 24 | C20.NR4.on, 5d | -0.17 / -0.12 | -1.2 / -1.2 | -0.1 / -1.7 | 0 (0) | 0 | 0.08 (0.02) | FAIL: nothing |
| etf | A4 breakout + narrowest range of 7 days the day before | 24 | C20.NR7.on, 5d | -0.19 / -0.25 | -1.1 / -2.4 | -0.5 / -2.1 | 0 (0) | 0 | 0.17 (0.11) | FAIL: nothing |
| etf | A4 breakout + tight 10-day range against 60-day range | 24 | C20.TIGHT.on, 5d | -0.02 / -0.20 | -0.1 / -2.1 | 0.5 / -2.1 | 0 (0) | 0 | 0.08 (0.02) | FAIL: nothing |
| etf | A4 breakout + market above its 200-day average | 24 | C20.MKT.on, 1d | 0.05 / 0.00 | 1.6 / 0.1 | 3.9 / 0.7 | 0 (0) | 0 | -0.04 (-0.10) | FAIL: nothing |
| etf | A4 breakout + stronger than the market over 3 months | 24 | C250.RS3.on, 1d | -0.05 / -0.05 | -1.2 / -2.3 | -0.4 / -1.7 | 0 (0) | 0 | -0.01 (-0.07) | FAIL: nothing |
| etf | A4 breakout + stronger than the market over 6 months | 24 | C250.RS6.on, 1d | -0.05 / -0.05 | -1.2 / -2.0 | -0.7 / -1.5 | 0 (0) | 0 | -0.01 (-0.07) | FAIL: nothing |
| etf | A5 failed breakout (back below the level within 3 days) | 24 | C250.FAIL, 1d | -0.14 / -0.02 | -2.6 / -0.6 | -1.9 / -0.6 | 0 (0) | 0 | -0.01 (-0.07) | FAIL: nothing |
| etf | A5 breakout that held for 3 days | 24 | C20.HELD, 3d | -0.22 / -0.10 | -2.4 / -1.7 | -2.6 / -1.9 | 0 (0) | 0 | 0.07 (0.01) | FAIL: nothing |
| etf | B1 gap up 0.5-2 volatilities, open to close | 6 | up.1-2.with, open to close | -0.17 / 0.03 | -4.9 / 1.0 | -6.6 / 1.1 | 0 (0) | 0 | -0.01 (-0.07) | FAIL: nothing |
| etf | B1 gap up 2+ volatilities, open to close | 6 | up.3+.all, open to close | -1.21 / -0.46 | -3.4 / -2.7 | -3.9 / -2.5 | 2 (1) | 0 | 0.71 (0.65) | FAIL: clears the t bar, but sign flips one bar late and the effect is zero in 2013-2016 |
| etf | B1 gap down 0.5-2 volatilities, open to close | 6 | dn.0.5-1.all, open to close | 0.12 / -0.01 | 4.4 / -0.7 | 7.5 / -0.7 | 0 (0) | 0 | -0.02 (-0.08) | FAIL: nothing |
| etf | B1 gap down 2+ volatilities, open to close | 6 | dn.3+.all, open to close | 1.30 / 0.14 | 3.3 / 0.8 | 3.9 / -0.1 | 0 (0) | 0 | 0.47 (0.41) | FAIL: nothing |
| etf | B3 gap up 0.5-1 volatilities, next 1-10 days from the close | 25 | up.0.5-1.all, 1d | -0.02 / -0.04 | -0.6 / -1.7 | 0.1 / -2.1 | 0 (0) | 0 | -0.03 (-0.09) | FAIL: nothing |
| etf | B3 gap up 1-2 volatilities, next 1-10 days from the close | 25 | up.1-2.hivol, 1d | -0.11 / -0.09 | -1.6 / -1.5 | -0.6 / -1.5 | 0 (0) | 0 | 0.04 (-0.02) | FAIL: nothing |
| etf | B3 gap up 2-3 volatilities, next 1-10 days from the close | 25 | up.2-3.hivol, 5d | -0.62 / -0.18 | -1.3 / -0.6 | -1.5 / -1.0 | 0 (0) | 0 | 0.25 (0.19) | FAIL: nothing |
| etf | B3 gap up 3+ volatilities, next 1-10 days from the close | 25 | up.3+.with, 5d | -0.49 / -0.77 | -1.1 / -1.8 | 0.0 / -2.1 | 0 (0) | 0 | 0.59 (0.53) | FAIL: nothing |
| etf | B3 gap down 0.5-1 volatilities, next 1-10 days from the close | 25 | dn.0.5-1.hivol, 2d | 0.08 / 0.09 | 0.8 / 1.0 | 1.3 / 1.0 | 0 (0) | 0 | 0.03 (-0.03) | FAIL: nothing |
| etf | B3 gap down 1-2 volatilities, next 1-10 days from the close | 25 | dn.1-2.normvol, 2d | 0.02 / -0.10 | 0.3 / -1.8 | -0.3 / -3.1 | 0 (0) | 0 | -0.00 (-0.06) | FAIL: nothing |
| etf | B3 gap down 2-3 volatilities, next 1-10 days from the close | 25 | dn.2-3.all, 1d | -0.38 / -0.10 | -2.3 / -0.9 | -2.3 / -0.9 | 0 (0) | 0 | 0.13 (0.07) | FAIL: nothing |
| etf | B3 gap down 3+ volatilities, next 1-10 days from the close | 25 | dn.3+.hivol, 10d | 2.00 / 0.66 | 1.9 / 0.8 | 2.9 / 0.8 | 0 (0) | 0 | 0.94 (0.88) | FAIL: nothing |
