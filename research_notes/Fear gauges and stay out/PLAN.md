# Fear gauges and stay out: plan, written before any test (2026-12-31)

No price file had been downloaded and no test had been run when this was committed.

## Questions

A. STAY OUT. Is there a gauge that reliably says "do not buy now"? Judged against the fair comparison: an alarm that is in cash
   for the same number of days but at the wrong times.
B. BUY. Is a fear spike a buy signal, and does it add anything once the known "washout" day is taken into account?

Known already, and the bar to beat: scaling by volatility is crash insurance only; the plain 200-day rule on SPY has alpha t of about 1.2.

## Data

- Shared loader `../Quant ideas backtest/yq.js` (read, never edited). Prices from Yahoo's public chart endpoint through the shared
  `fetch.js` with `YQ_END=20161231`, so no bar after 2016-12-31 reaches the disk.
- `^SKEW` is not in the shared list. `fetch_extra.js` in this folder fetches it from the same endpoint with the request itself
  capped at 2016-12-31.
- Put/call ratios: CBOE's public history files on `cdn.cboe.com` (total and equity put/call), if reachable. They are ratios, not
  prices, but rows after 2016-12-31 are dropped before anything is written. If the files cannot be reached the put/call gauges are
  skipped and RESULTS says so.
- If Yahoo cannot be reached: RESULTS says so in its first line, the pull request is opened and the session stops.
- Dev sample: SPY target from 1994-01-01, QQQ target from 1999-04-01, both to 2016-12-31.

## Gauges (one value per day, each uses only bars up to that day's close)

| Code | Gauge | Built from | Starts about |
|---|---|---|---|
| VIX | VIX close | `^VIX` | 1990 |
| VIX3M | 3-month VIX | `^VIX3M` | 2006-07 |
| VIX9D | 9-day VIX | `^VIX9D` | 2011 |
| VVIX | volatility of VIX | `^VVIX` | 2006-07 |
| SKEW | CBOE SKEW | `^SKEW` | 1990 |
| VXN | Nasdaq VIX | `^VXN` | 2001 |
| RV20 | realized volatility: 20-day, annualized, from SPY close-to-close returns, in VIX points | `SPY` | 1993 |
| VRP | VIX minus RV20 | | 1993 |
| CURVE | VIX / VIX3M (short over long) | | 2006-07 |
| CURVE9 | VIX9D / VIX | | 2011 |
| CREDIT | log of `VWEHX`/`VFITX` (high-yield against Treasury fund, total return). CREDIT20 = minus its 20-day change (up = stress) | | 1991 |
| YC | `^TNX` minus `^IRX`, in % | | before 1990 |
| B50, B200 | how many of the 9 SPDR sectors (XLB XLE XLF XLI XLK XLP XLU XLV XLY) close above their own 50-day / 200-day average | | 1999 |
| NL20 | how many of the 9 sectors close at a new 20-day closing low today | | 1999 |
| SMALL | log of `^RUT`/`^GSPC`. SMALL20 = minus its 20-day change (up = small stocks lagging) | | 1987 |
| PCT10, PCE10 | 10-day average of CBOE total / equity put/call ratio (only if reachable) | | 1995 / 2003 |
| TREND | the traded market (SPY or QQQ) below its own 200-day average: the known benchmark | | |

## Part A: stay out

**Target, fixed before looking.** For SPY and QQQ separately: forward 20-day return = close(t+20)/close(t) - 1. A "bad day" is a day
whose forward 20-day return is in the worst 5% of the whole dev sample of that market. Bad days 20 trading days apart or less are
one **episode**. Episodes, not days, are the sample size.

**Alarms (main settings).** An alarm is ON or OFF at each close.

- Rank alarms, for VIX, VIX3M, VIX9D, VVIX, SKEW, VXN, RV20, VRP, CURVE, CURVE9, CREDIT20, SMALL20, PCT10, PCE10:
  today's value against its own last 252 trading days (today included, at least 200 values).
  `_HI` = in the top 10% (rank >= 0.90). `_LO` = in the bottom 10% (rank <= 0.10). Both tails are tested: stress and complacency.
- Natural-level alarms: `VIX>25`, `VXN>30`, `CURVE>1`, `CURVE9>1`, `VRP<0`, `CREDIT<SMA50` (the ratio below its 50-day average),
  `SMALL<SMA200`, `YC<0`, `B50<=2`, `B200<=3`, `NL20>=5`, `TREND` (benchmark).
- That is 28 rank alarms (24 without put/call) + 12 natural = 40 main single alarms, on 2 markets = **80 main tests**.
- Neighbours (computed for every alarm, discussed for any alarm that reaches |t| of 2): rank thresholds 0.80/0.20 and 0.95/0.05,
  rank windows 126 and 504; VIX>20, 30, 35; VXN>25, 35; CURVE and CURVE9 > 0.95, 1.05; VRP<-5, <5; CREDIT<SMA20, 100, 200;
  SMALL<SMA50, 100; YC<0.25, <0.5; B50<=1, 3; B200<=2, 4; NL20>=4, 6; TREND 150, 250. About 135 per market, **about 270 neighbour tests**.
- Pairs. One stress alarm per gauge family: VIX_HI, VIX3M_HI, VIX9D_HI, VVIX_HI, SKEW_HI, VXN_HI, VRP_LO, CURVE>1, CREDIT<SMA50,
  YC<0, B50<=2, B200<=3, NL20>=5, SMALL<SMA200, TREND, PCT10_HI. Every pair of these, as AND (both ringing) and as OR (either ringing):
  120 pairs x 2 x 2 markets = **480 pair tests** (420 without put/call). A pair with under 5 years of common history or under 20 alarm
  days is listed as "too rare" and not scored.

**What is measured for each alarm** (alarm decided at the close of day t, acted on at the open of t+1, as `yq.run` does):

1. Days ON (%), and the same average exposure a holder would need.
2. Day level: share of bad days on which the alarm was ON (hit rate), share of alarm days that were bad days (base rate 5%).
3. Episode level: number of target episodes inside the alarm's history; how many were **warned** (alarm ON at the close of at least one
   of the 5 trading days ending on the episode's first bad day).
4. Alarm spells: runs of ON days, runs 5 trading days apart or less merged. A spell is a **hit** if it contains at least one bad day,
   otherwise a **false alarm**. Counts of both.
5. Money. Forgone return of an alarm day t = open(t+2)/open(t+1) - 1 minus the T-bill rate: exactly what the cash rule gives up or saves.
   - **False-alarm cost, % a year** = (sum of forgone returns over false-alarm spells + trading costs of those round trips) / years.
   - **Hit benefit, % a year** = minus the sum of forgone returns over hit spells, less their costs, / years.
   - Test statistic: Welch t of (mean forgone return on alarm days) minus (mean on all other days). Negative = the alarm days were worse
     than normal days, which is what a stay-out signal must show.
6. The rule "cash while the alarm rings, else hold" through `yq.run` (costs 0.03% a side, T-bill interest on cash) against
   (a) holding the market at the SAME average exposure (constant mix with T-bills) and (b) full holding: return a year, volatility,
   Sharpe, worst drop, exposure, alpha and its t. Also at double cost and one bar late.
7. Luck for this one alarm: the alarm series slid in time (wrapped around inside its own history) by 199 different offsets, each at
   least 60 days. p = share of slides that kept as much or more return out of the cash days. This keeps the number of cash days and
   their clustering identical: it is the "random alarm with the same number of days in cash".
8. Everything again with 2008-2009 removed.
9. Periods: discovery = up to 2006-12-31, confirmation = 2007-01-01 on. An alarm whose history starts after 2002-01-01 is split at
   the middle of its own history instead, and RESULTS says so.

**Pass marks, Part A (all nine, or it does not pass).**

- A1 the alarm days are worse than other days in both periods (same sign).
- A2 full-sample Welch t <= -3.5 for a single alarm, <= -4.0 for a pair (the count of tests sets the bar).
- A3 slide p <= 0.01.
- A4 with 2008-2009 removed: same sign and t <= -2.
- A5 at least 10 target episodes and at least 10 alarm spells in its history. Fewer is an **anecdote**, whatever the t.
- A6 the cash rule beats same-exposure holding in both periods at double cost, and still does one bar late.
- A7 every neighbour setting has the same sign with t <= -2.
- A8 alpha t against full holding is above the TREND benchmark's alpha t on the same dates.
- A9 peek test: zero mismatches.

"Suggestive" (reported, not a pass): same sign in both periods and t <= -2.

**Luck check for the whole search.** All main single alarms and all pairs slid by 10 fixed fractions of their own history
(0.09, 0.18, ... 0.90). For each slide, count alarms that are "suggestive" and alarms with t <= -3.5. Real counts are shown next to them.

## Part B: buy

**Events**, decided at the close of day t:

- B1 VIX jump: VIX close >= 1.20 x yesterday's. Neighbours 1.15, 1.25, 1.30.
- B2 VIX stretch: VIX above its 20-day average by more than 2 of its 20-day standard deviations. Neighbours 1.5 and 2.5 deviations; windows 10 and 50.
- B3a Curve flips: VIX/VIX3M > 1 today and not on any of the 5 days before. B3b every day with VIX/VIX3M > 1. Neighbours 0.95, 1.05.
- B4 VVIX high: VVIX in the top 5% of its last 252 days. Neighbours top 10%, top 1%. B5 VVIX low: bottom 5% (neighbours 10%, 1%).
- B6 (QQQ only) VXN jump >= 20% and VXN stretch > 2 deviations.
- B7 9-day flip: VIX9D/VIX > 1 today and not on the 5 days before (2011 on: expected to be an anecdote).
- W, the known washout: 7 of 9 SPDR sectors close in the bottom 20% of their day's range (the coordinator's definition, `fam/mine.js`).

Markets: SPY and QQQ. Horizons h = 1, 3, 5, 10, 20 days. Forward return = close(t+h)/open(t+1) - 1, compared with the same window
on every other day of the same market (like with like). 7 events x 2 markets + 2 = 16 event series x 5 horizons = **80 main tests**,
each also with washout in the regression; about 28 neighbour series x 5 horizons = **about 140 neighbour tests**.

**What is measured.**

1. Mean forward return after the event against all other days; t from a regression with Newey-West errors (lag 2h) because
   windows overlap; number of event days and of **separate episodes** (events more than 20 trading days after the previous one).
2. With washout known: forward return regressed on W, the event E, and both together (W x E). "Adds something" means the E
   coefficient (fear spike on a non-washout day) is positive and passes. Also the four-way table: neither, W only, E only, both.
   From 1999 (sector data).
3. Slide p as in Part A (199 offsets). 2008-2009 removed. Two periods as in Part A. Entry one bar late (open of t+2).

**Pass marks, Part B (all nine).**

- B-1 E coefficient with washout in the regression: same sign in both periods.
- B-2 its full-sample t >= 3.5.
- B-3 slide p <= 0.01.
- B-4 2008-2009 removed: same sign, t >= 2.
- B-5 at least 20 separate episodes. Fewer is an anecdote.
- B-6 mean excess over normal still positive after 0.12% (a round trip at double cost).
- B-7 one bar late: same sign, t >= 2.
- B-8 neighbours: same sign, t >= 2.
- B-9 peek test: zero mismatches.

**Luck check for the whole search.** All event series slid by the same 10 fractions; count cells (event x horizon) with t >= 2 and
with t >= 3.5, real against slid.

## Count of tests planned

Part A: 80 main + about 270 neighbours + 480 pairs. Part B: 80 main (each with and without washout) + about 140 neighbours.
About 1,050 in total. Bars: 3.5 for singles and events, 4.0 for pairs, as set above.

## Hand-in

`run_all.sh` reruns everything and writes `out/`. `RESULTS.md` in the START_HERE order, with the table of alarms (hits, false alarms,
cost). At most 3 frozen rules and `run_locked.js FROM TO`. If nothing passes, RESULTS says so.

## Addendum 1 (2026-12-31, written after the first Part A run, before running what it describes)

- Reporting only, no new idea: next to "episodes warned" I add the number expected by luck (the average over the same 199 slides of
  the alarm) and the share of slides that warned at least as many. Without it "warned 15 of 32" cannot be read, because an alarm that
  is ON half the time warns often by accident.
- Data note: the CBOE put/call files reachable today start 2006-11-01, not 1995/2003 as the gauge table says. The put/call alarms
  therefore start in 2007 and are split at the middle of their own history.

## Addendum 2 (2026-12-31, written after the first Part B run, before running what it describes)

What the first run showed: no main cell passes. The single best cell in Part B is a NEIGHBOUR setting: "VIX stretch 2 deviations with
a 10-day window", SPY, 5 days, washout known: t 3.3 (bar 3.5). The main setting (20-day window) has t 0.9 and the 50-day window -0.5.
It was picked as the best of 190 neighbour cells, so it is not a result and cannot pass. I map its surroundings once, so the
coordinator can decide whether it deserves a clean test of its own.

- Grid: VIX above its n-day average by more than k of its n-day standard deviations, n in {5, 8, 10, 12, 15}, k in {1.5, 2.0, 2.5},
  horizons 3, 5, 10, SPY and QQQ: **90 more cells**, measured exactly like the Part B events (washout known).
- Reading rule, fixed now: it is called a "ridge" only if (a) at h = 5 at least 6 of the 8 cells around (10, 2.0) have t >= 2 on SPY
  AND on QQQ, and (b) the count of grid cells with t >= 2 is above every one of the 10 slid runs. Otherwise it is called noise.
- Whatever the grid shows, nothing from it is reported as passing; the most it can earn is "worth a clean test on the locked years".

## Addendum 3 (2026-12-31, written after the Addendum 2 grid, before running what it describes)

The grid was read as noise by the rule above, but the centre cell still looks strong on its own (t 3.3 with washout known, both
periods). A best-of-many cell needs a luck check that knows it was picked. No new idea, only a luck check:

- Part B: slide EVERY event series (main and neighbours, all 270 cells) by the same number of days, 30 times (137, 274, ... 4110
  days, wrapped inside each series' own history; a series is skipped for a slide that lands within 60 days of its start). For each
  slide keep the best "washout known" t of the whole search. Reading rule, fixed now: the real best cell is "above luck" only if at
  most 1 of the 30 slid searches has a best cell at least as high.
- Part A: the same table gets one more column: the most negative t among all scored alarms, real against each of the 10 slides.
- This changes no verdict: nothing can pass on it. It decides only how the best cell is described and whether it is worth freezing
  for one clean test on the locked years.
