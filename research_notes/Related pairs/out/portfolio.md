# Rules as an account, 19940103 to 20161231 (node portfolio.js). Bought at the next open, costs included.

## Panel ALL (the 41 fixed pairs, both directions)

| account | return/yr | volatility | Sharpe | worst drop | time invested | alpha vs the list held equally | alpha vs SPY |
|---|---|---|---|---|---|---|---|
| the list held equally (benchmark) | 14.3% | 18.59% | 0.68 | -47.3% | 100% | 0% (t NaN, beta 1) | 5.08% (t 4.71, beta 0.94) |
| SPY held | 9.07% | 18.95% | 0.423 | -55.4% | 100% | -4.35% (t -3.96, beta 0.98) | 0% (t NaN, beta 1) |
| reference rule Z60 k2 LAGGARD, 10 slots, 1x cost | 9.52% | 15.89% | 0.497 | -45% | 60% | -0.98% (t -0.52, beta 0.7) | 2.43% (t 1.26, beta 0.68) |
| reference rule Z60 k2 LAGGARD, 10 slots, bought at the NEXT close instead of the next open | 8.43% | 15.72% | 0.436 | -48.4% | 60% | -1.95% (t -1.05, beta 0.7) | 1.45% (t 0.76, beta 0.68) |
| ... reference rule Z60 k2 LAGGARD, 19940103-20061231 only | 11.79% | 14.14% | 0.586 | -31.3% | 60% | -0.92% (t -0.38, beta 0.64) | 3.32% (t 1.31, beta 0.62) |
| ... reference rule Z60 k2 LAGGARD, 20070101-20161231 only | 6.64% | 17.9% | 0.412 | -45% | 60% | -0.53% (t -0.18, beta 0.76) | 1.46% (t 0.5, beta 0.73) |
| ... reference rule Z60 k2 LAGGARD: at the volatility of the list held equally it would have made about 11.7%/yr against 15.1%/yr for holding | | | | | | | |
| reference rule Z60 k2 LAGGARD, 10 slots, 2x cost | 7.8% | 15.89% | 0.397 | -47.7% | 60% | -2.56% (t -1.35, beta 0.7) | 0.85% (t 0.44, beta 0.68) |
| near miss Z20 k1.5 LAGGARD, 10 slots, 1x cost | 15.01% | 19.13% | 0.698 | -43.7% | 86% | 1.56% (t 0.93, beta 0.93) | 6.13% (t 3.39, beta 0.9) |
| near miss Z20 k1.5 LAGGARD, 10 slots, bought at the NEXT close instead of the next open | 12.97% | 18.9% | 0.609 | -50.3% | 86% | -0.14% (t -0.08, beta 0.92) | 4.4% (t 2.45, beta 0.89) |
| ... near miss Z20 k1.5 LAGGARD, 19940103-20061231 only | 18.66% | 17.51% | 0.844 | -40.4% | 86% | 2.06% (t 0.87, beta 0.89) | 7.93% (t 3.11, beta 0.86) |
| ... near miss Z20 k1.5 LAGGARD, 20070101-20161231 only | 10.43% | 21.05% | 0.546 | -43.7% | 86% | 1.3% (t 0.56, beta 0.98) | 3.93% (t 1.58, beta 0.94) |
| ... near miss Z20 k1.5 LAGGARD: at the volatility of the list held equally it would have made about 15.4%/yr against 15.1%/yr for holding | | | | | | | |
| near miss Z20 k1.5 LAGGARD, 10 slots, 2x cost | 11.35% | 19.13% | 0.528 | -48.8% | 86% | -1.68% (t -1, beta 0.93) | 2.9% (t 1.6, beta 0.9) |
| mirror Z20 k1.5 LEADER, 10 slots, 1x cost | 2.18% | 17.63% | 0.071 | -61.8% | 86% | -9.67% (t -6.34, beta 0.86) | -5.44% (t -3.32, beta 0.83) |
| mirror Z20 k1.5 LEADER, 10 slots, bought at the NEXT close instead of the next open | 2.91% | 17.57% | 0.111 | -70% | 86% | -8.92% (t -5.86, beta 0.86) | -4.72% (t -2.92, beta 0.83) |
| ... mirror Z20 k1.5 LEADER, 19940103-20061231 only | 1.55% | 15.84% | -0.068 | -51.8% | 86% | -12.64% (t -6.06, beta 0.81) | -7.28% (t -3.19, beta 0.78) |
| ... mirror Z20 k1.5 LEADER, 20070101-20161231 only | 3% | 19.73% | 0.216 | -58.6% | 86% | -5.31% (t -2.46, beta 0.92) | -2.86% (t -1.26, beta 0.88) |
| ... mirror Z20 k1.5 LEADER: at the volatility of the list held equally it would have made about 3.8%/yr against 15.1%/yr for holding | | | | | | | |
| mirror Z20 k1.5 LEADER, 10 slots, 2x cost | -1.1% | 17.63% | -0.114 | -71.3% | 86% | -12.93% (t -8.48, beta 0.86) | -8.7% (t -5.3, beta 0.83) |

## Panel G (rule-chosen partner)

| account | return/yr | volatility | Sharpe | worst drop | time invested | alpha vs the list held equally | alpha vs SPY |
|---|---|---|---|---|---|---|---|
| the list held equally (benchmark) | 16.79% | 18.43% | 0.801 | -45.3% | 100% | 0% (t NaN, beta 1) | 7.25% (t 7.07, beta 0.94) |
| SPY held | 9.07% | 18.95% | 0.423 | -55.4% | 100% | -6.61% (t -6.27, beta 0.99) | 0% (t NaN, beta 1) |
| reference rule Z60 k2 LAGGARD, 10 slots, 1x cost | 13.82% | 18.3% | 0.664 | -36.1% | 75% | -0.04% (t -0.02, beta 0.83) | 5.92% (t 2.61, beta 0.78) |
| reference rule Z60 k2 LAGGARD, 10 slots, bought at the NEXT close instead of the next open | 13.09% | 17.98% | 0.637 | -38.3% | 75% | -0.59% (t -0.29, beta 0.82) | 5.29% (t 2.4, beta 0.77) |
| ... reference rule Z60 k2 LAGGARD, 19940103-20061231 only | 20.82% | 17.26% | 0.958 | -27.2% | 75% | 3.16% (t 1.07, beta 0.77) | 10.66% (t 3.32, beta 0.74) |
| ... reference rule Z60 k2 LAGGARD, 20070101-20161231 only | 5.32% | 19.56% | 0.33 | -36.1% | 75% | -3.67% (t -1.24, beta 0.88) | -0.11% (t -0.03, beta 0.81) |
| ... reference rule Z60 k2 LAGGARD: at the volatility of the list held equally it would have made about 14.7%/yr against 17.2%/yr for holding | | | | | | | |
| reference rule Z60 k2 LAGGARD, 10 slots, 2x cost | 11.41% | 18.3% | 0.547 | -37.6% | 75% | -2.19% (t -1.03, beta 0.83) | 3.78% (t 1.67, beta 0.78) |
| near miss Z20 k1.5 LAGGARD, 10 slots, 1x cost | 17.35% | 20.73% | 0.757 | -46.3% | 94% | 1.06% (t 0.52, beta 0.99) | 8.26% (t 3.59, beta 0.93) |
| near miss Z20 k1.5 LAGGARD, 10 slots, bought at the NEXT close instead of the next open | 17.28% | 20.66% | 0.755 | -48.1% | 94% | 1.01% (t 0.5, beta 0.99) | 8.2% (t 3.58, beta 0.92) |
| ... near miss Z20 k1.5 LAGGARD, 19940103-20061231 only | 26.34% | 20.6% | 1.051 | -46.1% | 94% | 4.31% (t 1.45, beta 1) | 14.03% (t 4.14, beta 0.95) |
| ... near miss Z20 k1.5 LAGGARD, 20070101-20161231 only | 6.6% | 20.88% | 0.38 | -46.3% | 94% | -3.3% (t -1.23, beta 0.98) | 0.67% (t 0.23, beta 0.9) |
| ... near miss Z20 k1.5 LAGGARD: at the volatility of the list held equally it would have made about 16.4%/yr against 17.2%/yr for holding | | | | | | | |
| near miss Z20 k1.5 LAGGARD, 10 slots, 2x cost | 12.92% | 20.73% | 0.571 | -48.9% | 94% | -2.79% (t -1.36, beta 0.99) | 4.42% (t 1.92, beta 0.93) |
| mirror Z20 k1.5 LEADER, 10 slots, 1x cost | 1.25% | 19.2% | 0.032 | -60.3% | 94% | -12.84% (t -6.64, beta 0.91) | -6.2% (t -2.86, beta 0.85) |
| mirror Z20 k1.5 LEADER, 10 slots, bought at the NEXT close instead of the next open | 1.63% | 19.3% | 0.053 | -70.6% | 94% | -12.61% (t -6.63, beta 0.92) | -5.91% (t -2.77, beta 0.86) |
| ... mirror Z20 k1.5 LEADER, 19940103-20061231 only | 2.16% | 19.46% | 0.009 | -57.2% | 94% | -16.25% (t -5.83, beta 0.95) | -7.04% (t -2.21, beta 0.9) |
| ... mirror Z20 k1.5 LEADER, 20070101-20161231 only | 0.07% | 18.85% | 0.064 | -56.7% | 94% | -8.82% (t -3.45, beta 0.87) | -5.27% (t -1.92, beta 0.8) |
| ... mirror Z20 k1.5 LEADER: at the volatility of the list held equally it would have made about 3.1%/yr against 17.2%/yr for holding | | | | | | | |
| mirror Z20 k1.5 LEADER, 10 slots, 2x cost | -2.53% | 19.2% | -0.166 | -71.5% | 94% | -16.65% (t -8.6, beta 0.91) | -10.01% (t -4.61, beta 0.85) |

## Per symbol: all-in while a trade is open, cash otherwise, against holding the same symbol

| rule | symbols | alpha positive | alpha t >= 2 | alpha t <= -2 | median alpha/yr | median time invested |
|---|---|---|---|---|---|---|
| reference rule Z60 k2 LAGGARD | 82 | 38 | 1 | 2 | -0.08% | 8% |
| near miss Z20 k1.5 LAGGARD | 82 | 38 | 1 | 5 | -0.15% | 16% |
| mirror Z20 k1.5 LEADER | 82 | 16 | 0 | 11 | -2.03% | 15% |

By chance alone about 2.5% of symbols would show t >= 2 and 2.5% t <= -2.

## Peek test (yq.leak: signals rebuilt on data cut short at 8 dates; any difference would mean the rule looks ahead)

- reference rule Z60 k2 LAGGARD, panel ALL: checked 154112, mismatches 0
- near miss Z20 k1.5 LAGGARD, panel ALL: checked 154112, mismatches 0
- mirror Z20 k1.5 LEADER, panel ALL: checked 154112, mismatches 0
- reference rule Z60 k2 LAGGARD, panel G: checked 281736, mismatches 0
- near miss Z20 k1.5 LAGGARD, panel G: checked 276920, mismatches 0
- mirror Z20 k1.5 LEADER, panel G: checked 284144, mismatches 0
- placebo with least-correlated partner (Z20 k2), all-in flags: checked 154112, mismatches 0
- a deliberately cheating copy (entry flagged one day before the signal) must be caught: mismatches 2

## Self-check

XLE bought when it lags SPY (Z60 k2), 50 trades, no cost: sum of daily returns from yq.run 82.8846%; sum of my trade pieces with held days split into night + day as yq.run does 82.8846% (must match); with held days as close-to-close, as scored, 83.9531%.
