# Candlestick and bar patterns: plan, written before any test was run (2026-12-31)

Question: do classic candlestick and bar patterns predict anything on daily bars, once tested fairly across the
whole market list with a luck check?

Nothing below was tuned on data. At the time of writing, no price file had been downloaded in this session
(the price host was blocked), so no pattern count and no return had been seen.

## 1. Data

Daily bars from Yahoo through the shared `fetch.js` with `YQ_END=20161231`, read through the shared `yq.js` loader
(prices adjusted for dividends and splits; bars after 2016-12-31 never reach the disk).

Each market is tested on its OWN bars (not forward-filled onto the US calendar), because a pattern needs
consecutive real bars of that market.

| Class | Markets | Role |
|---|---|---|
| ETF | 28 asset ETFs + 15 sector ETFs = 43 | tradable |
| STOCK | 83 stocks (today's big names: SURVIVORS, raw returns flattered) | tradable |
| INDEX | ^GSPC ^NDX ^DJI ^RUT ^FTSE ^GDAXI ^N225 ^HSI DX-Y.NYB = 9 | signal-only |
| VOLRATE | ^VIX ^VIX3M ^VIX9D ^VVIX ^VXN ^TNX ^IRX ^FVX ^TYX = 9 (volatility and yield readings, not prices of anything you can hold) | signal-only |
| FUTURE | 15 continuous futures (not roll-adjusted: roll days put jumps into the returns) | signal-only |
| FOREX | 7 pairs | signal-only |

Not testable, decided now: the 15 old mutual funds (one price a day, open = high = low = close, so no candle exists)
and the 3 crypto markets (with the lock only BTC has bars, from late 2014; too short for two periods).
So 166 of the 184 markets can be tested.

### Two periods
- ETF, STOCK, INDEX, VOLRATE: DISCOVER (A) 1994-01-01 to 2006-12-31, CONFIRM (B) 2007-01-01 to 2016-12-31.
- A class whose first usable bar is later than 1997-01-01 (expected: FUTURE and FOREX) is split at the calendar
  midpoint between its first bar date and 2016-12-31, rounded to the nearest year end. The code prints the split
  before any return is computed.

### Bad and stale bars (decided now)
Symbols: O, H, L, C = open, high, low, close of a bar; "1" = previous bar (C1 = previous close), "2" = two bars back.
- BAD bar: H > 1.5 x L, or any price not positive. A bad bar gives no signal and no return.
- STALE window: looking at the 60 bars ending today, the market is stale if more than 20% of them have O = C exactly
  (missing opens filled with the close: fake dojis), or more than 5% have H = L, or, for session markets only
  (ETF, STOCK, INDEX except DX-Y.NYB, VOLRATE), more than 20% have O = C1 exactly (open copied from yesterday's close:
  fake marubozus, no gaps). The O = C1 rule is not applied to FUTURE, FOREX and DX-Y.NYB, where an open equal to the
  last close is real because the market hardly shuts.
- A bar is CLEAN when it is at least the 61st bar, is not in a stale window, it and the two bars before it are not bad
  and have H > L, and the 20 bars before it are not bad. Only clean bars can give a signal or serve as a control.
- `audit.js` prints, per class, how many bars are thrown out and how often each pattern occurs. It reads no returns.

## 2. The 40 patterns (exact arithmetic, fixed)

For a bar: R = H - L (range), B = |C - O| (body), U = H - max(O,C) (upper wick), W = min(O,C) - L (lower wick).
AR = average of R over the 20 bars BEFORE the pattern's last bar (the last bar itself is not in the average).
"up" = C > O, "down" = C < O, top = max(O,C), bot = min(O,C), mid = (O + C) / 2.
Suffix 1 = previous bar, 2 = two bars back; no suffix = the pattern's last bar. Every size test uses the AR of the last bar.
The signal is known at the close of the last bar.

Single bar
1. `hammer_shape` (called HAMMER after a decline, HANGING MAN after an advance): W >= 2B, U <= 0.10R, B >= 0.05R, R >= 0.8AR
2. `star_shape` (SHOOTING STAR after an advance, INVERTED HAMMER after a decline): U >= 2B, W <= 0.10R, B >= 0.05R, R >= 0.8AR
3. `pin_bull` (pin bar, tail down): W >= 0.667R, L < L1, R >= AR
4. `pin_bear` (pin bar, tail up): U >= 0.667R, H > H1, R >= AR
5. `doji`: B <= 0.05R, R >= 0.5AR
6. `doji_longleg`: B <= 0.05R, U >= 0.30R, W >= 0.30R, R >= AR
7. `doji_dragonfly`: B <= 0.05R, U <= 0.10R, R >= 0.5AR
8. `doji_gravestone`: B <= 0.05R, W <= 0.10R, R >= 0.5AR
9. `spinning_top`: 0.05R < B <= 0.30R, U >= 0.25R, W >= 0.25R, R >= 0.5AR
10. `marubozu_white`: up, B >= 0.95R, R >= AR
11. `marubozu_black`: down, B >= 0.95R, R >= AR
12. `wide_up` (wide-range bar): R >= 2AR, up
13. `wide_down`: R >= 2AR, down
14. `nr4`: R smaller than each of R1, R2, R3
15. `nr7`: R smaller than each of R1 ... R6
16. `inside`: H <= H1, L >= L1, R < R1
17. `outside_up`: H > H1, L < L1, up
18. `outside_down`: H > H1, L < L1, down
19. `keyrev_up` (key reversal): L < L1, C > C1, up
20. `keyrev_down`: H > H1, C < C1, down
39. `gap_up` (rising window): L > H1
40. `gap_down` (falling window): H < L1

Two bars
21. `engulf_bull`: bar1 down, last bar up, O <= C1, C >= O1, B > B1, B >= 0.5AR
22. `engulf_bear`: bar1 up, last bar down, O >= C1, C <= O1, B > B1, B >= 0.5AR
23. `harami_bull`: bar1 down with B1 >= 0.6AR; top < O1, bot > C1, B <= 0.5 x B1
24. `harami_bear`: bar1 up with B1 >= 0.6AR; top < C1, bot > O1, B <= 0.5 x B1
25. `piercing`: bar1 down with B1 >= 0.6AR; O < C1, up, C > mid1, C < O1
26. `darkcloud`: bar1 up with B1 >= 0.6AR; O > C1, down, C < mid1, C > O1
27. `tweezer_bottom`: |L - L1| <= 0.05AR, bar1 down, last bar up, R >= 0.5AR, R1 >= 0.5AR
28. `tweezer_top`: |H - H1| <= 0.05AR, bar1 up, last bar down, R >= 0.5AR, R1 >= 0.5AR
29. `tworev_up` (two-bar reversal): R1 >= AR, bar1 down, B1 >= 0.6R1, C1 - L1 <= 0.25R1; R >= AR, up, B >= 0.6R, H - C <= 0.25R; C >= O1 - 0.25 x B1
30. `tworev_down`: R1 >= AR, bar1 up, B1 >= 0.6R1, H1 - C1 <= 0.25R1; R >= AR, down, B >= 0.6R, C - L <= 0.25R; C <= O1 + 0.25 x B1

Three bars
31. `morning_star`: bar2 down with B2 >= 0.6AR; B1 <= 0.35 x B2, top1 <= C2 + 0.25 x B2; last bar up, C > mid2, B >= 0.5AR
32. `evening_star`: bar2 up with B2 >= 0.6AR; B1 <= 0.35 x B2, bot1 >= C2 - 0.25 x B2; last bar down, C < mid2, B >= 0.5AR
33. `morning_star_gap` (gaps inside the pattern): morning_star and top1 < C2 and O > top1
34. `evening_star_gap`: evening_star and bot1 > C2 and O < bot1
35. `soldiers` (three white soldiers): each of the three bars up with B >= 0.6R, B >= 0.5AR, U <= 0.25R; C > C1 > C2; O2 <= O1 <= C2; O1 <= O <= C1
36. `crows` (three black crows): each of the three bars down with B >= 0.6R, B >= 0.5AR, W <= 0.25R; C < C1 < C2; C2 <= O1 <= O2; C1 <= O <= O1
37. `threerev_up` (three-bar reversal): bar2 down, L1 < L2, last bar up, C > H1
38. `threerev_down`: bar2 up, H1 > H2, last bar down, C < L1

Not tested: the claim that narrow bars (nr4, nr7, inside) are followed by bigger moves. That is a claim about
volatility, not about direction; the owner needs buy / sell / stay-out, so only direction is tested.

## 3. The 10 contexts (fixed)

Evaluated at the pattern's last bar t, with data up to its close. Trend is measured to the bar BEFORE the last bar,
so the last bar's own bounce does not cancel the decline it is supposed to reverse.
- `none`: the pattern alone
- `dec5`: C[t-6] - C[t-1] > 1.0 x AR (a 5-day decline of more than one average daily range)
- `adv5`: C[t-1] - C[t-6] > 1.0 x AR
- `dec20`: C[t-21] - C[t-1] > 2.0 x AR
- `adv20`: C[t-1] - C[t-21] > 2.0 x AR
- `low20`: the lowest low of the last 20 bars (t-19..t) was made in the last 3 bars (t-2..t)
- `high20`: the highest high of the last 20 bars was made in the last 3 bars
- `above200`: C > 200-bar average of closes
- `below200`: C < 200-bar average of closes
- `hivol`: volume > 1.5 x the average volume of the 20 bars before, where at least 15 of those have volume (so it
  simply does not exist for forex and for most indexes)

Every pattern is tested in every context (also the "wrong" ones, such as a bullish engulfing after an advance):
the luck check counts them all the same way, and a shape's name depends on the side anyway (hammer / hanging man).

## 4. The test

Entry at the NEXT OPEN after the signal bar. Holds of 1, 3, 5 and 10 bars: exit at the close of the 1st, 3rd, 5th,
10th bar after the signal bar. If the same signal fires again while in the position, the count restarts (same rule
as `miner.js`).

Daily accounting, like `miner.js`:
- entry day = open to close, compared with that market's normal OPEN-TO-CLOSE day in the same period (A or B);
- later days = close to close, compared with that market's normal CLOSE-TO-CLOSE day in the same period.
  "Excess" below always means this difference. Stocks are therefore measured against their own normal return (survivors).
- ONE NUMBER PER DAY: on each date all markets of the class that are in a position are averaged into one number.
  t = mean / standard deviation x sqrt(number of days), over the days with at least one position.
  A test needs at least 100 such days in A and 60 in B, otherwise it is "too rare" and counts as a fail.

Three t-values per test, each for A and for B:
- **tN (against normal)**: the daily average excess of the pattern positions, tested against zero.
  "Is the time after this pattern (in this context) better or worse than this market's normal days?"
- **tC (against the context alone)**: the trap in the brief. For a pattern position opened on signal date s, now on its
  n-th day, the CONTROL is the average excess, on the same n-th day and measured the same way (open-to-close on day 1,
  close-to-close after), of all OTHER markets of the class that were in the SAME context on date s and did NOT show the
  pattern. The pattern position's excess minus this control is averaged per day and tested against zero.
  For context `none` the control is simply every other market without the pattern that day.
  "Does the pattern add anything to the context and to the day?" A hammer after a decline on a day when every
  fallen market bounces gets no credit here.
- **tM (against the same move)**: as tC, but the control markets must also have made a similar-sized move over the
  pattern's own length (1, 2 or 3 bars): (C[t] - C[t-m]) / (AR x sqrt(m)) in the same one of five buckets
  (below -1.5, -1.5 to -0.5, -0.5 to 0.5, 0.5 to 1.5, above 1.5). "Is it the candle, or just the size of the move?"
  A wide down bar is a one-day dip by definition; tM tells whether its shape matters.

Markets of a class with different holiday calendars are matched by calendar date; a small mismatch for the mixed
classes (INDEX, FUTURE) is accepted.

### Count
40 patterns x 10 contexts x 4 holds = 1,600 tests per class, 6 classes = 9,600 tests (fewer where volume does not
exist), each read on two statistics (tN and tC). Direction is the sign of t: plus = BUY, minus = SELL / STAY OUT.

### Pass marks (fixed)
- STRICT bar (the one that counts): |t| >= 4 in A and the same sign with |t| >= 2.5 in B.
- SOFT bar (reported only, to show the shape of the evidence): |t| >= 3 in A and the same sign with |t| >= 2 in B.
- N-pass = tN clears the strict bar. C-pass = tC clears the strict bar.
- LUCK CHECK: the whole search is run 20 more times with every signal, context and control flag slid forward in time
  inside each market by a fixed number of bars (wrapping round), while the returns stay where they are:
  311, 457, 593, 739, 887, 1021, 1163, 1301, 1447, 1597, 1741, 1879, 2029, 2161, 2309, 2447, 2591, 2731, 2879, 2999.
  For each class: real N-pass and C-pass counts next to the 20 slid counts (average and highest).
  A class "beats luck" on a statistic only if its real count is above the HIGHEST of the 20 slid counts.
- A test is called REAL only if all of these hold:
  1. it is a C-pass in a class whose C-pass count beats luck;
  2. tN has the same sign as tC in both periods (otherwise the pattern only makes a bad context less bad);
  3. tM has the same sign with |tM| >= 2 in both periods (otherwise it is "the size of the move, not the candle");
  4. entered one bar late, tC keeps its sign in both periods.
- An N-pass that is not a C-pass is reported as "context or market-day effect, not the pattern".

### For anything REAL (and only then)
Neighbours (holds next to it; the pattern's size thresholds x 0.8 and x 1.25), costs (ETF 0.03% and stock 0.05% per
side, and double), excess per trade after costs, a traded version against holding through `yq.run`
(return per year, volatility, Sharpe, worst drop, time invested, alpha with t), the peek test, and at most 3 frozen
rules. If more than 3 are REAL, keep the ones on STOCK or ETF with the largest min(|tC in A| / 4, |tC in B| / 2.5).
`run_locked.js` reruns the frozen list (or, if nothing is REAL, the 3 nearest misses, labelled as fails) on a date range.

### Checks run on everything
- One bar late: the whole search again with every signal delayed one bar (entry at the open two bars after the pattern).
- Peek test: all 40 patterns, 10 contexts, clean flags and move buckets rebuilt on shortened data at 6 cut points for
  every market; mismatches must be zero.
- Self-test: a fake +0.4% planted on the day after one pattern must be found by the engine; a signal that reads
  tomorrow's bar must be caught by the peek test.
- `check.js` sanity figures of the shared engine are printed first.

## 5. Scoreboard
One row per pattern, for STOCK and for ETF, including every fail: the textbook test (below, hold 5), the pattern's
strongest test in discovery (largest |tC| in A), tN and tC in A and B, soft passes real against slid, excess per
trade after costs, verdict. All 9,600 rows go to `scoreboard_full.csv`. Other classes get the same table in `SCOREBOARD.md`.

Textbook test per pattern (context, expected sign), hold 5:
hammer_shape dec5 + (hammer) and adv5 - (hanging man); star_shape adv5 - (shooting star) and dec5 + (inverted hammer);
pin_bull dec5 +; pin_bear adv5 -; doji, doji_longleg, spinning_top adv5 - and dec5 +; doji_dragonfly dec5 +;
doji_gravestone adv5 -; marubozu_white none +; marubozu_black none -; wide_up none +; wide_down none -;
nr4, nr7, inside none (no direction claimed); outside_up dec5 +; outside_down adv5 -; keyrev_up low20 +;
keyrev_down high20 -; engulf_bull, harami_bull, piercing, tweezer_bottom, tworev_up, morning_star, morning_star_gap,
threerev_up dec5 +; engulf_bear, harami_bear, darkcloud, tweezer_top, tworev_down, evening_star, evening_star_gap,
threerev_down adv5 -; soldiers none +; crows none -; gap_up none +; gap_down none -.

## 6. What would count as "nothing here"
If no class beats luck on C-pass, the verdict is: candlestick patterns add nothing measurable on daily bars beyond
the context they appear in. That is a valid result and will be reported as such, with the tables.

## Addendum 1 (2026-12-31, after the first data audit, BEFORE any return was read or any test run)

The audit (`audit.js`, which reads bar shapes only) showed a data fault the stale rules above do not catch:
from mid-2010 Yahoo's forex bars have an open that is almost, but not exactly, equal to the same day's close.
EURUSD: 3 to 6% of bars are dojis in every year 2003-2009, 40% in 2010, 89 to 95% in every year 2011-2016, and the
day's move shows up as a "gap" between yesterday's close and today's open. Those are not candles, and an
"open to close" return on them is close to nothing.

Extra stale rule, applied to every class from now on: the market is also stale if more than 20% of the 60 bars
ending today have a body of at most 5% of their range (B <= 0.05R). Real markets show about 5%.
Consequence expected: forex loses most bars after mid-2010, so its confirmation period is short and its results
are weak evidence either way. Nothing else in the plan changes.

## Addendum 2 (2027-01-01, written AFTER the first full run, before running what it describes)

First full run: no test is REAL under the plan. Strict passes: 0 on ETF, STOCK, VOLRATE, FUTURE, FOREX; 3 C-passes on
INDEX (all hold 1, all gone one bar late). Soft passes: 3 on STOCK. Nothing below changes a pass mark or a verdict;
it is added so the "nothing here" verdict can be checked from more than one side, and so the INDEX passes are explained
rather than just dismissed.

1. More counts in the luck table (same tests, same runs, descriptive only): how many tests have |t| >= 2 in A, and
   how many have |t| >= 2 with the same sign in both A and B, real against the 20 slid runs. If candles carried even a
   weak edge spread over many patterns, real would sit above slid here even with no single test at the bar.
2. Textbook tally: of the directional textbook tests (section 5), how many have the sign the books claim in both
   periods. Pure chance gives one in four.
3. INDEX diagnosis. Suspicion to test: the INDEX class mixes Asian, European and US indexes under one calendar date.
   A US index that rallies on date d is compared on d+1 with Asian and European indexes that closed BEFORE that rally
   and catch up on d+1, so tC would show a fake "reversal". Check: rerun the search on US-hours indexes only
   (^GSPC ^NDX ^DJI ^RUT) and on the non-US ones only (^FTSE ^GDAXI ^N225 ^HSI), and read the same tests on the ETF
   class, where every market shares one clock. If the passes are real they survive inside one time zone; if they are
   a clock effect they do not.
4. Neighbours of the three STOCK soft passes (other holds, other contexts, size thresholds x 0.8 and x 1.25), for
   the record. They stay fails.
5. `run_locked.js` gets the 3 nearest misses on STOCK (plan section 4), and the 3 INDEX strict C-passes, all labelled FAIL.

Addendum 2, item 1a (2027-01-01, added after seeing the item-1 counts for tN and tC, before running this): the same
two counts for tM (against the same context, the same day AND the same size of move), real against slid, and the
textbook tally on tM. Reason: STOCK shows more medium t-values than luck on tN and tC; this tells whether that excess
is the candle's shape or only the size of the recent move. Descriptive; no pass mark changes.
