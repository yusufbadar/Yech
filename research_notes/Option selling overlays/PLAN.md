# Option selling overlays: plan, written before any data was downloaded or any test run (2026-12-31)

Question: for a small account that can trade options, did the standard income strategies (covered calls, cash-secured puts,
collars) beat simply holding the S&P 500, and is there a time to use them and a time not to?

State at the time of writing: no price or index data has been seen in this session. The first attempt to reach Yahoo was refused
by the network policy of this environment, so nothing below was shaped by a result.

## 1. Data (everything ends 2016-12-31; later rows are dropped in memory before anything is written to disk)

Source A, Yahoo chart endpoint, same method as `Quant ideas backtest/fetch.js` with `YQ_END=20161231`:
the standard 184 markets (needed for the `check.js` sanity figures and for the nine sector funds used by the washout signal), plus,
through `fetch_opt.js` in this folder (same method, extra symbols): `^SP500TR ^BXM ^PUT ^BXMD ^CLL ^PPUT ^VXO PBP`.
Source B, only for what Yahoo does not have or has for a shorter span: the publisher's free history files at
`cdn.cboe.com/api/global/us_indices/daily_prices/<NAME>_History.csv` for `BXM PUT BXMD CLL PPUT VIX VXO`.
Where both sources have a series, the longer one is used and the overlap is compared (largest difference printed).
`RESULTS.md` lists exactly which series were obtained, from where, first and last date and number of rows.

Series and what they are:
- `SPTR` S&P 500 total return index: "holding". If it starts later than the option indexes, comparisons with holding start where it starts;
  any earlier month (for example October 1987) is shown against the S&P 500 price index and flagged "no dividends".
- `BXM` buy-write (hold the index, sell a one-month at-the-money call every month).
- `BXMD` 30-delta buy-write (same, call about 30 delta out of the money).
- `PUT` put-write (T-bills plus a one-month at-the-money put sold every month).
- `CLL` collar (hold, buy a 5% out-of-the-money put, sell a 10% out-of-the-money call).
- `PPUT` protective put (hold, buy a 5% out-of-the-money put every month).
- `^IRX` 13-week T-bill yield = cash. `^VIX` (from 1990), `^VXO` (earlier years, only if obtained, always labelled).
- `PBP` a real buy-write fund tracking BXM (2008-2016), used only to measure a real-world cost gap.

## 2. Part A: each index against holding (10 tests)

Monthly returns from the last value of each calendar month. For each of the five indexes, against SPTR over the common history:
return per year, volatility, Sharpe over T-bills, worst drop and time to recover (daily values where the series is daily),
beta, alpha per year with its t (plain and Newey-West 3 lags), skew, worst month, and value of 10,000 at the end.
Periods: start-1999, 2000-2007, 2008-2016; decades (1980s part, 1990s, 2000s, 2010-2016); and the two halves below.
Same volatility, two ways: (a) the index scaled up or down to SPTR's volatility (borrowing at T-bill + 0.5% a year, scale fixed from
the whole sample, which is hindsight and is said so); (b) holding mixed with T-bills down to the index's volatility.
The two tests per index: mean monthly return minus SPTR (t), and alpha (t).

Halves: discovery = start to 2003-12, confirmation = 2004-01 to 2016-12.

Haircut (decided now): the indexes have no costs. Every month in which an option is traded is charged
0.05% (optimistic), **0.10% (base)** or 0.20% (double) of the account. Reasoning: half the bid-ask spread on a one-month option
premium of 1.5 to 2.5% of the index, commissions on one or two contracts, and slippage against the index's idealised fill.
Holding is charged nothing. The base haircut is also compared with the measured BXM-minus-PBP gap if PBP is obtained.
Taxes are not modelled (stated, not estimated).

Pass marks for "beat holding", judged after the base haircut:
- MORE MONEY: return per year above SPTR in both halves.
- BETTER FOR THE RISK: alpha positive in both halves and t of 3 or more on the whole history, and at SPTR's volatility a higher
  return per year than SPTR in both halves.
Both are reported for every index whatever they show. A higher Sharpe with a lower return is reported as "less money".

## 3. Part B: timing (24 main tests, 132 neighbour tests, 12 slope tests)

Unit of observation: one option cycle, from the close of the roll day (third Friday of the month, or the trading day before it if that
Friday is a holiday) to the close of the next roll day. One number per cycle. The signal is read at the close of the trading day
BEFORE the roll day.

Six targets per cycle:
- T1 `BXM - SPTR` (what selling the call added to holding)
- T2 `BXMD - SPTR`
- T3 `PUT - SPTR` (selling puts instead of holding)
- T4 `PUT - T-bill` (selling puts instead of sitting in cash)
- T5 hedged BXM: BXM excess return minus beta x SPTR excess return (beta from the discovery half only)
- T6 hedged PUT: same for PUT. T5 and T6 are "the option premium itself", without the market's direction.

Four main signals (settings fixed now):
- B1 VIX HIGH: VIX in the top third of its own previous 1260 trading days (at least 504 needed).
- B2 PREMIUM RICH: VIX minus realised volatility (21-day, close to close, annualised, in points) in the top third of that spread's
  own previous 1260 days.
- B3 AFTER A WASHOUT: at least one washout day (7 or more of the 9 SPDR sector funds closing in the bottom 20% of their day's range)
  in the 10 trading days ending the day before the roll. 1999 onward only.
- B4 VIX VERY LOW (step aside): VIX in the bottom tenth of its own previous 1260 days.

Test: mean of the target in signal-on cycles minus mean in signal-off cycles, Welch t, on the whole sample and on each half.
Halves: B1, B2, B4 discovery = first signal (about 1992) to 2003-12, confirmation = 2004-2016; B3 discovery 1999-2007, confirmation 2008-2016.

Neighbours (22 settings x 6 targets):
- B1: top 40% and top 25%; windows 756 and 2520 days; fixed VIX > 20; fixed VIX > 25.
- B2: realised volatility over 10 and 63 days; top 40% and top 25%; ratio VIX / realised instead of difference; fixed VIX > 1.25 x realised.
- B3: look-back 5 and 21 days; two or more washout days in 10; 6 of 9 sectors instead of 7.
- B4: bottom 5% and bottom 20%; windows 756 and 2520 days; fixed VIX < 12; fixed VIX < 14.

Slope tests (12): each target regressed on the VIX level and on the VIX-minus-realised spread at the decision time (t of the slope).

Pass mark for a timing signal: same sign in both halves, |t| of 3.5 or more on the whole sample (the bar for about two hundred
tests), neighbours agree in sign, and the luck check below is clearly beaten. A signal that passes is then shown as a tradable rule.

Luck check: every signal series is slid against the returns by 7, 19, 37, 61, 97 and 139 cycles (about 150 to 2,900 trading days,
wrapping round), and the whole set of main and neighbour tests is rerun. Reported: number of tests with |t| >= 2 and the same
sign in both halves, real against each slid run.

Tradable versions (shown for all four main signals whether they pass or not, because the owner asked "when to use them"):
- sell the call only when the signal says so (BXM in those cycles, SPTR otherwise), and the reverse for B4 (BXM except when VIX is very low);
- sell the put only when the signal says so (PUT in those cycles, otherwise T-bills; and otherwise SPTR).
For each: return per year, volatility, Sharpe, worst drop, share of cycles with an option sold, alpha against SPTR with t, result at the
same volatility as SPTR, base and double haircut (plus 0.03% per side, 0.06% at double, when a rule switches between T-bills and stock),
and ONE BAR LATE (every switch made at the close one trading day after the roll day).

Peek test: every signal is rebuilt on data cut off at 8 different dates; the values up to each cut must match exactly (zero mismatches).

## 4. Part C: simple model cross-check (4 model series, 8 timing cross-checks)

Each cycle, at the roll-day close, sell a one-month option on the S&P 500 priced with Black-Scholes, volatility = VIX / 100
(VXO before 1990 only if obtained, labelled), rate = T-bill yield, dividend yield = the trailing 252-day gap between SPTR and the price index.
Settled at the next roll-day close.
- M1 buy-write, at-the-money call. M2 buy-write, call 2% out of the money (premium reinvested in the index, as BXM does).
- M3 put-write, at-the-money put. M4 put-write, put 2% out of the money (cash and premium in T-bills, as PUT does).
Compared per cycle with BXM (M1), BXMD (M2) and PUT (M3, M4): correlation, mean difference per year, tracking error, and the same
period table. The B1 to B4 main signals are also applied to the model overlay returns M1 - SPTR and M3 - T-bill (8 cross-check tests).
Known weaknesses, to be stated with the result: one volatility for every strike (no skew: out-of-the-money calls are overpriced by
the model, out-of-the-money puts underpriced), VIX is not the at-the-money one-month volatility, closing prices instead of the real
settlement and sale prices, European index options (cash settled, no early exercise) while a small account uses SPY or XSP options
(SPY: early exercise, dividends, share delivery), no costs.

## 5. Part D: traps, always shown

- Haircut table for every index (0, 0.05, 0.10, 0.20% a month).
- October 1987 (if the series cover it), September 2008 to March 2009 month by month, and each index's worst month and worst day.
- Value of 10,000 at the end next to the Sharpe, so "smoother" is not mistaken for "more money".
- Each decade separately.
- Cost of the rallies: BXM, BXMD and PUT against SPTR in SPTR's best tenth of cycles, in its best five calendar years, and the
  largest 12-month shortfall.

## 6. Count of tests

Part A 10, Part B 24 main + 132 neighbours + 12 slopes, Part C 8: **186 tests**. Bar for anything called real: |t| >= 3.5
on the whole sample, same sign in both halves, luck check beaten. Anything added later is appended below with a date before it is run.

## 7. Hand-in

`RESULTS.md` in the START_HERE order, `run_all.sh` (one command reruns everything), `run_locked.sh FROM TO` (runs the frozen rules on a
date range; only the coordinator runs it past 2016). These are option rules, not Pine strategies: the results will say what a
TradingView indicator can still show (for example a "premium is rich / thin" label from VIX and realised volatility).

## 8. If the data cannot be had

If neither source is reachable, `RESULTS.md` says so in its first line, the code is handed in untested against real data and
marked as such, and no number is reported.

---

## Amendment 1 (2026-12-31, written after the data arrived and BEFORE any test or statistic was run on it)

What was seen so far: only the download log, the first and last date of each file, row counts per year, gaps, and the days on which the
two sources disagree. No return, average, t or comparison has been computed on real data. (The code was smoke-tested on made-up
random series in a scratch folder to find bugs; none of that is reported.)

What the sources actually gave (to 2016-12-30):
- Yahoo: `^SP500TR` from 1988-01-04, `^VIX` from 1990-01-02, `^IRX`, `^GSPC`, `^PUT` daily from 1996-08-02, `PBP` from 2007-12-27, the nine sector funds.
  Yahoo returned nothing up to 2016 for `^BXM ^BXMD ^CLL ^PPUT`, and `^VXO` does not exist there.
- Cboe history files (now served from `cdn-api.cboe.com`, which `cdn.cboe.com` redirects to): BXMD daily from 1986-06-20, PPUT daily from 1986-06-30,
  **BXM only from 2002-03-22**, **PUT daily only from 2007-01-03** (plus 7 stray single days 1991-2004), **CLL only from 2008-08-26**, VIX from 1990-01-02.
  The VXO file is refused (403). So: no VXO, no BXM before 2002, no PUT before 1996-08, no CLL before 2008-08. Nothing is filled from memory.
- The two sources disagree on 19 PUT days (mostly roll days; on 2015-08-21 Yahoo shows a rise on a day the market fell 3%) and 8 VIX days.

Changes forced by this, fixed now:
1. SOURCE RULE. The publisher's value is used wherever the publisher has one; Yahoo fills only the dates the publisher's file lacks
   (in practice: PUT 1996-08 to 2006-12). The 7 stray early PUT rows are isolated and unusable; the PUT history starts 1996-08-02.
   A series counts as daily from the first date after its last gap of more than 10 trading days (was 5; CLL has two gaps of 6-7 days).
2. PART A WINDOWS. A window common to all five indexes would start in 2008, so each index is compared with SPTR over ITS OWN overlap
   with SPTR (BXMD and PPUT from 1988, PUT from 1996-09, BXM from 2002-04, CLL from 2008-09), every table saying which months it covers.
   The period and decade tables show an index only where it has data. The volatility scale for "same volatility" comes from each index's own window.
3. HALVES. Fixed split dates do not work for the short histories. Per START_HERE ("the first half of whatever history you have"),
   every test, in Part A, B and C, is split at the MIDPOINT of its own usable sample (months or cycles in which everything it needs exists).
   For the full-history series this lands close to the planned 2003/2004 split. Short-history tests (BXM, CLL, and the washout signal)
   are flagged as weaker. Betas for the hedged targets come from the first half of the target's own sample.
4. MODEL AS A STAND-IN, LABELLED. Because the at-the-money indexes (BXM, PUT) do not reach the 1990s here, the Part C model series
   M1 (buy-write) and M3 (put-write) are also reported per period and per decade against SPTR, clearly marked MODEL, after showing how
   closely they track BXM and PUT on the years where both exist. Model figures are never used for a pass mark on the indexes.
   The model starts in 1990 (VIX); no VXO extension.
5. ROLL-DAY PRINTS. Because Yahoo's roll-day values for PUT can be wrong, the 24 main timing tests are also shown with every return
   measured one trading day later (same signals). This is a robustness column, not a new test.
6. 1987 is covered only by BXMD and PPUT (daily) and the S&P 500 price index (no dividends); SPTR, BXM, PUT, CLL and VIX do not reach it.

The list of signals, targets, settings, pass marks and the count of tests (186) are unchanged.

---

## Amendment 2 (2026-12-31, written AFTER the first full run; nothing here changes a test, a setting, a pass mark or the count)

The first run of all four parts has been seen. No signal or index passed. These changes are repairs and presentation only, made
after seeing results and therefore listed openly:

1. DATA ERROR IN THE PUBLISHER'S CLL FILE. On 2009-10-16 the Cboe CLL file falls 19.8% in one day (592.60 to 475.17) while the S&P 500
   fell 0.8%, and never comes back. A collar (index + bought put + sold call) cannot do that; it is a break in the file.
   Repair: that single day's change is set to zero (all earlier CLL values rescaled by one constant). CLL is reported BOTH repaired and
   as published, and is marked low-confidence. CLL fails either way.
   (Also noted, not repaired: BXMD shows -9.4% then +10.9% on 1986-10-16/17, a one-day print before the SPTR window that affects no monthly figure.)
2. TRADABLE TABLES (B-7). The first version only used cycles in which SPTR, BXM and PUT all exist (from 2002). Each rule is now run over
   its own longest sample (put rules from 1996-08, call rules on BXM from 2002) and the call rules are also shown with BXMD (from 1992),
   because BXM does not reach the 1990s. These are illustrations of the same 24 main tests, not new tests; none of the signals passed.
3. MODEL BIAS COLUMN (C-4). The VIX-priced model tracks the indexes month to month but runs several percent a year too high.
   C-4 gets a column that subtracts the overstatement measured on the years where model and index overlap, so the 1990s stand-in is not flattered.
4. PART D WINDOWS. The rally and calendar-year tables used the window common to all five indexes (2008 on). They now use each index's own
   history, with "n/a" where an index has no data.
5. `run_locked.sh` and `locked.js` are written now, with the scale factors and betas from the development data frozen inside them.
