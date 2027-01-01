Price source: Yahoo (`query1.finance.yahoo.com`) was blocked in this session's first network setting and reachable after the session was moved to the repository's saved "Yech" environment; nothing else was used, and `check.js` printed the expected SPY 2003-2016 figures (8.95% a year, Sharpe 0.487). Bars after 2016-12-31 never reached the disk.

# Night and day: does WHEN you trade change the result?

Words used below. A "bp" is one hundredth of a percent. "Night" is yesterday's close to today's open. "Day" is today's open to today's close. "t" is how many standard errors a number is away from zero (about 2 is weak, 3.5 is the bar used here). Period A is 1994-2006 (discover), period B is 2007-2016 (confirm). Every number comes from the files in `out/`, which `./run_all.sh` rebuilds in under a minute.

## Verdict

1. **Real but not harvestable:** on stock ETFs the night earned the return and the day earned nothing (26 stock ETFs averaged: night +7.7 bp, t 7.4 in A and +3.5 bp, t 2.0 in B; day -2.5 bp and +0.2 bp), yet holding SPY, QQQ or IWM overnight only needs trading costs under 0.4, 4.0 and 1.5 bp a side to match plain holding in A and zero or less in B, against our 3 bp, so after costs it made -2.7% a year in A and -9.9% in B on SPY. Daytime only is worse.
2. **Entry time matters for one signal and not the other:** after "3 down days above the 200-day average" on SPY the first night alone is worth +15.6 bp (t 4.0) in A and +17.7 bp (t 3.2) in B, so that signal should be bought at the close, not the next open; after a washout the first night is -0.1 and +2.4 bp (t 0.0 and 0.4), so the close and the next open are the same. For exits after 1, 3 or 5 days nothing passes: open or close makes no measurable difference.
3. **How sure:** very sure that overnight-only and daytime-only do not survive costs; fairly sure about the two entry answers (luck check 0 passes in 10 reruns against 2 real), with the warning that the D3 night has shrunk to +10.8 bp (t 2.1) in 2012-2016 and that a close entry needs the signal a few minutes before the bell, which daily bars cannot test. One stock state also passes ("lagging stock that just popped": next night up, next daytime down), on a survivor list and fading.

## Scoreboard

Pass = |t| of 3.5 or more in A, same sign and |t| of 2.5 or more in B. Luck = the whole table rerun 10 times with the signals slid in time; it never produced a single pass. 333 pass-or-fail statistics in all (69 + 120 + 6 planned, 138 added by Amendment 2).

**Part 2. States against the night-minus-day gap** (gap in bp, then t; A = 1994-2006, B = 2007-2016; one number per day; luck = passes in 10 time-slid reruns)

| State at the close | EQETF A | EQETF B | OTHER A | OTHER B | STOCK A | STOCK B | Luck | Result |
|---|---|---|---|---|---|---|---|---|
| volatility HIGH | -4.3 (-1.1) | 1.6 (0.3) | 0.5 (0.1) | -2.8 (-0.9) | 8.4 (2.6) | 3.2 (0.7) | 0 of 10 | fail |
| volatility LOW | 0.1 (0.0) | -1.4 (-0.6) | 0.4 (0.3) | -0.1 (-0.1) | -4.8 (-1.9) | -5.1 (-2.0) | 0 of 10 | fail |
| pop (big up day) | -0.2 (-0.1) | 4.8 (1.2) | -0.2 (-0.1) | 2.0 (0.8) | 3.0 (1.0) | 3.7 (1.0) | 0 of 10 | fail |
| drop (big down day) | 1.0 (0.3) | -5.5 (-1.3) | 2.0 (0.6) | -4.3 (-2.0) | 2.6 (0.8) | 6.8 (1.7) | 0 of 10 | fail |
| volume surge | 4.0 (1.3) | 3.1 (0.9) | 4.0 (2.0) | 2.6 (1.2) | 2.8 (0.9) | 2.3 (0.6) | 0 of 10 | fail |
| volume LOW | 1.5 (0.5) | -1.7 (-0.5) | -1.7 (-0.8) | -0.9 (-0.4) | 2.1 (0.7) | -0.7 (-0.2) | 0 of 10 | fail |
| 20-day laggard | 2.6 (0.7) | -1.2 (-0.4) | 1.9 (0.5) | -5.4 (-1.4) | 13.9 (4.7) | 8.7 (2.5) | 0 of 10 | **PASS** (STOCK) |
| 20-day leader | -2.6 (-0.8) | 0.4 (0.1) | 3.0 (0.7) | 1.7 (0.5) | -11.4 (-4.7) | -4.4 (-1.5) | 0 of 10 | fail |
| close near low | 8.3 (2.3) | -1.5 (-0.4) | 7.6 (2.8) | -2.1 (-1.0) | 8.3 (2.9) | 11.3 (2.8) | 0 of 10 | fail |
| close near high | -5.4 (-2.0) | 0.4 (0.1) | -3.9 (-2.0) | -1.1 (-0.6) | -4.6 (-1.8) | -0.1 (-0.0) | 0 of 10 | fail |
| VIX HIGH | -4.8 (-0.9) | 4.1 (0.4) | -2.8 (-0.6) | 5.0 (2.2) | -8.7 (-1.5) | 4.6 (0.5) | 0 of 10 | fail |
| VIX LOW | 4.4 (1.6) | -0.6 (-0.2) | -0.7 (-0.5) | -0.2 (-0.1) | 4.1 (1.4) | -1.5 (-0.5) | 0 of 10 | fail |
| Monday close | 7.3 (1.6) | -2.7 (-0.4) | -0.7 (-0.3) | 1.2 (0.6) | 6.1 (1.2) | -3.9 (-0.6) | 0 of 10 | fail |
| Tuesday close | -5.0 (-1.1) | -0.0 (-0.0) | 1.2 (0.5) | 0.8 (0.4) | -5.1 (-1.0) | -1.2 (-0.2) | 0 of 10 | fail |
| Wednesday close | -3.6 (-0.9) | -1.8 (-0.3) | -3.5 (-1.4) | 1.9 (0.9) | -5.1 (-1.2) | -0.4 (-0.1) | 0 of 10 | fail |
| Thursday close | 3.0 (0.7) | -4.2 (-0.6) | 5.4 (2.0) | -4.8 (-2.3) | 4.0 (0.8) | -1.3 (-0.2) | 0 of 10 | fail |
| Friday close | 3.9 (0.9) | 8.6 (1.4) | -1.2 (-0.5) | 0.4 (0.2) | 0.2 (0.0) | 7.1 (1.2) | 0 of 10 | fail |
| month end (last 3 days) | 0.7 (0.1) | 5.7 (0.9) | -5.1 (-1.9) | -0.6 (-0.2) | -2.4 (-0.5) | 5.4 (0.8) | 0 of 10 | fail |
| month start (first 3 days) | -1.5 (-0.3) | -5.6 (-0.9) | -2.5 (-0.8) | -0.3 (-0.1) | -2.0 (-0.4) | -7.9 (-1.3) | 0 of 10 | fail |
| washout | -15.0 (-1.4) | -22.3 (-2.1) | 4.5 (1.3) | -4.5 (-1.5) | -15.5 (-1.4) | -26.8 (-2.4) | 0 of 10 | fail |
| melt-up | 8.0 (1.2) | 4.3 (0.7) | -0.2 (-0.1) | -1.0 (-0.4) | 1.5 (0.2) | 4.6 (0.7) | 0 of 10 | fail |
| laggard AND pop | 11.7 (1.7) | -1.9 (-0.3) | 6.5 (1.3) | -13.2 (-1.8) | 34.9 (6.8) | 19.9 (3.4) | 0 of 10 | **PASS** (STOCK) |
| volatility HIGH AND pop | 2.6 (0.4) | 8.6 (1.0) | -1.6 (-0.2) | 6.4 (1.1) | 15.4 (3.0) | 13.6 (1.9) | 0 of 10 | fail |

69 tests: 2 strict passes (luck: 0 0 0 0 0 0 0 0 0 0), 2 at the soft bar (luck: 0 0 0 0 0 0 0 0 0 0). Biggest |t| in A in any luck run: 2.50.

**Part 3a / 3b. Half-days after a signal** (raw bp, then t; A then B). N1 = first night (close beats next open by this much), D1 = first daytime (next open beats next close), N2 / N4 / N6 = what selling at the open instead of the close gains for a 1 / 3 / 5 day exit.

| Signal -> market | N1 A | N1 B | D1 A | D1 B | N2 A | N2 B | N4 A | N4 B | N6 A | N6 B | Result |
|---|---|---|---|---|---|---|---|---|---|---|---|
| W washout -> SPY | -0.1 (-0.0) | 2.4 (0.4) | 5.2 (0.6) | 20.2 (2.4) | 7.5 (1.9) | -1.4 (-0.2) | 1.2 (0.3) | 4.6 (0.7) | 6.2 (1.5) | 9.0 (1.5) | fail |
| W washout -> QQQ | -4.1 (-0.6) | 0.9 (0.1) | 10.7 (0.8) | 19.3 (2.1) | 12.9 (1.8) | -4.6 (-0.6) | 3.0 (0.4) | 4.3 (0.7) | 17.9 (2.4) | 10.1 (1.8) | fail |
| W washout -> IWM | -3.5 (-0.8) | 1.7 (0.2) | 2.5 (0.2) | 30.7 (2.8) | 11.9 (1.7) | -7.0 (-1.0) | 7.7 (1.6) | 5.9 (0.8) | 7.5 (1.5) | 7.2 (1.1) | fail |
| W washout -> EQETF panel | -3.3 (-0.7) | 4.4 (0.6) | 2.3 (0.3) | 23.7 (2.8) | 10.9 (2.4) | -2.8 (-0.4) | 5.6 (1.1) | 7.2 (1.0) | 11.6 (2.4) | 10.0 (1.5) | fail |
| W washout -> STOCK panel (excess, survivors) | -9.9 (-1.9) | -3.2 (-0.5) | 5.6 (0.6) | 23.6 (2.7) | 3.1 (0.7) | -3.9 (-0.5) | 0.3 (0.1) | 3.9 (0.6) | 3.6 (0.7) | 9.0 (1.4) | fail |
| D3 3 down days, uptrend -> SPY | 15.6 (4.0) | 17.7 (3.2) | 4.6 (0.5) | 3.6 (0.5) | 10.2 (2.6) | 15.0 (2.6) | 7.5 (2.0) | -2.2 (-0.4) | 8.5 (2.3) | 4.3 (0.8) | **PASS** N1 |
| D3 3 down days, uptrend -> QQQ | 20.5 (1.9) | 21.3 (3.4) | 13.4 (0.4) | 2.6 (0.3) | 5.7 (0.6) | 8.6 (1.0) | 0.3 (0.0) | 5.5 (1.0) | 8.7 (0.9) | 9.6 (1.9) | fail |
| D3 3 down days, uptrend -> IWM | 19.2 (4.1) | 16.7 (2.5) | -3.4 (-0.3) | 6.1 (0.7) | 2.0 (0.4) | 16.1 (2.4) | 0.3 (0.1) | 4.0 (0.6) | 5.6 (1.1) | 5.6 (0.9) | fail |
| D3 each member -> EQETF panel | 11.1 (4.0) | 9.4 (3.3) | 1.1 (0.2) | -1.5 (-0.4) | 11.5 (4.6) | 5.7 (2.0) | 4.9 (1.9) | 5.9 (2.1) | 9.9 (3.8) | 3.2 (1.2) | **PASS** N1 |
| D3 each member -> STOCK panel (excess, survivors) | 0.1 (0.0) | 0.4 (0.2) | 9.1 (2.7) | 7.3 (2.5) | 3.5 (2.2) | 2.0 (1.0) | 5.2 (3.2) | 2.6 (1.3) | 3.9 (2.2) | 1.8 (0.9) | fail |

50 key statistics. On raw returns as first planned: 6 strict passes (luck: 0 0 0 0 0 0 0 0 0 0). With the STOCK panel judged on excess over its own normal (Amendment 2, the stricter reading shown above): 2 passes, luck 0 in all 10 reruns (out/p6_followup.txt).

**Part 3c. Overnight only and daytime only against holding** (% a year; cost 3 bp a side at 1x; break-even = cost per side at which the strategy only matches holding's return)

| Market, period | Hold | Overnight only: free | 1x cost | 2x cost | Break-even bp | Daytime only: free | 1x cost | 2x cost | Result |
|---|---|---|---|---|---|---|---|---|---|
| SPY, 1994-2006 | 10.77 | 13.19 | -2.69 | -16.35 | 0.43 | 1.72 | -12.56 | -24.84 | fail |
| SPY, 2007-2016 | 6.88 | 4.84 | -9.87 | -22.53 | -0.38 | 2.6 | -11.8 | -24.19 | fail |
| QQQ, 1994-2006 | -1.93 | 19.94 | 3.12 | -11.36 | 3.99 | -15.59 | -27.45 | -37.64 | fail |
| QQQ, 2007-2016 | 11.65 | 9.37 | -5.97 | -19.17 | -0.41 | 2.74 | -11.68 | -24.08 | fail |
| IWM, 1994-2006 | 9.78 | 18.5 | 1.87 | -12.43 | 1.52 | -4.69 | -18.07 | -29.58 | fail |
| IWM, 2007-2016 | 7.13 | 7.15 | -7.88 | -20.82 | 0.00 | 0.63 | -13.5 | -25.65 | fail |

6 strategies, 0 passes. QQQ and IWM start in 1999 and 2000, so their first period is shorter than SPY's.

**Added after being seen (Amendment 2): the two legs of part 2 as tests.** 138 statistics, 2 strict passes, 7 at the soft bar, luck 0 in all 10 reruns. Excess over the market's own normal night or day, bp (t), A then B:

| State at the close -> leg | A | B | Result |
|---|---|---|---|
| STOCK close in bottom 20% of range -> next night | +10.6 (8.0) | +8.1 (3.3) | pass (declared after seen) |
| STOCK laggard AND pop -> next night | +16.5 (5.5) | +9.2 (2.5) | pass (declared after seen) |
| STOCK laggard AND pop -> next daytime | -18.4 (-4.5) | -10.7 (-2.4) | soft |
| STOCK 20-day laggard -> next night | +9.0 (6.3) | +4.7 (2.4) | soft |
| STOCK close in top 20% of range -> next night | -9.3 (-7.1) | -4.3 (-2.2) | soft |
| EQETF close in bottom 20% of range -> next night | +9.6 (4.9) | +5.0 (2.1) | soft |
| EQETF close in top 20% of range -> next night | -6.7 (-4.5) | -4.8 (-2.3) | soft |

After-cost column, in words: the part 2 states are 5 to 35 bp effects on a single half-day against a stock round trip of 10 bp (ETF 6 bp), so none is a trade by itself; they are timing advice for a trade you were making anyway. Part 3a differences do not change with cost, because every entry time pays the same cost. Part 3c is shown after costs in the table.

Peek test (`out/checks.txt`): 0 mismatches on the washout signal, the D3 signal and all 23 states on all three panels (3.5 million comparisons); a deliberately cheating signal was caught.

## Frozen rules

Only two rules are frozen. `node run_locked.js <from> <to>` prints exactly these on any date range (the coordinator adds `YQ_SET=lock` for the locked years; without it the script refuses dates after 2016).

### Rule 1. BUY timing: "3 down days above the 200-day average" is entered at the close

- Symbols: the chart symbol only. Tested on SPY, QQQ, IWM and the 26 stock ETFs. Dividend-adjusted prices.
- Signal on a daily bar: `close < close[1] and close[1] < close[2] and close[2] < close[3] and close > ta.sma(close, 200)`.
- Entry: BUY at the close of the signal bar itself. Pine: `strategy(..., process_orders_on_close = true)`.
- Exit used in the test: sell at the close 3 bars after the signal; a new signal while in the trade restarts the count.
- The frozen claim is the entry time: the first night after the signal is positive. It holds in the locked years if SPY's first night is positive with t of 2 or more.

| SPY, 3 bp a side | Signal days | First night, bp (t) | Above a normal night, bp (t) | Net per trade, close entry | Net per trade, next-open entry | Close entry at 2x cost | Open entry at 2x cost |
|---|---|---|---|---|---|---|---|
| A 1994-2006 | 173 | +15.6 (4.0) | +12.2 (3.1) | 51.2 bp | 33.2 bp | 45.2 bp | 27.2 bp |
| B 2007-2016 | 128 | +17.7 (3.2) | +15.7 (2.9) | 47.1 bp | 34.6 bp | 41.1 bp | 28.6 bp |

Against holding SPY (close entry, 1x cost): A 8.25% a year, volatility 6.3%, Sharpe 0.67, worst drop -7.9%, invested 12.8% of the time, alpha 3.22% a year (t 1.96); B 4.29%, 5.6%, 0.67, -8.2%, 11.4%, alpha 3.12% (t 1.84). Holding: A 10.77% a year, volatility 17.4%, Sharpe 0.45, worst drop -47.5%; B 6.88%, 20.8%, 0.39, -55.2%. So as a stand-alone trade it makes LESS than holding and its alpha t stays under 2; to match holding's risk it would need roughly three times leverage. The rule is about when to enter, not a claim that the trade beats holding.

Neighbours (first night on SPY, bp (t), A then B): 2 down days +12.2 (5.2), +8.8 (2.8); 4 down days +13.7 (1.5), +26.8 (2.4); 150-day average +16.0 (4.4), +14.1 (3.0); 250-day +15.3 (3.9), +14.7 (2.6); no trend filter +12.9 (3.1), +14.2 (1.9); BELOW the 200-day average +8.4 (0.9), +8.9 (0.5), so the trend filter matters. One bar late (buy at the next close, earning the second night): +10.2 (2.6), +15.0 (2.6). QQQ +20.5 (1.9, only 69 days) and +21.3 (3.4); IWM +19.2 (4.1, only 69 days) and +16.7 (2.5); the 26 stock ETFs +11.1 (4.0) and +9.4 (3.3). Four blocks, SPY: 1994-1999 +17.6 (3.0), 2000-2006 +12.6 (3.0), 2007-2011 +28.5 (2.5), 2012-2016 +10.8 (2.1).

### Rule 2. STAY OUT of the next open: a lagging stock that just popped

- Symbols: the stock on the chart, plus SPY through `request.security`.
- Laggard: `rel = (close / close[20] - 1) - (spy / spy[20] - 1)` is lower than all but 20% of its own previous 250 values.
- Pop: `(close / close[1] - 1) / ta.stdev(close / close[1] - 1, 60)` is higher than all but 20% of its own previous 250 values.
- When both are true at a close: do NOT buy that stock at the next open. If you want it, buy at that close or wait; if you are selling it, the next open is the better time. No `process_orders_on_close` needed to block an entry.
- Frozen claim: next night minus next daytime, each against the stock's own normal, is positive. It holds in the locked years with t of 2 or more.

| 85 stocks (survivors), against own normal | Days | Night minus day, bp (t) | Next night, bp (t) | Next daytime, bp (t) |
|---|---|---|---|---|
| A 1994-2006 | 1957 | +34.9 (6.8) | +16.5 (5.5) | -18.4 (-4.5) |
| B 2007-2016 | 1525 | +19.9 (3.4) | +9.2 (2.5) | -10.7 (-2.4) |

Neighbours (night minus day, A then B): top and bottom 10% instead of 20%: +46.4 (4.8), +37.0 (3.1); 30%: +24.7 (6.6), +14.5 (3.3). One bar late: +27.7 (5.3), +19.7 (3.4). A cut to 2000-2006: +24.7 (3.5). The daytime stays weak for about three days (day 2: -20.9 and -13.0; day 3: -20.6 and -5.1). Four blocks: +47.4 (6.4), +24.7 (3.5), +25.1 (2.3), +13.2 (2.7). This is the earlier finding ("popped stocks do 0.10% to 0.17% worse from the next open to the next close") seen from both sides: the loss in the daytime is preceded by a gain of about the same size overnight, so close-to-close the first day nets out near zero. It is timing advice, not a short: 10 to 18 bp is about one stock round trip (10 bp).

### Not frozen, but decided

- Washout: enter at the close or at the next open, whichever is easier; the first night is zero. Do not wait for the next close: the first daytime was +5.2 bp (t 0.6) in A and +20.2 bp (t 2.4) in B on SPY. That is the right sign in both periods but does not pass.
- Overnight-only and daytime-only holding: do not do it.

## How it could be wrong

1. **The D3 close entry cannot be tested on daily bars.** The signal uses the closing price and the order must go in before the bell. On the days when the third fall was under 0.25% (the ones most likely to flip in the last minutes) SPY's first night was +19.6 bp in A but only +1.6 bp in B; on clear days it was +14.0 (t 2.8) and +24.5 (t 3.5). So skipping marginal days costs little, but the real fill quality at the close is unknown. The effect is also smaller lately (+10.8 bp, t 2.1 in 2012-2016) and only about t 3 once an ordinary night is subtracted.
2. **The stock rule rests on a survivor list and on old prices.** Before 2001 stocks traded in 1/8 and 1/16 dollar steps, closes bounced between bid and ask, and some stale opens slipped past the filter (in kept stock-years of 1993-1999 the open was unchanged on 4.5% of mornings when SPY gapped 1% or more, against 1.2% in 2002-2016). The effect has fallen in every block (night minus day +47, +25, +25, +13 bp) and in 2012-2016 the night leg is only +3.6 bp (t 1.2).
3. **Many looks, and the plan was amended three times.** 333 pass-or-fail statistics plus 36 neighbour settings. The "close near low -> next night" results were declared as tests only after their t-values had been seen. The ordinary night advantage itself has nearly gone: SPY night 1.8 bp against day 1.8 bp in 2008-2016, so "the close is a better time to buy than the open" is no longer true in general and may stop being true for D3 too.

## The five questions of the brief, with numbers

### 1. The split, by period (`out/p1_split.txt`)

Every market on a day is averaged into one number for that day. bp a day (t).

| Panel | To 1999: night | day | 2000-2007: night | day | 2008-2016: night | day |
|---|---|---|---|---|---|---|
| 26 stock ETFs | +9.3 (7.3) | -1.7 (-0.9) | +6.2 (4.4) | -3.3 (-1.5) | +2.9 (1.6) | +0.7 (0.3) |
| 17 bond, commodity, currency ETFs | no data | no data | +3.6 (5.4) | -0.6 (-0.7) | +0.6 (1.0) | -0.4 (-0.5) |
| 85 stocks (survivors: levels flattered) | +6.1 (6.3) | +5.0 (3.5) | +3.2 (2.5) | +2.5 (1.1) | +4.2 (2.4) | +1.8 (0.8) |
| SPY | +8.0 (6.8) | +0.2 (0.1) | +2.7 (2.1) | -1.4 (-0.6) | +1.8 (1.1) | +1.8 (0.8) |
| QQQ | +32.5 (5.2), 206 days | -2.3 (-0.2) | +5.2 (2.2) | -5.5 (-1.2) | +3.4 (2.1) | +1.6 (0.7) |
| IWM | no data | no data | +7.0 (4.7) | -2.9 (-1.0) | +2.7 (1.5) | +1.8 (0.6) |

Night beat day in 45 of 71 markets to 1999, 76 of 111 in 2000-2007 and 66 of 120 in 2008-2016. All 120 markets are listed one by one in the output file.

Dividend days. The adjusted open is the raw open times the same day's factor, so the daytime leg never sees a dividend and the whole dividend lands in the night.
- Night times day equals the adjusted close-to-close return on all 584,009 used days (largest error 2.2e-16).
- On 1,871 ETF ex-dividend days the unadjusted night was -37.9 bp with an average dividend of 46.2 bp; adjusted it is +8.4 bp against +2.8 bp on ordinary nights (difference +5.2 bp, t 1.8). Not distorted.
- On 5,266 stock ex-dividend days the adjusted night is +10.9 bp above an ordinary night (t 6.3). This is the price falling by less than the dividend, a real effect, not an adjustment error: the unadjusted fall was 47.0 bp against a 61.2 bp dividend.
- Sector ETFs look odd (+29.2 bp, t 2.4 over all years) until you see that they all go ex on the same mornings (index expiry Fridays): in 2000-2016 that is just 68 mornings, on which the sector ETFs were +32.6 bp (t 1.9) and stocks NOT going ex were +19.4 bp (t 1.5) above their ordinary night (`out/p4_diag.txt`). A market effect on those mornings, not the adjustment.
- Dividends are a large part of the night: SPY's night made 4.44% a year in 2008-2016, of which 2.11% was dividends. An overnight holder does collect them; a daytime-only holder never does.

### 2. States that widen the gap

See the scoreboard. Of 23 states on 3 panels only "20-day laggard" and "laggard AND pop" pass, both on stocks only. Recent volatility, a pop or a drop alone, a volume surge, VIX level, day of the week, month end and month start show nothing on any panel. A washout day pushes the gap the other way on stock ETFs and stocks (night minus day -15 to -27 bp, t -1.4 to -2.4): after a washout the bounce comes in the daytime, not overnight.

### 3a. Buy at that close, the next open, or the next close?

Average gain from entry to the close three days after the signal, SPY, before costs, bp (A, B). Costs are the same 6 bp a round trip for every entry time (12 bp at double cost), so they lower every cell equally and do not change the ranking.

| Signal | Buy at the signal close | Buy at the next open | Buy at the next close |
|---|---|---|---|
| Washout | 28.3, 48.5 | 28.4, 46.1 | 23.3, 25.9 |
| 3 down days above the 200-day average | 57.2, 54.9 | 41.6, 37.2 | 37.0, 33.6 |

- Washout: close and next open are equal (first night -0.1 bp, t 0.0 and +2.4 bp, t 0.4). The next close is 5 to 20 bp worse, not proven (t 0.6 and 2.4).
- 3 down days in an uptrend, index ETFs: the close beats the next open by 15.6 and 17.7 bp (t 4.0 and 3.2), about five times the 3 bp cost of one side. Passes, luck 0 of 10.
- 3 down days in an uptrend, single stocks (85 survivors, against own normal): the first night is +0.1 and +0.4 bp, so close and open are equal; the first daytime is +9.1 (t 2.7) and +7.3 (t 2.5), so do not wait for the next close. Below the pass mark.

### 3b. Exit after 1, 3 and 5 days: open or close?

What selling at the next open instead of the close gained on SPY, bp (t), A then B:

| Signal | 1-day exit | 3-day exit | 5-day exit |
|---|---|---|---|
| Washout | +7.5 (1.9), -1.4 (-0.2) | +1.2 (0.3), +4.6 (0.7) | +6.2 (1.5), +9.0 (1.5) |
| 3 down days above the 200-day average | +10.2 (2.6), +15.0 (2.6) | +7.5 (2.0), -2.2 (-0.4) | +8.5 (2.3), +4.3 (0.8) |

Ten of twelve are positive and none passes. An ordinary SPY night was worth +3.5 bp in A and +1.9 bp in B (net of T-bills), so most of this is the ordinary night. Answer: no measurable difference; exit at the close if the script already runs with `process_orders_on_close = true`, at the open otherwise. The full after-cost trade tables (102 variants, both periods, 1x and 2x cost) are in `out/p3_timing.txt`.

### 3c. Overnight only or daytime only against plain holding

See the scoreboard. Break-even cost per side to match holding's return: SPY 0.43 bp in A and -0.38 bp in B (negative means it loses even with free trading); QQQ 3.99 and -0.41; IWM 1.52 and 0.00. Over the whole 1994-2016 window: SPY 0.08, QQQ 1.52, IWM 0.60 bp. To match holding's Sharpe instead: SPY 0.98 and 0.02 bp. Our cost is 3 bp. Before costs the overnight leg did have about half the volatility (SPY 8.7% against 17.4% in A) and a Sharpe of 1.02 against 0.45, which is why it looks attractive on paper; in B that was 0.40 against 0.39.

### 4. Unreliable opening prices

Rule fixed before looking: drop a one-price bar; drop a whole market-year when more than 25% of days open exactly at the previous close, or more than 25% open exactly at the same day's close, or the night carries under 3% of the variance; drop moves above 50%.

| Class | Bars | Dropped | To 1999 | 2000-2007 | 2008-2016 |
|---|---|---|---|---|---|
| 28 ETFs | 98,135 | 3,377 (3.4%) | 958 of 4,580 | 155 of 30,079 | 2,264 of 63,476 |
| 15 sector ETFs | 59,793 | 4 (0.0%) | 3 of 2,322 | 1 of 23,466 | 0 of 34,005 |
| 85 stocks | 556,905 | 127,443 (22.9%) | 124,677 of 260,938 (47.8%) | 2,759 of 131,657 | 7 of 164,310 |

130,824 of 714,833 bars dropped in all. In 1990-1995 about 29% of all stock opens equal the previous close and the rule drops about half of those stock-years; DIS, BA, CAT and KO are stale every year to 2001; EWJ is stale 1996-1999 and EWZ in 2000; BIL (2009-2016) and SHY (2012) are dropped because they barely move. SPY, QQQ and IWM lose no days. The rule catches the right years: in dropped stock-years of 1993-1999 the open was unchanged on 29.7% of mornings when SPY gapped 1% or more; in kept years 4.5%. The stock split before 2000 should not be trusted: with the threshold at 15% the "to 1999" stock panel changes from night +6.1 / day +5.0 bp to night +8.5 / day +1.8 bp. After 2000 the threshold makes no difference.

### 5. Pine and live trading

- **Rule 1 needs `process_orders_on_close = true`.** Without it TradingView fills at the next open and the backtest silently gives up the 16 to 18 bp night.
  - Live, the bar is not closed when the order has to go in. A market-on-close order must reach the exchange before its cut-off (roughly 5 to 10 minutes before the bell, depending on the exchange), so the signal is computed on a price that can still move. Use a margin (third fall of 0.25% or more) or accept some mismatches.
  - A TradingView alert set to "once per bar close" fires AFTER the closing auction. The order then fills after hours or at the next open and the night is lost. The alert has to be timed a few minutes before the close.
  - The closing auction gives one price to everyone and is the deepest moment of the day, fine for small size. A plain market order in the last minute pays the spread instead.
  - `process_orders_on_close` applies to every order in the script, exits included.
- **Rule 2 needs nothing special:** it blocks an entry at the next open.
- **Washout needs nothing special:** the default next-open fill is as good as the close, which is lucky because the signal needs nine sector closes and cannot be known early. In a script that already runs with `process_orders_on_close = true` the washout entry at the close costs nothing either.
- **Extended hours do not rescue overnight-only.** Pre-market and after-hours spreads are several times wider than the 3 bp assumed here, and the break-even is under 1 bp on SPY.

## How to rerun

    cd "research_notes/Quant ideas backtest" && mkdir -p data && YQ_END=20161231 node fetch.js data   # in this cloud container add NODE_USE_ENV_PROXY=1 in front
    cd "../Night and day" && ./run_all.sh                 # everything, under a minute, writes out/
    node run_locked.js 19940103 20061231                  # frozen rules on any range

`PLAN.md` was committed before the first price was loaded; its three dated amendments were each committed before the runs they describe. Declared in Amendment 2 but not all run: 36 neighbour settings were run, not 80.
