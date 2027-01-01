# ICT concepts on daily and weekly bars: results

Data: Yahoo daily bars to 2016-12-30 (the source in `START_HERE.md`, reachable after this session was moved to the
repository's own network settings). The shared sanity check matches: SPY held 2003-2016 prints 8.95% a year, Sharpe 0.487.
No bar after 2016-12-31 was downloaded, printed or tested.

## Verdict

1. **Nothing here.** Thirteen "smart money" ideas and their combinations, bullish and bearish, on daily and weekly bars, six
   market groups, five holding times: 3,120 tests, and not one reaches even the soft pass mark. The t-values look like
   noise (average 0.08, spread 0.84, where pure noise gives 0 and 1).
2. **The sweep plus inverse gap combination, the owner's model, does not work as a buy on daily or weekly bars.** On stocks
   it was below normal in both periods (hold 5 days: t -0.9 and -2.4), it lost 27 and 62 basis points per trade after costs,
   and against holding the same stocks its alpha was negative in both periods (t -2.2 and -2.3).
3. **The ICT framing adds nothing to the plain dip, and in the case of sweeps it takes something away.** A new low that
   closes back above the old low (the sweep) bounced less than a new low that stays below it. How sure: as sure as 23 years
   and 118 tradable markets allow for a "no"; the three weakest points are listed at the end.

Words used below. "bp" = basis point = 0.01%. "Excess" = the position's return minus that market's own normal return for
the same kind of day. "A" = discovery period (1994-2006), "B" = confirmation period (2007-2016). "t" = how many standard
errors the average is from zero; with 3,120 tests the bar is 4.

## Scoreboard

Every idea tested, one row per idea and side. Every idea was tested on 6 market groups, 5 holds and (unless marked) both
bar sizes; the row shows the two reference cells, then the most extreme cell found anywhere. Full tables for all 3,120
cells are in `results/tables.md` section 10.

| Idea | Side | Stocks, daily, hold 5: discovery t / confirmation t | Stock ETFs, daily, hold 5: discovery t / confirmation t | Largest discovery t anywhere (where) and its confirmation t | Cells passing the soft mark: real / average of 5 slid runs | After costs, stocks hold 5: net bp per trade A / B | Result |
|---|---|---|---|---|---|---|---|
| sweep of 5-bar low | buy | 1.6 / 0.3 | 1.3 / 0.0 | -2.0 (daily, stock, hold 1) then -0.3 | 0 / 0.0 | 15 / -5 | fail: no edge |
| sweep of 5-bar low | sell (mirror) | -0.7 / -0.7 | -0.3 / -0.9 | 1.2 (weekly, eqETF, hold 3) then -0.4 | 0 / 0.0 | not a buy | fail: no edge |
| sweep of 10-bar low | buy | 1.3 / 0.4 | 0.4 / -0.8 | -2.1 (daily, stock, hold 1) then -0.2 | 0 / 0.0 | 11 / -3 | fail: no edge |
| sweep of 10-bar low | sell (mirror) | -0.8 / -0.9 | -0.5 / -0.7 | -1.6 (daily, eqETF, hold 1) then -0.8 | 0 / 0.0 | not a buy | fail: no edge |
| sweep of 20-bar low | buy | 1.2 / -0.0 | 0.3 / -0.5 | -2.0 (daily, stock, hold 1) then -0.2 | 0 / 0.0 | 13 / -11 | fail: no edge |
| sweep of 20-bar low | sell (mirror) | -1.1 / -1.1 | 0.5 / -1.3 | -1.5 (daily, otherETF, hold 3) then -0.8 | 0 / 0.0 | not a buy | fail: no edge |
| sweep of 50-bar low | buy | 1.0 / -0.1 | 0.6 / -0.6 | -1.8 (daily, future, hold 1) then -1.0 | 0 / 0.0 | 16 / -13 | fail: no edge |
| sweep of 50-bar low | sell (mirror) | -1.1 / -0.8 | -0.4 / -1.4 | -2.1 (daily, eqETF, hold 3) then -2.0 | 0 / 0.0 | not a buy | fail: no edge |
| sweep of equal lows | buy | -0.7 / -0.3 | -0.2 / 0.9 | 1.6 (weekly, index, hold 20) then 1.5 | 0 / 0.0 | -40 / -22 | fail: no edge |
| sweep of equal lows | sell (mirror) | 2.3 / -0.0 | 1.0 / -0.3 | 3.7 (daily, stock, hold 3) then 0.4 | 0 / 0.0 | not a buy | fail: no edge |
| sweep of last swing low | buy | 1.6 / 0.5 | 0.6 / -0.1 | -1.7 (daily, stock, hold 1) then -0.0 | 0 / 0.0 | 14 / -2 | fail: no edge |
| sweep of last swing low | sell (mirror) | 0.2 / -0.2 | 0.1 / -0.8 | 1.9 (daily, forex, hold 5) then 1.4 | 0 / 0.0 | not a buy | fail: no edge |
| sweep of last week's low (daily only) | buy | 2.0 / 1.0 | 0.1 / -0.0 | -2.5 (daily, eqETF, hold 1) then 1.0 | 0 / 0.0 | 17 / 6 | fail: no edge |
| sweep of last week's low (daily only) | sell (mirror) | 0.5 / -0.8 | 0.5 / -1.3 | -2.2 (daily, forex, hold 1) then 0.1 | 0 / 0.0 | not a buy | fail: no edge |
| fair value gap made | buy | -1.7 / -1.7 | -1.3 / -1.6 | -2.3 (daily, stock, hold 1) then -0.7 | 0 / 0.0 | -35 / -44 | fail: no edge |
| fair value gap made | sell (mirror) | 1.6 / 0.4 | 1.9 / 0.7 | 1.9 (daily, eqETF, hold 5) then 0.7 | 0 / 0.0 | not a buy | fail: no edge |
| return into a gap | buy | 0.1 / -0.3 | -0.6 / -0.1 | 1.9 (weekly, stock, hold 1) then -0.2 | 0 / 0.0 | -9 / -16 | fail: no edge |
| return into a gap | sell (mirror) | -0.3 / -0.9 | 0.5 / -0.6 | -2.1 (daily, stock, hold 1) then -0.7 | 0 / 0.0 | not a buy | fail: no edge |
| inverse gap | buy | -0.4 / -0.8 | -1.0 / 0.0 | -1.8 (daily, index, hold 5) then -1.8 | 0 / 0.0 | -15 / -24 | fail: no edge |
| inverse gap | sell (mirror) | 1.0 / -0.8 | 2.5 / 0.3 | 2.5 (daily, eqETF, hold 5) then 0.3 | 0 / 0.0 | not a buy | fail: no edge |
| break of structure | buy | -0.7 / -0.3 | -1.7 / -0.5 | 2.7 (daily, stock, hold 1) then 0.1 | 0 / 0.0 | -18 / -14 | fail: no edge |
| break of structure | sell (mirror) | 2.2 / 0.7 | 0.6 / -0.5 | 2.2 (daily, stock, hold 5) then 0.7 | 0 / 0.0 | not a buy | fail: no edge |
| change of character | buy | -0.7 / -0.9 | -0.4 / -0.9 | -3.6 (daily, future, hold 1) then 0.6 | 0 / 0.0 | -20 / -23 | fail: no edge |
| change of character | sell (mirror) | 2.3 / 0.7 | 1.8 / -0.2 | 2.3 (daily, stock, hold 5) then 0.7 | 0 / 0.0 | not a buy | fail: no edge |
| order block made | buy | -0.3 / -0.9 | -2.1 / -1.5 | -2.1 (daily, eqETF, hold 5) then -1.5 | 0 / 0.0 | -14 / -24 | fail: no edge |
| order block made | sell (mirror) | 0.8 / 0.4 | 1.4 / 0.2 | -1.9 (weekly, stock, hold 1) then -0.6 | 0 / 0.0 | not a buy | fail: no edge |
| return into order block | buy | 0.9 / -0.0 | 1.0 / -0.1 | -2.0 (daily, index, hold 1) then -0.3 | 0 / 0.0 | 6 / -11 | fail: no edge |
| return into order block | sell (mirror) | -1.3 / -0.6 | -0.2 / -0.8 | -2.0 (weekly, future, hold 5) then -0.5 | 0 / 0.0 | not a buy | fail: no edge |
| discount (premium for .S) | buy | 1.0 / 0.2 | 0.1 / -0.5 | 1.7 (daily, otherETF, hold 5) then -0.5 | 0 / 0.0 | 17 / -2 | fail: no edge |
| discount (premium for .S) | sell (mirror) | -0.6 / -0.5 | -0.6 / -0.1 | 2.6 (daily, otherETF, hold 1) then 0.9 | 0 / 0.0 | not a buy | fail: no edge |
| displacement | buy | -0.1 / -0.9 | -0.5 / -0.5 | -1.9 (weekly, future, hold 5) then 0.1 | 0 / 0.0 | -13 / -32 | fail: no edge |
| displacement | sell (mirror) | -0.4 / -0.3 | 2.5 / 0.1 | 2.5 (daily, eqETF, hold 5) then 0.1 | 0 / 0.0 | not a buy | fail: no edge |
| sweep of 5-bar low, then displacement | buy | -0.0 / -0.3 | -0.5 / -1.3 | 2.6 (weekly, stock, hold 10) then 0.2 | 0 / 0.0 | -11 / -18 | fail: no edge |
| sweep of 5-bar low, then displacement | sell (mirror) | -0.3 / -1.1 | 1.5 / -1.2 | -2.7 (weekly, stock, hold 5) then -1.2 | 0 / 0.0 | not a buy | fail: no edge |
| sweep of 10-bar low, then displacement | buy | -0.3 / -0.8 | -0.1 / -1.8 | 2.1 (weekly, stock, hold 10) then -0.4 | 0 / 0.0 | -17 / -32 | fail: no edge |
| sweep of 10-bar low, then displacement | sell (mirror) | 0.9 / -1.0 | 1.4 / -0.7 | -2.5 (daily, stock, hold 1) then 0.1 | 0 / 0.0 | not a buy | fail: no edge |
| sweep of 20-bar low, then displacement | buy | -0.2 / -0.8 | 0.4 / -1.2 | -2.3 (daily, stock, hold 1) then -0.8 | 0 / 0.0 | -15 / -38 | fail: no edge |
| sweep of 20-bar low, then displacement | sell (mirror) | 0.6 / 0.4 | 1.3 / -0.5 | 2.9 (daily, index, hold 10) then 1.5 | 0 / 0.0 | not a buy | fail: no edge |
| sweep of 50-bar low, then displacement | buy | -0.7 / 0.0 | -0.0 / -0.7 | 1.8 (daily, eqETF, hold 10) then 0.4 | 0 / 0.0 | -37 / -9 | fail: no edge |
| sweep of 50-bar low, then displacement | sell (mirror) | 1.4 / 1.5 | 1.5 / 0.0 | 2.8 (daily, index, hold 10) then 1.9 | 0 / 0.0 | not a buy | fail: no edge |
| sweep of 5-bar low, then inverse gap | buy | 0.4 / -1.1 | 0.1 / -0.4 | -1.8 (daily, future, hold 1) then 0.4 | 0 / 0.0 | -5 / -28 | fail: no edge |
| sweep of 5-bar low, then inverse gap | sell (mirror) | 0.8 / -0.3 | 1.0 / -0.5 | 2.8 (weekly, eqETF, hold 1) then -0.8 | 0 / 0.0 | not a buy | fail: no edge |
| sweep of 10-bar low, then inverse gap | buy | -0.0 / -1.5 | 0.3 / 0.0 | -2.2 (daily, future, hold 1) then 0.1 | 0 / 0.0 | -10 / -38 | fail: no edge |
| sweep of 10-bar low, then inverse gap | sell (mirror) | 0.8 / -1.1 | 0.8 / -0.3 | 3.0 (weekly, eqETF, hold 1) then -0.3 | 0 / 0.0 | not a buy | fail: no edge |
| sweep of 20-bar low, then inverse gap | buy | -0.9 / -2.4 | 0.5 / -0.4 | -2.7 (daily, future, hold 1) then -0.2 | 0 / 0.0 | -27 / -62 | fail: no edge |
| sweep of 20-bar low, then inverse gap | sell (mirror) | 0.9 / -0.6 | 1.6 / 0.1 | 2.3 (weekly, stock, hold 1) then 0.2 | 0 / 0.0 | not a buy | fail: no edge |
| sweep of 50-bar low, then inverse gap | buy | -0.4 / -2.1 | 0.9 / -0.2 | -3.4 (daily, future, hold 1) then -0.7 | 0 / 0.0 | -20 / -69 | fail: no edge |
| sweep of 50-bar low, then inverse gap | sell (mirror) | 0.5 / 0.1 | 0.8 / 0.8 | 2.4 (weekly, stock, hold 1) then 0.8 | 0 / 0.0 | not a buy | fail: no edge |
| last week's low pierced, then inverse gap (owner v3 form) (daily only) | buy | -0.1 / -0.2 | 0.0 / -0.8 | 1.4 (daily, otherETF, hold 3) then 0.3 | 0 / 0.0 | -12 / -13 | fail: no edge |
| last week's low pierced, then inverse gap (owner v3 form) (daily only) | sell (mirror) | 0.0 / -1.0 | 0.9 / -1.3 | -1.6 (daily, otherETF, hold 1) then 2.3 | 0 / 0.0 | not a buy | fail: no edge |
| last week's high broken, then inverse gap (owner NQ form) (daily only) | buy | 0.3 / -1.6 | -0.8 / -0.9 | -3.1 (daily, future, hold 1) then 0.8 | 0 / 0.0 | -7 / -35 | fail: no edge |
| last week's high broken, then inverse gap (owner NQ form) (daily only) | sell (mirror) | 1.1 / -0.3 | 2.1 / 0.6 | 2.7 (daily, index, hold 5) then 1.2 | 0 / 0.0 | not a buy | fail: no edge |
| block or gap return in discount, above 200-bar average | buy | 0.5 / -1.0 | 1.2 / -1.4 | 1.9 (daily, forex, hold 10) then 0.2 | 0 / 0.0 | -2 / -26 | fail: no edge |
| block or gap return in discount, above 200-bar average | sell (mirror) | -0.7 / -1.2 | 0.4 / 0.7 | 2.5 (daily, eqETF, hold 1) then -0.0 | 0 / 0.0 | not a buy | fail: no edge |
| block or gap return in discount, weekly structure up (daily only) | buy | 0.8 / -1.5 | 1.2 / -1.9 | 2.1 (daily, forex, hold 10) then 1.0 | 0 / 0.0 | 2 / -37 | fail: no edge |
| block or gap return in discount, weekly structure up (daily only) | sell (mirror) | 0.7 / -0.4 | -0.8 / 0.6 | 2.3 (daily, otherETF, hold 3) then 0.4 | 0 / 0.0 | not a buy | fail: no edge |

Luck check for the whole grid (`results/tables.md` section 2): the same 3,120 tests with every signal slid in time by
311, 733, 1217, 1999 and 2741 bars.

| | Strict passes | Soft passes |
|---|---|---|
| Real data | 0 | 0 |
| Five slid runs | 0, 0, 0, 0, 0 | 0, 0, 0, 0, 0 |

Real is not above luck. By the rule in the plan, nothing was found.

A softer count, decided after seeing the empty table and so not a pass mark: cells with |t| of 2 or more in BOTH periods
and the same sign. Real 3, slid runs 0, 1, 2, 0, 0. All three real cells point the wrong way for a buyer, and two of them
are the owner's model on stocks (`SW20>IFVG.L` and `SW50>IFVG.L`, hold 3: t -2.3 / -2.4 and -2.2 / -2.1).

## Frozen rules

**None.** No idea passed pass mark 1 (edge), so marks 2 and 3 were never reached. There is no BUY, SELL or STAY OUT rule
from this topic to put into the TradingView strategy.

`run_locked.js` still exists and runs, with no edits:

    YQ_SET=lock YQ_DATA=<folder with all bars> node run_locked.js 20170101 20261231

It runs exactly two things, both fixed in `frozen.js`:

- `H`, the headline: sweep of the 20-day low, then a bullish inverse fair value gap within 4 days, buy the next open, hold 5
  days. Prediction for the locked years: no positive excess, negative after costs.
- `W1`, a watch item and NOT a rule: the same signal on stocks with a 3-day hold. It was below normal in both test periods.
  The 3-day hold was picked after the fact, so it is there only so the coordinator can see whether that lean was anything.

The exact definition of the headline, for reference if someone wants to see it on a chart (Pine v6, daily chart):
`level = ta.lowest(low, 20)[1]`; sweep = `low < level and close > level`; bearish gap = `high < low[2]` and
`low[2] - high >= 0.1 * ta.sma(high - low, 20)[1]`, zone top = `low[2]`; inverse gap = a bar that closes above the top of a
bearish gap that is at most 20 bars old and was not closed through before; signal = inverse gap today with a sweep today or
in the previous 4 bars. Tested result: do not trade it.

## The direct answer on sweep plus inverse gap

Daily bars, buy the next open. Excess in bp per day in the position, t in brackets, A / B (`results/tables.md` section 4).

| Form | Stocks, hold 5 | Stock ETFs, hold 5 | Other ETFs, hold 5 |
|---|---|---|---|
| Sweep of 5-day low, then inverse gap | 1.0 (0.4) / -3.4 (-1.1) | 0.5 (0.1) / -1.4 (-0.4) | 1.1 (0.4) / -1.2 (-0.5) |
| Sweep of 10-day low, then inverse gap | -0.1 (-0.0) / -5.1 (-1.5) | 1.2 (0.3) / 0.1 (0.0) | 1.7 (0.5) / 0.6 (0.2) |
| **Sweep of 20-day low, then inverse gap (headline)** | **-3.2 (-0.9) / -9.6 (-2.4)** | **2.4 (0.5) / -1.6 (-0.4)** | **0.4 (0.1) / -4.5 (-1.2)** |
| Sweep of 50-day low, then inverse gap | -1.8 (-0.4) / -10.8 (-2.1) | 6.4 (0.9) / -1.6 (-0.2) | 4.8 (0.7) / -8.1 (-1.4) |
| Owner's v3 form: last week's low pierced, then inverse gap | -0.3 (-0.1) / -0.6 (-0.2) | 0.0 (0.0) / -2.7 (-0.8) | 0.5 (0.1) / -0.4 (-0.1) |
| Owner's NQ form: last week's high broken, then inverse gap (continuation) | 0.6 (0.3) / -4.6 (-1.6) | -2.4 (-0.8) / -2.8 (-0.9) | 3.2 (1.2) / -0.5 (-0.2) |
| Inverse gap alone | -0.8 (-0.4) / -2.3 (-0.8) | -2.5 (-1.0) / -0.0 (0.0) | 1.6 (0.8) / 0.0 (0.0) |
| Sweep of 20-day low alone | 3.3 (1.2) / -0.1 (-0.0) | 1.0 (0.3) / -2.2 (-0.5) | 0.1 (0.0) / -0.2 (-0.1) |

The headline in full:

| Check | Stocks (77 survivors) | Stock ETFs (26) |
|---|---|---|
| Trades, A / B | 2,225 / 2,110 | 559 / 910 |
| Excess per day, hold 5, A / B | -3.2 bp (t -0.9) / -9.6 bp (t -2.4) | 2.4 bp (t 0.5) / -1.6 bp (t -0.4) |
| Beyond the plain dip state, A / B | 0.5 bp (t 0.1) / -6.7 bp (t -1.7) | 3.8 bp (t 0.8) / 1.7 bp (t 0.4) |
| One bar late, A / B | -5.2 bp (t -1.4) / -6.8 bp (t -1.6) | 3.2 bp (t 0.7) / 0.1 bp (t 0.0) |
| Net per trade after costs, A / B | -27 bp / -62 bp | 7 bp / -15 bp |
| Net per trade at double costs, A / B | -37 bp / -72 bp | 1 bp / -21 bp |
| Backtest alpha against holding the same markets, A / B | -0.88% a year (t -2.16) / -1.39% a year (t -2.32) | -0.18% a year (t -0.35) / -0.30% a year (t -0.27) |
| Share of time invested, A / B | 4.4% / 5.5% | 3.6% / 7.6% |
| Peek test | 0 mismatches | 0 mismatches |

On one chart: SPY alone, alpha -1.46% a year (t -0.84) in A and -2.18% (t -1.09) in B. QQQ alone, +0.43% (t 0.19) and
-1.84% (t -0.92). Returns, volatility, Sharpe and worst drop for each are in `results/tables.md` section 8. Because the rule
is invested about 5% of the time, "smaller drops than holding" means nothing here: at holding's risk it made less than
holding in every case except QQQ in 1994-2006, where both made about nothing (1.7% against 0.9% a year over T-bills).

Other holds on stocks: 1 day -1.9 (-0.3) / -8.4 (-1.5); 3 days -9.1 (-2.3) / -10.5 (-2.4); 10 days -3.3 (-1.2) / -3.9 (-1.1);
20 days -1.3 (-0.5) / -0.6 (-0.2). Never positive.

Neighbour settings, stocks, hold 3 (`results/tables.md` section 7): sweep window 2 bars -7.9 (-1.7) / -12.0 (-2.2); window
6 bars -9.2 (-2.6) / -6.8 (-1.7); gap age 10 -8.9 (-2.2) / -10.9 (-2.4); gap age 40 -8.9 (-2.2) / -10.7 (-2.5); smallest
gap 0 -7.1 (-1.9) / -7.4 (-1.8); 0.25 -8.2 (-1.9) / -10.8 (-2.2); 0.5 -5.5 (-1.0) / -10.4 (-1.6). Every neighbour has
the same sign: below normal.

Weekly bars, hold 5 weeks: stocks 6.5 (0.3) / -18.2 (-0.8), stock ETFs 1.9 (0.1) / 5.4 (0.2). Nothing.

Why it leans negative on stocks: the combination is a stock that just made a 20-day low and then jumps up through a recent
down-gap. That is the already known "lagging stock pops, then sags" pattern in ICT clothes. The plain version with no gap
at all (a new 20-day low in the last 4 days, then a close above the prior 3-day high, and not the ICT signal) did the same:
-7.3 bp a day (t -2.3) in A and -5.8 (t -1.6) in B at hold 5. The ICT version is not different from it (+4.5, t 1.4 in A;
-1.7, t -0.6 in B).

## Does the ICT framing add anything once the plain twin is known?

No. Each ICT signal was compared with "the plain twin fired and the ICT signal did not", on the same days.
Across all 1,920 plain-twin comparisons on tradable markets the ICT version was better in 950 and worse in 970. It was
better with t of 2 or more in both periods in 6 of them. Those 6 are 3 signals seen at neighbouring holds (chance alone
gives about 1), and none of them belongs to a signal that has an edge of its own.

The clearest case is the sweep itself. Daily bars, hold 5, excess bp per day, A / B (`results/tables.md` section 5):

| New low of... | Closes back above the old low (the sweep) | Closes at or below it (plain new low, no sweep) | Sweep minus plain |
|---|---|---|---|
| 5 days, stocks | 3.6 (1.6) / 0.7 (0.3) | 5.2 (2.2) / 2.1 (0.7) | -1.7 (-1.4) / -1.8 (-1.4) |
| 10 days, stocks | 3.0 (1.3) / 1.0 (0.4) | 6.8 (2.6) / 3.5 (1.1) | -3.8 (-2.5) / -2.0 (-1.2) |
| 20 days, stocks | 3.3 (1.2) / -0.1 (-0.0) | 4.5 (1.5) / 1.8 (0.5) | -1.7 (-0.8) / -2.8 (-1.3) |
| 50 days, stocks | 3.8 (1.0) / -0.4 (-0.1) | 5.5 (1.4) / 0.8 (0.2) | -0.4 (-0.1) / -2.2 (-0.8) |
| last week's low, stocks | 4.7 (2.0) / 2.7 (1.0) | 7.8 (3.0) / 3.2 (1.0) | -3.6 (-1.9) / 0.2 (0.1) |
| 5 days, stock ETFs | 3.2 (1.3) / -0.0 (0.0) | 5.5 (2.0) / 3.7 (1.1) | -1.5 (-0.8) / -3.3 (-2.1) |
| 10 days, stock ETFs | 1.3 (0.4) / -2.6 (-0.8) | 6.9 (2.0) / 4.5 (1.2) | -3.1 (-1.4) / -4.6 (-2.5) |
| 20 days, stock ETFs | 1.0 (0.3) / -2.2 (-0.5) | 12.4 (3.0) / 3.9 (0.8) | -1.2 (-0.5) / -3.5 (-1.6) |

("Sweep minus plain" is measured only on days that hold both kinds of position, so it is not exactly the difference of
the two columns before it.) In 15 of the 16 cells the sweep did worse than the plain new low. The part of a sweep that pays is the dip. Closing back
above the level on the same day, which is the whole ICT content, uses up part of the bounce before you can buy.

Other pairs, stocks, hold 5:

- Return into an order block or gap while in discount and above the 200-day average: 1.5 (0.5) / -3.1 (-1.0). The plain dip
  with no zone (2-bar RSI under 10, above the 200-day average, ICT signal absent): 5.1 (2.1) / 2.0 (0.8). ICT minus plain:
  -4.2 (-1.5) / -3.8 (-1.5).
- Fair value gap made: -3.4 (-1.7) / -4.7 (-1.7). Plain 3-bar thrust with no gap: -3.7 (-1.9) / -3.0 (-1.1). Same thing.
- Break of structure: -1.6 (-0.7) / -0.8 (-0.3). It looks better than a plain 20-day closing breakout (+4.4, t 2.2 / +4.1,
  t 2.0) only because the plain breakout was followed by below-normal returns (-7.1, t -3.2 / -3.9, t -1.5). Zero is not an edge.
- Displacement: -0.5 (-0.1) / -4.1 (-0.9). Plain big up day: -0.2 (-0.1) / -3.1 (-1.0). Same thing.

Washout days (`results/tables.md` section 6). The known washout result shows up in this engine (SPY, 3 days, 1999-2016:
0.40% per trade above normal, t 2.4; `START_HERE.md` gives +0.45% against +0.05%, t 3.0). Bullish sweeps add nothing to
it: on washout days, stocks that swept a low did worse than the other stocks bought the same day (20-day sweep, hold 3:
-15.6 bp a day, t -1.9 in A; +0.8, t 0.1 in B), and away from washout days the 20-day sweep made 2.9 (0.9) / 0.7 (0.2).

## By market class

| Class | Markets | Tests | Passes (strict / soft) | Largest t in A, and that cell's t in B | What can be said |
|---|---|---|---|---|---|
| Stocks | 77 of 83 (6 listed after 2016) | 520 | 0 / 0 | 3.7 (sell side of equal highs, hold 3), then 0.4 | Tradable data. No edge. SURVIVORS: these are today's big names, which flatters every raw return; all figures here are against each stock's own normal, which removes most but not all of that. |
| Stock ETFs | 26 | 520 | 0 / 0 | 3.0 (weekly), then -0.3 | Tradable data. No edge. |
| Other ETFs (bonds, gold, commodities, currencies, property) | 15 | 520 | 0 / 0 | 2.6, then 0.9 | Tradable data, but period A is thin (most start 2002-2007). No edge in B either. |
| Indexes | 8 | 520 | 0 / 0 | 2.9, then 1.5 | Signal only. You cannot buy an index at its open, and 34% of index bars in A have an open equal to the previous close. No edge seen. |
| Futures | 15 | 520 | 0 / 0 | -3.6, then 0.6 | Signal only. Yahoo's continuous contracts are not roll-adjusted, so a contract change looks like a gap or a sweep and its jump lands in the return; 2,558 of 61,956 bars since 1994 have no range at all. A "yes" could not have been trusted. What can be said: nothing in these bars supports the concepts. |
| Forex | 8 | 520 | 0 / 0 | -2.2, then 0.1 | Signal only, and worse: see below. Nothing can be concluded either way. |

Left out of every table, as fixed in the plan: the 15 mutual funds (one price a day, so no bar shapes), VIX-type and yield
indexes (not asset prices), SHY and BIL (cash-like) and crypto (under 3 years of history before the lock).

The forex bars from 2010 on are broken for one-day tests. After a close in the bottom fifth of the day's range the next
bar's open-to-close return is +10.7 bp (t 13.1); after a close in the top fifth it is -9.7 bp (t -13.1). Before 2010 the
same test gives 0.6 (t 0.4) and -1.4 (t -1.2), and one bar later it gives nothing. In 46.1% of those bars the previous
close lies outside the next bar's own high-low range (12.1% before 2010), which cannot happen in a market that trades
round the clock if the bars are joined up. So the high and low of a Yahoo forex bar after 2010 cover a different window
from its open and close, and any rule that reads the bar's shape sees a little of the next bar. This produced the largest
t-values of the whole study (up to 7.9, in period B only, wrong sign for ICT) and they are a data fault, not a finding.
Other sessions using the `=X` symbols should know this (`results/tables.md` section 9b).

## The trap of this topic: swing points are known late

A swing low with 3 bars on each side exists only from the close of the third bar after it. Every structure rule here
(swing sweeps, equal lows, break of structure, change of character, order blocks, premium and discount) waits for that.

- Peek test (`peek.js`): all 98 daily and 86 weekly signal series of 149 markets were rebuilt on data cut short at 6
  points. 26,280,000 daily values and 4,625,280 weekly values compared. Mismatches: 0.
- The same test on a deliberately cheating signal (a swing low used on its own bar): 126 mismatches. The test bites.
- Size of the trap: buying stocks at that cheating swing low "earns" 37.3 bp a day for 5 days (t 18.5) in A and 24.8
  (t 9.7) in B. Used when it is really known, the same swing low earns -0.1 (t 0.0) and -1.7 (t -0.6). That is the
  whole difference between most public ICT backtests and this one.

## How it could be wrong

1. **Daily bars may simply be the wrong place to look.** These ideas are taught on intraday charts with session levels
   (previous day, overnight). Here the levels are N-day lows, last week's range and swing points, and entry is the next
   day's open, by which time a one-bar reversal is already over. This study says "no edge on daily and weekly bars entered
   at the next open". It cannot say anything about entries inside the day. (The earlier 5-minute test on NQ did, and was
   also negative.)
2. **My mechanical definitions are one reading of discretionary ideas.** An ICT trader would say a real order block or
   a real sweep needs context that no fixed rule captures. Against that: 13 concepts, 4 lookbacks, 2 owner-specific forms
   and 18 neighbour settings all gave the same nothing, and a definition that only works when chosen by eye after the fact
   cannot be coded in Pine either. Equal lows is the thinnest test (two latest swing lows within 0.1 average ranges, so few
   events) and I would not lean on that row.
3. **The test has limited power and a flattering stock list.** One number per day and a bar of t = 4 will miss a small
   real effect. Example: the 20-day sweep on stocks shows 3.3 bp a day at t 1.2, so it would need roughly 11 bp a day to
   reach t = 4 and about 5 bp a day to reach even t = 2. An effect under about 5 bp a day is invisible here. Spread over
   a 5-day hold that is near the 10 bp round-trip cost on stocks, so it would hardly pay, but "too small to matter" is
   not "zero". The stock list is
   today's survivors, and the other-ETF group has little history before 2007. The negative lean of the headline on stocks
   (t -2.4 at best) is itself below any pass mark and was found on survivors; it is a watch item, not a sell rule.

## Count of tests

- Main grid: 3,120 (56 signals on daily bars and 48 on weekly bars, 5 holds, 6 market groups). Pass bar |t| = 4.
- Each cell also has a one-bar-late figure, a "beyond the plain dip" figure and an after-cost figure.
- Twin comparisons: 6,000 rows (1,920 of them plain twins on tradable markets). Washout rows: 90. Neighbour rows: 270.
- Luck check: the 3,120 cells five more times.
- Nothing was dropped, and no idea was added after the plan. The plan's later notes are checks of the code, the engine and
  the data, each dated and written before it ran.

## Calibration: what the pipeline says when there is nothing to find

`null_check.sh` runs the same code on made-up random-walk bars. Result: 0 strict and 0 soft passes, t-values with mean
0.01 and spread 0.92, largest 3.32, peek test 0 mismatches (`results_null/log.txt`). The real markets (mean 0.08, spread
0.84, largest 3.68 in A) are not distinguishable from that.

## Files and how to rerun

    cd "research_notes/Quant ideas backtest" && mkdir -p data && YQ_END=20161231 node fetch.js data
    cd "../ICT concepts on daily bars" && ./run_all.sh

About one minute. Every number above is printed by that command into `results/log.txt` and `results/tables.md`.

- `PLAN.md`: written and committed before any data or test. `lib.js`: the definitions. `engine.js`: the measurement.
- `study.js`: grid, twins, luck check, washout. `peek.js`: peek test. `neigh.js`: neighbours. `trade.js`: backtests
  against holding. `extra_checks.js`: engine and data checks. `report.js`: tables. `selftest.js`: hand-made bars where
  each definition must fire on a known bar.
- `frozen.js` and `run_locked.js`: what the coordinator runs on the locked years.
- The four largest result files (`grid.json`, `luck.json`, `twins.json`, `wash.json`) are not in git; `run_all.sh` rebuilds them.
