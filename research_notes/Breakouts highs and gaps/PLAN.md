# Breakouts, new highs and gaps: plan

Written 2026-12-31, before any price was downloaded and before any test was run.

Question: do breakouts, new highs and opening gaps give a long-only trader a real edge on stocks and ETFs,
after costs and against the stock's own normal?

## 1. Data

- Source: `../Quant ideas backtest/fetch.js` with `YQ_END=20161231` (Yahoo daily bars, adjusted for dividends and splits),
  loaded through `yq.js` `load()` (read only). Nothing after 2016-12-31 reaches the disk or is used.
- Markets: the `stock` list (79 names, those with bars before 2017) and the `etf` list (36) of `universe.js`, tested as two
  separate groups. SPY is "the market".
- SURVIVORS: the stock list is companies that are big today. No raw return on it is reported as an edge.
- Periods. Part A (breakouts): discovery 1994-01-01 to 2006-12-31, confirmation 2007-01-01 to 2016-12-31.
  Part B (gaps) needs opening prices, which are unreliable before about 2000, so: discovery 2000-01-01 to 2007-12-31,
  confirmation 2008-01-01 to 2016-12-31.
- Bad opening prices. For every symbol and calendar year I count, on raw prices: days with open = close, days with
  open = previous close, days with high = low, days with zero volume. Starting rule: a symbol-year is "open unreliable" if
  open = close on more than 20% of days, or open = previous close on more than 30%, or high = low on more than 20%, or volume is
  zero on more than 20%. I will look at these COUNTS (no returns) once, may tighten the thresholds, and will append the final
  rule to this file before any return is computed. Unreliable symbol-years are dropped from every test that uses an open,
  a high or a low. Check S1 below covers those years using closes only.

## 2. How every signal is measured (same for all ideas)

- Daily pieces, like with like. A trade bought at an open is split into: entry day = open to close, later days = close to
  close. Each piece is compared with the same kind of piece: entry day against normal open-to-close days, later days against
  normal close-to-close days.
- Three yardsticks for each daily piece of stock i on day d:
  - N "own normal": minus stock i's average piece of the same kind over the same period (discovery or confirmation).
  - B "basket": minus the equal-weight average of the same kind of piece over the whole group (stocks or ETFs) on day d.
  - D "both": the stock's return over the basket, minus its own average return over the basket in that period.
  Raw returns are printed too, but only to work out costs.
- One number per day. All markets signalling on the same day are averaged into one number for that day. The effect is the
  average over signal days of the summed daily pieces over the hold (h days). Its standard error is computed by regrouping
  every piece onto the calendar day it happened on (z_d = sum over open trades of signal-day-weight x piece), so overlapping
  holds and clustered signal days do not inflate t. t = sum(z) / sqrt(sum(z^2)).
- A trade counts only if its whole hold lies inside the period.
- Entry timing. Part A signals are known at the close of day t: buy at the open of t+1, sell at the close of t+h.
  Gap signals are known at the open of day t: "same day" trades buy at that open and sell at that close;
  "after the gap" trades buy at the close of day t and sell at the close of t+h.
- Costs per side: ETFs 0.03%, stocks 0.05%. A round trip is twice that. Shown at double cost too.
- Market regime: SPY close above / not above its 200-day average at the signal. Every Part A base signal is shown inside
  and outside the uptrend (yardsticks B, D, and N against the stock's own normal in the same regime).

## 3. Ideas and settings (the whole list; nothing else will be run without a dated addition below)

Horizons for Part A: h = 1, 3, 5, 10, 20, 60 trading days.

A1. Base breakouts, signal on the first day the condition is true (true today, false yesterday):
  - C(L): close above the highest close of the previous L days, L = 20, 55, 100, 250.
  - H(L): close above the highest high of the previous L days, L = 20, 55, 100, 250.
  8 signals x 6 horizons = 48 tests per group.
A2. Nearness to the 52-week high: close / highest high of the last 250 days (today included). Every day is a signal for its
  bin: within 2% (>= 0.98), 2-10% below, 10-25% below, more than 25% below. 4 x 6 = 24 tests per group.
A3. First new high after a drought: C(250) with no C(250) condition day in the previous 63 or 126 days. 2 x 6 = 12 per group.
A4. Quality filters, each added alone to C(20), C(55), C(100), C(250). For each: result with the filter on, with it off, and
  the t of the difference (on minus off).
  - VOL: breakout-day volume >= 1.5 x its 50-day average (average ending the day before).
  - NR4 / NR7: the day before the breakout had the narrowest high-low range (as % of close) of the last 4 / 7 days.
  - TIGHT: (highest high - lowest low of the 10 days before) / (same over the 60 days before) <= 0.35. If, on counts only,
    this keeps fewer than 10% or more than 60% of breakouts, it is replaced by the discovery-period bottom-third cut-off
    and the change is appended here before returns are run.
  - MKT: SPY close above its 200-day average.
  - RS3 / RS6: the stock's 63 / 126-day return above SPY's.
  7 filters x 4 lookbacks x 6 horizons = 168 tests per group (the "on" result is the test; "off" and the difference explain it).
A5. Failed breakouts, for C(L), L = 20, 55, 100, 250. Level = highest close of the L days before the breakout day.
  - FAIL: a close below the level on one of the 3 days after the breakout. Signal on that day (first such day).
  - HELD: no close below the level in those 3 days. Signal at the close of the 3rd day.
  Expected: FAIL is a sell / stay-out signal (worse than normal). 4 x 2 x 6 = 48 tests per group.

Part A total: 300 tests per group, 600 for both groups.

B. Gaps. gap = open / previous close - 1 (adjusted prices). vol = standard deviation of the previous 20 daily
  close-to-close returns (ending the day before). size = gap / vol.
  Bins: up 0.5-1, 1-2, 2-3, 3+; down the same. (|size| < 0.5 is "no gap".)
  20-day trend: previous close above the close 20 days before it = up. "With" = gap in the trend's direction, "against" = opposite.
  High volume: gap-day volume >= 1.5 x its 50-day average; normal = below that. Volume is known only at the close, so the
  volume split is used ONLY for trades bought at the gap day's close.
B1. Same day, buy at the open, sell at the close: 8 bins x (all, with trend, against trend) = 24 tests per group.
B2. Gap fill the same day (up gap: low <= previous close; down gap: high >= previous close): share of gaps filled per bin.
  Descriptive only, no pass mark, not counted as tests.
B3. After the gap, buy at the gap day's close, hold h = 1, 2, 3, 5, 10 days:
  8 bins x (all, with trend, against trend, high volume, normal volume) x 5 horizons = 200 tests per group.

Part B total: 224 tests per group, 448 for both.

Checks that are not new ideas:
S1. Close-only rerun of A1 C(L) on all symbol-years 1994-2016 (buy at the close of the day after the signal), to cover the
  years whose opens were dropped.
S2. For anything that passes: neighbours (lookback x0.75 and x1.25, hold x0.5 and x1.5, thresholds one step either side,
  gap volatility window 60 instead of 20), one bar late (buy one bar after planned), double costs, peek test.

Planned count: 1,048 tests. The final count actually run is reported in RESULTS.md.

## 4. Luck check

The whole search (all 1,048 cells) is rerun 8 times with every signal slid forward in time by 251, 503, 757, 1009, 1511,
2003, 2503 and 3001 trading days (wrapping round inside 1994-2016, same slide for every market, so clustering is kept but
the link to returns is broken). Reported: number of winners in the real search against the number in each slid search,
and the spread of slid t-values (it should be about 1; if it is wider, the pass mark below is raised to match).

## 5. Pass marks (fixed now)

With about a thousand tests the bar is |t| of 4. A cell is a WINNER only if all hold:
1. Yardsticks N and B have the same sign as each other, in discovery and in confirmation.
2. |t| >= 2 in each period on both N and B.
3. Both periods pooled: |t| >= 4 on both N and B, and at least the 99.9th percentile of |t| over all slid cells.
4. The family (A1..A5, B1, B3) has clearly more winners in the real search than in any slid search.
5. BUY: effect on N minus a double-cost round trip is still positive. SELL: the avoided loss (minus effect on N) is larger
   than a double-cost round trip. STAY OUT (do not open a new position): no cost test, but N and B both negative as above.
6. One bar late keeps the sign and at least half the size. Neighbours keep the sign with pooled |t| >= 2.
7. Peek test (signal rebuilt on shortened data) shows zero mismatches.
A softer count (same signs, |t| >= 1.5 in each period, pooled |t| >= 3 on N and B) is reported for the luck comparison only.

Anything that passes is then run as a tradeable rule with `yq.run` (decide at close, trade next open, costs, T-bill cash)
and reported against holding: return per year, volatility, Sharpe, worst drop, share of time invested, alpha and its t,
and the return at the same risk as holding. At most 3 rules are frozen. If nothing passes, that is the result.

## 6. What will not be done

No look at any US price after 2016-12-31. No orders, no keys. No files outside this folder. No price files in git.

## Addition 1, 2026-12-31, after downloading and running `quality.js` (counts only), before any return was computed

- Group correction. The shared `universe.js` is not the list I assumed above. The stock group is its `stock` list (84 names,
  79 with bars before 2017). The ETF group is its `etf` list plus its `sector` list (43 funds: index, country, bond,
  commodity, currency and sector ETFs). Test counts per group are unchanged.
- Bad opens, final rule.
  1. Symbol-year rule kept as written: a symbol-year is "open unreliable" if open = close on more than 20% of days,
     or open = previous close on more than 30%, or high = low on more than 20%, or zero volume on more than 20%.
     (This removes the obvious placeholders: for example KO, DIS, BA, CAT with open = previous close on 62-71% of days in 2000,
     and BIL, which barely moves.)
  2. New day rule. The counts show open = previous close on 10-17% of days for NYSE-listed names in 2001-2006, against 0-3%
     for Nasdaq names in the same years and about 2% for everybody from 2008. Many of those opens are therefore placeholders.
     So any day whose raw open equals the raw previous close exactly is treated as "open not observed": it cannot be a gap,
     a trade that would be bought at that open is dropped, and the day's open-to-close piece is left out of the stock's
     normal and out of the basket. This uses only what is visible at the open, so it cannot peek.
  Before 1997 ticks were 1/8 dollar and exact ties are common for honest reasons (20-30% of days), so the day rule thins the
  1994-1996 sample; check S1 (closes only) covers those years.
- Days needed before a signal can fire: 250 bars of history for every signal (so all signals have the same start per symbol).

## Addition 2, 2026-12-31, after the first full run of `search.js` (planned cells and luck check only)

Recorded honestly, in the order things happened:
- One setting was in the code of the first run but missing from the plan text: a signal day counts only if at least 5 group
  members have a valid return that day (so the basket yardstick exists). It mainly removes ETF signals before about 2000.
- The first run produced no winner in Part A and 7 winner cells in Part B, in three clusters:
  K1 stocks, small down-gaps (0.5 to 2 volatilities), bought at the open and sold at the close;
  K2 stocks, down-gaps of 3 volatilities or more, the day after (from that close);
  K3 ETFs, up-gaps of 3 volatilities or more, open to close.
  For these three clusters only, the section S2 checks are run, plus these additions decided now, before running them:
  a. Sub-periods: each half split in two (2000-2003, 2004-2007, 2008-2012, 2013-2016) to see whether the effect is fading.
  b. How concentrated: share of the effect coming from the 10 biggest signal days, and from each calendar year.
  c. A tradeable version with my own daily simulator (needed because K1 trades at the open of the signal day and K2 at the
     close of the signal day, which `yq.run` cannot do). The simulator is checked against `yq.run` on a next-open version
     of K2 (they must agree). Costs and T-bill cash as in `yq.run`.
  d. For K1 the "one bar late" test cannot be run inside the day on daily bars. The nearest thing, buying at that day's close,
     is cell B3 and is reported as the late version. If K1 depends on the opening print it will be reported as
     "not shown to be tradeable", whatever its t.
- No new signal ideas are added. Cells counted so far: 1,048. The S2 checks are counted separately in RESULTS.md.
