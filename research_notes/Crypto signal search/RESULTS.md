# Crypto signal search: results

Price source: reachable (after the owner allowed four public market-data hosts). Everything in the plan was run. No bar dated 2024-01-01 or later was downloaded, loaded or looked up.

Every number below is printed by code in this folder into `results/`. One command reruns all of it: `sh run_all.sh`.

## Verdict

1. **No simple long-or-cash rule on crypto was shown to beat holding the same coin after retail costs.** None of the 102 hand-written tests cleared the bar set in advance, and the machine search of 12,816 ideas found nothing above luck (0 strict survivors against 0 in each of 10 time-slid runs; 1 soft survivor against 0 to 2).
2. **What is there is a half-result on trend only.** Trend rules kept you invested about half the time and cut the worst drop (median -67% against -92% for holding in DISCOVER), and after 0.5% a side their alpha against holding was positive for all 26 settings up to 2020, but in 2021-2023 it was statistically zero (best t 1.26, and only 4 of 26 settings stay positive once 2021 is removed). Dips, weekdays, weekends, the washout, sizing by volatility and the hourly "BTC leads" effect are either not there or far smaller than a 1% round trip.
3. **How sure:** quite sure about the "no" for every short-term rule (costs alone decide it); not sure either way about trend, because ten years of crypto is two manias and two crashes, and the coin list is survivors. Two rules are frozen as "not proven" so the locked years can settle it.

## Scoreboard

How to read it. DISCOVER = first bar to 2020-12-31. CONFIRM = 2021 to 2023. For a traded rule, t is the t-value of its alpha against holding the same coins, after 0.5% a side, one number per day. For an event (dips, weekdays, BTC leads, washout), t is for the average daily return above the coin's own normal day while in the position. The bar set in `PLAN.md`: |t| of 3.5 in DISCOVER and 2 in CONFIRM with the same sign, plus eight robustness checks. WEAK means positive after costs in both periods and at most one robustness check failed, but below the t bars: not proven. "D" and "C" in the cost column mean DISCOVER and CONFIRM. The luck column is on each family's header line.

The coin list is **survivors** (19 coins that were large in 2017-2018 and that Bitfinex still serves). Nothing here is a return somebody could have earned by picking that basket in advance; every figure is relative to holding the same coins over the same days.

| Idea | DISCOVER t | CONFIRM t | Luck check: settings in the family that clear the bar, real vs 10 slid runs | After 0.5% a side | Verdict |
|---|---|---|---|---|---|
| **Trend (panel)**  | | | 0 vs 0,0,0,0,0,0,0,0,0,0 (soft 0 vs 0,0,0,0,0,0,0,0,0,0) | | |
| T1 close > 20-day average | +2.14 | -0.07 | | alpha +30.2% / -1.4% a year; rule +67.2% vs equal-vol holding +40.6% (D), +11.7% vs +24.9% (C) | FAIL: alpha negative in one period |
| T1 close > 35-day average | +1.51 | +0.49 | | alpha +23.2% / +10.1% a year; rule +56.5% vs equal-vol holding +41.2% (D), +26.3% vs +25.1% (C) | FAIL: positive in both periods but 2+ robustness checks fail: negative at 1% a side; negative without 2021; a neighbour setting is negative |
| T1 close > 50-day average | +2.02 | +0.52 | | alpha +30.1% / +10.8% a year; rule +67.7% vs equal-vol holding +41.3% (D), +27.4% vs +25.6% (C) | FAIL: positive in both periods but 2+ robustness checks fail: negative at 1% a side; negative without 2021 |
| T1 close > 70-day average | +1.41 | +0.29 | | alpha +21.8% / +6.4% a year; rule +54.1% vs equal-vol holding +41.5% (D), +22.5% vs +26.2% (C) | FAIL: positive in both periods but 2+ robustness checks fail: negative at 1% a side; negative without 2021; loses to holding at equal volatility |
| T1 close > 100-day average | +1.52 | +0.06 | | alpha +22.3% / +1.3% a year; rule +56.1% vs equal-vol holding +41.9% (D), +16.4% vs +26.2% (C) | FAIL: positive in both periods but 2+ robustness checks fail: negative at 1% a side; negative without 2021; loses to holding at equal volatility; negative on BTC alone or ETH alone |
| T1 close > 140-day average | +1.80 | +0.08 | | alpha +26.4% / +1.9% a year; rule +63.7% vs equal-vol holding +42.4% (D), +17.6% vs +26.1% (C) | FAIL: positive in both periods but 2+ robustness checks fail: negative at 1% a side; negative without 2021; a neighbour setting is negative; loses to holding at equal volatility |
| T1 close > 200-day average | +1.37 | -0.19 | | alpha +21.0% / -4.4% a year; rule +55.8% vs equal-vol holding +43.0% (D), +11.0% vs +26.3% (C) | FAIL: alpha negative in one period |
| T1 close > 280-day average | +1.12 | +0.17 | | alpha +17.5% / +3.9% a year; rule +50.8% vs equal-vol holding +43.4% (D), +21.2% vs +26.9% (C) | FAIL: positive in both periods but 2+ robustness checks fail: negative at 1% a side; negative without 2017; negative without 2021; a neighbour setting is negative; loses to holding at equal volatility; negative on BTC alone or ETH alone |
| T2 10-day breakout | +2.68 | +0.20 | | alpha +33.9% / +4.1% a year; rule +66.5% vs equal-vol holding +36.9% (D), +14.9% vs +22.0% (C) | FAIL: positive in both periods but 2+ robustness checks fail: negative at 1% a side; negative without 2021; loses to holding at equal volatility; negative on BTC alone or ETH alone |
| T2 14-day breakout | +2.30 | +0.55 | | alpha +28.9% / +10.9% a year; rule +58.1% vs equal-vol holding +36.4% (D), +23.4% vs +22.8% (C) | FAIL: positive in both periods but 2+ robustness checks fail: negative at 1% a side; negative without 2021; negative on BTC alone or ETH alone |
| T2 20-day breakout | +3.10 | +0.56 | | alpha +41.5% / +10.5% a year; rule +80.6% vs equal-vol holding +37.1% (D), +23.1% vs +22.5% (C) | FAIL: positive in both periods but 2+ robustness checks fail: negative without 2021; negative on BTC alone or ETH alone |
| T2 28-day breakout | +2.70 | +0.71 | | alpha +37.3% / +12.8% a year; rule +73.0% vs equal-vol holding +37.2% (D), +26.9% vs +22.8% (C) | WEAK: positive in both periods but DISCOVER t below 3.5; CONFIRM t below 2; all eight robustness checks have the right sign |
| T2 40-day breakout | +2.47 | +0.49 | | alpha +34.3% / +9.1% a year; rule +69.3% vs equal-vol holding +37.9% (D), +23.8% vs +23.9% (C) | FAIL: positive in both periods but 2+ robustness checks fail: negative without 2021; loses to holding at equal volatility |
| T2 50-day breakout | +2.44 | +0.23 | | alpha +34.6% / +4.6% a year; rule +70.1% vs equal-vol holding +38.3% (D), +18.8% vs +24.6% (C) | FAIL: positive in both periods but 2+ robustness checks fail: negative without 2021; loses to holding at equal volatility; negative on BTC alone or ETH alone |
| T2 70-day breakout | +2.50 | +0.58 | | alpha +36.1% / +12.7% a year; rule +72.9% vs equal-vol holding +39.1% (D), +28.2% vs +25.3% (C) | WEAK: positive in both periods but DISCOVER t below 3.5; CONFIRM t below 2; all eight robustness checks have the right sign |
| T2 100-day breakout | +1.80 | +0.18 | | alpha +25.8% / +4.0% a year; rule +56.3% vs equal-vol holding +39.3% (D), +18.3% vs +24.8% (C) | FAIL: positive in both periods but 2+ robustness checks fail: negative without 2021; loses to holding at equal volatility |
| T2 140-day breakout | +0.84 | +0.51 | | alpha +13.4% / +11.3% a year; rule +41.0% vs equal-vol holding +41.7% (D), +27.6% vs +25.0% (C) | FAIL: positive in both periods but 2+ robustness checks fail: negative without 2017; loses to holding at equal volatility |
| T3 20-day momentum | +1.62 | -0.52 | | alpha +24.6% / -10.4% a year; rule +58.7% vs equal-vol holding +41.3% (D), +3.5% vs +25.3% (C) | FAIL: alpha negative in one period |
| T3 30-day momentum | +1.25 | +1.26 | | alpha +18.4% / +23.8% a year; rule +50.1% vs equal-vol holding +41.6% (D), +46.5% vs +25.6% (C) | FAIL: positive in both periods but 2+ robustness checks fail: negative without 2021; a neighbour setting is negative |
| T3 45-day momentum | +1.22 | -0.11 | | alpha +18.6% / -2.3% a year; rule +51.0% vs equal-vol holding +42.4% (D), +12.9% vs +26.2% (C) | FAIL: alpha negative in one period |
| T3 60-day momentum | +1.05 | +0.05 | | alpha +15.7% / +1.0% a year; rule +49.0% vs equal-vol holding +43.3% (D), +18.6% vs +26.8% (C) | FAIL: positive in both periods but 2+ robustness checks fail: negative at 1% a side; negative without 2017; negative without 2021; a neighbour setting is negative; loses to holding at equal volatility |
| T3 90-day momentum | +0.98 | -0.30 | | alpha +14.7% / -6.7% a year; rule +46.5% vs equal-vol holding +43.1% (D), +9.5% vs +26.7% (C) | FAIL: alpha negative in one period |
| T3 135-day momentum | +1.08 | -0.29 | | alpha +16.0% / -6.3% a year; rule +50.4% vs equal-vol holding +43.9% (D), +9.9% vs +26.8% (C) | FAIL: alpha negative in one period |
| T3 180-day momentum | +1.24 | +0.25 | | alpha +18.8% / +5.3% a year; rule +55.5% vs equal-vol holding +44.3% (D), +24.1% vs +27.1% (C) | FAIL: positive in both periods but 2+ robustness checks fail: negative at 1% a side; negative without 2017; negative without 2021; a neighbour setting is negative; loses to holding at equal volatility; negative on BTC alone or ETH alone |
| T3 270-day momentum | +1.02 | +1.05 | | alpha +15.3% / +23.2% a year; rule +49.1% vs equal-vol holding +44.0% (D), +48.0% vs +27.3% (C) | FAIL: positive in both periods but 2+ robustness checks fail: negative without 2017; negative without 2021 |
| T3 365-day momentum | +0.25 | +1.00 | | alpha +3.5% / +21.3% a year; rule +34.6% vs equal-vol holding +44.5% (D), +45.3% vs +27.4% (C) | FAIL: positive in both periods but 2+ robustness checks fail: negative without 2017; negative with an 08:00 or 16:00 close; loses to holding at equal volatility |
| **Sizing by volatility (panel)**  | | | 0 vs 0,0,0,0,0,0,0,0,0,0 (soft 0 vs 0,1,0,0,0,0,0,1,0,0) | | |
| V1 vol target 40% (20d) | -0.21 | -0.30 | | alpha -1.3% / -2.5% a year; rule +28.2% vs equal-vol holding +33.4% (D), +16.2% vs +21.5% (C) | FAIL: alpha negative in both periods |
| V1 vol target 40% (60d) | +0.37 | +0.41 | | alpha +2.0% / +2.8% a year; rule +32.1% vs equal-vol holding +32.2% (D), +22.2% vs +20.4% (C) | FAIL: positive in both periods but 2+ robustness checks fail: a neighbour setting is negative; negative with an 08:00 or 16:00 close; loses to holding at equal volatility |
| V1 vol target 60% (20d) | -0.63 | -0.30 | | alpha -4.2% / -2.9% a year; rule +32.3% vs equal-vol holding +41.4% (D), +19.9% vs +25.8% (C) | FAIL: alpha negative in both periods |
| V1 vol target 60% (60d) | -0.04 | -0.01 | | alpha -0.2% / -0.1% a year; rule +37.9% vs equal-vol holding +40.9% (D), +23.5% vs +25.3% (C) | FAIL: alpha negative in both periods |
| V1 vol target 80% (20d) | -1.13 | +0.08 | | alpha -6.4% / +0.7% a year; rule +33.9% vs equal-vol holding +45.2% (D), +26.2% vs +27.3% (C) | FAIL: alpha negative in one period |
| V1 vol target 80% (60d) | -0.39 | +0.06 | | alpha -2.2% / +0.5% a year; rule +40.0% vs equal-vol holding +45.1% (D), +26.3% vs +27.1% (C) | FAIL: alpha negative in one period |
| V2 T1(100) x vol 60% (20d) | +1.62 | +0.05 | | alpha +16.2% / +0.6% a year; rule +39.0% vs equal-vol holding +29.8% (D), +12.5% vs +18.4% (C) | FAIL: positive in both periods but 2+ robustness checks fail: negative at 1% a side; negative without 2021; loses to holding at equal volatility; negative on BTC alone or ETH alone |
| **Dips (panel)**  | | | 0 vs 0,0,0,0,0,0,0,0,0,0 (soft 1 vs 0,0,0,0,0,0,1,0,0,0) | | |
| D1 close in bottom 20% of range, hold 1d | +1.09 | -1.12 | | +19.3 / -20.0 bp a day over normal; traded: alpha t -3.54 / -2.98 | FAIL: sign flips between periods |
| D1 close in bottom 20% of range, hold 3d | +0.06 | -0.83 | | +0.7 / -11.9 bp a day over normal; traded: alpha t -3.43 / -1.85 | FAIL: sign flips between periods |
| D1 close in bottom 20% of range, hold 7d | -0.19 | -0.11 | | -1.9 / -1.5 bp a day over normal; traded: alpha t -3.45 / -1.01 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| D1 close in bottom 20% of range + above 100d avg, hold 1d | +2.20 | +0.52 | | +57.5 / +12.9 bp a day over normal; traded: alpha t -1.58 / -1.08 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| D1 close in bottom 20% of range + above 100d avg, hold 3d | +1.48 | +0.11 | | +25.4 / +2.2 bp a day over normal; traded: alpha t -0.29 / -0.77 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| D1 close in bottom 20% of range + above 100d avg, hold 7d | +0.48 | -0.06 | | +6.7 / -1.0 bp a day over normal; traded: alpha t -0.87 / -0.13 | FAIL: sign flips between periods |
| D2 RSI(2) < 10, hold 1d | -0.94 | +0.67 | | -21.6 / +16.0 bp a day over normal; traded: alpha t -2.63 / -0.46 | FAIL: sign flips between periods |
| D2 RSI(2) < 10, hold 3d | -0.98 | +0.01 | | -15.3 / +0.2 bp a day over normal; traded: alpha t -3.10 / -1.51 | FAIL: sign flips between periods |
| D2 RSI(2) < 10, hold 7d | -0.85 | +0.67 | | -10.2 / +10.9 bp a day over normal; traded: alpha t -3.09 / -0.89 | FAIL: sign flips between periods |
| D2 RSI(2) < 10 + above 100d avg, hold 1d | +1.19 | +0.52 | | +47.3 / +18.1 bp a day over normal; traded: alpha t -1.30 / +0.16 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| D2 RSI(2) < 10 + above 100d avg, hold 3d | +0.03 | -0.23 | | +0.6 / -7.0 bp a day over normal; traded: alpha t -0.74 / -0.92 | FAIL: sign flips between periods |
| D2 RSI(2) < 10 + above 100d avg, hold 7d | -0.23 | +0.54 | | -4.3 / +13.2 bp a day over normal; traded: alpha t +0.08 / -0.08 | FAIL: sign flips between periods |
| D3 3 lower closes in a row, hold 1d | -0.37 | -0.66 | | -7.7 / -14.3 bp a day over normal; traded: alpha t -2.37 / -1.46 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| D3 3 lower closes in a row, hold 3d | -1.31 | -0.64 | | -18.9 / -11.8 bp a day over normal; traded: alpha t -3.32 / -1.35 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| D3 3 lower closes in a row, hold 7d | -1.45 | +0.39 | | -17.2 / +5.8 bp a day over normal; traded: alpha t -4.44 / -1.20 | FAIL: sign flips between periods |
| D3 3 lower closes in a row + above 100d avg, hold 1d | +1.05 | -0.28 | | +34.9 / -10.1 bp a day over normal; traded: alpha t -0.34 / -0.52 | FAIL: sign flips between periods |
| D3 3 lower closes in a row + above 100d avg, hold 3d | -0.74 | -0.62 | | -15.7 / -17.7 bp a day over normal; traded: alpha t +0.03 / -1.48 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| D3 3 lower closes in a row + above 100d avg, hold 7d | -0.20 | -0.06 | | -3.6 / -1.4 bp a day over normal; traded: alpha t -0.24 / -0.58 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| D4 7-day return in own bottom 10%, hold 1d | -0.27 | -0.43 | | -8.6 / -14.6 bp a day over normal; traded: alpha t -1.79 / -0.44 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| D4 7-day return in own bottom 10%, hold 3d | -0.87 | -0.57 | | -19.8 / -14.4 bp a day over normal; traded: alpha t -1.60 / -0.80 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| D4 7-day return in own bottom 10%, hold 7d | -0.09 | +0.10 | | -1.6 / +2.1 bp a day over normal; traded: alpha t -1.00 / -0.05 | FAIL: sign flips between periods |
| D4 7-day return in own bottom 10% + above 100d avg, hold 1d | +0.19 | +0.01 | | +8.5 / +0.6 bp a day over normal; traded: alpha t -1.54 / -1.06 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| D4 7-day return in own bottom 10% + above 100d avg, hold 3d | +0.18 | -0.41 | | +6.1 / -13.2 bp a day over normal; traded: alpha t -0.67 / -1.03 | FAIL: sign flips between periods |
| D4 7-day return in own bottom 10% + above 100d avg, hold 7d | +0.31 | +0.02 | | +7.6 / +0.4 bp a day over normal; traded: alpha t -0.43 / -0.54 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| D5 1-day fall > 2 sd, hold 1d | +1.22 | +1.49 | | +59.3 / +68.8 bp a day over normal; traded: alpha t +0.39 / -0.24 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| D5 1-day fall > 2 sd, hold 3d | +0.72 | +0.67 | | +19.4 / +19.0 bp a day over normal; traded: alpha t +0.02 / +0.10 | FAIL: below the t bars; traded form positive after costs but 2+ robustness checks fail: negative at 1% a side; negative without 2017; a neighbour setting is negative; negative one day late; negative with an 08:00 or 16:00 close; loses to holding at equal volatility; negative on BTC alone or ETH alone |
| D5 1-day fall > 2 sd, hold 7d | -0.34 | +0.84 | | -6.2 / +15.8 bp a day over normal; traded: alpha t -1.42 / -0.76 | FAIL: sign flips between periods |
| D5 1-day fall > 2 sd + above 100d avg, hold 1d | +1.79 | +1.70 | | +128 / +123 bp a day over normal; traded: alpha t -0.18 / +1.23 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| D5 1-day fall > 2 sd + above 100d avg, hold 3d | +2.68 | +1.00 | | +97.3 / +46.4 bp a day over normal; traded: alpha t +1.57 / +1.64 | FAIL: below the t bars; traded form positive after costs but 2+ robustness checks fail: a neighbour setting is negative; negative one day late; negative with an 08:00 or 16:00 close; loses to holding at equal volatility; negative on BTC alone or ETH alone |
| D5 1-day fall > 2 sd + above 100d avg, hold 7d | +0.70 | +1.07 | | +18.4 / +30.8 bp a day over normal; traded: alpha t -0.14 / +0.21 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| **Weekdays (panel)**  | | | 0 vs 0,0,0,0,0,0,0,0,0,0 (soft 0 vs 0,0,0,0,0,0,0,0,0,0) | | |
| C1 Sunday against the other days, hold 1d | -0.59 | +0.03 | | -11.6 / +0.8 bp a day over normal | FAIL: sign flips between periods |
| C1 Monday against the other days, hold 1d | +0.54 | -1.06 | | +12.3 / -45.3 bp a day over normal | FAIL: sign flips between periods |
| C1 Tuesday against the other days, hold 1d | +0.61 | -0.04 | | +15.2 / -1.1 bp a day over normal | FAIL: sign flips between periods |
| C1 Wednesday against the other days, hold 1d | -1.35 | +0.34 | | -33.5 / +15.8 bp a day over normal | FAIL: sign flips between periods |
| C1 Thursday against the other days, hold 1d | -0.98 | -0.04 | | -28.1 / -1.4 bp a day over normal | FAIL: DISCOVER |t| below 3.5 |
| C1 Friday against the other days, hold 1d | +1.41 | +0.22 | | +34.3 / +7.5 bp a day over normal | FAIL: DISCOVER |t| below 3.5 |
| C1 Saturday against the other days, hold 1d | +0.77 | +0.90 | | +15.9 / +23.2 bp a day over normal | FAIL: DISCOVER |t| below 3.5 |
| **Weekend / weekdays traded (panel)**  | | | 0 vs 0,0,0,0,0,0,0,0,0,0 (soft 0 vs 0,0,0,0,0,0,0,0,0,0) | | |
| C2 hold only Sat + Sun | -3.55 | -2.05 | | alpha -44.2% / -34.2% a year; rule -30.3% vs equal-vol holding +31.4% (D), -26.4% vs +19.1% (C) | FAIL: alpha negative in both periods |
| C2 hold only Mon to Fri | -4.84 | -4.18 | | alpha -59.9% / -70.2% a year; rule -24.9% vs equal-vol holding +47.8% (D), -40.0% vs +26.7% (C) | FAIL: alpha negative in both periods |
| **BTC leads, daily (panel without BTC)**  | | | 0 vs 0,0,0,0,0,0,0,0,0,0 (soft 0 vs 0,0,0,0,0,0,0,0,0,0) | | |
| L1 BTC 1-day return in its top 20%, hold 1d | -0.16 | +0.16 | | -3.9 / +4.4 bp a day over normal; traded: alpha t -4.03 / -2.44 | FAIL: sign flips between periods |
| L1 BTC 1-day return in its bottom 20%, hold 1d | +0.75 | +1.98 | | +19.9 / +78.4 bp a day over normal; traded: alpha t -3.02 / -0.36 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| L1 BTC 1-day return in its top 20%, hold 3d | +0.59 | +0.85 | | +9.2 / +15.1 bp a day over normal; traded: alpha t -0.86 / -0.21 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| L1 BTC 1-day return in its bottom 20%, hold 3d | -0.36 | +0.84 | | -5.7 / +19.9 bp a day over normal; traded: alpha t -2.41 / -0.62 | FAIL: sign flips between periods |
| L2 BTC 7-day return in its top 20%, hold 3d | +1.88 | +1.97 | | +40.9 / +48.2 bp a day over normal; traded: alpha t +1.56 / +1.76 | WEAK: below the t bars; traded form positive after costs in both periods; negative on BTC alone or ETH alone |
| L2 BTC 7-day return in its bottom 20%, hold 3d | -0.40 | +0.18 | | -9.7 / +5.7 bp a day over normal; traded: alpha t -1.81 / -0.87 | FAIL: sign flips between periods |
| L2 BTC 7-day return in its top 20%, hold 7d | +1.87 | +1.08 | | +32.1 / +21.1 bp a day over normal; traded: alpha t +2.01 / +0.95 | WEAK: below the t bars; traded form positive after costs in both periods; negative on BTC alone or ETH alone |
| L2 BTC 7-day return in its bottom 20%, hold 7d | +0.20 | +0.03 | | +3.6 / +0.7 bp a day over normal; traded: alpha t -0.62 / -0.84 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| L3 BTC up strongly, coin lagged it, hold 1d | -1.49 | -1.42 | | -46.0 / -36.7 bp a day over normal; traded: alpha t -2.67 / -1.39 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| L3 BTC up strongly, coin lagged it, hold 3d | -0.21 | +0.47 | | -4.2 / +8.3 bp a day over normal; traded: alpha t -0.65 / +0.89 | FAIL: sign flips between periods |
| **BTC as the trend filter (panel without BTC)**  | | | 0 vs 0,0,0,0,0,0,0,0,0,0 (soft 0 vs 0,0,0,0,0,0,0,0,0,0) | | |
| L4 hold coin while BTC > its 50d avg | +1.64 | +2.20 | | alpha +30.8% / +58.2% a year; rule +58.3% vs equal-vol holding +34.7% (D), +96.5% vs +26.3% (C) | WEAK: positive in both periods but DISCOVER t below 3.5; all eight robustness checks have the right sign |
| L4 hold coin while BTC > its 100d avg | +1.19 | +1.78 | | alpha +22.6% / +46.2% a year; rule +47.9% vs equal-vol holding +34.8% (D), +76.5% vs +26.9% (C) | WEAK: positive in both periods but DISCOVER t below 3.5; CONFIRM t below 2; negative without 2017 |
| L4 hold coin while BTC > its 200d avg | +1.34 | +0.63 | | alpha +24.4% / +18.0% a year; rule +50.3% vs equal-vol holding +34.8% (D), +34.3% vs +27.3% (C) | WEAK: positive in both periods but DISCOVER t below 3.5; CONFIRM t below 2; negative without 2017 |
| L4 BTC and coin both > 100d avg | +1.26 | +1.13 | | alpha +23.4% / +27.1% a year; rule +45.6% vs equal-vol holding +34.1% (D), +44.7% vs +25.4% (C) | WEAK: positive in both periods but DISCOVER t below 3.5; CONFIRM t below 2; negative without 2021 |
| **BTC leads, hourly**  | | | n/a | | |
| L5 BTC 1h return > +2 sd, next 1h | -0.20 | +3.68 | | -1.1 / +15.8 bp a day over normal; whole move -1.1 / +15.8 bp against a 100 bp round trip | FAIL: sign flips between periods |
| L5 BTC 1h return > +2 sd, next 4h | +2.08 | +1.60 | | +5.3 / +3.7 bp a day over normal; whole move +21.4 / +14.6 bp against a 100 bp round trip | FAIL: DISCOVER |t| below 3.5 |
| L5 BTC 1h return < -2 sd, next 1h | +1.52 | +0.44 | | +14.3 / +3.2 bp a day over normal; whole move +14.3 / +3.2 bp against a 100 bp round trip | FAIL: DISCOVER |t| below 3.5 |
| L5 BTC 1h return < -2 sd, next 4h | +1.31 | +1.55 | | +5.6 / +5.1 bp a day over normal; whole move +22.4 / +20.4 bp against a 100 bp round trip | FAIL: DISCOVER |t| below 3.5 |
| **Washout**  | | | 0 vs 0,0,0,0,0,0,0,0,0,0 (soft 0 vs 0,0,0,0,0,0,0,0,0,0) | | |
| W washout 70%/20% -> BTC, hold 1d | +0.72 | +0.68 | | +52.7 / +25.7 bp a day over normal; traded: alpha t -1.32 / -1.79 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| W washout 70%/20% -> panel, hold 1d | +0.75 | +1.38 | | +59.9 / +63.6 bp a day over normal; traded: alpha t -0.89 / -0.67 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| W washout 70%/20% -> BTC, hold 3d | +0.25 | +0.36 | | +8.3 / +8.8 bp a day over normal; traded: alpha t -1.28 / -1.15 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| W washout 70%/20% -> panel, hold 3d | +0.03 | +0.53 | | +1.1 / +16.0 bp a day over normal; traded: alpha t -1.31 / -0.49 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| W washout 70%/20% -> BTC, hold 7d | -1.06 | +0.23 | | -25.3 / +3.8 bp a day over normal; traded: alpha t -2.42 / -0.57 | FAIL: sign flips between periods |
| W washout 70%/20% -> panel, hold 7d | -1.09 | +0.44 | | -29.0 / +9.4 bp a day over normal; traded: alpha t -2.43 / -0.18 | FAIL: sign flips between periods |
| W washout 60%/20% -> panel, hold 3d | +0.61 | +0.46 | | +17.6 / +11.9 bp a day over normal; traded: alpha t -0.79 / -0.69 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| W washout 80%/20% -> panel, hold 3d | +0.72 | +1.37 | | +31.5 / +47.4 bp a day over normal; traded: alpha t -0.36 / +0.52 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| W washout 70%/15% -> panel, hold 3d | +1.23 | +0.68 | | +59.4 / +26.8 bp a day over normal; traded: alpha t +0.30 / -0.16 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| W washout 70%/25% -> panel, hold 3d | +0.95 | +0.55 | | +26.0 / +13.7 bp a day over normal; traded: alpha t -0.50 / -0.59 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| W melt-up 70%/20% -> BTC, hold 3d | -0.36 | -0.53 | | -10.8 / -9.3 bp a day over normal; traded: alpha t -1.65 / -2.43 | FAIL: DISCOVER |t| below 3.5; traded form loses after costs |
| W melt-up 70%/20% -> panel, hold 3d | -0.70 | +0.60 | | -24.8 / +13.7 bp a day over normal; traded: alpha t -2.03 / -0.65 | FAIL: sign flips between periods |
| **Machine search** (12816 ideas: singles and pairs, holds 1/3/7/14 days) | biggest \|t\| 3.41 (slid: 2.78, 3.47, 3.7, 3.1, 3.95, 4.17, 3.7, 3.54, 3.51, 3.25) | | strict bar (4 and 2.5): real 0 vs slid 0,0,0,0,0,0,0,0,0,0; soft bar (3 and 2): real 1 vs slid 0,0,0,0,2,0,0,1,0,0 | see RESULTS.md | not above luck at the strict bar; not clearly above luck at the soft bar |

Hand-written tests graded: 102. PASS: 0. WEAK (not proven): 8. FAIL: 94. Marks are those of PLAN.md section 6 and note 3.

Source files: `results/scoreboard.md` (this table), `results/robust.txt` (the eight checks per rule), `results/miner.txt`, `results/trials.tsv` (every evaluated setting).

## Frozen rules (2 of a possible 3; both "not proven")

Chosen mechanically by `robust.js` with the rule written in `PLAN.md` before it ran: among WEAK rules, the highest DISCOVER t plus CONFIRM t, one per family. Only two families (trend, BTC leading) have any WEAK rule, so only two rules are frozen. They live in `frozen.js`.

Both use daily candles that close at 00:00 UTC, Bitfinex USD pairs. Decide at the daily close, trade at the next daily open (in a 24-hour market that is the same moment). Long or cash, no borrowing, no shorting.

### F1. BTC filter for other coins: BUY / STAY OUT

- Symbols: the chart coin (any coin except BTC) and BTC.
- STAY IN (buy if flat) while BTC's daily close is above BTC's own 50-day simple average of closes. STAY OUT (sell if long) while BTC's daily close is at or below it. The coin's own chart is not used.
- Pine v6 on the coin's daily chart: `btc = request.security("BITFINEX:BTCUSD", "D", close)`, `btcAvg = request.security("BITFINEX:BTCUSD", "D", ta.sma(close, 50))`, `if btc > btcAvg` enter long, `if btc <= btcAvg` close; orders fill at the next bar's open.
- Tested on the 18 panel coins other than BTC, equal weight.

| F1, panel of 18 coins, 0.5% a side | DISCOVER (to 2020) | CONFIRM (2021-2023) |
|---|---|---|
| Rule: return a year / volatility / Sharpe / worst drop | +58.3% / 73% / 0.99 / -74% | +96.5% / 55% / 1.51 / -65% |
| Holding the same coins | +31.3% / 99% / 0.77 / -93% | +25.4% / 86% / 0.70 / -85% |
| Holding scaled to the rule's volatility: return a year / worst drop | +34.7% / -83% | +26.3% / -64% |
| Share of time invested / round trips a year | 59% / 8.4 | 50% / 9.0 |
| Alpha against holding a year, beta, t | +30.8%, 0.55, **t 1.64** | +58.2%, 0.40, **t 2.20** |
| t at 1.0% a side / one day late | 1.17 / 1.32 | 1.80 / 2.12 |
| t with that period's mania year removed | 0.88 (no 2017) | 0.59 (no 2021) |
| t with an 08:00 / 16:00 UTC close / filled one hour late | 0.78 / 1.80 / 1.65 | 2.01 / 2.48 / 2.46 |
| t on Binance USDT pairs (DISCOVER there is only 2018-08 to 2020) | 0.38 | 2.21 |
| ETH alone, t | 2.15 | 1.51 |

By calendar year, rule against holding: 2014 -28% vs -74%, 2015 +57% vs +24%, 2016 +2% vs +27%, 2017 +2052% vs +4393%, 2018 -55% vs -83%, 2019 -11% vs -19%, 2020 +113% vs +140%, 2021 +623% vs +262%, 2022 -49% vs -68%, 2023 +107% vs +69%. (Before 2018 this panel holds one to five coins.)

### F2. 28-day breakout: BUY / SELL

- Symbols: the chart coin only.
- BUY when the daily close is the highest close of the last 28 days (today included). SELL when the daily close is the lowest close of the last 14 days. In between, keep whatever position you have.
- Pine v6: `if close >= ta.highest(close, 28)` enter long, `if close <= ta.lowest(close, 14)` close; orders fill at the next bar's open.
- Tested on all 19 panel coins, equal weight, and on BTC and ETH alone.

| F2, panel of 19 coins, 0.5% a side | DISCOVER (to 2020) | CONFIRM (2021-2023) |
|---|---|---|
| Rule: return a year / volatility / Sharpe / worst drop | +73.0% / 48% / 1.37 / -57% | +26.9% / 42% / 0.78 / -37% |
| Holding the same coins | +48.6% / 86% / 0.90 / -92% | +25.6% / 84% / 0.70 / -84% |
| Holding scaled to the rule's volatility: return a year / worst drop | +37.2% / -71% | +22.8% / -52% |
| Share of time invested / round trips a year | 36% / 4.9 | 32% / 5.6 |
| Alpha against holding a year, beta, t | +37.3%, 0.38, **t 2.70** | +12.8%, 0.34, **t 0.71** |
| t at 1.0% a side / one day late | 2.33 / 2.82 | 0.40 / 0.23 |
| t with that period's mania year removed | 1.70 (no 2017) | 0.15 (no 2021) |
| t with an 08:00 / 16:00 UTC close / filled one hour late | 2.90 / 2.51 / 2.65 | 0.74 / 0.95 / 0.54 |
| t on Binance USDT pairs | 1.23 | 0.55 |
| BTC alone, t / ETH alone, t | 2.32 / 3.27 | 0.92 / 1.47 |
| BTC alone on Bitstamp from 2012, t (no 2013 / no 2017 / neither) | 2.53 (2.05 / 2.36 / 1.67) | 0.90 (0.45 without 2021) |

By calendar year, rule against holding: 2014 -8% vs -56%, 2015 +55% vs +47%, 2016 +32% vs +72%, 2017 +1254% vs +3476%, 2018 -40% vs -83%, 2019 +8% vs -14%, 2020 +144% vs +148%, 2021 +116% vs +252%, 2022 -14% vs -68%, 2023 +9% vs +73%. In plain words: it lags badly in every mania and recovery year and earns its keep only in the crash years.

### Opening the locked years

    sh run_locked.sh 20240101 20261231

This downloads Bitfinex daily candles up to the given end date into `data_locked/`, unlocks the loader for that one command and prints the same tables for exactly these two rules. No edits are needed. `sh run_locked.sh 20210101 20231231` reproduces the CONFIRM column above without unlocking anything (`results/frozen_confirm.txt`).

Pass mark for the locked years, fixed now and printed by the script: a rule is CONFIRMED if its panel alpha after 0.5% a side has t of 2 or more and it makes more per year than holding scaled to the same volatility. Right sign with t below 2 is NOT CONFIRMED. Anything else is FAILED. My own expectation: F2 fails or lands "not confirmed" unless 2024-2026 contains a long crash; F1 is a coin flip.

## How it could be wrong: the three weakest points of the best result (F1)

1. **It is what luck looks like.** F1 is the best of 102 hand-written tests. The largest t among a hundred tests of nothing is typically about 2.5. F1 shows 1.64 and 2.20, against a bar of 3.5 and 2. On the second venue its DISCOVER t is 0.38. CONFIRM was also used to rank what got frozen, so the 2.20 is not a clean confirmation; only the locked years are.
2. **It is mostly one year.** Without 2021 its CONFIRM t falls from 2.20 to 0.59; without 2017 its DISCOVER t falls from 1.64 to 0.88. In 2021 alone the rule made +623% against +262% for holding. A rule that needs one particular year is not a rule yet.
3. **The coins and the fills are kinder than real life.** The 18 coins are survivors, picked from my memory of the 2018 leaderboard and limited to pairs Bitfinex still serves; thousands of coins that a 2018 buyer could equally have held went to zero and are not here. Several pairs are thin (on QTUM, BTG and BAT the first trade of the day is more than 2% away from the previous close on 244, 192 and 218 days, see `results/check.txt`), so 0.5% a side may be too low for them, and at 1.0% F1's t is 1.17 and 1.80. "Holding" is an equal-weight basket rebalanced daily at no cost, and cash earns nothing; both are choices, not facts.

The same three points apply to F2, with a fourth: in CONFIRM it beat holding at equal volatility by 4 points a year with t 0.71, which is nothing.

## What was done

- **Data.** Bitfinex public candles, USD pairs: daily for 24 candidate coins and hourly for the same coins (`results/fetch.txt`). Second venue: Binance USDT pairs, daily. BTC long history: Bitstamp daily from 2011. No key, no login. The fetcher asks every source for bars ending 2023-12-31 and drops anything later; the loader throws if a later bar is on disk (both are tested in `selftest.js`).
- **Coins.** 19 of the 24 candidates pass the rule fixed in advance (first daily bar by 2018-06-30, 900+ daily bars to 2020): BTC ETH XRP BCH LTC EOS XLM TRX IOTA NEO DASH XMR ETC ZEC QTUM OMG BTG ZRX BAT. ADA, VET and XTZ were listed too late; XEM and LSK are not served. BTG stops trading on 2023-07-11 and is scored until then.
- **Calendar.** 3,928 UTC days, 2013-03-31 to 2023-12-31, 7 days a week. A coin is scored from 365 days after its first bar: the first scored day is 2014-03-31. DISCOVER has 2,468 scored days with 8.4 coins on average (only BTC and LTC in 2014-2016, 4 on average in 2017, 10 in 2018, 19 from 2019). CONFIRM has 1,095 days with 18.8 coins.
- **Sanity.** Same-coin daily returns on two venues: BTC Bitfinex against Binance correlation 0.9947 over 2,327 days, against Bitstamp 0.9853 over 3,919 days. Daily closes rebuilt from hourly candles match the daily file on all but 15 of 48,175 coin-days (`results/check.txt`).
- **Engine.** Own code (`cq.js`): decide at the close, trade at the next open, 0.5% a side (0.25% and 1.0% as stress), cash earns nothing, t-values with Newey-West (10 lags), one number per day. 19 self-checks pass on the real data (`results/selftest.txt`).
- **Peek test.** Every signal rebuilt on prices cut short at 8 dates: 82 hand-written signal builders, 3,751,664 values compared, 0 mismatches; all 80 miner conditions, 2,186,464 values, 0 mismatches (`results/peek.txt`).
- **Count.** 102 hand-written tests, exactly the list in `PLAN.md`. Machine search: 12,816 ideas, run 11 times (1 real, 10 slid). Robustness reruns of the same settings (other costs, one day late, other closes, single coins, second venue) are not counted as ideas. Nothing was added after the plan.
- **Two defects found and fixed on the first run**, before any result was used (details in `PLAN.md` note 2): the engine added the overnight and intraday legs of a day instead of compounding them, and the Bitcoin Cash ticker change imported one bogus print of 100000. The self-test now catches the first; the second is fixed in the fetcher. The first run's numbers were discarded.

## What each family showed

**Trend (26 settings: price above its 20 to 280-day average, 10 to 140-day breakouts, 20 to 365-day momentum).** After 0.5% a side, alpha against holding is positive in DISCOVER for 26 of 26 settings (9 with t of 2 or more, best 3.10 for the 20-day breakout, median 1.52) and in CONFIRM for 20 of 26 (none with t of 2, best 1.26, median 0.25). Remove 2017 and 17 stay positive; remove 2021 and only 4 do. At 1.0% a side 10 of 26 stay positive in both periods. Against holding scaled to equal volatility, 24 settings win in DISCOVER, 10 in CONFIRM, 8 in both. The typical rule is invested 49% of the time and its worst drop is -67% against -92% for holding (DISCOVER), -69% against -84% (CONFIRM). BTC alone looks a little better in CONFIRM (19 of 26 positive, 21 still positive without 2021, best t 1.28) and ETH alone similar (best 1.89), but no single-coin t reaches 2 in CONFIRM. Luck check: no setting clears the bar in the real run or in any of the 10 slid runs; the biggest DISCOVER t is 3.10 real against 2.25 at most when slid, so the DISCOVER effect is probably not pure chance, it just did not carry into 2021-2023. Cost matters: for "above the 50-day average" the t goes 2.80 / 2.40 / 2.02 / 1.27 in DISCOVER and 1.09 / 0.80 / 0.52 / -0.04 in CONFIRM at 0 / 0.25% / 0.5% / 1.0% a side.

**Sizing by volatility (7 settings).** Nothing. No setting beats holding at equal volatility in both periods; the biggest t is 1.62 in DISCOVER and 0.41 in CONFIRM. Same conclusion as the earlier stock-index work: it changes the size of the ride, not the result per unit of risk.

**Dips (30 tests: close near the low, RSI(2) under 10, three lower closes, 7-day loser, 2-sd one-day fall; held 1, 3, 7 days; with and without "above the 100-day average").** Nothing. 2 of 30 reach |t| of 2 in DISCOVER and neither confirms. Without the trend filter the average dip day is -2.0 bp (DISCOVER) and +3.3 bp (CONFIRM) above a normal day: zero. With the filter it is +27.6 and +13.1 bp a day, which is the trend filter, not the dip, and is far below the 100 bp a round trip costs. Traded as long-or-cash, 22 of 30 lose to holding after costs in both periods and 2 win in both. The best one (2-sd fall in an uptrend, hold 3 days: t 2.68 and 1.00) flips sign with a 16:00 UTC close in CONFIRM and fails five of the eight robustness checks.

**Weekdays and weekends (9 tests).** Nothing. No weekday differs from the others (biggest |t| 1.41 in DISCOVER, 1.06 in CONFIRM) and the pattern does not hold still when the daily close is moved to 08:00 or 16:00 UTC (Saturday changes sign). Holding only at weekends loses 44% and 34% a year of alpha (t -3.55 and -2.05) because 52 round trips a year cost about 52%; even with no cost at all its t is 0.64 and 1.08.

**Washout (12 tests: 70% of coins close in the bottom 20% of their day's range).** The stock-market washout does not carry over. 76 such days in DISCOVER (first one 2017-06-07) and 95 in CONFIRM. BTC's next day is +53 bp and +26 bp above normal, with t of 0.72 and 0.68. The biggest |t| of the 12 tests is 1.23 and 1.38. No traded form is positive after costs in both periods. The mirror (melt-up) shows nothing either.

**BTC leading the smaller coins (18 tests).** On daily bars, nothing clears the bar (biggest |t| 1.88 and 1.98). The one consistent thing is trend again: after BTC's 7-day return is in its top 20%, the other coins do +41 and +48 bp a day better than normal for 3 days (t 1.88 and 1.97). Used as a filter (hold a coin only while BTC is above its 50-day average) it gives t 1.64 and 2.20, better in CONFIRM than the coin's own 50-day average on the same coins (1.43 and 0.47). That is rule F1. On hourly bars, a 2-sd BTC hour is followed by a move in the other coins of -1 bp (DISCOVER) and +16 bp (CONFIRM) in the next hour and about 15 to 22 bp over four hours: the sign is not even stable, and it is a fifth of a round trip at best.

**Machine search (12,816 ideas: 80 conditions, singles and pairs, holds of 1, 3, 7, 14 days).** Nothing. Strict bar (|t| 4 then 2.5): 0 real, 0 in every slid run. Soft bar (3 then 2): 1 real against 0, 0, 0, 0, 2, 0, 0, 1, 0, 0. The biggest |t| in DISCOVER is 3.41 real against 2.78 to 4.17 slid: the real data is not even the most extreme of the eleven runs. The single soft survivor ("volatility burst in the coin on a day BTC fell hard", next day +125 bp) is the same kind of one-day bounce as dip rule D5, and one soft survivor is what the slid runs produce by chance.

## The traps named in the brief

- **Survivors.** Handled by measuring every rule against holding the same coins on the same days, never by reporting basket returns as achievable. It is not fully fixed: see weak point 3.
- **Mania years.** Every table has DISCOVER without 2017 and CONFIRM without 2021. This is what sinks the trend family in CONFIRM (4 of 26 positive without 2021).
- **The arbitrary close.** Core rules were rerun with the day ending at 08:00 and 16:00 UTC, built from hourly candles, and with the fill one hour late (`results/shift.txt`). Trend results barely move. Dip and weekday results change sign, which is one more reason to call them noise.
- **Equal volatility.** Every traded rule is compared with holding scaled to the rule's own volatility. "Smaller drops" alone was never counted: trend rules have smaller drops in every case, and still only 8 of 26 beat equal-volatility holding in both periods.
- **Costs.** 0.5% a side is the base; nothing is called positive on the 0.25% figure.

## For the owner, in one paragraph

If you hold crypto at all, none of these rules is proven to make you more than simply holding less of it. A trend rule (F2, or "BTC above its 50-day average" as a market filter, F1) would have kept you out of most of 2018 and 2022 and cut the worst drop from about -85% or -90% to about -40% to -75%, at the price of missing half or more of the gains in 2017, 2021 and 2023. That is a way of holding less risk, not an edge, until the locked years say otherwise. Do not trade dips, weekdays, weekends or "washouts" in crypto: at retail costs every one of them loses.

## Files

`PLAN.md` (written first, three dated notes), `universe.js`, `fetch.js`, `cq.js` (engine), `rules.js`, `fam.js`, `t_trend.js`, `t_dips.js`, `t_calendar.js`, `t_btc.js`, `t_washout.js`, `miner.js`, `t_shift.js`, `robust.js`, `peek.js`, `check.js`, `selftest.js` and `synth.js` (made-up prices for checking the engine), `scoreboard.js`, `summary.js`, `frozen.js`, `run_locked.js`, `run_locked.sh`, `run_all.sh`, and `results/` (text and JSON output, no prices). Price files are in `data/`, which git ignores.
