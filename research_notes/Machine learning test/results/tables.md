# Tables behind RESULTS.md (made by report.py from results/*.json)

All alpha figures are after costs, against the same panel held equally, unless a column says otherwise.


## Validation 2002-2008, 26 stock ETFs: 26 markets, 100734 usable rows

Alpha t of each setting's top-10% rule, by holding period (days). * = in a position on fewer than 5% of days (not eligible).

| setting | h=1 | h=3 | h=5 | h=10 |
| --- | --- | --- | --- | --- |
| ridge_c0.1 | -0.36 | 0.05 | -0.08 | -0.56 |
| ridge_c1 | -0.89 | 1.05 | 0.56 | -0.39 |
| ridge_c10 | 0.19 | 1.15 | 0.81 | 0.33 |
| logit_c0.1 | 0.12 | 0.20 | 0.02 | -0.91 |
| logit_c1 | -0.15 | 1.46 | 0.80 | -0.30 |
| logit_c10 | 0.14 | 0.93 | 0.74 | 0.17 |
| gbt_reg_d2_n100 | -0.15 | 0.95 | 0.59 | 0.30 |
| gbt_reg_d2_n300 | -0.22 | 1.59 | 0.83 | 0.11 |
| gbt_reg_d3_n100 | 1.29 | 1.28 | 0.92 | -0.11 |
| gbt_reg_d3_n300 | 0.59 | 1.14 | 0.45 | 0.05 |
| gbt_sign_d2_n100 | -0.35 | 0.80 | 0.72 | -1.20 |
| gbt_sign_d2_n300 | 0.18 | 1.40 | 1.07 | -0.71 |
| gbt_sign_d3_n100 | 0.12 | 1.34 | 0.49 | -1.40 |
| gbt_sign_d3_n300 | 0.92 | 2.27 | 1.26 | -0.28 |
| rf_reg_d4 | -1.03 | 1.57 | 1.63 | 0.50 |
| rf_reg_d6 | -0.27 | 1.31 | 1.46 | -0.05 |
| rf_sign_d4 | -0.94 | 0.78 | 0.43 | -0.20 |
| rf_sign_d6 | -1.47 | 0.21 | -0.00 | -0.44 |

Average alpha t over the 18 settings, by holding period: h=1: -0.13 (0 of 18 at 2 or more), h=3: 1.08 (1 of 18 at 2 or more), h=5: 0.71 (0 of 18 at 2 or more), h=10: -0.28 (0 of 18 at 2 or more)

Settings with alpha t >= 2: 1 of 72. Best eligible: 2.27. Panel winner: gbt_sign_d3_n300, h=3.

Benchmarks 2002-2008 (after costs):

|  | return %/yr | vol % | Sharpe | worst drop % | time invested | alpha %/yr | alpha t |
| --- | --- | --- | --- | --- | --- | --- | --- |
| panel held equally | 3.14 | 22.76 | 0.14 | -49.8 | 100% |  |  |
| SPY held | -1.56 | 21.56 | -0.081 | -51.0 | 100% |  |  |
| washout on SPY (alpha vs SPY) | 11.32 | 14.06 | 0.654 | -17.1 | 28% | 9.97 | 2.54 |
| washout on the panel (alpha vs panel) | 13.4 | 14.25 | 0.778 | -14.3 | 28% | 9.79 | 2.39 |

Family winners in 2002-2008:

| family | setting | h | alpha t | alpha %/yr | alpha t at 2x cost | return %/yr | Sharpe | worst drop % | days invested | turnover x/yr | rank IC (t) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ridge | ridge_c10 | 3 | 1.15 | 6.14 | 0.71 | 8.45 | 0.339 | -49.1 | 87% | 77.8 | 0.021 (1.7) |
| logit | logit_c1 | 3 | 1.46 | 7.46 | 0.95 | 10.21 | 0.407 | -38.5 | 87% | 86.7 | 0.010 (0.8) |
| gbt | gbt_sign_d3_n300 | 3 | 2.27 | 9.84 | 1.68 | 13.43 | 0.579 | -26.8 | 81% | 84.7 | 0.008 (0.7) |
| rf | rf_reg_d4 | 5 | 1.63 | 9.3 | 1.41 | 12.05 | 0.468 | -42.4 | 76% | 43.0 | 0.021 (1.2) |

## Validation 2002-2008, stocks (survivors): 77 markets, 380918 usable rows

Alpha t of each setting's top-10% rule, by holding period (days). * = in a position on fewer than 5% of days (not eligible).

| setting | h=1 | h=3 | h=5 | h=10 |
| --- | --- | --- | --- | --- |
| ridge_c0.1 | -0.86 | 0.01 | 0.52 | -0.61 |
| ridge_c1 | -1.89 | 0.77 | 1.35 | 0.36 |
| ridge_c10 | -0.54 | 2.17 | 2.00 | 1.10 |
| logit_c0.1 | 0.08 | 1.75 | 0.40 | -0.40 |
| logit_c1 | 0.34 | 2.40 | 1.23 | 0.65 |
| logit_c10 | 1.61 | 2.58 | 1.75 | 1.35 |
| gbt_reg_d2_n100 | 0.42 | 2.38 | 1.15 | -0.06 |
| gbt_reg_d2_n300 | 0.85 | 2.32 | 1.33 | 0.42 |
| gbt_reg_d3_n100 | -0.01 | 2.18 | 1.07 | -0.07 |
| gbt_reg_d3_n300 | 0.42 | 2.31 | 1.47 | 0.51 |
| gbt_sign_d2_n100 | 0.90 | 2.86 | 2.07 | 0.71 |
| gbt_sign_d2_n300 | 0.58 | 2.98 | 2.22 | 1.11 |
| gbt_sign_d3_n100 | 0.88 | 2.58 | 2.05 | 1.17 |
| gbt_sign_d3_n300 | 0.71 | 2.54 | 2.21 | 0.54 |
| rf_reg_d4 | -1.00 | 2.10 | 1.00 | 0.74 |
| rf_reg_d6 | 0.05 | 2.71 | 0.76 | 0.59 |
| rf_sign_d4 | -0.88 | 1.62 | 0.77 | 0.78 |
| rf_sign_d6 | 0.37 | 2.81 | 1.68 | 0.16 |

Average alpha t over the 18 settings, by holding period: h=1: 0.11 (0 of 18 at 2 or more), h=3: 2.17 (14 of 18 at 2 or more), h=5: 1.39 (5 of 18 at 2 or more), h=10: 0.50 (0 of 18 at 2 or more)

Settings with alpha t >= 2: 19 of 72. Best eligible: 2.98. Panel winner: gbt_sign_d2_n300, h=3.

Benchmarks 2002-2008 (after costs):

|  | return %/yr | vol % | Sharpe | worst drop % | time invested | alpha %/yr | alpha t |
| --- | --- | --- | --- | --- | --- | --- | --- |
| panel held equally | 5.83 | 22.71 | 0.253 | -48.8 | 100% |  |  |
| SPY held | -1.56 | 21.56 | -0.081 | -51.0 | 100% |  |  |
| washout on SPY (alpha vs SPY) | 11.32 | 14.06 | 0.654 | -17.1 | 28% | 9.97 | 2.54 |
| washout on the panel (alpha vs panel) | 13.05 | 14.38 | 0.751 | -15.6 | 28% | 8.44 | 2.04 |

Family winners in 2002-2008:

| family | setting | h | alpha t | alpha %/yr | alpha t at 2x cost | return %/yr | Sharpe | worst drop % | days invested | turnover x/yr | rank IC (t) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ridge | ridge_c10 | 3 | 2.17 | 11.87 | 1.3 | 17.99 | 0.637 | -41.4 | 95% | 95.0 | 0.015 (2.0) |
| logit | logit_c10 | 3 | 2.58 | 12.79 | 1.88 | 19.1 | 0.76 | -31.0 | 76% | 69.5 | 0.017 (2.3) |
| gbt | gbt_sign_d2_n300 | 3 | 2.98 | 13.66 | 2.18 | 20.13 | 0.846 | -31.0 | 73% | 73.6 | 0.036 (5.4) |
| rf | rf_sign_d6 | 3 | 2.81 | 11.87 | 2.12 | 17.78 | 0.853 | -24.7 | 57% | 59.1 | 0.025 (3.6) |

## Luck checks: the whole pipeline on slid / shuffled inputs


26 stock ETFs

| run | rows | best validation t | settings with t>=2 | settings with t>=3 | panel winner -> 2009-2016 alpha t | ridge winner 2009-16 t | logit winner 2009-16 t | gbt winner 2009-16 t | rf winner 2009-16 t |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| REAL | 100734 | 2.27 | 1 | 0 | gbt_sign_d3_n300 h3: 0.76 | -0.6 | -0.12 | 0.76 | -0.15 |
| slide311 | 93220 | 1.05 | 0 | 0 | logit_c0.1 h3: -1.30 | -1.47 | -1.3 | 1.06 | -0.29 |
| slide733 | 82807 | 2.66 | 4 | 0 | rf_reg_d4 h5: -0.19 | -1.62 | -2.33 | 0.07 | -0.19 |
| slide1249 | 70856 | 0.56 | 0 | 0 | ridge_c10 h3: 1.30 | 1.3 | -0.07 | -0.57 | 1.22 |
| slide1877 | 60578 | -0.18 | 0 | 0 | logit_c0.1 h3: -1.86 | -0.36 | -1.86 | -1.0 | -0.94 |
| slide2609 | 55555 | 0.51 | 0 | 0 | ridge_c0.1 h10: -1.17 | -1.17 | -3.47 | -1.6 | -1.37 |
| shuffle1 | 70876 | 0.67 | 0 | 0 | gbt_reg_d2_n300 h10: -1.11 | -1.08 | 0.06 | -1.11 | -1.04 |
| shuffle2 | 70334 | 0.09 | 0 | 0 | ridge_c0.1 h10: -1.14 | -1.14 | -2.6 | -1.65 | -1.69 |
| shuffle3 | 70573 | 0.82 | 0 | 0 | ridge_c0.1 h5: -0.80 | -0.8 | -0.79 | -1.76 | -0.33 |

stocks (survivors)

| run | rows | best validation t | settings with t>=2 | settings with t>=3 | panel winner -> 2009-2016 alpha t | ridge winner 2009-16 t | logit winner 2009-16 t | gbt winner 2009-16 t | rf winner 2009-16 t |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| REAL | 380918 | 2.98 | 19 | 0 | gbt_sign_d2_n300 h3: 0.58 | -0.34 | 0.23 | 0.58 | 0.01 |
| slide311 | 375700 | 1.8 | 0 | 0 | gbt_reg_d3_n100 h1: 0.00 | -0.42 | 0.0 | 0.0 | -0.33 |
| slide733 | 369353 | 2.32 | 1 | 0 | gbt_sign_d2_n100 h5: -0.13 | 0.51 | 0.94 | -0.13 | -0.48 |
| slide1249 | 362482 | 1.04 | 0 | 0 | logit_c10 h3: 0.20 | -0.83 | 0.2 | -0.28 | -2.47 |
| slide1877 | 357029 | 0.7 | 0 | 0 | gbt_sign_d2_n100 h1: -0.90 | -0.71 | -0.51 | -0.9 | -0.46 |
| slide2609 | 354010 | 1.52 | 0 | 0 | logit_c10 h10: -1.69 | -1.71 | -1.69 | -2.16 | -3.04 |
| shuffle1 | 362736 | 1.62 | 0 | 0 | gbt_sign_d3_n300 h10: 0.89 | 0.55 | 0.0 | 0.89 | -1.75 |
| shuffle2 | 362541 | 0.42 | 0 | 0 | gbt_reg_d2_n100 h3: 0.13 | 0.68 | -1.11 | 0.13 | 0.01 |
| shuffle3 | 362564 | 1.06 | 0 | 0 | rf_reg_d4 h3: -1.40 | 0.0 | 0.0 | -0.69 | -1.4 |

## Confirmation 2009-2016 (one run, started 2027-01-01 02:53:30 UTC)


### 26 stock ETFs

|  | return %/yr | vol % | Sharpe | worst drop % | time invested | turnover x/yr | alpha %/yr | alpha t |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| panel held equally | 12.99 | 18.85 | 0.737 | -26.2 | 100% | 0.0 |  |  |
| SPY held | 14.27 | 17.22 | 0.855 | -27.2 | 100% | 0.0 |  |  |
| washout on SPY (alpha vs SPY) | 6.43 | 11.04 | 0.611 | -16.9 | 27% | 34.2 | 0.59 | 0.2 |
| washout on the panel (alpha vs panel) | 6.73 | 11.8 | 0.602 | -16.3 | 27% | 34.2 | 1.59 | 0.49 |
| ridge: ridge_c10 h3 | 8.44 | 20.97 | 0.486 | -31.2 | 95% of days | 85.8 | -2.53 | -0.6 |
| logit: logit_c1 h3 | 10.3 | 18.97 | 0.607 | -26.2 | 96% of days | 98.4 | -0.41 | -0.12 |
| PANEL WINNER gbt: gbt_sign_d3_n300 h3 | 10.81 | 14.91 | 0.757 | -21.2 | 86% of days | 91.0 | 2.3 | 0.76 |
| rf: rf_reg_d4 h5 | 6.49 | 13.94 | 0.513 | -17.4 | 68% of days | 34.3 | -0.5 | -0.15 |

Pass marks (PLAN.md section 8):

| rule | 2002-08 alpha t | P1 alpha t >= 3 | P2 2x cost t >= 2 | P3 above all luck runs | P4 beyond washout t >= 2 and Sharpe > W2 | P5 one bar late t >= 2 | P6 Sharpe > panel | P7 peek | verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ridge ridge_c10 h3 | 1.15 | no (-0.6) | no (-1.21) | no (real -0.60; luck max same family 1.3, luck max panel winner 1.3; best validation real 2.27 vs luck max 2.66) | no (t -0.69; Sharpe 0.49 vs 0.60) | no (-1.09) | no (0.49 vs 0.74) | yes (0 mismatches) | FAIL |
| logit logit_c1 h3 | 1.46 | no (-0.12) | no (-0.96) | no (real -0.12; luck max same family 0.06, luck max panel winner 1.3; best validation real 2.27 vs luck max 2.66) | no (t -0.19; Sharpe 0.61 vs 0.60) | no (-1.01) | no (0.61 vs 0.74) | yes (0 mismatches) | FAIL |
| PANEL WINNER gbt gbt_sign_d3_n300 h3 | 2.27 | no (0.76) | no (-0.14) | no (real 0.76; luck max same family 1.06, luck max panel winner 1.3; best validation real 2.27 vs luck max 2.66) | no (t 0.66; Sharpe 0.76 vs 0.60) | no (-0.7) | yes (0.76 vs 0.74) | yes (0 mismatches) | FAIL |
| rf rf_reg_d4 h5 | 1.63 | no (-0.15) | no (-0.47) | no (real -0.15; luck max same family 1.22, luck max panel winner 1.3; best validation real 2.27 vs luck max 2.66) | no (t -0.25; Sharpe 0.51 vs 0.60) | no (-0.47) | no (0.51 vs 0.74) | yes (0 mismatches) | FAIL |

Panel winner in detail (gbt_sign_d3_n300 h3), 2009-2016:

| variant | return %/yr | vol % | Sharpe | worst drop % | days invested | turnover x/yr | alpha %/yr | alpha t |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| after costs | 10.81 | 14.91 | 0.757 | -21.2 | 86% | 91.0 | 2.3 | 0.76 |
| double costs | 7.83 | 14.91 | 0.573 | -24.6 | 86% | 91.0 | -0.43 | -0.14 |
| one bar late | 5.99 | 14.86 | 0.459 | -24.0 | 86% | 91.0 | -2.13 | -0.7 |
| top 5% instead of 10% | 9.44 | 15.39 | 0.657 | -23.9 | 86% | 95.7 | 1.07 | 0.32 |
| top 20% | 11.89 | 14.38 | 0.847 | -19.9 | 86% | 78.6 | 3.34 | 1.19 |
| only inside washout windows | 7.67 | 10.37 | 0.755 | -15.6 | 26% | 46.0 | 3.51 | 1.16 |
| only outside washout windows | 1.95 | 10.54 | 0.226 | -33.2 | 61% | 80.6 | -2.27 | -0.76 |

At the panel's own volatility the rule would make 14.37%/yr (panel held: 12.99%/yr). Alpha with the washout rule also in the regression: 1.94%/yr, t 0.66. Held positions against each market's own past normal, before costs: 4.86 bp a day, t 1.80, 1736 days. Rank IC 0.028 (t 2.7). Washout windows are 27% of days and hold 31% of the rule's exposure.

Year by year, rule / panel held (%): 2009: 29.2 / 32.1  2010: 22.5 / 16.7  2011: 6.3 / -3.1  2012: 17.1 / 16.9  2013: 2.1 / 23.5  2014: 7.7 / 9.8  2015: -2.1 / -2.1  2016: 7.3 / 14.5

What the panel winner uses (pooled rank correlation of prediction with target in 2009-2016: 0.0642). Top 12 by the model's own importance; 'shuffle drop' = fall in that correlation when the measurement is shuffled across days.

| measurement | own importance % | shuffle drop |
| --- | --- | --- |
| curve | 6.8 | 0.0167 |
| small20 | 6.1 | 0.0085 |
| sect_above200 | 5.9 | 0.0028 |
| yield20 | 5.6 | 0.0047 |
| sect_spread | 5.6 | 0.0031 |
| spy_d200 | 5.5 | 0.0131 |
| fearpremium | 5.4 | -0.0 |
| spy_r5 | 5.3 | 0.0231 |
| techfear | 4.8 | 0.0009 |
| credit20 | 4.3 | -0.0009 |
| spy_r20 | 3.9 | -0.0051 |
| dollar20 | 3.5 | 0.0026 |

Largest shuffle drops: spy_r5 0.0231, curve 0.0167, spy_d200 0.0131, vix 0.0096, small20 0.0085, vix1 0.0069
Washout-related inputs: washout own 0.0% / drop 0.0000, sect_low own 1.1% / drop 0.0024, spy_ibs own 1.5% / drop 0.0048, ibs own 0.0% / drop 0.0000, ibs_vs_group own 0.0% / drop 0.0000, sect_above10 own 2.3% / drop 0.0018

One small tree in place of the model (fitted to the model's predictions on its pre-2009 training set, then frozen):

| depth | share of the model's variation it copies | buy when | training rows in buy leaves | return %/yr | Sharpe | days invested | alpha %/yr | alpha t | alpha t at 2x cost | keeps half of the model's alpha with t >= 2 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 0.094 | spy_r5_rank <= 0.366 | 38% | 7.89 | 0.682 | 52% | 1.6 | 0.56 | 0.27 | no |
| 2 | 0.202 | spy_r5_rank <= 0.366 AND sect_spread <= 0.006069 (or missing) | 14% | 4.92 | 0.748 | 40% | 2.18 | 1.13 | 0.76 | no |
| 3 | 0.316 | spy_r5_rank <= 0.366 AND sect_spread > 0.006069 AND yield20 <= -0.3705; OR spy_r5_rank <= 0.366 AND sect_spread <= 0.006069 (or missing) AND sect_above200_rank > 0.3421; OR spy_r5_rank > 0.366 (or missing) AND curve_rank > 0.114 (or missing) AND yield20 <= -0.3885 | 11% | 6.8 | 1.178 | 19% | 4.88 | 2.7 | 2.5 | yes |

### stocks (survivors)

|  | return %/yr | vol % | Sharpe | worst drop % | time invested | turnover x/yr | alpha %/yr | alpha t |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| panel held equally | 21.59 | 18.45 | 1.147 | -26.6 | 100% | 0.0 |  |  |
| SPY held | 14.27 | 17.22 | 0.855 | -27.2 | 100% | 0.0 |  |  |
| washout on SPY (alpha vs SPY) | 6.43 | 11.04 | 0.611 | -16.9 | 27% | 34.2 | 0.59 | 0.2 |
| washout on the panel (alpha vs panel) | 8.02 | 11.72 | 0.709 | -16.7 | 27% | 34.2 | -0.37 | -0.12 |
| ridge: ridge_c10 h3 | 13.69 | 18.36 | 0.785 | -26.6 | 80% of days | 67.3 | -1.45 | -0.34 |
| logit: logit_c10 h3 | 11.83 | 15.15 | 0.806 | -18.5 | 50% of days | 40.5 | 0.95 | 0.23 |
| PANEL WINNER gbt: gbt_sign_d2_n300 h3 | 12.87 | 13.6 | 0.95 | -14.5 | 55% of days | 46.7 | 1.99 | 0.58 |
| rf: rf_sign_d6 h3 | 7.02 | 10.27 | 0.702 | -15.4 | 37% of days | 32.6 | 0.04 | 0.01 |

Pass marks (PLAN.md section 8):

| rule | 2002-08 alpha t | P1 alpha t >= 3 | P2 2x cost t >= 2 | P3 above all luck runs | P4 beyond washout t >= 2 and Sharpe > W2 | P5 one bar late t >= 2 | P6 Sharpe > panel | P7 peek | verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ridge ridge_c10 h3 | 2.17 | no (-0.34) | no (-1.12) | no (real -0.34; luck max same family 0.68, luck max panel winner 0.89; best validation real 2.98 vs luck max 2.32) | no (t -0.32; Sharpe 0.79 vs 0.71) | no (-0.33) | no (0.79 vs 1.15) | yes (0 mismatches) | FAIL |
| logit logit_c10 h3 | 2.58 | no (0.23) | no (-0.26) | no (real 0.23; luck max same family 0.94, luck max panel winner 0.89; best validation real 2.98 vs luck max 2.32) | no (t 0.29; Sharpe 0.81 vs 0.71) | no (0.08) | no (0.81 vs 1.15) | yes (0 mismatches) | FAIL |
| PANEL WINNER gbt gbt_sign_d2_n300 h3 | 2.98 | no (0.58) | no (-0.1) | no (real 0.58; luck max same family 0.89, luck max panel winner 0.89; best validation real 2.98 vs luck max 2.32) | no (t 0.63; Sharpe 0.95 vs 0.71) | no (0.0) | no (0.95 vs 1.15) | yes (0 mismatches) | FAIL |
| rf rf_sign_d6 h3 | 2.81 | no (0.01) | no (-0.55) | no (real 0.01; luck max same family 0.01, luck max panel winner 0.89; best validation real 2.98 vs luck max 2.32) | no (t 0.07; Sharpe 0.70 vs 0.71) | no (0.05) | no (0.70 vs 1.15) | yes (0 mismatches) | FAIL |

Panel winner in detail (gbt_sign_d2_n300 h3), 2009-2016:

| variant | return %/yr | vol % | Sharpe | worst drop % | days invested | turnover x/yr | alpha %/yr | alpha t |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| after costs | 12.87 | 13.6 | 0.95 | -14.5 | 55% | 46.7 | 1.99 | 0.58 |
| double costs | 10.26 | 13.59 | 0.779 | -14.9 | 55% | 46.7 | -0.33 | -0.1 |
| one bar late | 10.24 | 12.91 | 0.811 | -15.5 | 55% | 46.7 | 0.01 | 0.0 |
| top 5% instead of 10% | 11.96 | 14.91 | 0.825 | -18.2 | 55% | 51.2 | 0.64 | 0.16 |
| top 20% | 11.14 | 12.31 | 0.911 | -14.7 | 55% | 41.6 | 1.16 | 0.38 |
| only inside washout windows | 8.33 | 9.81 | 0.854 | -12.4 | 22% | 29.8 | 2.43 | 0.82 |
| only outside washout windows | 3.38 | 9.05 | 0.4 | -20.5 | 33% | 35.2 | -1.34 | -0.47 |

At the panel's own volatility the rule would make 17.63%/yr (panel held: 21.59%/yr). Alpha with the washout rule also in the regression: 2.10%/yr, t 0.63. Held positions against each market's own past normal, before costs: 3.92 bp a day, t 0.81, 1098 days. Rank IC 0.016 (t 2.6). Washout windows are 27% of days and hold 45% of the rule's exposure.

Year by year, rule / panel held (%): 2009: 25.5 / 52.0  2010: 22.9 / 19.9  2011: 3.1 / 1.9  2012: 12.0 / 20.4  2013: 10.2 / 47.0  2014: 13.0 / 14.9  2015: 12.8 / 6.9  2016: 5.1 / 18.1

What the panel winner uses (pooled rank correlation of prediction with target in 2009-2016: 0.0397). Top 12 by the model's own importance; 'shuffle drop' = fall in that correlation when the measurement is shuffled across days.

| measurement | own importance % | shuffle drop |
| --- | --- | --- |
| yield20 | 8.8 | 0.0071 |
| spy_r5 | 7.4 | 0.0027 |
| fearpremium | 7.1 | 0.0062 |
| curve | 6.8 | 0.008 |
| small20 | 5.5 | 0.0003 |
| vix | 5.2 | 0.0052 |
| spy_d200 | 5.1 | 0.003 |
| sect_above200 | 4.7 | 0.0006 |
| techfear | 4.4 | -0.0013 |
| sect_spread | 4.2 | 0.0015 |
| credit20 | 3.2 | -0.0012 |
| vix5 | 3.0 | 0.0019 |

Largest shuffle drops: curve 0.0080, yield20 0.0071, fearpremium 0.0062, vix 0.0052, spy_ibs 0.0033, spy_d200 0.0030
Washout-related inputs: washout own 0.0% / drop 0.0000, sect_low own 1.3% / drop 0.0015, spy_ibs own 2.9% / drop 0.0033, ibs own 2.3% / drop 0.0028, ibs_vs_group own 0.2% / drop 0.0001, sect_above10 own 1.9% / drop -0.0020

One small tree in place of the model (fitted to the model's predictions on its pre-2009 training set, then frozen):

| depth | share of the model's variation it copies | buy when | training rows in buy leaves | return %/yr | Sharpe | days invested | alpha %/yr | alpha t | alpha t at 2x cost | keeps half of the model's alpha with t >= 2 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 0.261 | spy_r5_rank <= 0.338 (or missing) | 35% | 8.88 | 0.777 | 49% | -0.76 | -0.27 | -0.75 | no |
| 2 | 0.415 | spy_r5_rank <= 0.338 (or missing) AND yield20 <= -0.381; OR spy_r5_rank > 0.338 AND yield20 <= -0.378; OR spy_r5_rank <= 0.338 (or missing) AND yield20 > -0.381 (or missing) | 39% | 8.23 | 0.708 | 50% | -1.82 | -0.64 | -1.11 | no |
| 3 | 0.53 | spy_r5_rank <= 0.338 (or missing) AND yield20 <= -0.381 AND techfear_rank <= 0.402; OR spy_r5_rank <= 0.338 (or missing) AND yield20 <= -0.381 AND techfear_rank > 0.402 (or missing); OR spy_r5_rank > 0.338 AND yield20 <= -0.378 AND vix > 29.49; OR spy_r5_rank <= 0.338 (or missing) AND yield20 > -0.381 (or missing) AND sect_low > 4.5 (or missing) | 20% | 5.71 | 0.776 | 27% | 0.82 | 0.39 | 0.04 | no |

## Luck check for the small trees (PLAN.md addition of 2027-01-01)

The tree step on each luck run's panel winner. Alpha t in 2009-2016; '-' = the tree has no leaf above zero, so it never buys.

| run | ETF d1 | ETF d2 | ETF d3 | stock d1 | stock d2 | stock d3 |
| --- | --- | --- | --- | --- | --- | --- |
| REAL | 0.56 | 1.13 | 2.70 | -0.27 | -0.64 | 0.39 |
| slide311 | 0.59 | 0.59 | 0.59 | -2.01 | 0.03 | -0.28 |
| slide733 | 0.95 | 0.80 | 0.76 | - | 0.03 | 0.03 |
| slide1249 | 1.96 | 1.17 | 1.56 | - | - | - |
| slide1877 | 1.23 | 0.82 | 0.82 | -0.13 | -0.07 | -0.50 |
| slide2609 | -0.64 | -0.81 | -1.29 | - | - | -0.60 |
| shuffle1 | - | - | 0.19 | - | - | - |
| shuffle2 | - | -1.81 | -2.60 | - | - | - |
| shuffle3 | -2.78 | -2.86 | -1.73 | -1.63 | -2.07 | -2.15 |

48 luck trees, 33 of them trade at all; largest alpha t among them 1.96; number reaching the best real tree's 2.70: 0.

## Panel facts

Stock list in universe.js: 83 names; with bars before 2017: 77. First bar of each ETF: SPY 19930129, MDY 19950504, EWJ 19960318, DIA 19980120, XLF 19981222, XLK 19981222, XLE 19981222, XLV 19981222, XLI 19981222, XLP 19981222, XLY 19981222, XLU 19981222, XLB 19981222, QQQ 19990310, IWM 20000526, SMH 20000605, EWZ 20000714, IBB 20010212, EFA 20010827, EEM 20030414, FXI 20041008, VGK 20050310, XBI 20060206, XHB 20060206, GDX 20060522, KRE 20060622. Stocks whose first bar is after 1994: BRK-B 19960509, AMZN 19970515, NVDA 19990122, GS 19990504, UPS 19991110, GME 20020213, NFLX 20020523, CRM 20040623, GOOGL 20040819, MA 20060525, V 20080319, AVGO 20090806, TSLA 20100629, GM 20101118, META 20120518, BABA 20140919, SHOP 20150520, KHC 20150706, PYPL 20150706.

## Peek test

| cut | panel | input cells checked | mismatches | predictions checked | mismatches |
| --- | --- | --- | --- | --- | --- |
| 20050630 | etf | 9866178 | 0 | 7463 | 0 |
| 20050630 | stock | 29213385 | 0 | 24505 | 0 |
| 20100630 | etf | 14152184 | 0 | 9776 | 0 |
| 20100630 | stock | 41904089 | 0 | 25885 | 0 |
| 20140630 | etf | 17579626 | 0 | 9776 | 0 |
| 20140630 | stock | 52052617 | 0 | 27344 | 0 |

Total mismatches: 0. Bars the shared loader drops as bad ticks (it looks one bar ahead to do so): {'^IRX': 24}
