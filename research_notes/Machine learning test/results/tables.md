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
