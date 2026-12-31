# Leveraged funds: plan, written before any price was downloaded or any test run (2026-12-31)

Question: under what conditions, if any, did 2x or 3x daily leverage beat plain holding at equal risk, and what rule keeps a
trader out of the periods that destroy leveraged funds?

Nothing below has been run yet. Anything added later is appended at the bottom with a date, before it is run.

## 1. Data (all bars after 2016-12-31 stay off the disk: `YQ_END=20161231`)

Source: Yahoo public chart endpoint, same method as `Quant ideas backtest/fetch.js` (my copy `fetch_extra.js` only changes the
symbol list). Extra symbols: `^SP500TR ^XNDX ^IXIC ^SOX SOXX SSO QLD UPRO TQQQ SOXL UWM TNA`.

One extra source, for history before 1980 only: Ken French's data library, file "Fama/French 3 Factors [Daily]"
(US total market return including dividends and the 1-month T-bill rate, daily from July 1926). The file is filtered to
2016-12-31 in memory before anything is written. If it cannot be reached, the 1926-1979 part is reported as "not run".

Total-return series for the 1x funds (fixed splice dates, written here before seeing the data):

| Name | Series | Notes |
|---|---|---|
| SPX | `VFINX` adjusted to 1987-12-31, then `^SP500TR` | if `^SP500TR` is missing: `VFINX` throughout |
| NDX | `^NDX` (price only) to 1999-03-10, then `QQQ` adjusted | dividends missing before 1999; the size of the gap is measured on 1999-2016. If `^XNDX` exists it is used only as a cross-check |
| R2K | `NAESX` adjusted to 2000-05-26, then `IWM` adjusted | `^RUT` (price only) is the cross-check; for any calendar year from 1988 where daily correlation of NAESX with `^RUT` is under 0.95, `^RUT` replaces NAESX and dividends are missing for that year |
| SOX | `^SOX` (price only) to 2001-07-12, then `SOXX` adjusted | dividends missing before 2001; gap measured on 2001-2016 |
| MKT | French total market, 1926-07 to 2016-12 | financing uses French's T-bill rate; all others use `^IRX` |

Every splice is by daily return, on fixed dates, so nothing in it looks ahead. Any day with a move over 30% in a 1x series is
printed and checked by hand against the neighbouring series before use (a bad tick would create a fake wipe-out).

## 2. The fund model (fixed by the brief, not tuned)

Daily return of an L-times fund = L x index return - (L-1) x (T-bill + 0.5%)/252 - 0.95%/252.
T-bill per day = `^IRX`/100/252, the same convention as `yq.js`. The 1x fund is the series itself with no extra fee.
WIPE-OUT: the daily return is floored at -100%. Once a fund hits zero it stays at zero for good (the investor loses everything,
never more). Where a daily low exists, the fund is also declared dead if L x (low/previous close - 1) <= -100%.
For every index I print the ten worst days and how far each was from the wipe-out line (-33.3% for 3x, -50% for 2x).

Constant leverage f that is not 1, 2 or 3 (needed for "same volatility" and Kelly): daily return
f x index return - max(f-1,0) x (T-bill+0.5%)/252 + max(1-f,0) x T-bill/252 - 0.95% x clamp(f-1,0,1)/252.
That is a daily-rebalanced mix of cash/1x/2x/3x funds with rebalancing trades ignored (in favour of the benchmark).

## 3. Validation against the real funds (task 1)

SSO, UPRO against SPX; QLD, TQQQ against NDX; SOXL against SOX (and against 3x `^SOX` price-only); UWM, TNA against R2K.
From each fund's first bar to 2016-12-30: correlation of daily returns, daily tracking error (standard deviation of the daily
difference), 21-day tracking error, drift per year (real growth rate minus synthetic), drift by calendar year, and the financing
spread that would have made the drift zero.
PASS MARK: correlation at least 0.99 and |drift| at most 1.0% a year for 2x, 1.5% a year for 3x. If a fund type fails, every
headline for that type is shown with the measured bias next to it.

## 4. Decay and the two crashes (task 2). Descriptive, no pass mark

- Non-overlapping 21-day and 252-day windows: 3x fund return minus 3 times the index return, grouped by the window's realised
  volatility (under 10%, 10-15, 15-20, 20-30, 30-40, over 40% a year). Split into the compounding part (zero-cost 3x) and the
  cost part (financing + fee). Same for 2x.
- Full drawdown tables for 1x, 2x, 3x on every index: peak date, trough date, depth, date the old peak was regained (or how far
  below it the fund still was on 2016-12-30). 2000-2002 and 2007-2009 shown in full, plus 1987, and on MKT 1929-32 and 1973-74.
- Share of rolling 1-, 5- and 10-year windows (monthly starts) in which 2x / 3x ended ahead of 1x, and ended down more than 50%.
- Growth by state: for the four states (above/below 200-day average) x (calm/volatile, defined in section 5): share of days,
  mean excess return, volatility, and the growth rate of 1x, 2x, 3x in that state. This is the direct answer to "under what conditions".

## 5. Rules (task 3)

Signals come from the 1x total-return series P of the same index, using closes only:
- U = P above its 200-day simple average.
- C = 20-day volatility (standard deviation of the last 20 daily returns) below its own median over the last 1260 trading days
  (window grows from 252 to 1260 at the start of a series; this can be coded in Pine with `ta.percentile_nearest_rank`).
- WASH = washout day exactly as in `Quant ideas backtest/fam/mine.js`: at least 7 of the 9 sector SPDRs
  (XLF XLK XLE XLV XLI XLP XLY XLU XLB) close in the bottom 20% of their day's range.

| Code | Position decided at the close |
|---|---|
| H2, H3 | always hold the 2x / 3x fund (reference, not a rule) |
| T3c, T2c | U: 3x (2x) fund; otherwise cash |
| T3h, T2h | U: 3x (2x) fund; otherwise the 1x fund |
| V3c, V2c | C: 3x (2x); otherwise cash |
| V3h, V2h | C: 3x (2x); otherwise 1x |
| B3c, B2c | U and C: 3x (2x); otherwise cash |
| B3h, B2h | U and C: 3x (2x); otherwise 1x |
| STEP3 | U and C: 3x. U, not C: 2x. C, not U: 1x. Neither: cash |
| STEP2 | U and C: 2x. U, not C: 1x. C, not U: 1x. Neither: cash |
| W3, W2 | hold 1x; hold the 3x (2x) fund instead for the 3 trading days after a washout day |
| KLAG | constant leverage for each calendar decade = the best constant leverage (grid 0 to 3 by 0.25) of the decade before; 1x in the first decade |

That is 17 rules + 2 references. Kelly table (descriptive): for each index and decade, growth at constant leverage 0 to 5 by 0.25
and the best one.

Timing. Signals use data to the close of day t. PRIMARY: the switch is traded at the close of day t+1 (the `yq.js` convention
for one-price-a-day series; it is the cautious choice and is the only one possible on the pre-ETF history). Also shown: same
close (E0, optimistic) and close of t+2 (E2, one more bar late).
Washout rules need the open: they are run on ETF-built funds (SPY, QQQ, IWM, SOXX opens; from 1998-12-22 when the sector SPDRs
start) with PRIMARY = buy at the open of t+1, back to 1x at the open of t+4 (the `overlay` convention in `fam/mine.js`); also
shown: same close, and one bar late (open of t+2).
Costs: 0.03% per side on the amount traded. Switching between two funds is two sides (sell all, buy all); to or from cash is one.
Every table also at double cost.

## 6. How each rule is judged

Periods: DISCOVERY = first scored day to 2006-12-31. CONFIRMATION = 2007-01-01 to 2016-12-31. For MKT also OLD = 1927 to 1979.
All rules on an index are scored on the same days (from 272 trading days after the series starts).

Benchmarks, per period: (a) hold the 1x fund; (b) the 1x fund at constant leverage k chosen so that its volatility over that
period equals the rule's (the section 2 formula; k is matched after the fact, which favours the benchmark a little).

Numbers per rule, index and period: return per year, volatility, Sharpe, worst drop, share of days in 3x/2x/1x/cash, switches a
year; against (a): alpha per year and its t-value (regression of excess returns on 1x excess returns); against (b): difference in
return per year and the paired t-value of the daily differences ("t_eq"). The headline is POOL: one number per day = the average
over SPX, NDX, R2K, SOX (those alive that day) of rule minus benchmark (b).

Expected count: 17 rules x (4 indexes + POOL + MKT) x 2-3 periods, plus roughly 150 neighbour settings: a few hundred t-values.
So the bar is |t| 3.5.

PASS, all of:
1. POOL t_eq at least 3.5 in DISCOVERY, and the same sign with t_eq at least 2.0 in CONFIRMATION.
2. Same sign in CONFIRMATION with 2007-10-01 to 2009-03-31 removed (so it is not only "missed 2008"), and in DISCOVERY with
   2000-03-01 to 2002-12-31 removed. MKT OLD period same sign.
3. LUCK: the whole scoreboard is rerun 20 times with every position series slid in time (by 250, 500, 750, 1000, 1250, 1500,
   1750, 2000, 2500, 3000 trading days, forwards and backwards, wrapping round). The count of real passes of mark 1, and of the
   softer mark (t_eq 2.0 and 1.0), must be clearly above the slid counts.
4. Still the same sign at double cost and one bar late (E2), in both periods.
5. Neighbours all the same sign in both periods: average length 100, 150, 175, 200, 225, 250, 300; volatility window 10, 15, 20,
   25, 30, 40, 60; median look-back 504, 1260, 2520, all history; calm threshold at the 40th, 50th, 60th percentile; washout
   hold 2, 3, 4, 5 days and 6, 7, 8 sectors.
6. Peek test: every signal rebuilt on data cut short at 8 dates; mismatches must be zero.
t_eq between 2 and 3.5 with marks 2-6 met is reported as "suggestive, not proven". Anything else is a FAIL.

"Keeps you out of the destroying periods" is a separate, weaker claim and will be labelled as such: the rule's worst drop must be
shallower than benchmark (b)'s in both periods, and I count in how many separate bear markets (1987, 2000-02, 2007-09; on MKT
also 1929-32, 1937-38, 1973-74) the rule lost less than (b). A handful of events is a handful of events, and I will say so.

Survivors: no single stocks are used, but the indexes themselves are picked with hindsight (US, Nasdaq and semiconductors are the
winners of the period). RESULTS.md will say so.

## 7. Frozen rules and `run_locked`

At most three, always at the primary settings above (200 days, 20 days, 1260 days, 7 of 9 sectors, 3 days), never at the
best-scoring neighbour. Which three families are frozen is decided by the POOL results; each carries its PASS / suggestive / FAIL
label. `run_locked.js FROM TO` runs them (1) on the synthetic funds and (2) on the real funds (SPY/SSO/UPRO, QQQ/QLD/TQQQ,
IWM/UWM/TNA, SOXX/SOXL) through `yq.run` (decide at the close, trade at the next open, ETF costs), for any date range.

## 8. Not doing

No single stocks, no options, no shorting, no inverse funds, no intraday data, no parameter search beyond the neighbour lists above.
