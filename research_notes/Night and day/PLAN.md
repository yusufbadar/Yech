# Night and day: plan, written before any price was loaded (2026-12-31)

Question: on daily open/high/low/close bars, does WHEN you trade (at the close, at the next open, overnight only,
daytime only) change the result enough to matter after costs?

Nothing below has been run yet. At the time of writing the price source was not even reachable from this session.

## Data

- Daily bars from Yahoo through the shared `fetch.js` with `YQ_END=20161231`. Nothing after 2016-12-31 reaches the disk.
- Markets: the `etf` (28), `sector` (15) and `stock` (85) lists in `universe.js`. `^VIX` and `^IRX` (T-bill) as inputs only.
- Panels: EQETF = the 26 stock ETFs of the miner (11 index/country + 15 sector); OTHER = the 17 bond, commodity, property and
  currency ETFs; STOCK = the 85 stocks. STOCK is a list of today's survivors: it is only ever measured against its own normal.
- Adjusted prices: the shared loader multiplies each day's open, high, low and close by that same day's factor
  (adjusted close / close). So daytime (open to close) is untouched by dividends and the dividend lands in the overnight leg.
- Periods for the description (part 1): first bar to 1999, 2000-2007, 2008-2016.
- Periods for every test: DISCOVER 1994-01-03 to 2006-12-31, CONFIRM 2007-01-01 to 2016-12-31 (START_HERE section 3).

Definitions for market i and day t:
`night[t] = adjOpen[t] / adjClose[t-1] - 1`, `day[t] = adjClose[t] / adjOpen[t] - 1`, so `(1+night)(1+day) = 1 + close-to-close`.

## Part 4 first: unreliable opening prices (cleaning rule, fixed before looking)

A day is used only if it survives all of these. Counts dropped are reported per class and per period.

- D1 one-price bar: open = high = low = close, or volume 0, or the market did not trade that day or the day before.
- D2 bad year: for each market and calendar year (at least 20 bars), drop the whole year if any of
  (a) more than 25% of days have open equal to the previous close (unadjusted, relative difference under 1e-7),
  (b) more than 25% of days have open equal to the same day's close (this is what a missing open looks like after `fetch.js`),
  (c) the overnight share of variance, var(night) / (var(night) + var(day)), is under 3%.
- D3 wild value: |night| or |day| above 50%.
- Sensitivity: thresholds 15% and 40% in place of 25%, and the headline tables once more on 2000 onward only.
- A year-by-year table of the share of "open = previous close" days per class is printed so the reader can see the cliff.

Expected weakness, stated now: before 2001 US prices moved in 1/8 and 1/16 dollar steps, so some honest opens equal the
previous close. The rule will throw away some honest low-priced years. That costs data, not truth.

## Part 1: the split (description, no pass mark)

Per market and per panel (one equal-weight number per day), per period: mean night, mean day, mean close-to-close in
basis points (bp) a day, the t-value of each, the yearly equivalent, and the share of days used.

Dividend check:
1. Identity: `(1+night)(1+day)` equals the adjusted close-to-close return to 1e-9 on every used day.
2. Ex-dividend days found from a jump in the factor above 0.01%. For each class: number of ex-days, average dividend,
   average unadjusted night, average adjusted night, average night on ordinary days, and the t-value of
   (adjusted night on ex-days minus ordinary nights). Pass = adjusted ex-day nights are within 2 standard errors of
   ordinary nights or differ by less than a quarter of the average dividend; unadjusted ex-day nights are lower by about the dividend.
3. How much of each market's night return is dividends (night return with and without the factor).

## Part 2: which states widen the night-minus-day gap (69 tests)

State known at the close of day s. Outcome: the night that follows (close s to open s+1) and the day after it
(open s+1 to close s+1). Each leg is measured against that market's own average for the same leg in the same period
(like with like). `gap = excess night - excess day`. All markets in the state on a day are averaged into one number.
t-value over days. Needs at least 100 days in DISCOVER and 60 in CONFIRM.

"HIGH" / "LOW" = top / bottom 20% of the market's own previous 250 values (same as the miner).

Own-market states (10): 20-day volatility HIGH, LOW; previous day's return divided by 60-day volatility HIGH ("pop"),
LOW ("drop"); volume divided by its 20-day average HIGH ("surge"), LOW; 20-day return minus SPY's 20-day return LOW
("laggard"), HIGH ("leader"); close in the bottom 20% of the day's range, close in the top 20%.
Market-wide states (11): VIX HIGH, VIX LOW; Monday, Tuesday, Wednesday, Thursday, Friday close; one of the last 3 trading
days of the month; one of the first 3; washout (7 or more of the 9 SPDR sectors close in the bottom 20% of their range);
melt-up (7 or more in the top 20%).
Two pairs named in the brief (2): laggard AND pop; volatility HIGH AND pop.

23 states x 3 panels = 69 tests on `gap`. The two legs are printed next to each one (description).

Pass: |t| of 3.5 or more in DISCOVER, same sign and |t| of 2.5 or more in CONFIRM. Soft bar also counted: 3.0 and 2.0.
Luck check: the whole table again with the states slid in time by 317, 523, 811, 1009, 1361, 1777, 2053, 2399, 2711
and 2963 days (circular). Report real passes next to the 10 luck counts. Real must be above every luck run.
For any state that passes the soft bar: neighbours (10% and 30% cut-offs; range 10% and 30%; 6 and 8 sectors; last 1
and 5 days), one bar late (state from day s-1), DISCOVER cut to 2000-2006, and the peek test.

## Part 3a and 3b: when to enter and when to leave (120 statistics)

Two signals, both known at the close of day s:
- W "washout": 7 or more of the 9 SPDR sectors (XLF XLK XLE XLV XLI XLP XLY XLU XLB) close in the bottom 20% of their range.
- D3 "three down days in an uptrend": the market's close is lower than the previous close three days running and above its 200-day average.

Ten cases: W applied to SPY, QQQ, IWM, the EQETF panel and the STOCK panel; D3 on SPY, QQQ, IWM (each on itself) and on
every member of the EQETF and STOCK panels (averaged per day).

Event-time split: for each signal day the twelve half-days that follow, N1 D1 N2 D2 ... N6 D6 (N1 = close s to open s+1,
D1 = open s+1 to close s+1). Each is reported raw (nights net of the T-bill day rate) and as excess over the same
market's normal same leg. One number per day. 10 x 12 = 120 statistics.

How they answer the question:
- buy at the close instead of the next open gains N1. Buy at the next open instead of the next close gains D1.
- for a k-day exit (k = 1, 3, 5): selling at the open of day s+k+1 instead of the close of s+k gains N(k+1).
Key statistics: raw N1, D1, N2, N4, N6 for each case (50). Pass = |t| 3.5 in DISCOVER, same sign and 2.5 in CONFIRM;
soft bar 3.0 and 2.0. Same ten-slide luck check. The model cost is the same for every entry time, so "after costs" the
ranking equals the gross ranking; the size that matters is given next to one cost (3 bp ETF, 5 bp stock per side).
Decided now: if no key statistic passes, the answer to 3a and 3b is "no measurable difference; use the next open, where
the signal is fully known", and no timing rule is frozen.

Trade tables (description, to put it in money terms): SPY, QQQ, IWM for both signals; entry at close s / open s+1 /
close s+1; exit at close s+k or open s+k+1 for k = 1, 3, 5; a new signal while in a trade extends it. Per variant:
number of trades, net per trade, return a year, volatility, Sharpe, worst drop, share of time invested, alpha against
holding with t, at 1x and 2x cost, per period. 102 variants.
Cash rule for all of part 3: T-bill interest is earned on money that is in cash at the close (overnight). A daytime-only
position earns the full T-bill rate; an overnight-only position earns none.

## Part 3c: overnight only, daytime only, or just hold (6 strategies)

SPY, QQQ, IWM. Overnight only = buy every close, sell every next open. Daytime only = buy every open, sell every close.
Per period and at 0x, 1x and 2x cost (3 bp a side, two sides a day): return a year, volatility, Sharpe, worst drop,
alpha against holding with t. Break-even cost per side, found numerically: (i) the cost at which the strategy's yearly
return equals holding's, (ii) the cost at which its Sharpe equals holding's, (iii) the cost at which it only matches T-bills.
Pass ("beats holding") = at 1x cost, a higher yearly return than holding in both periods, or a higher Sharpe with alpha t of 2
or more in both periods. Anything else is a fail, whatever the gross numbers look like.

## Part 5: Pine notes

For any rule recommended: whether it needs `process_orders_on_close = true`, and the live risks. No tests.

## Checks on everything reported as passing

Peek test (`leak` from the shared engine, zero mismatches required), one bar late, neighbours, double cost.
A deliberately cheating signal is run through the peek test to prove the test bites.

## Count

69 (part 2) + 120 (part 3a/b) + 6 (part 3c) = 195 pass-or-fail statistics. With about two hundred looks the bar is
|t| 3.5 in DISCOVER and 2.5 in CONFIRM. Descriptive tables (part 1, legs, 102 trade variants) carry no pass mark.
Every statistic computed is written to `out/` and counted in `RESULTS.md`.

## Frozen-rule policy

At most 3 rules. A timing rule is frozen only if its key statistic passes the strict bar and beats every luck run.
`run_locked.js <from> <to>` will print exactly the frozen statistics for any date range, with no settings to edit.

## Amendment 1 (2026-12-31, after the part 4 / part 1 tables were first printed, before parts 2 and 3 were run)

Seen so far: only `out/p1_split.txt`. Three data-quality diagnostics are added. None is a pass-or-fail test and none
changes the cleaning rule or any setting above. They go in `p4_diag.js`.

1. Residual stale opens in the years the rule KEPT. An honest open rarely equals the previous close on a morning when the
   whole market gapped. For stock-years kept, by era (1993-1999, 2000-2001, 2002-2016): share of days with open = previous
   close on all days, and on days when SPY's own overnight move was 1% or more either way. The second number is an
   estimate of the share of stale opens that slipped through.
2. Noisy opens. An error in the opening price adds to the night and subtracts the same amount from the day, so it shows up
   as a negative correlation between a day's night and its own day. Average correlation per class and period.
3. Ex-dividend days of the sector ETFs fall on the same few days (index expiry Fridays), so their "adjusted minus
   ordinary" night is really a statement about a few dozen mornings. Control: on those same days, the excess night of the
   STOCK panel members that did NOT go ex that day, and of GLD and TLT. If those are equally high the dividend adjustment is fine.

## Amendment 2 (2026-12-31, after parts 2, 3a/b and 3c were run once; nothing below had been run when this was written)

Seen so far: `out/p2_states.txt`, `out/p3_timing.txt`, `out/p3c_overnight.txt`. What passed the strict bar: in part 2 the
STOCK states "20-day laggard" and "laggard AND pop"; in part 3 the raw first night (N1) after D3 on SPY and on the EQETF
panel, and raw D1, N2, N4, N6 after D3 on the STOCK panel. Additions, all in `p6_followup.js`:

1. Stricter reading for stocks. The plan judged part 3 key statistics on RAW returns. Raw returns on a survivor list are
   flattered (START_HERE, "survivors"), so STOCK-panel statistics are now judged on EXCESS over the stock's own normal
   leg. This can only remove passes. ETF statistics stay on raw, with the excess printed beside them.
2. The legs of part 2 as tests. The plan called the night leg and the day leg "description". Their t-values have been
   SEEN (some are large, e.g. "close near low" -> next night). They are now counted as 138 more statistics with the same
   bar (3.5 / 2.5) and the same ten-slide luck check, and labelled "declared after being seen" in the results.
3. Neighbours of the D3 entry result (N1 and D1, raw and excess; SPY, QQQ, IWM, EQETF panel): 2, 3, 4 and 5 down days;
   200-day average replaced by 150 and 250; no trend filter; BELOW the 200-day average; DISCOVER cut to 2000-2006.
   20 settings x 4 cases. These are robustness checks of one result, not new ideas; none can become a frozen rule.
4. Event-time profile (twelve half-days, excess) for the part 2 states that passed, to say when a buyer should act instead.
5. Money terms for the D3 entry result on SPY, QQQ, IWM: the same k = 3 trade entered at the close and at the next open,
   after 1x and 2x cost, per period, and the difference between them as a daily return series with its t-value.

Count after this amendment: 195 + 138 = 333 pass-or-fail statistics, plus 80 neighbour settings that carry no pass mark.
The bar stays at 3.5 / 2.5.

## Amendment 3 (2026-12-31, after `out/p6_followup.txt` was first printed; nothing below had been run when this was written)

Two stability checks on the two results that will be frozen (first night after D3 on index ETFs; STOCK "laggard AND pop").
No pass marks, no new ideas. Appended to `p6_followup.js` as follow-ups 6 and 7.

6. Can the D3 signal be known before the bell? A close-entry needs the order in a few minutes before the close, when
   "today is lower than yesterday" may still flip. Split D3 days by the size of the third day's fall: clear (0.25% or
   more) against marginal (under 0.25%), N1 raw and excess, SPY QQQ IWM and the EQETF panel. If the edge lives only in
   the marginal days it cannot be traded.
7. Four blocks: 1994-1999, 2000-2006, 2007-2011, 2012-2016 for (a) N1 after D3 on SPY, QQQ, IWM, EQETF panel and
   (b) the gap, night and day legs of STOCK "laggard AND pop". Normal legs are taken inside each block.

Frozen rules decided now, before follow-ups 6 and 7 are run: (1) D3 on index ETFs: enter at the close; (2) STOCK
"laggard AND pop": stay out of the next open. Everything else is reported but not frozen.
