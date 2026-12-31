Data: prices came from Yahoo's public chart endpoint through the shared `fetch.js` (bars to 2016-12-30 only), plus `^SKEW` from the same endpoint and CBOE's public put/call files. Yahoo was blocked when the session started and was opened by the owner before any test; the shared sanity check then matched (SPY 2003-2016: 8.95% a year, Sharpe 0.487; 200-day rule alpha t 1.17). Nothing after 2016-12-31 was downloaded to disk, printed or tested.

# Fear gauges and stay out: results

## Verdict

1. **What is real: only what was already known.** The washout bounce shows up again when measured my way (SPY, 3 days: +0.41% against +0.02% normally, t 3.5), and the 200-day rule is crash insurance (worst drop -24.3% against -55.4%, alpha t 1.18) but not timing: days below the average earned the same as other days (t 0.08).
2. **What is not real: every fear gauge, as a stay-out alarm and as a buy signal.** Of 80 single alarms and 480 pairs none passed, and the count that looked "suggestive" (1 single, 4 pairs) is what alarms slid to the wrong dates give by luck (0.9 and 3.2); nine alarm spells in ten were false alarms (3,556 of 3,960), the median alarm gave up 3.67% a year in false alarms to save 0.57% a year in real drops, and "cash while VIX is in the top 10% of its last year" made 2.95% a year on SPY against 8.38% for holding at the same average exposure. Fear spikes as buy signals: 0 of 80 tests passed; a 20% VIX jump lands on a washout day 41 times out of 57 and on the other 16 days nothing follows; the best-looking number in the study (t 3.3) was picked from 270 and is not above luck.
3. **How sure.** Fairly sure for gauges with long histories (VIX, SKEW, credit, breadth, small against large: 32 separate drops on SPY); only "no evidence either way" for the yield curve (3 alarm spells in 23 years) and for gauges that start in 2006-2011 (3-month VIX, 9-day VIX, VVIX, put/call: at most 15 drops, and 2008 dominates). I could not beat the 200-day rule (the plain high-volatility alarm, `RV20_HI`, lost 1.62% a year to same-exposure holding on SPY at double cost), and I do not recommend any stay-out or buy rule from this topic.

## How to read the tables

- **Target.** A "bad day" is a day after which the market lost enough over the next 20 trading days to be in the worst 5% of 1994-2016 (SPY: -6.72% or worse; QQQ from 1999: -12.04% or worse). Bad days within 20 days of each other are one **drop**. SPY had 288 bad days in 32 separate drops (3 drops start in 2008-2009 and hold 77 of the bad days). QQQ had 222 bad days in only 15 drops, 11 of them between 2000 and early 2003. The full list is in `out/partA.md`.
- **Alarm.** ON or OFF at each close. The rule tested is "sell at the next open while the alarm is ON, buy back at the open after it goes OFF", with costs and T-bill interest.
- **Fair comparison.** An alarm that is ON a quarter of the time will "catch" many drops by accident and will always show smaller losses. So every alarm is compared with (a) holding the market at the same average exposure and (b) the same alarm slid to the wrong dates 199 times ("slide p" = share of slides that did as well or better; small is good).
- **t.** Next-day return on alarm days minus other days, divided by its uncertainty. A stay-out alarm needs a clearly NEGATIVE t (alarm days worse). The pass mark was -3.5 for single alarms and -4.0 for pairs, because about 1,200 tests were run.
- **drops warned / all (by luck).** In how many drops the alarm was ON during the 5 days ending on the drop's first bad day, and how many the slid alarm warns on average.
- **False-alarm cost.** A spell of alarm days with no bad day inside it is a false alarm. The cost is the return given up while in cash during those spells, plus trading costs, in % a year. **Hit benefit** is the same sum over spells that did contain a bad day.
- "since 2007*": the gauge starts late, so the two periods are the two halves of its own history instead of 1994-2006 and 2007-2016.
- **anecdote**: fewer than 10 separate drops or 10 alarm spells in the gauge's history. Not evidence either way.

Alarm names: `X_HI` / `X_LO` = X in the top / bottom 10% of its own last 252 trading days. VIX3M = 3-month VIX, VIX9D = 9-day VIX, VXN = Nasdaq VIX, RV20 = realized 20-day volatility of SPY, VRP = VIX minus RV20, CURVE = VIX / VIX3M, CURVE9 = VIX9D / VIX, CREDIT = high-yield fund against Treasury fund (`VWEHX`/`VFITX`; CREDIT20 = its 20-day fall), SMALL = `^RUT`/`^GSPC` (SMALL20 = its 20-day fall), YC = 10-year yield minus 3-month bill, B50 / B200 = how many of the 9 SPDR sectors are above their 50 / 200-day average, NL20 = how many sectors closed at a 20-day low, PCT10 / PCE10 = 10-day average of the CBOE total / equity put/call ratio, TREND = the market below its own 200-day average (the known benchmark).

## Scoreboard

### Part A: stay out. Table of alarms with hits, false alarms and cost

**SPY, 40 single alarms** (target: 32 separate drops since 1994)

| Alarm | since | ON, % of days | drops warned / all (by luck) | bad days caught % | alarm spells | hits | false alarms | false-alarm cost %/yr | hit benefit %/yr | cash rule minus same-exposure hold, %/yr at 2x cost | t discovery | t confirmation | t all | t without 2008-09 | slide p | verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| VIX_HI | 1994 | 14 | 4/32 (7.1) | 14 | 67 | 8 | 59 | 6.64 | 0.12 | -5.91 | 2.6 | 0.7 | 2.2 | 2.6 | 1.000 | fail |
| VIX_LO | 1994 | 17 | 11/32 (9.0) | 11 | 86 | 11 | 75 | 0.53 | 0.53 | 0.35 | -1.7 | -0.9 | -1.9 | -2.2 | 0.095 | fail |
| VIX3M_HI | 2007* | 15 | 4/15 (3.0) | 22 | 24 | 4 | 20 | 4.21 | 1.22 | -1.69 | -0.0 | 1.4 | 0.4 | 0.9 | 0.710 | fail |
| VIX3M_LO | 2007* | 18 | 5/15 (3.9) | 7 | 28 | 4 | 24 | 0.03 | -0.45 | -0.28 | -0.2 | -1.1 | -0.7 | -1.1 | 0.300 | fail |
| VIX9D_HI | 2011* | 8 | 1/6 (0.9) | 0 | 18 | 0 | 18 | 3.43 | 0.00 | -2.94 | 0.7 | 0.6 | 0.7 | 0.7 | 0.935 | fail (anecdote) |
| VIX9D_LO | 2011* | 17 | 2/6 (2.0) | 10 | 31 | 1 | 30 | -0.66 | 0.32 | 2.86 | -2.4 | -1.7 | -2.9 | -2.9 | 0.010 | suggestive (anecdote) |
| VVIX_HI | 2007* | 11 | 1/13 (2.5) | 24 | 35 | 6 | 29 | 3.46 | 2.57 | -0.15 | -0.6 | 1.2 | -0.1 | 0.4 | 0.375 | fail |
| VVIX_LO | 2007* | 12 | 3/13 (2.7) | 1 | 36 | 2 | 34 | 1.58 | 0.07 | -1.46 | 0.6 | -1.0 | 0.1 | -0.7 | 0.475 | fail |
| SKEW_HI | 1994 | 13 | 10/32 (8.4) | 17 | 111 | 15 | 96 | 3.01 | 1.35 | -1.59 | 0.7 | -0.7 | -0.1 | 0.2 | 0.465 | fail |
| SKEW_LO | 1994 | 13 | 4/32 (8.2) | 13 | 108 | 10 | 98 | 6.40 | 1.33 | -5.07 | 1.5 | 1.3 | 2.0 | 2.1 | 0.995 | fail |
| VXN_HI | 2001 | 10 | 2/20 (3.0) | 17 | 29 | 5 | 24 | 4.39 | 0.38 | -3.36 | 1.4 | 0.7 | 1.1 | 2.0 | 1.000 | fail |
| VXN_LO | 2001 | 22 | 4/20 (6.7) | 4 | 65 | 4 | 61 | 1.36 | 0.03 | -0.88 | -0.4 | -0.3 | -0.6 | -1.1 | 0.265 | fail |
| RV20_HI | 1994 | 13 | 4/32 (5.3) | 18 | 49 | 8 | 41 | 3.08 | 0.59 | -1.62 | 1.8 | -0.6 | 0.7 | 1.4 | 0.870 | fail |
| RV20_LO | 1994 | 14 | 8/32 (6.3) | 7 | 61 | 9 | 52 | 1.55 | 0.03 | -1.08 | -0.4 | 0.6 | 0.1 | -0.5 | 0.545 | fail |
| VRP_HI | 1994 | 11 | 5/32 (6.7) | 10 | 121 | 7 | 114 | 4.83 | 0.51 | -4.30 | 0.1 | 2.6 | 2.0 | 1.7 | 0.995 | fail |
| VRP_LO | 1994 | 12 | 11/32 (6.3) | 21 | 83 | 13 | 70 | 2.10 | 1.86 | 0.22 | 1.5 | -2.2 | -0.8 | 0.9 | 0.130 | fail |
| CURVE_HI | 2007* | 12 | 1/15 (3.2) | 24 | 40 | 4 | 36 | 4.26 | 1.60 | -2.05 | 0.1 | 0.7 | 0.3 | 0.8 | 0.745 | fail |
| CURVE_LO | 2007* | 15 | 5/15 (4.3) | 10 | 52 | 7 | 45 | 0.44 | 1.13 | 0.41 | -0.3 | -2.5 | -1.5 | -2.4 | 0.130 | fail |
| CURVE9_HI | 2011* | 10 | 2/6 (1.4) | 0 | 35 | 0 | 35 | 4.19 | 0.00 | -3.77 | 0.6 | 0.6 | 0.8 | 0.8 | 0.890 | fail (anecdote) |
| CURVE9_LO | 2011* | 14 | 0/6 (2.1) | 0 | 37 | 0 | 37 | 2.29 | 0.00 | -1.61 | -0.1 | -0.5 | -0.4 | -0.4 | 0.385 | fail (anecdote) |
| CREDIT20_HI | 1994 | 12 | 8/32 (5.8) | 16 | 69 | 9 | 60 | 5.53 | 1.14 | -3.70 | 1.9 | 0.3 | 1.5 | 2.0 | 0.995 | fail |
| CREDIT20_LO | 1994 | 9 | 7/32 (4.8) | 11 | 62 | 8 | 54 | 0.70 | 0.13 | -0.31 | -0.5 | -0.1 | -0.4 | -0.5 | 0.330 | fail |
| SMALL20_HI | 1994 | 11 | 3/32 (5.8) | 14 | 77 | 9 | 68 | 1.88 | 0.92 | -0.37 | 0.3 | -0.5 | -0.2 | -0.4 | 0.295 | fail |
| SMALL20_LO | 1994 | 11 | 8/32 (5.9) | 11 | 81 | 11 | 70 | 2.27 | 1.64 | -0.45 | 0.2 | -1.3 | -0.6 | -0.2 | 0.320 | fail |
| PCT10_HI | 2007* | 11 | 0/14 (2.3) | 10 | 25 | 4 | 21 | 5.30 | 0.56 | -3.97 | 0.5 | 1.3 | 1.0 | 1.5 | 0.970 | fail |
| PCT10_LO | 2007* | 14 | 5/14 (3.2) | 20 | 34 | 6 | 28 | 2.59 | 3.10 | 0.92 | -0.6 | -1.1 | -0.9 | -1.3 | 0.185 | fail |
| PCE10_HI | 2007* | 12 | 0/14 (2.3) | 11 | 30 | 4 | 26 | 4.73 | -0.86 | -4.83 | 1.1 | 0.5 | 1.3 | 1.0 | 0.995 | fail |
| PCE10_LO | 2007* | 14 | 3/14 (2.9) | 12 | 25 | 4 | 21 | 1.47 | 0.26 | -0.72 | 0.1 | -0.6 | -0.1 | -1.1 | 0.440 | fail |
| VIX>25 | 1994 | 20 | 6/32 (7.9) | 40 | 47 | 7 | 40 | 5.36 | -0.04 | -3.92 | 1.1 | 0.9 | 1.4 | 1.5 | 1.000 | fail |
| VXN>30 | 2001 | 25 | 10/23 (6.1) | 63 | 17 | 4 | 13 | 2.81 | 1.59 | 0.43 | -1.1 | 0.6 | -0.1 | -0.4 | 0.360 | fail |
| CURVE>1 | 2006* | 14 | 2/15 (3.5) | 30 | 46 | 5 | 41 | 4.08 | 2.50 | -0.29 | -0.2 | 0.7 | -0.1 | 0.7 | 0.430 | fail |
| CURVE9>1 | 2011* | 32 | 4/7 (3.9) | 43 | 53 | 5 | 48 | 9.34 | -0.75 | -7.81 | 0.6 | 1.5 | 1.5 | 1.5 | 0.985 | fail (anecdote) |
| VRP<0 | 1994 | 14 | 11/32 (6.7) | 26 | 72 | 14 | 58 | 1.84 | 1.94 | 0.87 | 0.2 | -1.4 | -0.9 | -0.4 | 0.065 | fail |
| CREDIT<SMA50 | 1994 | 39 | 16/32 (15.2) | 59 | 83 | 15 | 68 | 6.43 | 2.66 | -1.06 | 0.5 | -0.4 | 0.1 | 0.4 | 0.535 | fail |
| SMALL<SMA200 | 1994 | 50 | 18/32 (17.6) | 40 | 45 | 14 | 31 | 4.33 | -3.58 | -4.75 | 1.7 | 0.9 | 1.8 | 1.3 | 0.995 | fail |
| YC<0 | 1994 | 5 | 3/32 (1.9) | 2 | 3 | 1 | 2 | 0.57 | 0.47 | 0.20 | -0.7 | 0.4 | -0.5 | -0.6 | 0.250 | fail (anecdote) |
| B50<=2 | 1999 | 21 | 8/29 (8.6) | 33 | 66 | 10 | 56 | 4.78 | 0.45 | -3.52 | 0.7 | 0.7 | 1.0 | 1.4 | 0.975 | fail |
| B200<=3 | 1999 | 21 | 7/27 (6.7) | 47 | 33 | 6 | 27 | 3.40 | 0.06 | -2.13 | 1.1 | 0.1 | 0.7 | 1.7 | 0.875 | fail |
| NL20>=5 | 1999 | 6 | 2/29 (5.6) | 7 | 99 | 7 | 92 | 4.12 | -1.17 | -5.53 | 1.5 | 1.5 | 2.1 | 2.2 | 1.000 | fail |
| TREND | 1994 | 25 | 15/32 (9.1) | 66 | 36 | 6 | 30 | 3.45 | 0.98 | -0.37 | -0.1 | 0.2 | 0.1 | 0.9 | 0.515 | fail |

**SPY, 240 pairs**: 189 fail, 36 fail (anecdote), 1 suggestive, 13 too rare, 1 suggestive (anecdote). The five with the most negative t:

| Alarm | since | ON, % of days | drops warned / all (by luck) | bad days caught % | alarm spells | hits | false alarms | false-alarm cost %/yr | hit benefit %/yr | cash rule minus same-exposure hold, %/yr at 2x cost | t discovery | t confirmation | t all | t without 2008-09 | slide p | verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| VIX3M_HI AND VRP_LO | 2007* | 4 | 2/15 (1.0) | 14 | 12 | 1 | 11 | -0.14 | 5.01 | 6.01 | -2.2 | -0.6 | -2.2 | -0.4 | 0.005 | suggestive |
| VRP_LO AND CURVE>1 | 2006* | 3 | 0/15 (0.7) | 14 | 7 | 1 | 6 | 0.30 | 4.60 | 5.13 | -2.0 | -0.6 | -2.1 | 0.1 | 0.005 | suggestive (anecdote) |
| VRP_LO AND B50<=2 | 1999 | 4 | 3/29 (1.8) | 10 | 19 | 3 | 16 | 0.20 | 2.81 | 2.91 | 0.6 | -2.4 | -2.0 | -0.5 | 0.005 | fail |
| VXN_HI AND VRP_LO | 2001 | 3 | 1/20 (0.9) | 10 | 13 | 2 | 11 | 0.22 | 2.54 | 2.73 | 0.8 | -1.9 | -1.6 | 0.0 | 0.005 | fail |
| VRP_LO AND TREND | 1994 | 4 | 6/32 (2.2) | 14 | 28 | 4 | 24 | 0.28 | 1.78 | 1.92 | 0.6 | -2.2 | -1.6 | 0.3 | 0.010 | fail |

**QQQ, 40 single alarms** (target: 15 separate drops since 1999)

| Alarm | since | ON, % of days | drops warned / all (by luck) | bad days caught % | alarm spells | hits | false alarms | false-alarm cost %/yr | hit benefit %/yr | cash rule minus same-exposure hold, %/yr at 2x cost | t discovery | t confirmation | t all | t without 2008-09 | slide p | verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| VIX_HI | 1999 | 11 | 1/15 (2.6) | 14 | 41 | 7 | 34 | 6.55 | -0.39 | -6.20 | 1.6 | 0.5 | 1.6 | 1.9 | 1.000 | fail |
| VIX_LO | 1999 | 20 | 6/15 (4.8) | 9 | 71 | 5 | 66 | 1.40 | 0.69 | -1.04 | -0.3 | -0.6 | -0.7 | -0.9 | 0.310 | fail |
| VIX3M_HI | 2007* | 15 | 1/4 (0.8) | 41 | 24 | 1 | 23 | 5.90 | 2.66 | -1.42 | -0.3 | 1.5 | 0.3 | 1.0 | 0.655 | fail (anecdote) |
| VIX3M_LO | 2007* | 18 | 1/4 (1.1) | 0 | 28 | 0 | 28 | 1.08 | 0.00 | -0.13 | -0.2 | -0.9 | -0.7 | -1.0 | 0.320 | fail (anecdote) |
| VIX9D_HI | 2011* | 8 | 0/0 (0.0) | n/a | 18 | 0 | 18 | 3.58 | 0.00 | -2.93 | 0.4 | 0.5 | 0.5 | 0.5 | 0.895 | fail (anecdote) |
| VIX9D_LO | 2011* | 17 | 0/0 (0.0) | n/a | 31 | 0 | 31 | 0.14 | 0.00 | 1.83 | -1.9 | -0.5 | -1.8 | -1.8 | 0.050 | fail (anecdote) |
| VVIX_HI | 2007* | 11 | 0/4 (0.8) | 22 | 35 | 2 | 33 | 2.03 | 1.64 | 0.71 | -1.0 | 1.2 | -0.4 | 0.1 | 0.225 | fail (anecdote) |
| VVIX_LO | 2007* | 12 | 0/4 (0.8) | 0 | 36 | 0 | 36 | 2.60 | 0.00 | -2.20 | 1.4 | -1.1 | 0.5 | -0.9 | 0.645 | fail (anecdote) |
| SKEW_HI | 1999 | 13 | 5/15 (3.7) | 11 | 81 | 7 | 74 | 2.24 | -0.69 | -3.23 | 0.7 | 0.0 | 0.6 | 0.5 | 0.720 | fail |
| SKEW_LO | 1999 | 13 | 4/15 (3.7) | 13 | 92 | 8 | 84 | 11.28 | 1.69 | -9.48 | 2.4 | 0.8 | 2.5 | 2.6 | 1.000 | fail |
| VXN_HI | 2001 | 10 | 1/10 (1.6) | 22 | 29 | 2 | 27 | 5.32 | 1.42 | -3.15 | 1.1 | 0.5 | 0.9 | 1.7 | 0.960 | fail |
| VXN_LO | 2001 | 22 | 3/10 (3.3) | 11 | 65 | 1 | 64 | 3.06 | 1.83 | -0.40 | -0.7 | 0.1 | -0.7 | -1.1 | 0.210 | fail |
| RV20_HI | 1999 | 12 | 5/15 (2.2) | 19 | 33 | 6 | 27 | 3.40 | 0.65 | -2.00 | 1.3 | -0.7 | 0.5 | 1.2 | 0.845 | fail |
| RV20_LO | 1999 | 16 | 1/15 (3.4) | 10 | 51 | 4 | 47 | 3.45 | 1.46 | -2.04 | 0.0 | 0.6 | 0.2 | -0.2 | 0.585 | fail |
| VRP_HI | 1999 | 10 | 0/15 (3.1) | 10 | 94 | 3 | 91 | 6.14 | 0.28 | -6.00 | 0.5 | 2.4 | 1.9 | 1.6 | 0.985 | fail |
| VRP_LO | 1999 | 11 | 7/15 (3.0) | 21 | 65 | 8 | 57 | 3.84 | 2.48 | -1.23 | 1.4 | -1.6 | 0.0 | 1.4 | 0.530 | fail |
| CURVE_HI | 2007* | 12 | 0/4 (0.9) | 37 | 40 | 2 | 38 | 3.87 | 2.23 | -0.50 | -0.3 | 0.3 | -0.1 | 0.4 | 0.425 | fail (anecdote) |
| CURVE_LO | 2007* | 15 | 0/4 (1.2) | 10 | 52 | 2 | 50 | 1.33 | -0.06 | -1.14 | 0.2 | -1.2 | -0.5 | -1.0 | 0.345 | fail (anecdote) |
| CURVE9_HI | 2011* | 10 | 0/0 (0.0) | n/a | 35 | 0 | 35 | 5.79 | 0.00 | -5.32 | 0.9 | 0.7 | 1.0 | 1.0 | 0.955 | fail (anecdote) |
| CURVE9_LO | 2011* | 14 | 0/0 (0.0) | n/a | 37 | 0 | 37 | 5.06 | 0.00 | -4.58 | 1.1 | 0.5 | 1.1 | 1.1 | 0.780 | fail (anecdote) |
| CREDIT20_HI | 1999 | 13 | 2/15 (2.6) | 23 | 51 | 5 | 46 | 7.23 | 2.55 | -3.91 | 1.2 | 0.1 | 1.0 | 1.4 | 0.950 | fail |
| CREDIT20_LO | 1999 | 9 | 5/15 (2.3) | 10 | 49 | 5 | 44 | 1.95 | 0.94 | -1.01 | -0.4 | 0.7 | 0.0 | -0.2 | 0.540 | fail |
| SMALL20_HI | 1999 | 10 | 3/15 (2.6) | 16 | 55 | 5 | 50 | 1.88 | 1.09 | -0.37 | 0.4 | -0.8 | -0.1 | -0.3 | 0.395 | fail |
| SMALL20_LO | 1999 | 11 | 3/15 (3.0) | 5 | 64 | 5 | 59 | 0.69 | 1.04 | 0.25 | -0.3 | -1.2 | -0.9 | -0.8 | 0.190 | fail |
| PCT10_HI | 2007* | 11 | 0/4 (0.7) | 4 | 25 | 2 | 23 | 7.37 | 0.75 | -5.65 | 0.9 | 1.2 | 1.4 | 1.7 | 0.985 | fail (anecdote) |
| PCT10_LO | 2007* | 14 | 2/4 (0.9) | 6 | 34 | 1 | 33 | 1.90 | 0.51 | -0.63 | -0.1 | -0.5 | -0.3 | -0.8 | 0.465 | fail (anecdote) |
| PCE10_HI | 2007* | 12 | 0/4 (0.6) | 18 | 30 | 2 | 28 | 4.81 | -0.45 | -4.17 | 0.6 | 0.8 | 1.0 | 1.1 | 0.980 | fail (anecdote) |
| PCE10_LO | 2007* | 14 | 0/4 (0.8) | 0 | 25 | 0 | 25 | 2.71 | 0.00 | -1.78 | 0.4 | 0.0 | 0.3 | -0.8 | 0.605 | fail (anecdote) |
| VIX>25 | 1999 | 21 | 5/15 (4.0) | 34 | 40 | 7 | 33 | 6.38 | -2.62 | -7.13 | 1.3 | 1.1 | 1.7 | 1.5 | 1.000 | fail |
| VXN>30 | 2001 | 25 | 9/12 (3.1) | 83 | 17 | 2 | 15 | 4.25 | 4.04 | 2.12 | -0.9 | 0.8 | -0.4 | -0.6 | 0.240 | fail |
| CURVE>1 | 2006* | 14 | 1/4 (0.9) | 51 | 46 | 2 | 44 | 3.75 | 2.51 | 0.72 | -0.4 | 0.4 | -0.3 | 0.3 | 0.245 | fail (anecdote) |
| CURVE9>1 | 2011* | 32 | 1/1 (0.5) | 60 | 53 | 1 | 52 | 10.81 | 0.84 | -6.89 | 0.3 | 1.0 | 1.0 | 1.0 | 0.890 | fail (anecdote) |
| VRP<0 | 1999 | 15 | 7/15 (3.4) | 40 | 57 | 10 | 47 | 4.01 | 4.77 | 1.67 | 0.0 | -1.4 | -0.7 | -0.2 | 0.145 | fail |
| CREDIT<SMA50 | 1999 | 40 | 9/15 (7.1) | 68 | 63 | 7 | 56 | 9.24 | 6.21 | -0.23 | 0.6 | -0.9 | -0.1 | 0.4 | 0.435 | fail |
| SMALL<SMA200 | 1999 | 41 | 6/15 (7.3) | 27 | 41 | 6 | 35 | 7.86 | -1.86 | -7.89 | 1.3 | 0.9 | 1.8 | 1.2 | 0.990 | fail |
| YC<0 | 1999 | 7 | 2/15 (1.1) | 19 | 3 | 1 | 2 | 0.97 | 1.59 | 1.23 | -0.4 | 0.1 | -0.5 | -0.5 | 0.190 | fail (anecdote) |
| B50<=2 | 1999 | 21 | 5/15 (4.5) | 32 | 66 | 5 | 61 | 7.06 | 3.02 | -2.95 | 0.4 | 0.4 | 0.5 | 0.8 | 0.790 | fail |
| B200<=3 | 1999 | 21 | 6/15 (3.6) | 35 | 33 | 5 | 28 | 5.11 | -0.56 | -4.37 | 1.5 | -0.1 | 1.0 | 1.7 | 0.955 | fail |
| NL20>=5 | 1999 | 6 | 0/15 (2.8) | 5 | 99 | 5 | 94 | 5.68 | -1.80 | -7.72 | 2.4 | 1.2 | 2.5 | 2.4 | 1.000 | fail |
| TREND | 1999 | 31 | 10/15 (5.2) | 80 | 32 | 3 | 29 | 8.17 | 6.62 | 0.39 | -0.2 | 0.6 | -0.1 | 0.2 | 0.370 | fail |

**QQQ, 240 pairs**: 129 fail (anecdote), 96 fail, 1 suggestive, 13 too rare, 1 suggestive (anecdote). The five with the most negative t:

| Alarm | since | ON, % of days | drops warned / all (by luck) | bad days caught % | alarm spells | hits | false alarms | false-alarm cost %/yr | hit benefit %/yr | cash rule minus same-exposure hold, %/yr at 2x cost | t discovery | t confirmation | t all | t without 2008-09 | slide p | verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| VIX_HI AND VRP_LO | 1999 | 2 | 1/15 (0.5) | 6 | 12 | 1 | 11 | -0.45 | 2.52 | 3.32 | -0.6 | -2.1 | -2.1 | -0.7 | 0.005 | suggestive |
| VRP_LO AND CURVE>1 | 2006* | 3 | 0/4 (0.2) | 27 | 7 | 1 | 6 | 0.61 | 4.99 | 5.60 | -2.0 | -0.7 | -2.1 | 0.3 | 0.005 | suggestive (anecdote) |
| VIX3M_HI AND VRP_LO | 2007* | 4 | 0/4 (0.3) | 27 | 12 | 1 | 11 | 0.70 | 5.41 | 5.98 | -2.0 | -0.3 | -2.0 | 0.0 | 0.005 | fail (anecdote) |
| VXN_HI AND VRP_LO | 2001 | 3 | 0/10 (0.4) | 15 | 13 | 1 | 12 | 0.05 | 2.95 | 3.49 | -0.7 | -1.8 | -1.9 | -0.2 | 0.005 | fail |
| VRP_LO AND B50<=2 | 1999 | 4 | 3/15 (0.9) | 9 | 19 | 2 | 17 | 0.08 | 2.88 | 3.13 | -0.1 | -2.1 | -1.8 | -0.3 | 0.010 | fail |

**Luck check for the whole Part A search** (every scored alarm slid inside its own history, 10 runs; `out/partA.md`):

| | single alarms (80) | pairs (454 scored) |
|---|---|---|
| "suggestive" (worse in both periods, t <= -2): real | 1 | 4 |
| same, slid alarms: average of 10 runs (range) | 0.9 (0 to 4) | 3.2 (1 to 10) |
| at the pass mark (t <= -3.5 / -4.0): real | 0 | 0 |
| same, slid alarms | 0 in every run | 0 in every run |
| most negative t: real | -2.9 | -2.2 |
| same, slid alarms: average (range) | -2.1 (-1.7 to -2.5) | -2.4 (-2.0 to -3.3) |
| alarm days BETTER than normal, t >= +2: real | 4 | 17 |
| same, slid alarms: average (range) | 1.1 (0 to 3) | 5.3 (0 to 20) |

Other checks: 276 neighbour settings were run (268 scored): 4 reach t <= -2, none reaches -3.5. Peek test: 882 series rebuilt on shortened data, 2,123,856 values compared, 0 mismatches (a deliberately peeking signal was caught). Costs: the column shown is at double cost. One bar late, and every other column, is in `out/partA_singles.csv` and `out/partA_pairs.csv`.

What the table says in words:

- **Fear high.** VIX, Nasdaq VIX, credit stress, breadth collapse and sectors at 20-day lows all ring AFTER prices have fallen. The next days were better than normal, not worse. `VIX_HI` on SPY: alarm days earned 17.3 hundredths of a percent a day over T-bills against 0.9 on other days; it warned 4 of 32 drops (luck: 7.1); 59 of its 67 spells were false alarms; false-alarm cost 6.64% a year against a hit benefit of 0.12%.
- **Calm (complacency).** `VIX_LO`, `VIX9D_LO`, `CURVE_LO` lean the right way but weakly (t -0.5 to -2.9 across the two markets). The best, `VIX9D_LO`, has 5.2 years of history and 6 drops: an anecdote.
- **The 200-day rule (TREND).** On SPY it was ON 25% of the time, caught 66% of bad days and warned 15 of 32 drops (luck: 9.1). But days below the average earned the same as other days (t 0.08), 30 of its 36 spells were false alarms (cost 3.45% a year against 0.98% benefit), and the rule made 7.60% a year against 7.74% for same-exposure holding. What it bought was a worst drop of -24.3% instead of -55.4% (alpha t 1.18). That is insurance. No fear gauge did better: 12 of 80 alarms had a higher alpha t than TREND on the same dates, and none of those 12 had alarm days reliably worse than normal (best t -2.9, on 6 drops).
- **Pairs.** The ten best pairs (five per market, shown above) all contain "VIX minus realized volatility in the bottom 10% of its year", and they live on 2008-2009 alone: with those two years removed their t is between -0.7 and +0.3.
- **Yield curve.** Inverted in 3 spells in 23 years. It cannot be judged on a 20-day target: anecdote.

### Part B: buy on a fear spike

Forward return = close of day t+h over the open of day t+1, against the same window on all other days. "With washout known" = the event on a day that is NOT a washout day, from a regression that also holds the washout day. Discovery = to 2006 (or first half for late gauges, marked *), confirmation = after.

The washout day itself, measured the same way, is confirmed: SPY 3 days, 416 washout days, +0.41% against +0.02% normally, t 3.5 (2.1 to 2006, 2.8 after, 3.3 without 2008-09); QQQ +0.54% against 0.00%, t 3.5.

| Event | market | since | event days | separate episodes | t with washout known, at 1 / 3 / 5 / 10 / 20 days | same, discovery | same, confirmation | plain excess over normal %, 1 / 3 / 5 / 10 / 20 days | excess after 0.12% cost > 0 at | lowest slide p | verdict (best horizon) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| B1 VIX jump 20% | SPY | 1994 | 62 | 36 | -0.7 / 0.1 / -0.0 / 0.3 / -0.9 | n/a / n/a / n/a / n/a / n/a | -0.6 / 0.7 / 0.2 / 0.1 / -1.2 | 0.42 / 0.30 / 0.82 / 0.20 / -0.50 | 1, 3, 5, 10 | 0.265 | fail |
| B1 VIX jump 20% | QQQ | 1999 | 57 | 31 | -1.4 / 0.2 / -0.2 / 0.0 / -0.5 | n/a / n/a / n/a / n/a / n/a | -0.9 / 1.0 / 0.2 / 0.4 / -0.9 | 0.13 / 0.22 / 0.63 / 0.10 / -0.07 | 1, 3, 5 | 0.355 | fail |
| B2 VIX stretch 2sd | SPY | 1994 | 360 | 100 | -0.3 / 1.1 / 0.9 / 0.9 / 1.1 | 0.4 / 0.4 / -0.1 / 0.9 / 2.2 | -0.5 / 1.1 / 1.5 / 0.5 / 0.1 | 0.11 / 0.33 / 0.49 / 0.37 / 0.67 | 3, 5, 10, 20 | 0.060 | fail |
| B2 VIX stretch 2sd | QQQ | 1999 | 286 | 76 | -0.4 / 0.4 / -0.4 / -0.2 / 0.6 | -0.0 / -0.1 / -1.1 / -0.4 / 1.3 | -0.7 / 0.9 / 1.1 / 0.2 / -0.6 | 0.10 / 0.24 / 0.10 / 0.08 / 0.50 | 3, 20 | 0.305 | fail |
| B3a curve flips >1 | SPY | 2006* | 50 | 34 | -1.0 / 0.0 / 1.6 / -0.0 / -0.1 | -0.6 / 0.1 / 1.0 / -0.8 / -1.1 | -0.9 / -0.0 / 1.5 / 1.3 / 1.8 | -0.10 / 0.02 / 0.41 / -0.02 / -0.03 | 5 | 0.030 | fail |
| B3a curve flips >1 | QQQ | 2006* | 50 | 34 | -0.9 / -0.1 / 1.3 / 0.4 / -0.6 | -0.1 / 0.2 / 0.9 / -0.1 / -1.1 | -1.4 / -0.3 / 1.1 / 0.8 / 0.6 | -0.19 / -0.10 / 0.24 / 0.05 / -0.36 | 5 | 0.040 | fail |
| B3b curve >1 (every day) | SPY | 2006* | 367 | 30 | -1.4 / -0.4 / -0.1 / -0.2 / -0.1 | -1.5 / -0.8 / -0.5 / -0.6 / -0.3 | 0.8 / 2.1 / 3.3 / 4.4 / 3.3 | 0.00 / 0.07 / 0.12 / -0.05 / 0.04 | none | 0.640 | fail |
| B3b curve >1 (every day) | QQQ | 2006* | 367 | 30 | -1.5 / -0.7 / -0.4 / -0.1 / -0.0 | -1.6 / -1.2 / -1.0 / -0.6 / -0.3 | 0.2 / 2.3 / 3.1 / 4.5 / 2.6 | -0.01 / -0.00 / 0.01 / 0.07 / 0.21 | 20 | 0.605 | fail |
| B4 VVIX top 5% | SPY | 2007* | 136 | 18 | -1.6 / -1.2 / -1.3 / -1.1 / -1.1 | -2.0 / -2.5 / -2.8 / -3.7 / -3.0 | 0.6 / 3.2 / 3.6 / 4.4 / 1.9 | -0.03 / -0.20 / -0.55 / -1.14 / -1.24 | none | 0.965 | fail (anecdote) |
| B4 VVIX top 5% | QQQ | 2007* | 136 | 18 | -1.9 / -1.2 / -1.2 / -0.9 / -1.0 | -2.2 / -2.7 / -3.0 / -3.5 / -2.2 | 0.4 / 3.1 / 3.3 / 4.8 / 1.8 | -0.01 / -0.18 / -0.53 / -1.08 / -1.21 | none | 0.940 | fail (anecdote) |
| B5 VVIX bottom 5% | SPY | 2007* | 167 | 11 | 1.8 / 0.7 / 0.1 / -0.2 / 1.4 | 1.4 / 0.4 / -0.0 / -0.6 / 1.0 | 0.8 / 0.2 / -0.2 / -0.1 / 0.6 | 0.07 / 0.05 / -0.01 / -0.11 / 0.72 | 20 | 0.095 | fail (anecdote) |
| B5 VVIX bottom 5% | QQQ | 2007* | 167 | 11 | 1.1 / -0.1 / -0.4 / -0.3 / 1.3 | 1.2 / 0.3 / 0.2 / 0.1 / 1.4 | 0.3 / -0.6 / -1.0 / -1.1 / 0.3 | 0.05 / -0.04 / -0.10 / -0.14 / 0.89 | 20 | 0.205 | fail (anecdote) |
| B7 9-day flips >1 | SPY | 2011* | 57 | 33 | 2.3 / 0.7 / 0.4 / 0.0 / -1.7 | 1.2 / 1.4 / 0.4 / 1.5 / -1.1 | 2.2 / -0.1 / 0.2 / -1.0 / -1.3 | 0.23 / 0.02 / 0.18 / -0.04 / -0.32 | 1, 5 | 0.010 | suggestive, not a pass |
| B7 9-day flips >1 | QQQ | 2011* | 57 | 33 | 2.2 / -0.5 / -0.4 / -0.3 / -1.4 | 1.5 / -0.2 / -0.4 / 1.5 / -0.7 | 1.8 / -0.5 / -0.2 / -1.2 / -1.3 | 0.25 / -0.17 / 0.11 / -0.09 / -0.26 | 1 | 0.010 | suggestive, not a pass |
| B6a VXN jump 20% | QQQ | 2001 | 28 | 20 | -0.2 / 0.7 / -0.6 / 0.1 / -0.6 | n/a / n/a / n/a / n/a / n/a | -0.2 / 0.6 / -0.7 / -0.0 / -0.8 | 0.39 / 0.61 / 0.85 / 0.64 / 1.48 | 1, 3, 5, 10, 20 | 0.100 | fail |
| B6b VXN stretch 2sd | QQQ | 2001 | 263 | 66 | 0.1 / 0.3 / 0.1 / -0.3 / -0.4 | 0.1 / -0.4 / -0.9 / -0.9 / 0.2 | -0.0 / 0.9 / 1.4 / 0.5 / -0.8 | 0.14 / 0.25 / 0.27 / -0.10 / -0.28 | 1, 3, 5 | 0.295 | fail |

**Luck check for the whole Part B search** (80 cells = event x horizon x market; each event slid inside its own history, 10 runs; `out/partB.md`):

| | real | slid: average of 10 runs (range) |
|---|---|---|
| cells with plain t >= 2 | 5 | 2.9 (0 to 5) |
| cells with t >= 2 once washout is known | 2 | 3.3 (0 to 8) |
| cells with t >= 3.5 once washout is known | 0 | 0 in every run |

What the table says in words:

- **VIX up 20% in a day.** 62 days on SPY since 1994. Since 1999, 41 of the 57 jump days were washout days. Mean 3-day return: ordinary days +0.02%, washout only +0.41%, jump only +0.10% (16 days), both +0.42%. The jump adds nothing to the washout.
- **VIX 2 standard deviations above its 20-day average.** 360 days. Looks like a buy on its own (5 days: +0.49% over normal, t 2.6), but 103 of the 287 such days since 1999 are washout days; on the rest the t is 0.9. Not a signal of its own.
- **Curve inverted (VIX above 3-month VIX).** 367 days in 30 episodes. Negative in the first half of its history (2008), positive in the second: opposite signs, so nothing.
- **VVIX extremes.** High VVIX: 18 episodes, strongly negative in the first half, strongly positive in the second. Low VVIX: 11 episodes. Anecdotes.
- **9-day VIX crossing above VIX.** Next-day t 2.3 on 2011-2016 only; gone one bar later (t 0.1). Not usable.

**The one number that looks impressive, and why it is not a result.** Among the 190 neighbour settings, "VIX 2 deviations above its 10-day average, SPY, 5 days" has t 3.3 with washout known, positive in both periods, t 3.0 one bar late. I declared a reading rule before mapping its surroundings (`PLAN.md`, addenda 2 and 3):

- Its own neighbours do not hold up: at 5 days only 1 of the 8 cells around it reaches t 2 on SPY and 0 of 8 on QQQ. The setting I had written down in advance (20-day window) has t 0.9.
- It was the best of 270 cells. When every event is slid to the wrong dates and the best cell of each slid search is taken, the median best cell has t 3.13 and 11 of 30 slid searches have a best cell at least as high as 3.34.

So it stays "not above luck". It is frozen below as F3 so the locked years can test it once.

**Count of tests.** Part A 836 (80 main alarms, 276 neighbours, 480 pairs). Part B 370 (80 main cells, 190 neighbour cells, 10 washout replications, 90 grid cells). Total 1,206, plus the luck reruns. Pass marks: t 3.5 for single alarms and events, 4.0 for pairs. Passed: 0.

## Frozen rules

**No rule is offered for trading.** These three statements are frozen so the coordinator can check, in the locked years, that the picture above holds. All on the SPY daily chart; signals at the close, orders at the next open.

| | Type | Exact rule | Symbols | In 1994-2016 | Counts as confirmed in the locked years only if |
|---|---|---|---|---|---|
| F1 | STAY OUT (control, expected to cost money) | Alarm ON when today's VIX close ranks in the top 10% of its own last 252 closes: (closes below today's + half of those equal) / 252 >= 0.90. Sell SPY at the next open while ON; buy back at the open after the first close with the alarm OFF. | `CBOE:VIX` through `request.security` | Lost 5.43% a year to same-exposure holding; alarm days better than other days, t +2.21 | My claim is that it FAILS again: t above -2 and the rule behind same-exposure holding. If t <= -2, my verdict 1 is wrong. |
| F2 | STAY OUT (best of a weak lot, an anecdote) | Alarm ON when today's 9-day VIX close ranks in the bottom 10% of its own last 252 closes (same rank formula, <= 0.10). Same orders as F1. | `CBOE:VIX9D` | t -2.87 on 5.2 years and 6 drops; +2.86% a year over same-exposure holding at double cost | t <= -2 AND ahead of same-exposure holding at double cost. Otherwise it was noise. |
| F3 | BUY (best cell of 270, not above luck) | Signal when VIX close > its 10-day average + 2 x its 10-day standard deviation (today included; `ta.sma(vix,10) + 2*ta.stdev(vix,10)`). Buy SPY at the next open, sell at the open 5 trading days later; a new signal while holding restarts the 5 days. | `CBOE:VIX`; to separate it from washout also the 9 sector SPDRs | +0.73% over 5 days on non-washout days, t 3.34; traded: 10.33% a year while invested 21% of the time, alpha t 3.35 (2.61 on non-washout signals only) | "washout known" t >= 2 AND one bar late t >= 2. Otherwise it was the luck of the pick. |

The benchmark (TREND, SPY below its 200-day average) is printed next to them.

    # dev years (reproduces the numbers above; also written to out/frozen_dev.txt by run_all.sh)
    node run_locked.js 19940101 20161231
    # locked years: coordinator only, after fetching full history into a separate folder
    YQ_SET=lock YQ_DATA="/path/to/full/data" node run_locked.js 20170101 20261231

F1 to F3 need only symbols from the shared list (`SPY`, `^VIX`, `^VIX9D`, `^IRX`, `^GSPC`, the 9 sector SPDRs). The script refuses any date after 2016-12-31 unless `YQ_SET=lock` is set. The "bad day" line stays at the 2016 value (-6.72%).

## How it could be wrong

1. **Few independent drops, so small real effects are invisible.** 32 drops on SPY, 15 on QQQ, at most 15 for gauges that start after 2006, and 2008 holds a quarter of the bad days. The test can only see large effects: even the 16-hundredths-of-a-percent-a-day gap for `VIX_HI` (in the wrong direction) has a t of only 2.2. I can say no alarm SHOWED a stay-out edge; I cannot say a modest one does not exist. For the late gauges (3-month VIX, 9-day VIX, VVIX, put/call from 2006-11 only) this is the whole story: no evidence, not evidence of absence.
2. **I tested one shape of alarm and one shape of rule.** Alarms: top or bottom 10% of the last year, or a natural level. Rule: all in or all out at the next open, judged on next-day returns and 20-day drops. Slow warnings (the yield curve inverted in 3 spells in 23 years) cannot be judged this way. Partial scaling, three-gauge combinations and other exits were not tried. The claim is "these alarms, used this way, do not work", not "nothing can".
3. **The buy side: I may be throwing away something real (F3).** The 10-day VIX stretch is strong on its own terms (both periods, one bar late, without 2008-09, 105 separate episodes). I call it luck because it was picked from 270 and its neighbours are weak, but my luck check is harsh: slid searches produce best cells as high as 6.4, because clustered events landing on the 2009 rebound inflate t. A false "no" is possible. The locked years decide; I would not trade it before that.

Smaller points. As far as I know several of these CBOE indexes were first published later than their history starts, so early values are back-calculated and nobody could have acted on them then (not checked here). Yahoo's index histories can be revised. The credit gauge uses mutual-fund prices, which can lag the market. Survivors: no single stocks are used anywhere; SPY, QQQ, indexes and the 9 original sector SPDRs all existed over the whole sample.

## Files

- `PLAN.md`: the plan committed before any data was downloaded, with three dated addenda (each committed before the run it describes).
- `./run_all.sh`: one command; fetches (to 2016-12-31), checks the shared sanity figures, runs everything, rewrites `out/`. About 35 seconds after the download.
- `lib.js` gauges, alarms, events. `partA.js` stay out. `partB.js` buy. `peek.js` peek test. `run_locked.js` frozen statements on a date range. `fetch_extra.js` SKEW and put/call.
- `out/partA.md`, `out/partB.md`: full tables. `out/*.csv`: every alarm, neighbour, pair and cell with every column. `out/scoreboard_*.md`: the tables above. `out/peek.txt`, `out/sanity.txt`, `out/frozen_dev.txt`.

Differences from the plan: the CBOE put/call files reachable today start 2006-11-01, not 1995/2003, so the put/call alarms start in 2007. Three addenda were added after first results (luck level for "drops warned"; a map around the best neighbour cell; a luck check that accounts for picking the best cell). None of them changed a pass mark or a verdict.
