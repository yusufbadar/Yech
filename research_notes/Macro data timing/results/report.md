# Macro data timing: machine report

data folder data; decision months 1960-01..2016-12; repaired days {'VFINX': ['1980-12-30', '1981-12-29', '1982-12-28', '1983-12-28', '1984-12-28', '1985-12-27', '1986-12-09', '1986-12-30'], 'bonds': ['1992-12-11', '1992-12-31', '1993-12-31']}
- sample stocks-or-cash (primary): decision months 1980-10..2016-11 (434 months); discovery 1980-10..1998-10, confirmation 1998-11..2016-11
- sample stocks-or-bonds (primary): decision months 1986-05..2016-11 (367 months); discovery 1986-05..2001-07, confirmation 2001-08..2016-11
- sample secondary, index price before 1980: decision months 1967-12..2016-11 (588 months); discovery 1967-12..1992-05, confirmation 1992-06..2016-11
- a decision month m is traded at the first close of month m+1 and held to the first close of month m+2

signals built in 5s; first month with vintage (first-release) data per signal: {'UNRATE_MA': '1960-03', 'UNRATE_RISE': '1960-03', 'INDPRO': '1960-01', 'HOUSING': '1960-07', 'RETAIL': '1973-01', 'MONEY': '1980-02', 'REALRATE': '1973-01', 'INFLATION': '1973-01', 'CLAIMS': '2009-05', 'FCI': '2011-05'}

## Benchmarks

| rule | sample | period | cagr | vol | sharpe | maxdd | in_stocks | alpha_yr | t |
|---|---|---|---|---|---|---|---|---|---|
| HOLD VFINX | 1980-10..1998-10 | disc | 16.56 | 15.52 | 0.63 | -33.08 | 100.00 |  |  |
| HOLD VFINX | 1998-11..2016-11 | conf | 5.51 | 19.65 | 0.28 | -55.25 | 100.00 |  |  |
| HOLD VFINX | 1980-10..2016-11 | full | 10.91 | 17.70 | 0.43 | -55.25 | 100.00 |  |  |
| HOLD VFINX as Yahoo gives it (unrepaired) | 1980-10..1998-10 | disc | 14.76 | 15.74 | 0.52 | -33.08 | 100.00 |  |  |
| HOLD VFINX as Yahoo gives it (unrepaired) | 1998-11..2016-11 | conf | 5.51 | 19.65 | 0.28 | -55.25 | 100.00 |  |  |
| HOLD VFINX as Yahoo gives it (unrepaired) | 1980-10..2016-11 | full | 10.05 | 17.80 | 0.39 | -55.25 | 100.00 |  |  |
| T-bills | 1980-10..1998-10 | disc | 7.01 | 0.00 |  | 0.00 | 0.00 |  |  |
| T-bills | 1998-11..2016-11 | conf | 1.81 | 0.00 |  | 0.00 | 0.00 |  |  |
| T-bills | 1980-10..2016-11 | full | 4.38 | 0.00 |  | 0.00 | 0.00 |  |  |
| TREND10 stocks-or-cash | 1980-10..1998-10 | disc | 13.96 | 13.60 | 0.53 | -33.08 | 81.11 | -0.12 | -0.08 |
| TREND10 stocks-or-cash | 1998-11..2016-11 | conf | 7.58 | 12.47 | 0.50 | -21.08 | 71.43 | 4.19 | 2.25 |
| TREND10 stocks-or-cash | 1980-10..2016-11 | full | 10.73 | 13.05 | 0.52 | -33.08 | 76.27 | 2.68 | 2.07 |
| TREND8 stocks-or-cash | 1980-10..1998-10 | disc | 13.69 | 13.56 | 0.52 | -33.08 | 79.72 | 0.06 | 0.04 |
| TREND8 stocks-or-cash | 1998-11..2016-11 | conf | 7.87 | 11.80 | 0.55 | -19.98 | 69.59 | 4.54 | 2.48 |
| TREND8 stocks-or-cash | 1980-10..2016-11 | full | 10.75 | 12.71 | 0.53 | -33.08 | 74.65 | 2.90 | 2.24 |
| TREND12 stocks-or-cash | 1980-10..1998-10 | disc | 14.81 | 13.71 | 0.58 | -33.08 | 83.41 | 0.37 | 0.25 |
| TREND12 stocks-or-cash | 1998-11..2016-11 | conf | 7.21 | 12.77 | 0.47 | -21.08 | 73.27 | 3.87 | 2.08 |
| TREND12 stocks-or-cash | 1980-10..2016-11 | full | 10.95 | 13.25 | 0.53 | -33.08 | 78.34 | 2.81 | 2.18 |
| HOLD VFINX | 1986-05..2001-07 | disc | 13.18 | 17.02 | 0.50 | -33.08 | 100.00 |  |  |
| HOLD VFINX | 2001-08..2016-11 | conf | 6.56 | 19.49 | 0.36 | -55.25 | 100.00 |  |  |
| HOLD VFINX | 1986-05..2016-11 | full | 9.82 | 18.30 | 0.43 | -55.25 | 100.00 |  |  |
| HOLD VUSTX | 1986-05..2001-07 | disc | 8.97 | 8.76 | 0.42 | -15.41 | 0.00 | 2.83 | 1.35 |
| HOLD VUSTX | 2001-08..2016-11 | conf | 6.48 | 11.73 | 0.49 | -18.42 | 0.00 | 7.22 | 2.52 |
| HOLD VUSTX | 1986-05..2016-11 | full | 7.72 | 10.35 | 0.45 | -18.42 | 0.00 | 5.25 | 2.86 |
| TREND10 stocks-or-bonds | 1986-05..2001-07 | disc | 13.74 | 15.10 | 0.58 | -33.08 | 80.33 | 2.74 | 1.35 |
| TREND10 stocks-or-bonds | 2001-08..2016-11 | conf | 9.67 | 13.74 | 0.65 | -22.48 | 72.83 | 6.92 | 2.50 |
| TREND10 stocks-or-bonds | 1986-05..2016-11 | full | 11.68 | 14.44 | 0.61 | -33.08 | 76.57 | 5.11 | 2.81 |
| TREND8 stocks-or-bonds | 1986-05..2001-07 | disc | 12.74 | 15.11 | 0.52 | -33.08 | 80.33 | 2.12 | 1.01 |
| TREND8 stocks-or-bonds | 2001-08..2016-11 | conf | 11.11 | 13.31 | 0.77 | -20.94 | 70.65 | 8.58 | 3.01 |
| TREND8 stocks-or-bonds | 1986-05..2016-11 | full | 11.92 | 14.24 | 0.63 | -33.08 | 75.48 | 5.64 | 3.00 |
| TREND12 stocks-or-bonds | 1986-05..2001-07 | disc | 14.68 | 15.37 | 0.63 | -33.08 | 84.15 | 3.40 | 1.71 |
| TREND12 stocks-or-bonds | 2001-08..2016-11 | conf | 8.61 | 13.84 | 0.58 | -22.48 | 73.91 | 6.01 | 2.19 |
| TREND12 stocks-or-bonds | 1986-05..2016-11 | full | 11.61 | 14.62 | 0.60 | -33.08 | 79.02 | 5.00 | 2.75 |

## Scoreboard

t = t-value of the alpha against the benchmark set of the rule: SC against HOLD; SC+T against HOLD and TREND10; SB against HOLD stocks and HOLD bonds; SB+T against those two and TREND10 stocks-or-bonds. "P" = proper-delay data, "V" = first-release (vintage) data. luck = share of time-slid runs of the same rule that do at least as well.


### SC  (sample 1980-10..2016-11)

| signal | warn_pct | t_disc | t_conf | t_full | V_t_disc | V_t_conf | V_t_full | luck_P | luck_V | nb_ok | cost2x_late_ok | alpha_full | cagr | cagr_2xcost | maxdd | in_stocks | verdict | failed_on |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| CURVE | 7.83 | 1.56 | 0.54 | 1.42 | 1.56 | 0.54 | 1.42 | 0.11 | 0.11 | 4/4 | yes | 1.02 | 11.45 | 11.44 | -55.25 | 92.17 | fail | t<2 luck |
| CREDIT | 47.24 | 0.17 | 1.76 | 1.67 | 0.17 | 1.76 | 1.67 | 0.06 | 0.06 | 1/5 | no | 2.14 | 9.25 | 9.19 | -33.08 | 52.76 | fail | t<2 luck cost/late neighbours |
| DOLLAR | 52.76 | 0.06 | 1.03 | 1.10 | 0.06 | 1.03 | 1.10 | 0.22 | 0.22 | 4/4 | no | 1.40 | 8.45 | 8.42 | -33.08 | 47.24 | fail | t<2 luck cost/late |
| FCI | 25.58 | 1.45 | 1.29 | 1.79 | 1.45 | 1.43 | 1.83 | 0.12 | 0.11 | 4/4 | yes | 2.32 | 10.35 | 10.33 | -47.52 | 74.42 | fail | t<2 luck |
| CLAIMS | 18.43 | -0.14 | 2.05 | 1.92 | -0.14 | 2.05 | 1.92 | 0.03 | 0.03 | 3/4 | no | 2.36 | 11.18 | 11.15 | -34.76 | 81.57 | fail | halves t<2 cost/late |
| UNRATE_MA | 34.33 | 0.04 | 2.24 | 2.04 | -0.10 | 2.67 | 2.30 | 0.06 | 0.04 | 2/4 | yes | 2.64 | 10.74 | 10.71 | -33.08 | 65.67 | fail | halves luck neighbours |
| UNRATE_RISE | 23.27 | -0.42 | 2.31 | 1.97 | -0.46 | 2.26 | 1.91 | 0.05 | 0.08 | 0/4 | no | 2.47 | 11.09 | 11.08 | -33.08 | 76.73 | fail | halves t<2 luck cost/late neighbours |
| INDPRO | 21.66 | 0.02 | 2.12 | 2.06 | -0.62 | 1.56 | 1.25 | 0.07 | 0.14 | 2/4 | yes | 2.57 | 11.26 | 11.24 | -33.08 | 78.34 | fail | halves t<2 luck neighbours |
| HOUSING | 20.74 | 2.21 | 1.27 | 2.48 | 2.21 | 1.31 | 2.53 | 0.02 | 0.01 | 3/4 | yes | 3.10 | 11.83 | 11.81 | -47.52 | 79.26 | watch |  |
| RETAIL | 20.05 | 0.57 | 2.05 | 2.26 | 0.41 | 1.26 | 1.34 | 0.02 | 0.14 | 3/4 | yes | 2.81 | 11.52 | 11.48 | -34.70 | 79.95 | fail | t<2 luck |
| MONEY | 19.35 | -0.30 | -0.06 | -0.56 | -0.58 | -0.18 | -0.90 | 0.70 | 0.78 | 2/4 | no | -0.49 | 9.55 | 9.53 | -55.25 | 80.65 | fail | halves t<2 luck cost/late neighbours |
| REALRATE | 42.17 | 0.14 | -0.65 | -1.05 | 0.43 | -0.65 | -0.91 | 0.84 | 0.81 | 2/4 | no | -1.33 | 6.91 | 6.89 | -55.38 | 57.83 | fail | halves t<2 luck cost/late neighbours |
| INFLATION | 21.66 | 1.02 | 0.60 | 1.23 | 1.14 | 0.27 | 1.05 | 0.12 | 0.17 | 4/4 | yes | 1.50 | 10.35 | 10.32 | -44.36 | 78.34 | fail | t<2 luck |
| ALL>=2 | 82.49 | -0.27 | 1.74 | 1.25 | 0.57 | 1.93 | 1.77 | 0.18 | 0.10 | 1/1 | no | 0.83 | 5.69 | 5.65 | -14.22 | 17.51 | fail | halves t<2 luck cost/late |
| ALL>=3 | 57.83 | 3.22 | 2.74 | 4.36 | 3.08 | 1.71 | 3.40 | 0.00 | 0.00 | 1/2 | yes | 4.96 | 11.43 | 11.37 | -19.61 | 42.17 | fail | neighbours |
| ALL>=4 | 38.48 | 1.11 | 2.18 | 2.53 | 1.69 | 2.80 | 3.32 | 0.02 | 0.01 | 2/2 | yes | 3.24 | 10.63 | 10.58 | -19.20 | 61.52 | watch |  |
| ALL>=5 | 27.19 | 0.18 | 2.62 | 2.41 | -0.14 | 1.86 | 1.60 | 0.03 | 0.14 | 2/2 | yes | 3.08 | 11.42 | 11.39 | -33.08 | 72.81 | fail | halves t<2 luck |
| ALL>=6 | 19.35 | 0.31 | 1.44 | 1.55 | -0.50 | 1.44 | 1.04 | 0.14 | 0.23 | 2/2 | yes | 1.90 | 10.69 | 10.67 | -45.42 | 80.65 | fail | halves t<2 luck |
| ALL>=7 | 13.82 | 0.51 | 1.33 | 1.63 | 0.24 | 1.11 | 1.25 | 0.10 | 0.17 | 1/1 | yes | 1.92 | 11.06 | 11.05 | -45.91 | 86.18 | fail | t<2 luck |
| ECON>=1 | 83.87 | 0.12 | 2.47 | 2.03 | 0.73 | 1.68 | 1.52 | 0.09 | 0.18 | 1/1 | yes | 1.51 | 6.53 | 6.51 | -12.69 | 16.13 | fail | t<2 luck |
| ECON>=2 | 51.84 | 1.89 | 1.91 | 2.78 | 1.63 | 1.62 | 2.32 | 0.02 | 0.04 | 2/2 | yes | 3.40 | 10.19 | 10.13 | -19.20 | 48.16 | watch |  |
| ECON>=3 | 31.57 | 0.90 | 2.27 | 2.42 | 0.74 | 2.47 | 2.44 | 0.03 | 0.04 | 1/2 | yes | 3.13 | 10.99 | 10.95 | -30.12 | 68.43 | fail | neighbours |
| ECON>=4 | 21.66 | -0.48 | 2.01 | 1.59 | -0.81 | 2.00 | 1.31 | 0.10 | 0.20 | 1/1 | no | 2.00 | 10.59 | 10.56 | -41.10 | 78.34 | fail | halves t<2 luck cost/late |
| FIN>=1 | 76.27 | 1.45 | 1.65 | 2.15 | 1.45 | 1.65 | 2.15 | 0.05 | 0.05 | 1/1 | no | 1.76 | 6.92 | 6.89 | -17.48 | 23.73 | fail | luck cost/late |
| FIN>=2 | 44.24 | 0.66 | 1.34 | 1.70 | 0.66 | 1.03 | 1.46 | 0.08 | 0.11 | 2/2 | yes | 2.21 | 9.67 | 9.62 | -37.38 | 55.76 | fail | t<2 luck |
| FIN>=3 | 11.52 | 1.24 | 1.78 | 2.41 | 1.24 | 2.24 | 2.76 | 0.02 | 0.01 | 1/1 | yes | 2.82 | 12.05 | 12.03 | -39.69 | 88.48 | watch |  |

### SC+T  (sample 1980-10..2016-11)

| signal | warn_pct | t_disc | t_conf | t_full | V_t_disc | V_t_conf | V_t_full | luck_P | luck_V | nb_ok | cost2x_late_ok | alpha_full | cagr | cagr_2xcost | maxdd | in_stocks | verdict | failed_on |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| CURVE | 7.83 | 0.45 | 0.99 | 1.11 | 0.45 | 0.99 | 1.11 | 0.12 | 0.12 | 2/4 | no | 0.50 | 11.43 | 11.43 | -55.25 | 98.39 | fail | t<2 luck cost/late neighbours |
| CREDIT | 47.24 | 0.65 | -0.19 | 1.04 | 0.65 | -0.19 | 1.04 | 0.14 | 0.14 | 3/5 | no | 0.70 | 11.51 | 11.48 | -33.08 | 82.03 | fail | halves t<2 luck cost/late neighbours |
| DOLLAR | 52.76 | 1.39 | -1.02 | 0.53 | 1.39 | -1.02 | 0.53 | 0.30 | 0.30 | 0/4 | no | 0.44 | 11.27 | 11.24 | -34.06 | 88.48 | fail | halves t<2 luck cost/late neighbours |
| FCI | 25.58 | 1.44 | 0.54 | 1.07 | 1.44 | 0.86 | 1.25 | 0.15 | 0.12 | 1/4 | no | 0.91 | 11.79 | 11.77 | -47.52 | 88.25 | fail | t<2 luck cost/late neighbours |
| CLAIMS | 18.43 | 0.50 | 1.37 | 1.89 | 0.50 | 1.37 | 1.89 | 0.02 | 0.02 | 4/4 | yes | 1.63 | 12.58 | 12.56 | -34.76 | 89.17 | fail | t<2 |
| UNRATE_MA | 34.33 | 0.21 | 1.76 | 2.06 | 0.50 | 2.30 | 2.65 | 0.03 | 0.01 | 3/4 | yes | 1.73 | 12.68 | 12.66 | -33.08 | 86.18 | watch |  |
| UNRATE_RISE | 23.27 | 0.62 | 1.31 | 1.92 | 0.65 | 1.14 | 1.78 | 0.02 | 0.02 | 4/4 | yes | 1.67 | 12.62 | 12.61 | -33.08 | 90.09 | fail | t<2 |
| INDPRO | 21.66 | 0.55 | 1.14 | 1.73 | 0.65 | 1.28 | 1.85 | 0.05 | 0.04 | 4/4 | yes | 1.52 | 12.46 | 12.44 | -34.82 | 90.78 | fail | t<2 |
| HOUSING | 20.74 | 0.37 | 0.86 | 1.24 | 0.37 | 0.86 | 1.24 | 0.09 | 0.10 | 4/4 | yes | 1.10 | 12.02 | 12.01 | -47.52 | 91.01 | fail | t<2 luck |
| RETAIL | 20.05 | 1.41 | 1.51 | 2.30 | 0.21 | 0.58 | 0.61 | 0.00 | 0.24 | 4/4 | yes | 1.93 | 12.90 | 12.87 | -34.70 | 89.40 | fail | t<2 luck |
| MONEY | 19.35 | 0.29 | -1.10 | -0.84 | -0.43 | -1.10 | -1.47 | 0.71 | 0.90 | 2/4 | no | -0.39 | 10.48 | 10.46 | -55.25 | 96.31 | fail | halves t<2 luck cost/late neighbours |
| REALRATE | 42.17 | -0.35 | -0.07 | -1.14 | -0.23 | -0.07 | -1.06 | 0.84 | 0.82 | 3/4 | no | -0.76 | 10.06 | 10.04 | -55.25 | 92.86 | fail | halves t<2 luck cost/late |
| INFLATION | 21.66 | 0.59 | 0.17 | 0.45 | 0.37 | 0.17 | 0.33 | 0.29 | 0.35 | 1/4 | no | 0.38 | 11.26 | 11.24 | -46.76 | 91.94 | fail | t<2 luck cost/late neighbours |
| ALL>=2 | 82.49 | 1.03 | 0.79 | 1.46 | 1.03 | 1.15 | 1.69 | 0.09 | 0.05 | 1/1 | no | 0.39 | 11.15 | 11.12 | -33.08 | 78.34 | fail | t<2 luck cost/late |
| ALL>=3 | 57.83 | 1.28 | 1.37 | 2.28 | 1.03 | 0.84 | 1.50 | 0.01 | 0.09 | 2/2 | no | 1.29 | 12.14 | 12.11 | -33.08 | 80.18 | fail | t<2 luck cost/late |
| ALL>=4 | 38.48 | 0.76 | 1.07 | 1.75 | 0.37 | 2.21 | 2.31 | 0.02 | 0.01 | 2/2 | yes | 1.33 | 12.22 | 12.19 | -33.08 | 84.10 | fail | t<2 |
| ALL>=5 | 27.19 | 1.32 | 1.42 | 2.28 | 0.94 | 0.75 | 1.37 | 0.00 | 0.06 | 2/2 | yes | 1.91 | 12.87 | 12.84 | -33.08 | 87.10 | fail | t<2 luck |
| ALL>=6 | 19.35 | 0.85 | 0.78 | 1.47 | 0.34 | 0.86 | 1.28 | 0.03 | 0.06 | 2/2 | yes | 1.30 | 12.22 | 12.20 | -45.42 | 89.86 | fail | t<2 luck |
| ALL>=7 | 13.82 | 0.74 | 0.76 | 1.38 | 0.64 | 0.51 | 1.10 | 0.05 | 0.09 | 1/1 | yes | 1.22 | 12.15 | 12.13 | -45.91 | 92.63 | fail | t<2 luck |
| ECON>=1 | 83.87 | -2.87 | 1.38 | 1.25 | -1.16 | 1.38 | 0.92 | 0.19 | 0.28 | 1/1 | no | 0.34 | 11.10 | 11.06 | -33.08 | 76.96 | fail | halves t<2 luck cost/late |
| ECON>=2 | 51.84 | 1.05 | 1.54 | 2.11 | 0.78 | 1.28 | 1.54 | 0.02 | 0.07 | 1/2 | yes | 1.47 | 12.36 | 12.33 | -33.08 | 82.03 | fail | t<2 luck neighbours |
| ECON>=3 | 31.57 | 0.80 | 1.22 | 1.85 | -0.09 | 1.62 | 1.66 | 0.02 | 0.02 | 1/2 | yes | 1.55 | 12.48 | 12.45 | -33.87 | 86.87 | fail | halves t<2 neighbours |
| ECON>=4 | 21.66 | -0.05 | 1.05 | 1.26 | -0.05 | 1.18 | 1.32 | 0.06 | 0.06 | 1/1 | no | 1.10 | 12.00 | 11.98 | -41.10 | 89.40 | fail | halves t<2 luck cost/late |
| FIN>=1 | 76.27 | 1.31 | 0.65 | 1.63 | 1.31 | 0.65 | 1.63 | 0.07 | 0.07 | 0/1 | no | 0.73 | 11.53 | 11.50 | -33.08 | 79.72 | fail | t<2 luck cost/late neighbours |
| FIN>=2 | 44.24 | 1.26 | -0.93 | 0.63 | 1.26 | -1.26 | 0.29 | 0.26 | 0.37 | 2/2 | no | 0.50 | 11.31 | 11.28 | -41.59 | 84.33 | fail | halves t<2 luck cost/late |
| FIN>=3 | 11.52 | 1.45 | 0.53 | 1.50 | 1.45 | 1.16 | 2.00 | 0.05 | 0.01 | 0/1 | no | 1.32 | 12.25 | 12.24 | -39.69 | 93.09 | fail | t<2 luck cost/late neighbours |

### SB  (sample 1986-05..2016-11)

| signal | warn_pct | t_disc | t_conf | t_full | V_t_disc | V_t_conf | V_t_full | luck_P | luck_V | nb_ok | cost2x_late_ok | alpha_full | cagr | cagr_2xcost | maxdd | in_stocks | verdict | failed_on |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| CURVE | 5.99 | 1.22 | -1.43 | 0.41 | 1.22 | -1.43 | 0.41 | 0.28 | 0.28 | 0/4 | no | 0.32 | 9.84 | 9.83 | -55.25 | 94.01 | fail | halves t<2 luck cost/late neighbours |
| CREDIT | 45.50 | 0.11 | 1.09 | 0.85 | 0.11 | 1.09 | 0.85 | 0.19 | 0.19 | 0/5 | no | 1.52 | 9.95 | 9.84 | -33.08 | 54.50 | fail | t<2 luck cost/late neighbours |
| DOLLAR | 47.68 | 1.16 | -0.75 | 0.03 | 1.16 | -0.75 | 0.03 | 0.47 | 0.47 | 1/4 | no | 0.05 | 8.51 | 8.43 | -35.41 | 52.32 | fail | halves t<2 luck cost/late neighbours |
| FCI | 19.62 | 0.28 | 1.77 | 1.49 | 0.28 | 1.95 | 1.58 | 0.08 | 0.07 | 2/4 | no | 2.56 | 10.67 | 10.63 | -47.52 | 80.38 | fail | t<2 luck cost/late neighbours |
| CLAIMS | 17.44 | 0.37 | 1.64 | 1.43 | 0.37 | 1.64 | 1.43 | 0.07 | 0.07 | 3/4 | no | 2.31 | 10.79 | 10.74 | -33.08 | 82.56 | fail | t<2 luck cost/late |
| UNRATE_MA | 31.61 | 0.43 | 1.95 | 1.68 | 0.44 | 2.25 | 1.94 | 0.04 | 0.03 | 4/4 | yes | 3.00 | 11.68 | 11.61 | -33.08 | 68.39 | fail | t<2 |
| UNRATE_RISE | 19.89 | 0.08 | 2.61 | 2.03 | -0.00 | 2.61 | 2.00 | 0.04 | 0.05 | 2/4 | no | 3.47 | 12.29 | 12.27 | -33.08 | 80.11 | fail | halves t<2 luck cost/late neighbours |
| INDPRO | 18.53 | 0.12 | 2.03 | 1.65 | 0.20 | 0.94 | 0.80 | 0.10 | 0.18 | 4/4 | yes | 2.77 | 11.51 | 11.48 | -33.08 | 81.47 | fail | t<2 luck |
| HOUSING | 20.16 | 0.62 | 1.67 | 1.59 | 0.74 | 1.67 | 1.67 | 0.05 | 0.04 | 2/4 | yes | 2.68 | 11.09 | 11.06 | -47.52 | 79.84 | fail | t<2 neighbours |
| RETAIL | 17.71 | 0.75 | 2.07 | 1.95 | 0.30 | 1.33 | 1.16 | 0.02 | 0.08 | 3/4 | yes | 3.18 | 11.60 | 11.52 | -35.41 | 82.29 | fail | t<2 luck |
| MONEY | 19.35 | -0.53 | 0.37 | -0.18 | -0.76 | 0.40 | -0.32 | 0.56 | 0.61 | 0/4 | no | -0.19 | 9.53 | 9.50 | -55.25 | 80.65 | fail | halves t<2 luck cost/late neighbours |
| REALRATE | 33.24 | -0.54 | -1.33 | -0.59 | -0.26 | -1.33 | -0.42 | 0.65 | 0.60 | 0/4 | no | -0.91 | 7.36 | 7.32 | -55.25 | 66.76 | fail | halves t<2 luck cost/late neighbours |
| INFLATION | 23.71 | 0.74 | 1.05 | 1.28 | 0.68 | 0.86 | 1.09 | 0.09 | 0.13 | 4/4 | yes | 2.30 | 11.62 | 11.55 | -44.36 | 76.29 | fail | t<2 luck |
| ALL>=2 | 79.29 | 1.01 | 0.91 | 1.12 | 1.73 | 0.94 | 1.41 | 0.15 | 0.10 | 1/1 | yes | 1.29 | 8.68 | 8.60 | -17.33 | 20.71 | fail | t<2 luck |
| ALL>=3 | 54.22 | 3.00 | 1.90 | 3.11 | 2.75 | 0.77 | 2.03 | 0.00 | 0.02 | 2/2 | yes | 5.23 | 12.83 | 12.72 | -17.48 | 45.78 | watch |  |
| ALL>=4 | 34.33 | 1.83 | 1.54 | 2.17 | 2.00 | 1.89 | 2.58 | 0.01 | 0.00 | 2/2 | yes | 3.87 | 11.77 | 11.66 | -26.61 | 65.67 | watch |  |
| ALL>=5 | 22.34 | 0.11 | 2.40 | 1.83 | -0.22 | 1.91 | 1.32 | 0.03 | 0.09 | 1/2 | yes | 3.16 | 11.67 | 11.60 | -33.08 | 77.66 | fail | halves t<2 luck neighbours |
| ALL>=6 | 14.99 | -0.44 | 1.55 | 0.97 | 0.11 | 1.30 | 1.03 | 0.13 | 0.13 | 2/2 | no | 1.54 | 10.07 | 10.03 | -47.76 | 85.01 | fail | halves t<2 luck cost/late |
| ALL>=7 | 10.35 | 0.62 | 1.32 | 1.26 | -0.42 | 1.32 | 0.86 | 0.10 | 0.16 | 0/1 | no | 1.87 | 10.61 | 10.59 | -48.64 | 89.65 | fail | halves t<2 luck cost/late neighbours |
| ECON>=1 | 80.93 | 0.99 | 1.84 | 1.86 | 1.07 | 1.32 | 1.39 | 0.06 | 0.13 | 1/1 | yes | 2.48 | 9.77 | 9.73 | -17.33 | 19.07 | fail | t<2 luck |
| ECON>=2 | 48.23 | 1.70 | 1.93 | 2.43 | 1.05 | 1.75 | 1.94 | 0.01 | 0.03 | 2/2 | yes | 4.29 | 12.20 | 12.10 | -19.20 | 51.77 | fail | t<2 |
| ECON>=3 | 28.61 | 0.30 | 2.29 | 1.83 | 1.02 | 2.07 | 2.12 | 0.03 | 0.02 | 1/2 | yes | 3.29 | 11.53 | 11.44 | -24.73 | 71.39 | fail | t<2 neighbours |
| ECON>=4 | 17.98 | -0.04 | 2.30 | 1.75 | -0.17 | 2.06 | 1.52 | 0.04 | 0.07 | 1/1 | no | 2.91 | 11.43 | 11.38 | -40.13 | 82.02 | fail | halves t<2 luck cost/late |
| FIN>=1 | 72.21 | 1.82 | -0.07 | 0.71 | 1.82 | -0.07 | 0.71 | 0.24 | 0.24 | 1/1 | no | 0.93 | 8.24 | 8.16 | -17.48 | 27.79 | fail | halves t<2 luck cost/late |
| FIN>=2 | 41.42 | 0.58 | 0.63 | 0.78 | 0.58 | 0.31 | 0.51 | 0.20 | 0.28 | 1/2 | yes | 1.41 | 10.00 | 9.89 | -40.69 | 58.58 | fail | t<2 luck neighbours |
| FIN>=3 | 5.18 | 1.41 | 1.20 | 1.47 | 1.41 | 1.66 | 1.89 | 0.03 | 0.00 | 1/1 | yes | 2.15 | 10.95 | 10.93 | -39.69 | 94.82 | fail | t<2 |

### SB+T  (sample 1986-05..2016-11)

| signal | warn_pct | t_disc | t_conf | t_full | V_t_disc | V_t_conf | V_t_full | luck_P | luck_V | nb_ok | cost2x_late_ok | alpha_full | cagr | cagr_2xcost | maxdd | in_stocks | verdict | failed_on |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| CURVE | 5.99 | 1.35 | 2.31 | 1.27 | 1.35 | 2.31 | 1.27 | 0.07 | 0.07 | 3/4 | no | 0.74 | 10.69 | 10.68 | -55.25 | 98.64 | fail | t<2 luck cost/late |
| CREDIT | 45.50 | -0.10 | -0.50 | -0.51 | -0.10 | -0.50 | -0.51 | 0.67 | 0.67 | 2/5 | no | -0.35 | 11.48 | 11.42 | -33.08 | 82.56 | fail | halves t<2 luck cost/late neighbours |
| DOLLAR | 47.68 | 2.10 | -1.98 | -0.69 | 2.10 | -1.98 | -0.69 | 0.75 | 0.75 | 0/4 | no | -0.81 | 9.91 | 9.88 | -41.15 | 90.74 | fail | halves t<2 luck cost/late neighbours |
| FCI | 19.62 | 0.14 | 0.76 | 0.61 | 0.14 | 1.27 | 1.02 | 0.22 | 0.11 | 1/4 | no | 0.72 | 11.69 | 11.66 | -47.52 | 90.19 | fail | t<2 luck cost/late neighbours |
| CLAIMS | 17.44 | 1.04 | 0.96 | 1.26 | 1.04 | 0.96 | 1.26 | 0.08 | 0.08 | 3/4 | yes | 1.50 | 12.31 | 12.29 | -33.08 | 89.65 | fail | t<2 luck |
| UNRATE_MA | 31.61 | 0.74 | 1.72 | 1.56 | 0.74 | 2.19 | 1.96 | 0.08 | 0.03 | 3/4 | yes | 1.79 | 12.88 | 12.85 | -33.08 | 86.38 | fail | t<2 luck |
| UNRATE_RISE | 19.89 | 0.76 | 1.40 | 1.09 | 0.60 | 1.26 | 0.97 | 0.11 | 0.11 | 2/4 | no | 1.30 | 12.28 | 12.25 | -33.08 | 90.46 | fail | t<2 luck cost/late neighbours |
| INDPRO | 18.53 | -0.26 | 1.51 | 1.00 | 1.18 | 1.15 | 1.14 | 0.15 | 0.13 | 4/4 | no | 1.20 | 12.02 | 12.00 | -33.08 | 91.28 | fail | halves t<2 luck cost/late |
| HOUSING | 20.16 | -0.46 | 1.27 | 0.80 | -0.46 | 1.27 | 0.80 | 0.19 | 0.19 | 2/4 | no | 0.95 | 11.45 | 11.43 | -47.52 | 92.10 | fail | halves t<2 luck cost/late neighbours |
| RETAIL | 17.71 | 0.80 | 1.60 | 1.62 | -0.11 | 0.84 | 0.58 | 0.02 | 0.25 | 3/4 | yes | 1.91 | 12.63 | 12.57 | -35.41 | 90.46 | fail | halves t<2 luck |
| MONEY | 19.35 | 0.17 | -0.97 | -0.68 | -0.50 | -0.97 | -1.05 | 0.68 | 0.81 | 1/4 | no | -0.31 | 9.50 | 9.48 | -55.25 | 96.73 | fail | halves t<2 luck cost/late neighbours |
| REALRATE | 33.24 | -1.12 | 2.31 | -0.81 | -1.00 | 2.31 | -0.72 | 0.74 | 0.72 | 1/4 | no | -0.62 | 9.38 | 9.34 | -55.25 | 95.91 | fail | halves t<2 luck cost/late neighbours |
| INFLATION | 23.71 | 0.55 | 0.01 | 0.29 | 0.44 | 0.01 | 0.25 | 0.38 | 0.40 | 2/4 | no | 0.34 | 11.51 | 11.46 | -45.87 | 91.28 | fail | t<2 luck cost/late neighbours |
| ALL>=2 | 79.29 | 1.59 | -0.68 | 0.51 | 1.59 | -0.02 | 0.91 | 0.31 | 0.19 | 1/1 | no | 0.17 | 11.84 | 11.77 | -33.08 | 79.02 | fail | halves t<2 luck cost/late |
| ALL>=3 | 54.22 | 2.03 | 0.36 | 1.62 | 1.72 | 0.20 | 1.03 | 0.03 | 0.10 | 1/2 | yes | 1.26 | 12.87 | 12.80 | -33.08 | 81.20 | fail | t<2 luck neighbours |
| ALL>=4 | 34.33 | 0.79 | 0.65 | 0.82 | 1.34 | 1.33 | 1.72 | 0.15 | 0.04 | 2/2 | yes | 0.89 | 11.90 | 11.85 | -33.08 | 85.29 | fail | t<2 luck |
| ALL>=5 | 22.34 | 1.02 | 1.07 | 1.25 | 0.40 | 0.67 | 0.62 | 0.08 | 0.22 | 1/2 | yes | 1.46 | 12.47 | 12.41 | -33.08 | 88.28 | fail | t<2 luck neighbours |
| ALL>=6 | 14.99 | -0.22 | 0.86 | 0.50 | 0.88 | 0.50 | 0.58 | 0.23 | 0.20 | 2/2 | no | 0.60 | 11.37 | 11.33 | -47.76 | 91.01 | fail | halves t<2 luck cost/late |
| ALL>=7 | 10.35 | 1.28 | 0.58 | 0.73 | 0.46 | 0.58 | 0.45 | 0.19 | 0.25 | 0/1 | no | 0.87 | 11.48 | 11.46 | -48.64 | 94.01 | fail | t<2 luck cost/late neighbours |
| ECON>=1 | 80.93 | -2.42 | 1.07 | 1.11 | -1.17 | 1.07 | 0.97 | 0.17 | 0.21 | 1/1 | no | 0.41 | 12.11 | 12.03 | -33.08 | 77.38 | fail | halves t<2 luck cost/late |
| ECON>=2 | 48.23 | 1.33 | 1.27 | 1.66 | 0.30 | 1.60 | 1.35 | 0.06 | 0.09 | 1/2 | yes | 1.75 | 12.80 | 12.74 | -33.08 | 82.56 | fail | t<2 luck neighbours |
| ECON>=3 | 28.61 | 0.10 | 1.52 | 1.08 | 0.63 | 1.41 | 1.32 | 0.12 | 0.07 | 1/2 | yes | 1.26 | 12.14 | 12.09 | -33.08 | 87.47 | fail | t<2 luck neighbours |
| ECON>=4 | 17.98 | -0.58 | 1.41 | 0.79 | 0.59 | 1.02 | 0.93 | 0.18 | 0.12 | 1/1 | no | 0.95 | 11.71 | 11.68 | -40.13 | 90.19 | fail | halves t<2 luck cost/late |
| FIN>=1 | 72.21 | 1.85 | -0.50 | 0.48 | 1.85 | -0.50 | 0.48 | 0.32 | 0.32 | 0/1 | no | 0.24 | 11.98 | 11.92 | -33.08 | 80.65 | fail | halves t<2 luck cost/late neighbours |
| FIN>=2 | 41.42 | 0.89 | -1.48 | -0.69 | 0.89 | -1.38 | -0.80 | 0.72 | 0.75 | 1/2 | no | -0.72 | 10.64 | 10.58 | -45.96 | 85.83 | fail | halves t<2 luck cost/late neighbours |
| FIN>=3 | 5.18 | 1.95 | 0.01 | 0.65 | 1.95 | 0.66 | 1.22 | 0.19 | 0.07 | 0/1 | yes | 0.78 | 11.34 | 11.32 | -39.69 | 95.64 | fail | t<2 luck neighbours |

verdict counts: {'fail': 97, 'watch': 7}

correction A6 on record: with the plan's original benchmark (stocks only) the SB and SB+T rules had full-sample t of at least 2 in 17 of 52 cases and at least 3.5 in 1; with the fixed-mix benchmark: 4 and 0. Largest old t: 4.12 (ALL>=3 SB), which is 3.11 on the corrected benchmark.

## The size of the cheat: the same rule fed with data nobody had yet

alpha in % a year against the rule's benchmark set. L0 = no delay (revised data, used in the month it describes), P = proper delay (revised data), LATE = one more month, V = as first published

| signal | rule | cagr L0 | cagr P | cagr LATE | cagr V | alpha L0 | alpha P | alpha LATE | alpha V | t L0 | t P | t V | delay cheat (alpha L0 - P) | revision cheat (alpha P - V) | total (alpha L0 - V) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| CURVE | SC | 11.45 | 11.45 | 12.52 | 11.45 | 1.02 | 1.02 | 1.97 | 1.02 | 1.42 | 1.42 | 1.42 | 0.00 | 0.00 | 0.00 |
| CREDIT | SC | 9.25 | 9.25 | 8.75 | 9.25 | 2.14 | 2.14 | 1.58 | 2.14 | 1.67 | 1.67 | 1.67 | 0.00 | 0.00 | 0.00 |
| DOLLAR | SC | 8.45 | 8.45 | 8.83 | 8.45 | 1.40 | 1.40 | 1.56 | 1.40 | 1.10 | 1.10 | 1.10 | 0.00 | 0.00 | 0.00 |
| FCI | SC | 10.43 | 10.35 | 9.22 | 10.56 | 2.39 | 2.32 | 0.91 | 2.36 | 1.84 | 1.79 | 1.83 | 0.07 | -0.04 | 0.03 |
| CLAIMS | SC | 10.95 | 11.18 | 10.79 | 11.18 | 2.09 | 2.36 | 1.98 | 2.36 | 1.71 | 1.92 | 1.92 | -0.26 | 0.00 | -0.26 |
| UNRATE_MA | SC | 11.28 | 10.74 | 10.66 | 11.23 | 3.40 | 2.64 | 2.73 | 2.95 | 2.63 | 2.04 | 2.30 | 0.77 | -0.32 | 0.45 |
| UNRATE_RISE | SC | 11.08 | 11.09 | 10.94 | 11.04 | 2.40 | 2.47 | 2.30 | 2.39 | 1.93 | 1.97 | 1.91 | -0.07 | 0.09 | 0.02 |
| INDPRO | SC | 10.78 | 11.26 | 11.49 | 10.35 | 2.02 | 2.57 | 2.60 | 1.53 | 1.64 | 2.06 | 1.25 | -0.54 | 1.03 | 0.49 |
| HOUSING | SC | 11.26 | 11.83 | 12.21 | 11.95 | 2.16 | 3.10 | 3.46 | 3.14 | 1.82 | 2.48 | 2.53 | -0.94 | -0.04 | -0.98 |
| RETAIL | SC | 12.09 | 11.52 | 10.95 | 10.17 | 3.66 | 2.81 | 2.15 | 1.69 | 2.88 | 2.26 | 1.34 | 0.85 | 1.12 | 1.97 |
| MONEY | SC | 9.21 | 9.55 | 9.21 | 9.08 | -0.84 | -0.49 | -0.87 | -0.82 | -1.01 | -0.56 | -0.90 | -0.36 | 0.33 | -0.03 |
| REALRATE | SC | 6.90 | 6.91 | 7.48 | 7.00 | -1.27 | -1.33 | -0.58 | -1.17 | -0.99 | -1.05 | -0.91 | 0.07 | -0.16 | -0.10 |
| INFLATION | SC | 10.49 | 10.35 | 9.95 | 10.08 | 1.42 | 1.50 | 1.29 | 1.28 | 1.20 | 1.23 | 1.05 | -0.08 | 0.22 | 0.14 |
| ALL>=2 | SC | 6.19 | 5.69 | 5.89 | 6.08 | 1.27 | 0.83 | 0.95 | 1.19 | 1.83 | 1.25 | 1.77 | 0.44 | -0.36 | 0.08 |
| ALL>=3 | SC | 9.62 | 11.43 | 10.14 | 10.43 | 3.36 | 4.96 | 3.79 | 3.96 | 2.95 | 4.36 | 3.40 | -1.60 | 1.00 | -0.60 |
| ALL>=4 | SC | 11.45 | 10.63 | 11.67 | 11.63 | 3.91 | 3.24 | 3.79 | 4.22 | 3.05 | 2.53 | 3.32 | 0.67 | -0.98 | -0.31 |
| ALL>=5 | SC | 11.96 | 11.42 | 11.71 | 10.40 | 3.58 | 3.08 | 3.25 | 2.04 | 2.81 | 2.41 | 1.60 | 0.50 | 1.04 | 1.54 |
| ALL>=6 | SC | 10.49 | 10.69 | 11.16 | 10.18 | 1.68 | 1.90 | 2.30 | 1.26 | 1.37 | 1.55 | 1.04 | -0.23 | 0.64 | 0.42 |
| ALL>=7 | SC | 11.25 | 11.06 | 11.28 | 10.58 | 2.11 | 1.92 | 2.11 | 1.48 | 1.79 | 1.63 | 1.25 | 0.20 | 0.44 | 0.64 |
| ECON>=1 | SC | 6.23 | 6.53 | 5.90 | 6.23 | 1.26 | 1.51 | 0.90 | 1.18 | 1.73 | 2.03 | 1.52 | -0.25 | 0.33 | 0.08 |
| ECON>=2 | SC | 9.29 | 10.19 | 10.66 | 9.66 | 2.49 | 3.40 | 3.89 | 2.86 | 2.01 | 2.78 | 2.32 | -0.91 | 0.54 | -0.37 |
| ECON>=3 | SC | 11.60 | 10.99 | 12.68 | 10.97 | 3.73 | 3.13 | 4.71 | 3.16 | 2.89 | 2.42 | 2.44 | 0.60 | -0.03 | 0.57 |
| ECON>=4 | SC | 11.63 | 10.59 | 10.44 | 10.27 | 2.97 | 2.00 | 1.71 | 1.64 | 2.37 | 1.59 | 1.31 | 0.96 | 0.37 | 1.33 |
| FIN>=1 | SC | 6.97 | 6.92 | 5.83 | 6.92 | 1.80 | 1.76 | 0.36 | 1.76 | 2.20 | 2.15 | 2.15 | 0.04 | 0.00 | 0.04 |
| FIN>=2 | SC | 9.63 | 9.67 | 10.56 | 9.40 | 2.17 | 2.21 | 2.94 | 1.90 | 1.67 | 1.70 | 1.46 | -0.04 | 0.31 | 0.27 |
| FIN>=3 | SC | 12.12 | 12.05 | 11.89 | 12.53 | 2.89 | 2.82 | 2.48 | 3.17 | 2.47 | 2.41 | 2.76 | 0.06 | -0.34 | -0.28 |
| CURVE | SC+T | 11.43 | 11.43 | 11.61 | 11.43 | 0.50 | 0.50 | 0.67 | 0.50 | 1.11 | 1.11 | 1.11 | 0.00 | 0.00 | 0.00 |
| CREDIT | SC+T | 11.51 | 11.51 | 12.05 | 11.51 | 0.70 | 0.70 | 1.18 | 0.70 | 1.04 | 1.04 | 1.04 | 0.00 | 0.00 | 0.00 |
| DOLLAR | SC+T | 11.27 | 11.27 | 10.64 | 11.27 | 0.44 | 0.44 | -0.14 | 0.44 | 0.53 | 0.53 | 0.53 | 0.00 | 0.00 | 0.00 |
| FCI | SC+T | 11.86 | 11.79 | 11.12 | 11.99 | 0.98 | 0.91 | 0.30 | 1.09 | 1.14 | 1.07 | 1.25 | 0.07 | -0.18 | -0.11 |
| CLAIMS | SC+T | 12.44 | 12.58 | 12.76 | 12.58 | 1.51 | 1.63 | 1.80 | 1.63 | 1.74 | 1.89 | 1.89 | -0.12 | 0.00 | -0.12 |
| UNRATE_MA | SC+T | 12.70 | 12.68 | 12.23 | 13.25 | 1.77 | 1.73 | 1.33 | 2.25 | 2.31 | 2.06 | 2.65 | 0.04 | -0.51 | -0.48 |
| UNRATE_RISE | SC+T | 12.54 | 12.62 | 12.44 | 12.50 | 1.59 | 1.67 | 1.50 | 1.56 | 1.82 | 1.92 | 1.78 | -0.08 | 0.11 | 0.04 |
| INDPRO | SC+T | 12.49 | 12.46 | 12.39 | 12.59 | 1.55 | 1.52 | 1.45 | 1.63 | 1.77 | 1.73 | 1.85 | 0.03 | -0.12 | -0.09 |
| HOUSING | SC+T | 12.55 | 12.02 | 12.62 | 12.02 | 1.59 | 1.10 | 1.66 | 1.10 | 1.80 | 1.24 | 1.24 | 0.49 | 0.00 | 0.49 |
| RETAIL | SC+T | 12.18 | 12.90 | 12.12 | 11.37 | 1.27 | 1.93 | 1.21 | 0.52 | 1.45 | 2.30 | 0.61 | -0.67 | 1.41 | 0.74 |
| MONEY | SC+T | 10.28 | 10.48 | 10.16 | 10.08 | -0.58 | -0.39 | -0.68 | -0.76 | -1.31 | -0.84 | -1.47 | -0.19 | 0.37 | 0.18 |
| REALRATE | SC+T | 10.03 | 10.06 | 10.76 | 10.12 | -0.79 | -0.76 | -0.10 | -0.71 | -1.18 | -1.14 | -1.06 | -0.03 | -0.05 | -0.08 |
| INFLATION | SC+T | 10.57 | 11.26 | 11.38 | 11.16 | -0.27 | 0.38 | 0.50 | 0.28 | -0.33 | 0.45 | 0.33 | -0.65 | 0.10 | -0.56 |
| ALL>=2 | SC+T | 10.92 | 11.15 | 10.72 | 11.24 | 0.17 | 0.39 | -0.02 | 0.47 | 0.66 | 1.46 | 1.69 | -0.22 | -0.08 | -0.30 |
| ALL>=3 | SC+T | 10.99 | 12.14 | 11.65 | 11.73 | 0.23 | 1.29 | 0.83 | 0.90 | 0.51 | 2.28 | 1.50 | -1.06 | 0.39 | -0.67 |
| ALL>=4 | SC+T | 12.65 | 12.22 | 13.30 | 12.66 | 1.72 | 1.33 | 2.31 | 1.74 | 2.19 | 1.75 | 2.31 | 0.39 | -0.41 | -0.02 |
| ALL>=5 | SC+T | 12.74 | 12.87 | 12.77 | 12.07 | 1.79 | 1.91 | 1.82 | 1.17 | 2.09 | 2.28 | 1.37 | -0.13 | 0.74 | 0.61 |
| ALL>=6 | SC+T | 12.12 | 12.22 | 12.31 | 12.06 | 1.20 | 1.30 | 1.38 | 1.14 | 1.36 | 1.47 | 1.28 | -0.10 | 0.16 | 0.07 |
| ALL>=7 | SC+T | 12.43 | 12.15 | 12.37 | 11.89 | 1.48 | 1.22 | 1.42 | 0.97 | 1.67 | 1.38 | 1.10 | 0.26 | 0.24 | 0.50 |
| ECON>=1 | SC+T | 10.82 | 11.10 | 11.01 | 11.02 | 0.08 | 0.34 | 0.25 | 0.26 | 1.26 | 1.25 | 0.92 | -0.25 | 0.08 | -0.18 |
| ECON>=2 | SC+T | 11.35 | 12.36 | 12.78 | 11.95 | 0.54 | 1.47 | 1.86 | 1.09 | 0.79 | 2.11 | 1.54 | -0.93 | 0.38 | -0.55 |
| ECON>=3 | SC+T | 12.13 | 12.48 | 13.44 | 12.29 | 1.23 | 1.55 | 2.43 | 1.38 | 1.45 | 1.85 | 1.66 | -0.32 | 0.17 | -0.15 |
| ECON>=4 | SC+T | 12.89 | 12.00 | 11.86 | 12.08 | 1.92 | 1.10 | 0.97 | 1.16 | 2.20 | 1.26 | 1.32 | 0.82 | -0.06 | 0.76 |
| FIN>=1 | SC+T | 11.53 | 11.53 | 10.66 | 11.53 | 0.73 | 0.73 | -0.07 | 0.73 | 1.63 | 1.63 | 1.63 | 0.00 | 0.00 | 0.00 |
| FIN>=2 | SC+T | 11.31 | 11.31 | 12.17 | 11.03 | 0.50 | 0.50 | 1.27 | 0.24 | 0.63 | 0.63 | 0.29 | 0.00 | 0.26 | 0.26 |
| FIN>=3 | SC+T | 12.32 | 12.25 | 11.69 | 12.74 | 1.39 | 1.32 | 0.80 | 1.76 | 1.58 | 1.50 | 2.00 | 0.07 | -0.44 | -0.37 |

SC, released statistics and the counts that contain them (19 rules): average alpha L0 2.18, P 2.19, V 1.91 % a year; average delay cheat -0.01, revision cheat +0.28, total +0.27; largest total +1.97 (RETAIL), smallest -0.98 (HOUSING); rules with full-sample t of at least 2: L0 8, P 10, V 6

SC+T, released statistics and the counts that contain them (19 rules): average alpha L0 0.95, P 1.09, V 0.94 % a year; average delay cheat -0.14, revision cheat +0.15, total +0.01; largest total +0.76 (ECON>=4), smallest -0.67 (ALL>=3); rules with full-sample t of at least 2: L0 4, P 5, V 2

SB, released statistics and the counts that contain them (19 rules): average alpha L0 2.64, P 2.55, V 2.24 % a year; average delay cheat +0.09, revision cheat +0.31, total +0.40; largest total +2.37 (RETAIL), smallest -1.53 (HOUSING); rules with full-sample t of at least 2: L0 8, P 4, V 3

SB+T, released statistics and the counts that contain them (19 rules): average alpha L0 0.83, P 0.93, V 0.89 % a year; average delay cheat -0.10, revision cheat +0.04, total -0.06; largest total +0.95 (ALL>=5), smallest -1.39 (ALL>=3); rules with full-sample t of at least 2: L0 0, P 0, V 0

months (in the stocks-or-cash sample) where the warning differs between data versions:

| signal | vintage_from | months | differ_V_vs_P | differ_L0_vs_P | warn_pct_V | warn_pct_P |
|---|---|---|---|---|---|---|
| CLAIMS | 2009-05 | 434 | 0 | 4 | 18.4 | 18.4 |
| UNRATE_MA | 1960-03 | 434 | 18 | 39 | 31.6 | 34.3 |
| UNRATE_RISE | 1960-03 | 434 | 7 | 11 | 22.1 | 23.3 |
| INDPRO | 1960-01 | 434 | 21 | 22 | 20.5 | 21.7 |
| HOUSING | 1960-07 | 434 | 5 | 19 | 20.0 | 20.7 |
| RETAIL | 1973-01 | 434 | 31 | 39 | 20.7 | 20.0 |
| MONEY | 1980-02 | 434 | 10 | 17 | 20.7 | 19.4 |
| REALRATE | 1973-01 | 434 | 5 | 16 | 42.4 | 42.2 |
| INFLATION | 1973-01 | 434 | 8 | 39 | 22.1 | 21.7 |
| FCI | 2011-05 | 434 | 4 | 3 | 24.7 | 25.6 |

## Neighbours

212 neighbour tests written to results/neighbours.csv. Share of neighbour settings with positive alpha in both halves, by rule:
| rule | % positive in both halves |
|---|---|
| SB | 47.00 |
| SB+T | 51.00 |
| SC | 64.00 |
| SC+T | 66.00 |

## Luck check: the whole search re-run on time-slid signals

"winner" = positive alpha in both halves and full-sample t at least 2 (the pass mark itself is 3.5). 104 rules, 344 slid runs (every whole-month shift from 12 to 355; all signals slid together, so what they share stays shared).

**proper delay data**

- all 104 rules: real 21 winners; slid average 2.6, 95th percentile 9, maximum 15; share of slid runs with at least as many: 0.000. Best single t: real 4.36 (ALL>=3 SC); best of each slid run: average 2.37, 95th percentile 3.41, maximum 4.68; share of slid runs whose best is at least the real best: 0.003
  (softer mark, t at least 1.5: real 43; slid average 6.4, 95th percentile 17)
- stocks-or-cash rules (SC, SC+T): real 17 winners; slid average 1.6, 95th percentile 7, maximum 13; share of slid runs with at least as many: 0.000. Best single t: real 4.36 (ALL>=3 SC); best of each slid run: average 2.14, 95th percentile 3.18, maximum 4.68; share of slid runs whose best is at least the real best: 0.003
- stocks-or-bonds rules (SB, SB+T): real 4 winners; slid average 1.0, 95th percentile 5, maximum 13; share of slid runs with at least as many: 0.061. Best single t: real 3.11 (ALL>=3 SB); best of each slid run: average 1.92, 95th percentile 2.99, maximum 4.28; share of slid runs whose best is at least the real best: 0.041
- macro alone (SC, SB): real 16 winners; slid average 1.9, 95th percentile 7, maximum 13; share of slid runs with at least as many: 0.000. Best single t: real 4.36 (ALL>=3 SC); best of each slid run: average 2.24, 95th percentile 3.40, maximum 4.00; share of slid runs whose best is at least the real best: 0.000
- macro inside trend (SC+T, SB+T): real 5 winners; slid average 0.7, 95th percentile 3, maximum 9; share of slid runs with at least as many: 0.015. Best single t: real 2.30 (RETAIL SC+T); best of each slid run: average 1.92, 95th percentile 2.79, maximum 4.68; share of slid runs whose best is at least the real best: 0.250

**as first published (vintage) data**

- all 104 rules: real 12 winners; slid average 2.6, 95th percentile 9, maximum 16; share of slid runs with at least as many: 0.023. Best single t: real 3.40 (ALL>=3 SC); best of each slid run: average 2.36, 95th percentile 3.31, maximum 4.05; share of slid runs whose best is at least the real best: 0.044
  (softer mark, t at least 1.5: real 31; slid average 6.3, 95th percentile 17)
- stocks-or-cash rules (SC, SC+T): real 9 winners; slid average 1.6, 95th percentile 6, maximum 11; share of slid runs with at least as many: 0.017. Best single t: real 3.40 (ALL>=3 SC); best of each slid run: average 2.13, 95th percentile 3.15, maximum 4.05; share of slid runs whose best is at least the real best: 0.023
- stocks-or-bonds rules (SB, SB+T): real 3 winners; slid average 1.0, 95th percentile 5, maximum 16; share of slid runs with at least as many: 0.119. Best single t: real 2.58 (ALL>=4 SB); best of each slid run: average 1.93, 95th percentile 2.98, maximum 3.92; share of slid runs whose best is at least the real best: 0.151
- macro alone (SC, SB): real 10 winners; slid average 2.0, 95th percentile 7, maximum 12; share of slid runs with at least as many: 0.015. Best single t: real 3.40 (ALL>=3 SC); best of each slid run: average 2.23, 95th percentile 3.22, maximum 3.92; share of slid runs whose best is at least the real best: 0.041
- macro inside trend (SC+T, SB+T): real 2 winners; slid average 0.7, 95th percentile 3, maximum 8; share of slid runs with at least as many: 0.140. Best single t: real 2.65 (UNRATE_MA SC+T); best of each slid run: average 1.92, 95th percentile 2.78, maximum 4.05; share of slid runs whose best is at least the real best: 0.119

## Warning-month test: stock return minus T-bills in the holding month after a warning, against after no warning

gap = average monthly excess return after no warning minus after a warning, in % a month; positive = the warning was right

| signal | gap disc | t disc | gap conf | t conf | gap full | t full | t_given_trend disc | t_given_trend conf | t_given_trend full |
|---|---|---|---|---|---|---|---|---|---|
| CURVE | 1.57 | 1.28 | 0.67 | 0.58 | 1.12 | 1.35 | 1.29 | 0.60 | 1.40 |
| CREDIT | 0.07 | 0.12 | 0.71 | 1.12 | 0.42 | 0.98 | 0.22 | 0.71 | 0.77 |
| DOLLAR | 0.50 | 0.84 | 0.22 | 0.33 | 0.31 | 0.73 | 0.76 | 0.20 | 0.76 |
| FCI | 0.39 | 0.62 | 0.77 | 0.50 | 0.36 | 0.59 | 0.80 | 0.18 | 0.39 |
| CLAIMS | -0.03 | -0.04 | 1.43 | 1.11 | 0.66 | 0.92 | 0.08 | 0.81 | 0.76 |
| UNRATE_MA | 0.27 | 0.49 | 1.15 | 1.41 | 0.68 | 1.40 | 0.51 | 1.00 | 1.27 |
| UNRATE_RISE | -0.04 | -0.06 | 1.44 | 1.33 | 0.66 | 1.09 | -0.06 | 1.05 | 0.99 |
| INDPRO | -0.01 | -0.02 | 1.28 | 1.31 | 0.72 | 1.13 | 0.01 | 1.10 | 1.05 |
| HOUSING | 1.19 | 1.43 | 0.74 | 0.70 | 0.96 | 1.45 | 1.51 | 0.60 | 1.34 |
| RETAIL | 0.39 | 0.58 | 1.44 | 1.10 | 0.83 | 1.21 | 0.76 | 0.89 | 1.15 |
| MONEY | 0.38 | 0.72 | -0.60 | -0.20 | 0.02 | 0.04 | 0.72 | -0.16 | 0.11 |
| REALRATE | -0.12 | -0.21 | -0.36 | -0.46 | -0.36 | -0.86 | -0.24 | -0.25 | -0.77 |
| INFLATION | 0.06 | 0.05 | 0.34 | 0.46 | 0.34 | 0.56 | 0.13 | 0.35 | 0.43 |
| ALL>=2 | -0.62 | -0.68 | 0.45 | 0.83 | 0.05 | 0.11 | -0.79 | 0.29 | -0.06 |
| ALL>=3 | 1.83 | 3.33 | 1.01 | 1.59 | 1.32 | 3.27 | 3.41 | 1.25 | 3.29 |
| ALL>=4 | 0.49 | 0.85 | 0.97 | 1.19 | 0.67 | 1.40 | 0.93 | 0.82 | 1.24 |
| ALL>=5 | 0.22 | 0.37 | 1.64 | 1.58 | 0.83 | 1.48 | 0.48 | 1.37 | 1.37 |
| ALL>=6 | 0.21 | 0.31 | 0.93 | 0.64 | 0.44 | 0.64 | 0.42 | 0.26 | 0.44 |
| ALL>=7 | 0.36 | 0.48 | 1.06 | 0.53 | 0.56 | 0.65 | 0.59 | 0.30 | 0.51 |
| ECON>=1 | 0.62 | 0.26 | 0.98 | 1.72 | 0.61 | 1.34 | 0.32 | 1.30 | 1.14 |
| ECON>=2 | 0.96 | 1.74 | 0.75 | 1.12 | 0.79 | 1.88 | 1.82 | 0.67 | 1.75 |
| ECON>=3 | 0.33 | 0.54 | 1.29 | 1.34 | 0.69 | 1.32 | 0.59 | 1.02 | 1.18 |
| ECON>=4 | -0.24 | -0.38 | 1.33 | 1.07 | 0.42 | 0.65 | -0.28 | 0.79 | 0.46 |
| FIN>=1 | 0.53 | 0.87 | 0.46 | 0.82 | 0.39 | 0.99 | 0.87 | 0.43 | 0.87 |
| FIN>=2 | 0.52 | 0.93 | 0.49 | 0.73 | 0.50 | 1.15 | 1.00 | 0.34 | 0.99 |
| FIN>=3 | 0.91 | 1.10 | 2.22 | 0.81 | 1.25 | 1.22 | 1.24 | 0.64 | 1.17 |
for comparison, price trend down (TREND10) as the warning, disc: gap -0.36% a month, t -0.45, months down 41
for comparison, price trend down (TREND10) as the warning, conf: gap 1.03% a month, t 1.11, months down 62
for comparison, price trend down (TREND10) as the warning, full: gap 0.48% a month, t 0.75, months down 103

## Recessions: hits, misses, false alarms

NBER recessions scored (peak month .. trough month): 1969-12..1970-11, 1973-11..1975-03, 1980-01..1980-07, 1981-07..1982-11, 1990-07..1991-03, 2001-03..2001-11, 2007-12..2009-06

timely = first warning between 12 months before the peak and 3 months after it; late = later, but before the trough; false alarm = a run of warning months that touches no window from 12 months before a peak to the trough. Proper-delay data.

| signal | scored_from | timely | late | miss | na | false_alarm_runs | false_alarm_months | warn_pct |
|---|---|---|---|---|---|---|---|---|
| CURVE | 1968-01 | 7 | 0 | 0 | 0 | 0 | 0 | 14 |
| CREDIT | 1968-01 | 7 | 0 | 0 | 0 | 20 | 121 | 47 |
| DOLLAR | 1971-12 | 5 | 1 | 0 | 1 | 15 | 153 | 49 |
| FCI | 1973-01 | 4 | 0 | 1 | 2 | 6 | 45 | 32 |
| CLAIMS | 1968-02 | 7 | 0 | 0 | 0 | 9 | 13 | 23 |
| UNRATE_MA | 1968-01 | 7 | 0 | 0 | 0 | 13 | 32 | 37 |
| UNRATE_RISE | 1968-01 | 3 | 4 | 0 | 0 | 1 | 2 | 25 |
| INDPRO | 1968-01 | 5 | 2 | 0 | 0 | 4 | 18 | 23 |
| HOUSING | 1968-01 | 6 | 0 | 1 | 0 | 5 | 16 | 24 |
| RETAIL | 1968-01 | 7 | 0 | 0 | 0 | 9 | 14 | 22 |
| MONEY | 1968-01 | 5 | 0 | 2 | 0 | 5 | 50 | 24 |
| REALRATE | 1968-01 | 5 | 0 | 2 | 0 | 4 | 27 | 32 |
| INFLATION | 1968-01 | 7 | 0 | 0 | 0 | 18 | 68 | 29 |
| ALL>=2 | 1968-01 | 7 | 0 | 0 | 0 | 16 | 121 | 79 |
| ALL>=3 | 1968-01 | 7 | 0 | 0 | 0 | 27 | 98 | 57 |
| ALL>=4 | 1968-01 | 7 | 0 | 0 | 0 | 19 | 43 | 41 |
| ALL>=5 | 1968-01 | 7 | 0 | 0 | 0 | 8 | 15 | 31 |
| ECON>=2 | 1968-01 | 7 | 0 | 0 | 0 | 22 | 67 | 52 |
| ECON>=3 | 1968-01 | 7 | 0 | 0 | 0 | 13 | 27 | 34 |
| FIN>=2 | 1968-01 | 7 | 0 | 0 | 0 | 23 | 99 | 42 |
| TREND10 down | 1968-01 | 7 | 0 | 0 | 0 | 21 | 74 | 29 |

per recession, proper-delay data: lead of the first warning in months (positive = before the peak; "miss" = none), then the S&P 500 price fall from its month-end high to its low around the recession for holding / for the stocks-or-cash rule (price only, no dividends)

| signal | 1969-12..1970-11 | 1973-11..1975-03 | 1980-01..1980-07 | 1981-07..1982-11 | 1990-07..1991-03 | 2001-03..2001-11 | 2007-12..2009-06 |
|---|---|---|---|---|---|---|---|
| CURVE | +12 (-30 / -16) | +5 (-46 / -15) | +12 (-11 / 2) | +9 (-24 / -1) | +12 (-16 / -16) | +8 (-31 / -14) | +12 (-53 / -53) |
| CREDIT | +12 (-30 / -12) | +3 (-46 / -25) | +12 (-11 / 2) | +12 (-24 / 8) | +7 (-16 / 4) | +11 (-31 / -11) | +12 (-53 / -3) |
| DOLLAR | n/a (series starts later) | +12 (-46 / -12) | +9 (-11 / -11) | +9 (-24 / 25) | +12 (-16 / -16) | +12 (-31 / 3) | -8 (-53 / -17) |
| FCI | n/a (series starts later) | n/a (series starts later) | +12 (-11 / 2) | +12 (-24 / 25) | +12 (-16 / -10) | miss (-31 / -31) | +4 (-53 / -1) |
| CLAIMS | +0 (-30 / -7) | -1 (-46 / -12) | +9 (-11 / 2) | +12 (-24 / -3) | +9 (-16 / -10) | +4 (-31 / -10) | +10 (-53 / -11) |
| UNRATE_MA | +5 (-30 / -4) | -2 (-46 / -15) | +4 (-11 / 2) | +12 (-24 / 12) | +9 (-16 / -6) | +6 (-31 / -15) | +5 (-53 / 2) |
| UNRATE_RISE | -4 (-30 / -21) | -9 (-46 / -40) | -2 (-11 / -11) | +12 (-24 / 11) | -4 (-16 / -16) | -4 (-31 / -20) | -3 (-53 / -11) |
| INDPRO | -2 (-30 / -12) | -11 (-46 / -46) | +0 (-11 / -8) | +12 (-24 / 7) | +11 (-16 / -16) | +0 (-31 / -23) | -5 (-53 / -10) |
| HOUSING | +0 (-30 / -7) | +1 (-46 / -2) | +8 (-11 / 2) | +12 (-24 / 5) | +8 (-16 / 0) | miss (-31 / -31) | +12 (-53 / 2) |
| RETAIL | +4 (-30 / -4) | -2 (-46 / -15) | +6 (-11 / 2) | +12 (-24 / 10) | +6 (-16 / -8) | +2 (-31 / -18) | +10 (-53 / -9) |
| MONEY | +2 (-30 / -2) | +0 (-46 / -15) | +12 (-11 / 2) | +12 (-24 / 3) | +12 (-16 / -12) | miss (-31 / -31) | miss (-53 / -53) |
| REALRATE | miss (-30 / -30) | +10 (-46 / -42) | miss (-11 / -11) | +7 (-24 / 5) | +12 (-16 / -1) | +12 (-31 / -22) | +12 (-53 / -53) |
| INFLATION | +12 (-30 / -3) | +7 (-46 / 1) | +12 (-11 / 2) | +12 (-24 / -24) | +12 (-16 / -12) | +12 (-31 / -26) | +1 (-53 / -13) |
| ALL>=2 | +12 (-30 / 6) | +10 (-46 / 9) | +12 (-11 / 2) | +12 (-24 / 25) | +12 (-16 / 3) | +12 (-31 / 5) | +12 (-53 / 2) |
| ALL>=3 | +12 (-30 / -3) | +5 (-46 / -4) | +12 (-11 / 2) | +12 (-24 / 25) | +12 (-16 / 3) | +12 (-31 / 5) | +12 (-53 / -1) |
| ALL>=4 | +5 (-30 / -4) | +4 (-46 / -1) | +12 (-11 / 2) | +12 (-24 / 25) | +12 (-16 / -8) | +9 (-31 / -4) | +12 (-53 / -3) |
| ALL>=5 | +2 (-30 / -3) | +3 (-46 / -18) | +12 (-11 / 2) | +12 (-24 / 25) | +12 (-16 / -10) | +6 (-31 / -13) | +10 (-53 / -3) |
| ECON>=2 | +5 (-30 / -4) | +4 (-46 / -2) | +12 (-11 / 2) | +12 (-24 / 25) | +12 (-16 / 3) | +12 (-31 / -3) | +12 (-53 / 2) |
| ECON>=3 | +2 (-30 / -3) | +0 (-46 / -15) | +9 (-11 / 2) | +12 (-24 / 20) | +12 (-16 / -8) | +6 (-31 / -22) | +10 (-53 / -3) |
| FIN>=2 | +12 (-30 / -23) | +5 (-46 / -4) | +12 (-11 / 2) | +12 (-24 / 25) | +12 (-16 / -10) | +11 (-31 / -14) | +12 (-53 / -3) |
| TREND10 down | +10 (-30 / -3) | +9 (-46 / 6) | +11 (-11 / -11) | -1 (-24 / -6) | +6 (-16 / -10) | +6 (-31 / -1) | +0 (-53 / -5) |

the same leads with no-delay data (L0), to show how the cheat flatters the timing:

| signal | 1969-12..1970-11 | 1973-11..1975-03 | 1980-01..1980-07 | 1981-07..1982-11 | 1990-07..1991-03 | 2001-03..2001-11 | 2007-12..2009-06 |
|---|---|---|---|---|---|---|---|
| CURVE | +12 | +5 | +12 | +9 | +12 | +8 | +12 |
| CREDIT | +12 | +3 | +12 | +12 | +7 | +11 | +12 |
| DOLLAR | n/a (series starts later) | +12 | +9 | +9 | +12 | +12 | -8 |
| FCI | n/a (series starts later) | n/a (series starts later) | +12 | +12 | +12 | miss | +4 |
| CLAIMS | +0 | -1 | +9 | +12 | +9 | +4 | +10 |
| UNRATE_MA | +6 | -1 | +5 | +12 | +10 | +7 | +6 |
| UNRATE_RISE | -3 | -8 | -1 | +12 | -3 | -3 | -2 |
| INDPRO | -1 | -10 | +1 | +12 | +12 | +1 | -4 |
| HOUSING | +1 | +2 | +9 | +12 | +9 | miss | +12 |
| RETAIL | +5 | -1 | +7 | +12 | +7 | +3 | +11 |
| MONEY | +3 | +1 | +12 | +12 | +12 | miss | miss |
| REALRATE | miss | +4 | miss | +7 | +12 | +11 | +12 |
| INFLATION | +12 | +8 | +12 | +12 | -1 | +12 | +2 |
| ALL>=2 | +12 | +8 | +12 | +12 | +12 | +12 | +12 |
| ALL>=3 | +12 | +5 | +12 | +12 | +12 | +11 | +12 |
| ALL>=4 | +5 | +4 | +12 | +12 | +12 | +10 | +12 |
| ALL>=5 | +3 | +2 | +12 | +12 | +12 | +7 | +11 |
| ECON>=2 | +6 | +4 | +12 | +12 | +12 | +10 | +12 |
| ECON>=3 | +3 | +1 | +9 | +12 | +12 | +7 | +11 |
| FIN>=2 | +12 | +5 | +12 | +12 | +12 | +11 | +12 |

average lead, released statistics only (58 signal-recession pairs): no delay +5.6 months, proper delay +5.4 months

## Secondary sample 1968-2016 (index price without dividends before 1980: flatters timing; not used for any pass)

| signal | rule | alpha P 1968-80 | t P 1968-80 | t V 1968-80 | t P 1980-2016 | t P 1968-2016 | t V 1968-2016 |
|---|---|---|---|---|---|---|---|
| CURVE | SC | 2.09 | 0.99 | 0.99 | 1.42 | 2.34 | 2.34 |
| CURVE | SC+T | 0.41 | 0.24 | 0.24 | 1.11 | 1.25 | 1.25 |
| CREDIT | SC | -3.36 | -1.60 | -1.60 | 1.67 | 0.61 | 0.61 |
| CREDIT | SC+T | -1.29 | -0.76 | -0.76 | 1.04 | -0.03 | -0.03 |
| DOLLAR | SC | -0.44 | -0.22 | -0.22 | 1.10 | 0.32 | 0.32 |
| DOLLAR | SC+T | -0.13 | -0.08 | -0.08 | 0.53 | 0.09 | 0.09 |
| FCI | SC | -0.19 | -0.09 | -0.09 | 1.79 | 1.67 | 1.74 |
| FCI | SC+T | 0.00 | 0.00 | 0.00 | 1.07 | 0.88 | 1.08 |
| CLAIMS | SC | -1.11 | -0.52 | -0.52 | 1.92 | 1.74 | 1.74 |
| CLAIMS | SC+T | 0.47 | 0.29 | 0.29 | 1.89 | 1.74 | 1.74 |
| UNRATE_MA | SC | -0.50 | -0.24 | 0.25 | 2.04 | 1.95 | 2.40 |
| UNRATE_MA | SC+T | 0.22 | 0.13 | 0.10 | 2.06 | 1.77 | 2.23 |
| UNRATE_RISE | SC | -6.54 | -3.16 | -2.05 | 1.97 | 0.19 | 0.74 |
| UNRATE_RISE | SC+T | -3.49 | -2.11 | -1.27 | 1.92 | 0.20 | 0.62 |
| INDPRO | SC | -4.55 | -2.33 | -1.88 | 2.06 | 0.53 | 0.36 |
| INDPRO | SC+T | -0.87 | -0.60 | -0.86 | 1.73 | 0.80 | 1.00 |
| HOUSING | SC | 0.52 | 0.25 | 0.37 | 2.48 | 2.63 | 2.75 |
| HOUSING | SC+T | 1.10 | 0.72 | 0.72 | 1.24 | 1.63 | 1.63 |
| RETAIL | SC | 2.00 | 0.94 | -0.06 | 2.26 | 2.55 | 1.44 |
| RETAIL | SC+T | 3.34 | 1.99 | 0.34 | 2.30 | 2.80 | 0.72 |
| MONEY | SC | 0.12 | 0.06 | 0.06 | -0.56 | 0.59 | 0.30 |
| MONEY | SC+T | 0.57 | 0.35 | 0.35 | -0.84 | 0.43 | 0.01 |
| REALRATE | SC | 0.49 | 0.99 | 0.54 | -1.05 | -1.56 | -1.53 |
| REALRATE | SC+T | 0.20 | 0.50 | 0.50 | -1.14 | -1.20 | -1.13 |
| INFLATION | SC | 2.60 | 1.26 | 1.52 | 1.23 | 2.20 | 2.18 |
| INFLATION | SC+T | 1.94 | 1.29 | 1.68 | 0.45 | 1.35 | 1.45 |
| ALL>=2 | SC | 0.26 | 0.16 | -0.31 | 1.25 | 0.77 | 1.13 |
| ALL>=2 | SC+T | 0.92 | 0.71 | -0.20 | 1.46 | 1.01 | 0.62 |
| ALL>=3 | SC | -0.84 | -0.45 | -0.00 | 4.36 | 3.54 | 3.10 |
| ALL>=3 | SC+T | 0.37 | 0.27 | 0.39 | 2.28 | 1.73 | 1.33 |
| ALL>=4 | SC | -1.10 | -0.55 | -0.33 | 2.53 | 2.12 | 2.90 |
| ALL>=4 | SC+T | 0.54 | 0.38 | 0.47 | 1.75 | 1.69 | 2.20 |
| ALL>=5 | SC | -1.98 | -0.94 | -0.91 | 2.41 | 1.89 | 1.25 |
| ALL>=5 | SC+T | -0.36 | -0.22 | -0.17 | 2.28 | 1.75 | 1.06 |
| ALL>=6 | SC | -1.11 | -0.52 | -0.51 | 1.55 | 1.43 | 1.06 |
| ALL>=6 | SC+T | 0.05 | 0.03 | 0.04 | 1.47 | 1.32 | 1.21 |
| ALL>=7 | SC | 0.57 | 0.27 | 0.42 | 1.63 | 1.93 | 1.70 |
| ALL>=7 | SC+T | 1.08 | 0.65 | 0.85 | 1.38 | 1.62 | 1.51 |
| ECON>=1 | SC | 1.04 | 0.74 | 0.01 | 2.03 | 2.01 | 1.42 |
| ECON>=1 | SC+T | 0.85 | 0.75 | 0.09 | 1.25 | 1.08 | 0.69 |
| ECON>=2 | SC | -0.51 | -0.28 | 0.43 | 2.78 | 2.51 | 2.51 |
| ECON>=2 | SC+T | 0.33 | 0.24 | 0.73 | 2.11 | 1.82 | 1.68 |
| ECON>=3 | SC | -1.41 | -0.67 | -0.20 | 2.42 | 1.92 | 2.21 |
| ECON>=3 | SC+T | 0.37 | 0.23 | 0.15 | 1.85 | 1.63 | 1.42 |
| ECON>=4 | SC | -1.71 | -0.80 | -0.69 | 1.59 | 1.29 | 1.13 |
| ECON>=4 | SC+T | 0.34 | 0.20 | 0.20 | 1.26 | 1.20 | 1.28 |
| FIN>=1 | SC | -2.07 | -1.31 | -1.31 | 2.15 | 0.88 | 0.88 |
| FIN>=1 | SC+T | -0.74 | -0.58 | -0.58 | 1.63 | 0.55 | 0.55 |
| FIN>=2 | SC | -0.02 | -0.01 | -0.01 | 1.70 | 1.46 | 1.27 |
| FIN>=2 | SC+T | 0.49 | 0.30 | 0.30 | 0.63 | 0.59 | 0.35 |
| FIN>=3 | SC | 0.80 | 0.40 | 0.40 | 2.41 | 2.32 | 2.63 |
| FIN>=3 | SC+T | -0.12 | -0.08 | -0.08 | 1.50 | 1.03 | 1.47 |

SC: rules with positive alpha in 1968-80 on proper-delay data: 10 of 26; average t in 1968-80: -0.29 (vintage -0.22); average t in 1980-2016: 1.81

SC+T: rules with positive alpha in 1968-80 on proper-delay data: 19 of 26; average t in 1968-80: 0.19 (vintage 0.13); average t in 1980-2016: 1.32

for comparison TREND10 stocks-or-cash against HOLD: 1968-80: alpha 1.48% a year, t 0.71, 1980-2016: alpha 2.68% a year, t 2.07, 1968-2016: alpha 2.66% a year, t 2.41

## Attacks on the best results

full-sample t of the alpha with the holding months of one episode removed (SB samples start in 1986, so "w/o 1981-82" changes nothing there). P = proper-delay data, V = first-release data

| signal | rule | verdict | t P all | t P w/o 1981-82 | t P w/o 1987 (Sep-Nov) | t P w/o 2000-02 | t P w/o 2008-09 | t P w/o 2000-02 and 2008-09 | t V all | t V w/o 1981-82 | t V w/o 1987 (Sep-Nov) | t V w/o 2000-02 | t V w/o 2008-09 | t V w/o 2000-02 and 2008-09 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| HOUSING | SC | watch | 2.48 | 2.46 | 2.09 | 3.42 | 1.74 | 2.48 | 2.53 | 2.50 | 2.13 | 3.45 | 1.80 | 2.51 |
| ALL>=4 | SC | watch | 2.53 | 2.44 | 2.31 | 2.18 | 1.93 | 1.16 | 3.32 | 3.25 | 3.14 | 2.84 | 2.82 | 1.92 |
| ECON>=2 | SC | watch | 2.78 | 2.71 | 2.34 | 2.42 | 2.28 | 1.57 | 2.32 | 2.43 | 2.00 | 2.28 | 1.78 | 1.42 |
| FIN>=3 | SC | watch | 2.41 | 2.22 | 2.79 | 2.48 | 1.50 | 1.02 | 2.76 | 2.59 | 3.13 | 2.81 | 2.01 | 1.48 |
| UNRATE_MA | SC+T | watch | 2.06 | 2.23 | 2.19 | 2.29 | 1.57 | 0.63 | 2.65 | 2.65 | 2.79 | 2.75 | 2.32 | 1.31 |
| ALL>=3 | SB | watch | 3.11 | 3.11 | 2.75 | 2.59 | 2.96 | 2.11 | 2.03 | 2.03 | 1.71 | 1.51 | 1.79 | 0.87 |
| ALL>=4 | SB | watch | 2.17 | 2.17 | 1.94 | 1.80 | 1.85 | 0.98 | 2.58 | 2.58 | 2.37 | 2.12 | 2.34 | 1.35 |
| ALL>=3 | SC | fail | 4.36 | 4.31 | 3.99 | 3.92 | 4.00 | 3.29 | 3.40 | 3.34 | 3.13 | 3.02 | 2.98 | 2.31 |
| ALL>=3 | SC+T | fail | 2.28 | 2.25 | 2.03 | 2.12 | 1.97 | 1.21 | 1.50 | 1.46 | 1.51 | 1.46 | 1.13 | 0.46 |
| ALL>=3 | SB+T | fail | 1.62 | 1.62 | 1.42 | 1.53 | 1.43 | 0.75 | 1.03 | 1.03 | 1.02 | 0.92 | 0.83 | -0.21 |
| ALL>=4 | SC+T | fail | 1.75 | 1.70 | 1.93 | 1.89 | 1.27 | 0.53 | 2.31 | 2.26 | 2.54 | 2.06 | 1.89 | 0.69 |
| ALL>=4 | SB+T | fail | 0.82 | 0.82 | 0.99 | 0.86 | 0.50 | -0.73 | 1.72 | 1.72 | 1.93 | 1.51 | 1.58 | 0.07 |
| UNRATE_MA | SC | fail | 2.04 | 2.19 | 2.61 | 1.78 | 1.26 | 0.38 | 2.30 | 2.62 | 2.85 | 1.94 | 1.55 | 0.52 |
| UNRATE_MA | SB | fail | 1.68 | 1.68 | 2.18 | 1.45 | 1.13 | 0.14 | 1.94 | 1.94 | 2.45 | 1.64 | 1.45 | 0.39 |
| UNRATE_MA | SB+T | fail | 1.56 | 1.56 | 1.72 | 1.95 | 1.36 | 0.81 | 1.96 | 1.96 | 2.13 | 2.24 | 1.88 | 1.57 |

leave one signal out of the count (t of the alpha, full sample; "none" = all 13 in)

| rule | all 13 in: t P | all 13 in: t V | lowest t P | highest t P | lowest t V | highest t V | variants positive in both halves (V), of 13 | weakest without |
|---|---|---|---|---|---|---|---|---|
| ALL>=3 SC | 4.36 | 3.40 | 3.02 | 4.44 | 3.05 | 3.88 | 13 | REALRATE |
| ALL>=3 SC+T | 2.28 | 1.50 | 1.50 | 2.65 | 1.30 | 2.52 | 13 | FCI |
| ALL>=3 SB | 3.11 | 2.03 | 2.30 | 3.29 | 1.75 | 2.68 | 13 | RETAIL |
| ALL>=4 SC | 2.53 | 3.32 | 1.84 | 2.83 | 2.06 | 3.57 | 12 | REALRATE |
| ALL>=4 SC+T | 1.75 | 2.31 | 1.62 | 2.45 | 1.29 | 2.70 | 13 | UNRATE_MA |
| ALL>=4 SB | 2.17 | 2.58 | 1.37 | 2.34 | 1.67 | 2.50 | 13 | REALRATE |

ALL>=3 stocks-or-cash, first-release data: what it does by calendar block (holding months)

| block | hold | tbills | rule | trend10 | rule_in_stocks_pct | avg_warnings |
|---|---|---|---|---|---|---|
| 1980-10..1984-12 | 12.89 | 11.41 | 12.47 | 14.36 | 9.80 | 6.27 |
| 1985-01..1989-12 | 16.64 | 7.05 | 18.46 | 14.50 | 45.00 | 3.20 |
| 1990-01..1994-12 | 10.59 | 4.80 | 6.82 | 4.91 | 30.00 | 4.18 |
| 1995-01..1999-12 | 26.79 | 5.11 | 22.28 | 22.83 | 53.33 | 2.65 |
| 2000-01..2004-12 | -1.94 | 2.60 | 7.76 | 6.28 | 41.67 | 2.90 |
| 2005-01..2009-12 | 0.26 | 2.72 | 2.22 | 9.16 | 26.67 | 4.70 |
| 2010-01..2016-11 | 13.20 | 0.10 | 6.35 | 6.43 | 75.90 | 1.76 |

## The three rules named in the plan for the locked years, in detail

| rule | data | period | cagr | vol | sharpe | maxdd | in_stocks | switches_yr | alpha_vs_hold | t_vs_hold | alpha_vs_hold_and_trend | t_vs_hold_and_trend |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| TREND10 | P | disc | 13.96 | 13.60 | 0.53 | -33.08 | 81.11 | 1.33 | -0.12 | -0.08 |  |  |
| TREND10 | P | conf | 7.58 | 12.47 | 0.50 | -21.08 | 71.43 | 1.11 | 4.19 | 2.25 |  |  |
| TREND10 | P | full | 10.73 | 13.05 | 0.52 | -33.08 | 76.27 | 1.22 | 2.68 | 2.07 |  |  |
| UNRATE_MA SC+T | P | disc | 15.91 | 14.89 | 0.61 | -33.08 | 92.17 | 0.55 | 0.13 | 0.14 | 0.17 | 0.21 |
| UNRATE_MA SC+T | P | conf | 9.53 | 13.87 | 0.60 | -23.11 | 80.18 | 0.55 | 5.45 | 2.86 | 2.32 | 1.76 |
| UNRATE_MA SC+T | P | full | 12.68 | 14.39 | 0.60 | -33.08 | 86.18 | 0.55 | 3.47 | 2.93 | 1.73 | 2.06 |
| UNRATE_MA SC+T | V | disc | 16.23 | 14.94 | 0.63 | -33.08 | 92.63 | 0.55 | 0.36 | 0.40 | 0.40 | 0.50 |
| UNRATE_MA SC+T | V | conf | 10.32 | 14.13 | 0.64 | -20.34 | 81.57 | 0.55 | 6.13 | 3.24 | 3.11 | 2.30 |
| UNRATE_MA SC+T | V | full | 13.25 | 14.54 | 0.63 | -33.08 | 87.10 | 0.55 | 3.91 | 3.36 | 2.25 | 2.65 |
| ALL>=4 SC+T | P | disc | 16.02 | 14.53 | 0.63 | -33.08 | 88.02 | 0.77 | 0.60 | 0.53 | 0.66 | 0.76 |
| ALL>=4 SC+T | P | conf | 8.52 | 14.21 | 0.52 | -23.26 | 80.18 | 0.77 | 4.71 | 2.46 | 1.21 | 1.07 |
| ALL>=4 SC+T | P | full | 12.22 | 14.37 | 0.58 | -33.08 | 84.10 | 0.77 | 3.34 | 2.72 | 1.33 | 1.75 |
| ALL>=4 SC+T | V | disc | 15.41 | 14.32 | 0.60 | -33.08 | 86.64 | 0.88 | 0.25 | 0.20 | 0.32 | 0.37 |
| ALL>=4 SC+T | V | conf | 9.97 | 14.40 | 0.61 | -21.08 | 81.11 | 0.55 | 5.99 | 3.15 | 2.63 | 2.21 |
| ALL>=4 SC+T | V | full | 12.66 | 14.36 | 0.60 | -33.08 | 83.87 | 0.72 | 3.76 | 3.06 | 1.74 | 2.31 |

full period, double cost and one bar late:

| rule | data | variant | cagr | vol | sharpe | maxdd | in_stocks | switches_yr | alpha_vs_hold | t_vs_hold | alpha_vs_hold_and_trend | t_vs_hold_and_trend |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| TREND10 | P | double cost | 10.69 | 13.05 | 0.52 | -33.08 | 76.27 | 1.22 | 2.64 | 2.04 |  |  |
| TREND10 | P | one bar late | 10.26 | 13.48 | 0.47 | -33.08 | 76.27 | 1.22 | 1.99 | 1.55 |  |  |
| UNRATE_MA SC+T | P | double cost | 12.66 | 14.39 | 0.60 | -33.08 | 86.18 | 0.55 | 3.45 | 2.92 | 1.74 | 2.07 |
| UNRATE_MA SC+T | P | one bar late | 12.27 | 14.53 | 0.57 | -33.08 | 86.18 | 0.55 | 3.09 | 2.61 | 1.60 | 1.69 |
| UNRATE_MA SC+T | V | double cost | 13.23 | 14.54 | 0.63 | -33.08 | 87.10 | 0.55 | 3.90 | 3.34 | 2.25 | 2.65 |
| UNRATE_MA SC+T | V | one bar late | 12.60 | 14.62 | 0.59 | -33.08 | 87.10 | 0.55 | 3.33 | 2.85 | 1.86 | 1.99 |
| ALL>=4 SC+T | P | double cost | 12.19 | 14.37 | 0.57 | -33.08 | 84.10 | 0.77 | 3.32 | 2.70 | 1.34 | 1.76 |
| ALL>=4 SC+T | P | one bar late | 13.01 | 14.47 | 0.62 | -33.08 | 84.10 | 0.77 | 3.82 | 3.21 | 2.26 | 2.44 |
| ALL>=4 SC+T | V | double cost | 12.64 | 14.36 | 0.60 | -33.08 | 83.87 | 0.72 | 3.73 | 3.04 | 1.74 | 2.31 |
| ALL>=4 SC+T | V | one bar late | 12.89 | 14.45 | 0.62 | -33.08 | 83.87 | 0.72 | 3.79 | 3.15 | 2.15 | 2.36 |

## Peek test (signal rebuilt on data cut at 8 dates must equal the full build)

- proper delay, all 13 signals, their neighbours, the counts and the price trend: checked 23680, mismatches 0
- vintage version: checked 7696, mismatches 0
- no-delay version: this one cheats on purpose and MUST show mismatches (proof the test can catch a peek): checked 7696, mismatches 96
cut months: 1982-08, 1986-08, 1990-07, 1994-07, 1998-07, 2002-07, 2006-07, 2010-06

## Count of tests

104 pre-declared rules + 212 neighbour rules = 316 rule settings on proper-delay data; the 104 main rules were also run on 3 other data versions (no delay, one more month, vintage), at double cost and one bar late; 52 secondary-sample rows; 3 benchmark trend lengths; attack diagnostics: 15 rules x 5 episode removals x 2 data versions and 84 leave-one-out counts. Bar used: |t| 3.5.

run time 39s
