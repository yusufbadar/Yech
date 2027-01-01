# Published edges replication: plan

Written 2026-12-31, BEFORE any price was downloaded and before any test was run.
(At the time of writing the price source was still blocked in this environment, so not one bar had been seen.)

## Question

Which famous published trading edges still held up AFTER they were published, on our data to 2016-12-31,
in a form a long-only retail trader could use?

This is a replication, not a search. Each effect is tested once, with the setting from its publication. Nothing is tuned.

## Hard rules followed

- No bar after 2016-12-31 is downloaded (`YQ_END=20161231`). I do not look up, and do not use, how any effect did after 2016.
- Only files in this folder are written. The shared engine `../Quant ideas backtest/yq.js` is read, never edited
  (I do not call its `logTrial`, because that writes into the shared folder; my trial count is in `RESULTS.md`).
- Price files go to `data/` in this folder, which git ignores.
- Every number in `RESULTS.md` is printed by `run_all.sh`.

## Data

- Source: Yahoo daily bars through the shared `fetch.js`, adjusted for dividends and splits, markets from `universe.js`.
- Engine: `lib.js` in this folder is a line-for-line port of `yq.run` (weights decided at the close of day t, traded at the
  open of t+1, or at the close of t+1 in "close" mode; costs; idle cash earns the 13-week T-bill rate). The only change is the
  calendar start: `yq.js` starts in 1980, mine starts on 1953-01-02 so that effects published in the 1970s and 1980s have a
  before-publication window. `run_all.sh` asserts that my engine and `yq.run` give identical daily returns from 1980 on, and
  reprints the `check.js` sanity figure (SPY held 2003-2016).
- Long index series: `^GSPC` daily closes from 1953 (Saturday sessions ended in 1952). It has no dividends and, before 1993,
  nothing tradable stood behind it. It is used for calendar and trend rules because the publications used it or the Dow.
  The T-bill rate (`^IRX`) starts in 1960 on Yahoo; before that idle cash earns 0 (stated, not hidden).
- Costs per side: 0.03% for index, ETF and fund rules (the cost of SPY today), 0.05% for stocks. Double cost is also shown.
  Before-publication numbers therefore mean "the effect on paper at today's ETF cost"; real costs then were far higher.

## How every effect is measured (identical for all 30)

1. **Windows.** Publication year P. BEFORE = first usable bar to 31 Dec of P-1. AFTER = 1 Jan of P+1 to 2016-12-31.
   The publication year itself is left out of both. The headline is AFTER.
2. **The comparison: the same market at the same exposure.** The rule's daily return (after costs, cash interest included)
   minus the daily return of simply holding the same market(s) at the rule's own average weight over that window, rest in cash.
   Example: a rule that is in the S&P 500 19% of the time is compared with holding 19% S&P 500 and 81% T-bills.
   For rules that switch between several markets, each market is held at the rule's average weight in it.
   For stock-picking rules the comparison is the equal-weighted average of the same stocks that were eligible for ranking
   (the list's own average), because our stock list is today's survivors.
   Two declared exceptions: #18 size is small caps against large caps (different market by definition), and #10 overnight is
   close-to-open against half of close-to-close (the null is that the two parts of the day earn the same).
3. **The number.** "Edge" = mean of that daily difference x 252, in % of the account per year, and its t-value
   (mean / standard deviation x square root of days; one number per day, however many stocks signal).
   Shown gross (no costs), net (normal costs) and at double costs.
4. **Decay** = 100 x (1 - gross edge AFTER / gross edge BEFORE). Only given when the BEFORE window has at least 5 years and
   a positive gross edge; otherwise "n/a". Gross is used so that decay describes the effect itself, not the cost.
5. **Also printed for every effect and window:** return per year, volatility, Sharpe, worst drop, share of time invested,
   turnover, the same for the comparison, alpha against the comparison with its t-value, the result one bar late
   (all weights shifted one day later), the two halves of the AFTER window, and 2007-2016 on its own.
6. **Execution.**
   - Rules that depend only on dates (calendar, Fed meetings) are known in advance, so they trade at the close before the
     session: close-to-close returns, compared with close-to-close holding. Like with like.
   - Rules that depend on a price at the close of day t buy at the OPEN of t+1 (engine default). For index-only history
     (no opens before 1993) and for funds they trade at the CLOSE of t+1.
   - For the daily pullback rules (#3, #19-#22) the publications assume buying at the very close that gives the signal. That
     needs an order in the last minutes and counts as a peek by this project's rules, so it is printed only as a labelled
     diagnostic ("same close"), never as the headline.
7. **Peek test.** Every price-based signal is rebuilt on data cut short at 8 points; mismatches must be zero.
8. **Luck check.** The whole scoreboard is re-run 5 times with every rule's weights slid later in time by
   307, 683, 1061, 1438 and 1817 trading days (not multiples of a week, a month or a year). The number of ALIVE verdicts
   in the slid runs (per run) is reported next to the real count.
9. **Neighbours.** For reporting only, never for choosing: the settings listed in the last column of the table are run and
   printed for every effect. The frozen rules keep the published setting whatever the neighbours show.

## Pass marks (fixed now)

Verdict on the AFTER window, after costs:

- **TOO FEW YEARS**: the AFTER window is shorter than 7 calendar years (published 2010 or later). Numbers are shown, no verdict.
- **ALIVE**: net edge > 0 with t >= 2.0, AND net edge still > 0 at double costs, AND net edge > 0 in each half of the AFTER window.
  Marked "strong" if t >= 3.0, otherwise "moderate".
- **DEAD**: net edge <= 0. Marked "(costs)" if the gross edge has t >= 2.0, i.e. the effect exists on paper and costs eat it.
- **FADED**: everything else (positive after costs, but not distinguishable from zero or not stable).

For #27 low volatility and #28 lottery the published claim is about risk-adjusted return, so the verdict uses the alpha
against the list average (and its t) in place of the raw difference; both are printed.

Honesty about the bar: 30 effects each get one one-sided test. At t >= 2.0 about 0.7 of 30 dead effects would pass by luck
alone (2.3% each), fewer after the double-cost and two-halves conditions. So one or two ALIVE verdicts near t = 2 would mean
little. START_HERE asks |t| >= 3 for a handful of tests; only "ALIVE strong" meets that.

**Frozen rules (at most 3):** only ALIVE effects, at most one per family, index-level before stock-list ones, also positive
after costs in 2007-2016. If fewer than three qualify, fewer are frozen. Zero is an allowed answer.

**Weaker evidence label:** every stock-list effect (#23-#30) is measured on survivors and is labelled weaker than the
index-level ones, whatever its t-value.

## Number of tests

30 effects x 1 published setting = 30 verdict tests. Plus 62 neighbour settings (reporting only), 5 x 30 luck-check runs
and 7 robustness lines on tradable ETFs (listed below). Nothing else will be run without a dated addition to this file.

## The 30 effects

All citations are from memory. "unverified" marks a detail I am not sure of; I have not looked anything up.
"Quintile" replaces the original decile wherever our list (about 70 stocks) would leave fewer than 10 names; that is a
forced change, applied the same way everywhere, not a tuned one.

### Family A: day of the week (index level)

| # | Effect | Publication | Original claim | Exact long-only translation | Market, mode | Neighbours (report only) |
|---|---|---|---|---|---|---|
| 1 | Weekend (Monday) effect | French, "Stock returns and the weekend effect", J. Financial Economics 1980 | S&P composite 1953-1977: Monday (Friday close to Monday close) loses on average; the other days gain | STAY OUT on Mondays: hold the index every session except those that fall on a Monday (sell at Friday's close, buy back at Monday's close) | ^GSPC 1953+, date rule, close-to-close | out on Tuesdays instead; out on Fridays instead |
| 2 | Friday strength | Cross, "The behavior of stock prices on Fridays and Mondays", Financial Analysts Journal 1973 | S&P 1953-1970: Fridays rise far more often than Mondays | BUY Thursday's close, sell Friday's close, every week | ^GSPC 1953+, date rule | Wednesday only; Thursday only |
| 3 | Turnaround Tuesday | Trading folklore; no single academic source I can cite (unverified). Treated as known before our SPY data begins, so all data counts as AFTER | After a down Monday the market tends to bounce on Tuesday | If SPY closes lower on a Monday than at the previous close, BUY at Tuesday's open and sell at Wednesday's open | SPY 1993+, next open | Monday down more than 1%; any weekday after a down day |

### Family B: turn of the month and holidays (index level)

| # | Effect | Publication | Original claim | Exact long-only translation | Market, mode | Neighbours |
|---|---|---|---|---|---|---|
| 4 | Turn of the month | Lakonishok and Smidt, "Are seasonal anomalies real? A ninety-year perspective", Review of Financial Studies 1988 (after Ariel, "A monthly effect in stock returns", JFE 1987) | Dow 1897-1986: the last trading day of the month and the first three of the next earn about all of the month's price gain | BUY at the close of the second-to-last trading day of the month, sell at the close of the third trading day of the new month (4 sessions) | ^GSPC 1953+, date rule | days -1..+2; days -2..+3; days -1..+4 |
| 5 | Pre-holiday | Ariel, "High stock returns before holidays", J. Finance 1990 | 1963-1982: the trading day before each of 8 holidays (New Year, Presidents' Day, Good Friday, Memorial Day, 4 July, Labor Day, Thanksgiving, Christmas) earns 9 to 14 times a normal day | BUY at the close two sessions before the holiday closure, sell at the close of the last session before it (1 session, 8 times a year). A holiday counts only if the exchange was really closed on that weekday | ^GSPC 1953+, date rule | the two sessions before; the session after the holiday |

### Family C: seasons (index level)

| # | Effect | Publication | Original claim | Exact long-only translation | Market, mode | Neighbours |
|---|---|---|---|---|---|---|
| 6 | Sell in May (Halloween) | Bouman and Jacobsen, "The Halloween indicator, 'Sell in May and go away': another puzzle", American Economic Review 2002 | 36 of 37 countries: November-April returns far above May-October | Hold the index in sessions dated November to April, cash May to October | ^GSPC 1953+, date rule | October-April; November-May; December-April |
| 7 | January effect (small caps) | Keim, "Size-related anomalies and stock return seasonality", JFE 1983 (after Rozeff and Kinney, JFE 1976) | Small firms' extra return is concentrated in January, much of it in the first trading days | Hold a small-cap fund in sessions dated January, cash the rest of the year. Diagnostic: small caps minus large caps in January | NAESX (fund, from 1980; actively managed until about 1989, unverified), date rule. Almost no BEFORE data | first 5 sessions of January; 15 December to 31 January |
| 8 | January barometer | Yale Hirsch, Stock Trader's Almanac, 1972 (year unverified) | "As January goes, so goes the year" | If the index rose in January, hold it from February to December; otherwise cash until the next January. Never invested in January itself | ^GSPC 1953+, close of t+1 | first 5 sessions of January as the signal; hold only February-April |

### Family D: Fed meetings

| # | Effect | Publication | Original claim | Exact long-only translation | Market, mode | Neighbours |
|---|---|---|---|---|---|---|
| 9 | Pre-FOMC drift | Lucca and Moench, "The pre-FOMC announcement drift", J. Finance 2015 (NY Fed staff report 2011) | 1994-2011: the S&P 500 gains about 0.5% in the 24 hours before scheduled Fed announcements, about 0.3% close to close on the day | BUY at the close before each scheduled statement day, sell at that day's close. Dates from `fam/fomc_dates.json` | SPY 1994+, date rule. Expect TOO FEW YEARS | the two sessions ending on the statement day; the day after |

### Family E: overnight

| # | Effect | Publication | Original claim | Exact long-only translation | Market, mode | Neighbours |
|---|---|---|---|---|---|---|
| 10 | Overnight against daytime | Cooper, Cliff and Gulen, "Return differences between trading and non-trading hours: like night and day", working paper 2008 (journal publication unverified) | The whole US equity premium is earned between the close and the next open; open-to-close earns nothing | BUY at every close, sell at every next open. Compared with half of buy-and-hold | SPY 1993+, own evaluator (two trades a day) | QQQ; IWM |

### Family F: trend on indexes and asset classes (index level)

| # | Effect | Publication | Original claim | Exact long-only translation | Market, mode | Neighbours |
|---|---|---|---|---|---|---|
| 11 | 200-day moving average | Brock, Lakonishok and LeBaron, "Simple technical trading rules and the stochastic properties of stock returns", J. Finance 1992 | Dow 1897-1986: days when price is above its 200-day average earn much more than days below | Hold the index when its close is above its 200-day average, else cash (their "1-200" rule, no band). ^GSPC stands in for the Dow, which Yahoo only has from 1992 | ^GSPC 1953+, close of t+1 | 150 days; 250 days |
| 12 | 10-month average on 5 asset classes | Faber, "A quantitative approach to tactical asset allocation", J. Wealth Management 2007 | 1973-2005: holding each of US stocks, foreign stocks, bonds, property and commodities only above its 10-month average gives stock-like return with bond-like risk | Five equal slots. At each month end a slot is invested if the fund's close is above the average of its last 10 month-end closes, else cash. A fund joins when it has 10 months of history; slots are 1/(funds live) | VFINX, VTRIX, VFITX, VGSIX, PCRIX (funds, close of t+1). Starts when 3 are live | 8 months; 12 months |
| 13 | Bond trend | Faber 2007, bond leg on its own | as #12 | Hold long Treasuries when above the 10-month average, else cash | VUSTX (fund, 1986+) | 8; 12 months |
| 14 | Gold trend | Faber's rule applied to gold. Not in the paper (its commodity leg is the GSCI index); included because the brief asks for it. Split at 2007 | as #12 | Hold gold when above the 10-month average, else cash | GC=F front gold future as a stand-in for holding gold (not roll-adjusted; 2000+), close of t+1, cost 0.03%. BEFORE window is short | 8; 12 months |
| 15 | Time-series momentum | Moskowitz, Ooi and Pedersen, "Time series momentum", JFE 2012 | 58 futures 1985-2009: an asset's own past 12-month excess return predicts its next month | Same five slots as #12; a slot is invested if the fund's 252-day return beat T-bills over the same 252 days, else cash. No volatility scaling, no shorts | same funds as #12. Expect TOO FEW YEARS | 6 months; 9 months |
| 16 | Dual momentum | Antonacci, "Dual Momentum Investing", 2014 (working papers from about 2012) | Hold US or foreign stocks, whichever did better over 12 months, but only if US stocks beat T-bills; otherwise bonds | Monthly: if VFINX's 252-day return beat T-bills, hold whichever of VFINX and VGTSX has the higher 252-day return; otherwise hold VFITX (stand-in for aggregate bonds) | VFINX, VGTSX, VFITX. Expect TOO FEW YEARS | 6 months; 9 months |

### Family G: relative momentum

| # | Effect | Publication | Original claim | Exact long-only translation | Market, mode | Neighbours |
|---|---|---|---|---|---|---|
| 17 | Sector momentum | Moskowitz and Grinblatt, "Do industries explain momentum?", J. Finance 1999 | Buying the 3 best of 20 industries by 6-month return and holding 6 months beats the 3 worst | Each month end pick the 3 best of 9 SPDR sectors by 126-day return; hold 6 months (average of the last six monthly picks) | XLF XLK XLE XLV XLI XLP XLY XLU XLB, next open, against all 9 equally. ETFs start Dec 1998: no BEFORE data | 252-day formation; 1-month hold |
| 23 | Stock momentum 12-1 | Jegadeesh and Titman, "Returns to buying winners and selling losers", J. Finance 1993 (the 12-month, skip-a-month form is the later standard, e.g. Carhart 1997) | Past 3-12 month winners beat losers by about 1% a month | Each month end rank by return from 252 to 21 days ago; hold the top quintile equally for one month | stock list (survivors), next open, against the eligible list | 126-21 days; top third |
| 26 | 52-week high | George and Hwang, "The 52-week high and momentum investing", J. Finance 2004 | Stocks closest to their 52-week high beat those furthest from it (top 30% against bottom 30%, 6-month hold) | Each month end rank by close / highest close of the last 252 days; hold the top 30% for 6 months (average of the last six monthly picks) | stock list (survivors) | top 20%; 1-month hold |

### Family H: size

| # | Effect | Publication | Original claim | Exact long-only translation | Market, mode | Neighbours |
|---|---|---|---|---|---|---|
| 18 | Size effect | Banz, "The relationship between return and market value of common stocks", JFE 1981 | Small NYSE firms earned more than large ones, 1936-1975 | Hold a small-cap fund in place of an S&P 500 fund | NAESX against VFINX (1980+). No BEFORE data | IWM against SPY; ^RUT against ^GSPC (price only) |

### Family I: short pullbacks on the index (one family with #3; the known "washout" result belongs here too)

| # | Effect | Publication | Original claim | Exact long-only translation | Market, mode | Neighbours |
|---|---|---|---|---|---|---|
| 19 | 2-day RSI pullback | Connors and Alvarez, "Short Term Trading Strategies That Work", 2008 (details from memory, unverified) | Above the 200-day average, a 2-period RSI below 5 is followed by gains; exit on a close above the 5-day average | Enter when SPY closes above its 200-day average with RSI(2) < 5; exit when it closes above its 5-day average | SPY 1993+, next open | RSI(2) < 10; RSI(2) < 2 |
| 20 | Three down days | Connors and Sen, "How Markets Really Work", 2004 (details unverified) | After three lower closes in a row the S&P 500 beats its average over the next week | After 3 consecutive lower closes hold SPY for the next 5 sessions (a new signal restarts the count) | SPY 1993+, next open | 2 down days; 4 down days |
| 21 | VIX stretch | Connors and Alvarez 2008 (details unverified) | Above the 200-day average, VIX 5% or more above its 10-day average for 3 days running is followed by gains | Enter when SPY is above its 200-day average and ^VIX has closed at least 5% above its 10-day average on each of the last 3 days; exit when SPY's RSI(2) closes above 65 | SPY and ^VIX 1993+, next open | 2 days; 10% stretch |
| 22 | Close position in the day's range | "Internal bar strength", trading blogs and a practitioner paper about 2012-2013 (source unverified). Split at 2013 | A close in the bottom fifth of the day's range is followed by an up day | If (close-low)/(high-low) < 0.2, hold SPY for the next session | SPY 1993+, next open. Expect TOO FEW YEARS | < 0.1; < 0.3 |

### Family J: stock reversal (survivors, weaker evidence)

| # | Effect | Publication | Original claim | Exact long-only translation | Market, mode | Neighbours |
|---|---|---|---|---|---|---|
| 24 | One-month reversal | Jegadeesh, "Evidence of predictable behavior of security returns", J. Finance 1990 | Last month's losers beat last month's winners next month | Each month end hold the bottom quintile by 21-day return for one month | stock list | bottom third; 10-day return |
| 25 | One-week reversal | Lehmann, "Fads, martingales, and market efficiency", Quarterly J. Economics 1990 | Last week's losers beat last week's winners next week | At the last session of each week hold the bottom quintile by 5-day return for one week (the paper weights by size of loss; equal weights here) | stock list | bottom third; 3-day return |

### Family K: low risk (survivors, weaker evidence; verdict on alpha)

| # | Effect | Publication | Original claim | Exact long-only translation | Market, mode | Neighbours |
|---|---|---|---|---|---|---|
| 27 | Low volatility | Blitz and van Vliet, "The volatility effect: lower risk without lower return", J. Portfolio Management 2007 | Stocks with low volatility over the past 3 years earn higher risk-adjusted returns | Each month end hold the lowest quintile by standard deviation of the last 156 weekly (5-day) returns | stock list | 252 daily returns; lowest third |
| 28 | Lottery stocks | Bali, Cakici and Whitelaw, "Maxing out: stocks as lotteries and the cross-section of expected returns", JFE 2011 | Stocks with the largest single-day gain last month do badly next month | STAY OUT: each month end hold the whole list except the top quintile by largest daily gain of the last 21 sessions. Diagnostic: that top quintile on its own | stock list. Expect TOO FEW YEARS | top tenth excluded; average of the 5 largest gains |

### Family L: volume (survivors, weaker evidence)

| # | Effect | Publication | Original claim | Exact long-only translation | Market, mode | Neighbours |
|---|---|---|---|---|---|---|
| 29 | High-volume return premium | Gervais, Kaniel and Mingelgrin, "The high-volume return premium", J. Finance 2001 | A stock whose day's volume is in the top 10% of its own last 50 days beats the market over the next 20 days | Every day, a stock with volume among the 5 largest of its last 50 sessions starts a 20-session holding. Each signal gets equal weight (weight proportional to the number of signals in the last 20 sessions) | stock list, next open | 10-session hold; 50-session hold |

### Family M: stock seasonality (survivors, weaker evidence)

| # | Effect | Publication | Original claim | Exact long-only translation | Market, mode | Neighbours |
|---|---|---|---|---|---|---|
| 30 | Own-month seasonality | Heston and Sadka, "Seasonality in the cross-section of stock returns", JFE 2008 | A stock that did well in a given calendar month in past years tends to do well in that month again | Each month end rank by the stock's average return in the coming calendar month over the previous 5 years (all 5 needed); hold the top quintile for that month | stock list | previous 10 years; last year only |

Numbers 1-22 are index-level (22 effects). Numbers 23-30 are stock-list effects (8 effects, weaker evidence).

## Robustness lines on tradable ETFs (AFTER window only, reporting only)

#4, #5, #6 and #11 on SPY (next-open or date mode as above); #12 on SPY, EFA, IEF, VNQ, DBC; #13 on TLT; #14 on GLD.

## Known weaknesses of this design, stated in advance

1. Before-publication windows start where our data starts, not where the paper's sample did. Many BEFORE windows overlap the
   paper's own sample, so they are in-sample for the paper: a high BEFORE number is expected and proves nothing by itself.
2. Fund and index stand-ins (NAESX, VTRIX, GC=F, ^GSPC for the Dow) are not what the papers used.
3. The stock list is survivors and only about 70 names; the papers used thousands.
4. I know the general reputation of these effects. The tests are fixed here so that knowledge cannot steer the settings,
   but the choice of which 30 to include was made by someone who has read about them.

---

## Addition 1, 2026-12-31, written after the first full run and before the second

**What happened.** The first run (kept unchanged in `out_first_pass/`) used the plan above exactly. I then checked the raw bars
and found a data fault that the plan did not foresee: in Yahoo's history the OPEN of a stock is very often just the previous
day's close. Shares of sessions with open = previous close, examples: IBM 68-76% in the 1970s, 40% in 1980-84, 14-18% in
1985-94, 1-5% after 2005; KO 71-81% from 1970 all the way to 1999. `run.js` now prints this share for the whole list by period.

**Why it matters.** The engine buys at "the open of t+1". Where that open is really the close of t, the rule buys at the very
close that produced the signal: the same peek the plan forbids as a headline. It flatters any rule that buys recent losers,
above all #24 and #25. I had already seen the first-run numbers (#25 one-week reversal showed ALIVE strong, t 4.2 after
publication) when I made this change. The change can only lower them.

**The change (stock-list rules #23-#30 only).** The headline for these eight rules is now "decided at the close of day t,
traded at the CLOSE of t+1", which uses closing prices only. The planned next-open figure is still printed, as a diagnostic
labelled "next open as first planned (flattered by false opens before about 2001)". Nothing else about the eight rules
changes: same rankings, same groups, same holding periods, same comparison, same pass marks.

**Not changed.** Index, ETF and fund rules. SPY's opens are real (open = previous close on 1-3% of sessions after 1995, 12% in
1993-94 when prices moved in 1/32 steps), sector SPDRs start in 1998, funds have one price a day, and the long index rules
already trade at the close.

**Test count after this addition:** still 30 verdict tests and 62 neighbour settings; 8 extra diagnostic lines (next open for the
stock rules).

---

## Addition 2, 2026-12-31, written after the second run and before the test it describes

The second run gives one ALIVE verdict under the pass marks: #25 one-week reversal on the stock list (after publication,
close-of-t+1 execution: +9.50% a year over the list average, t 3.8; but only +2.3% a year, t 0.6, in 2007-2016).
By the plan it is the only rule that may be frozen. A frozen rule must be codable in TradingView Pine, and a Pine script can
read at most 40 other symbols, while the list has about 75.

**One extra reporting line, F1 (not a new verdict):** the identical rule on a 40-name list, namely the 40 stocks in
`universe.js` with the earliest first bar in the data (ties broken by their order in `universe.js`). The choice is by date,
never by performance. Same setting: bottom fifth by 5-day return at the last session of the week (8 names), bought at the
close of the next session, held one week, against the equal-weighted 40.

Also printed for the frozen rule, reporting only: its edge year by year. `run_locked.js` runs the frozen rule and F1 on any
date range. Test count: 30 verdict tests, 62 neighbours, 7 ETF lines, 8 next-open diagnostics, 1 portability line (F1).
