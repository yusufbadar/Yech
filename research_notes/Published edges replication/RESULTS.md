Price source: Yahoo was blocked in the default environment and reachable after the session moved to the "Yech" environment; all bars are Yahoo daily bars up to 2016-12-30, nothing later was downloaded, looked up or recalled.

# Published edges replication: results

Question: which famous published trading edges still held up AFTER they were published, on our data to 2016, in a form a
long-only retail trader could use? Thirty effects, each tested once with its published setting. Plan: `PLAN.md` (committed
before the first download; two dated additions). Rerun everything: `./run_all.sh`.

## Verdict

**Not one of the 18 index-level effects that could be judged is alive after publication and after costs: 7 are dead and 11
have faded to where they cannot be told from zero (largest after-publication t-value 1.5).** Of the 18 judged effects that had
a real edge before publication, all 18 shrank afterwards (median loss 70% of the gross edge, 4 changed sign), and of the 13
with a before-publication t of 2 or more only one kept it. That one, the one-week reversal in stocks, passes the pre-set marks
(+9.5% a year over the list average, t 3.8, 1991-2016) but it is measured on a survivors-only stock list, earned nearly all of it
before 2004 (+2.5% a year, t 0.8, in 2004-2016) and I do not expect it to survive the locked years; I am fairly sure of the
"nothing at index level" half and unsure only about how much of the reversal number is the survivor list.

## Scoreboard

How to read it. "Edge" is the rule's return minus the return of simply holding the same market at the rule's own average
exposure (rest in T-bills), in % of the account per year, after costs (0.03% a side for index, ETF and fund rules, 0.05% for
stocks). "Before" is the discovery period, "after" the confirmation period: before and after the publication year, which is
left out. The t-value says how many standard errors the edge is from zero; one number per day. Verdicts were fixed in `PLAN.md`:
ALIVE = after-publication net edge above zero with t of 2 or more, still positive at double cost and in both halves;
DEAD = net edge zero or below; FADED = everything in between; TOO FEW YEARS = published 2010 or later (under 7 years of data).
"Luck check" = how often the same rule passes ALIVE when its signals are slid 307 to 1817 days later in time.

| # | Effect | Published | Level | Before publication: edge after costs, % a year (t) | After publication: edge after costs, % a year (t) | After, before costs (t) | After, both halves, after costs | Luck check: ALIVE in 5 slid runs | Decay of the gross edge | After-cost verdict |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Weekend (Monday) effect | French 1980 | index | 1953-1979: +5.39 (t 5.3) | 1981-2016: -1.32 (t -1.0) | +1.55 (t 1.2) | -0.86 / -1.77 | 0 of 5 | 81% | DEAD |
| 2 | Friday strength | Cross 1973 | index | 1953-1972: +2.17 (t 2.5) | 1974-2016: -3.24 (t -3.3) | -0.22 (t -0.2) | -2.43 / -4.05 | 0 of 5 | 104% | DEAD |
| 3 | Turnaround Tuesday | trading folklore, no dated source (unverified); all data counts as AFTER | index | no data | 1993-2016: +0.67 (t 0.6) | +1.96 (t 1.6) | +0.41 / +0.92 | 0 of 5 | n/a | FADED |
| 4 | Turn of the month | Lakonishok & Smidt 1988; Ariel 1987 | index | 1953-1987: +3.95 (t 4.5) | 1989-2016: +1.25 (t 1.0) | +1.97 (t 1.5) | +2.09 / +0.41 | 0 of 5 | 58% | FADED |
| 5 | Pre-holiday | Ariel 1990 | index | 1953-1989: +1.89 (t 5.8) | 1991-2016: -0.27 (t -0.5) | +0.20 (t 0.4) | -0.85 / +0.31 | 0 of 5 | 92% | DEAD |
| 6 | Sell in May (Halloween) | Bouman & Jacobsen 2002 | index | 1953-2001: +2.89 (t 2.9) | 2003-2016: +1.75 (t 0.7) | +1.81 (t 0.7) | +0.24 / +3.25 | 0 of 5 | 39% | FADED |
| 7 | January effect (small caps) | Keim 1983; Rozeff & Kinney 1976 | index | 1980-1982: +1.10 (t 0.3) | 1984-2016: +0.36 (t 0.4) | +0.42 (t 0.5) | +1.91 / -1.15 | 0 of 5 | n/a | FADED |
| 8 | January barometer | Hirsch 1972 (year unverified) | index | 1954-1971: +3.29 (t 2.5) | 1973-2016: +1.94 (t 1.5) | +1.97 (t 1.5) | +2.74 / +1.26 | 0 of 5 | 41% | FADED |
| 9 | Pre-FOMC drift | Lucca & Moench 2015; working paper 2011 | index | 1994-2014: +1.86 (t 2.5) | 2016-2016: -1.72 (t -0.9) | -1.24 (t -0.6) | -1.66 / -1.78 | 0 of 5 | 153% | TOO FEW YEARS |
| 10 | Overnight against daytime | Cooper, Cliff & Gulen 2008 (unverified) | index | 1993-2007: -7.77 (t -3.4) | 2009-2016: -16.04 (t -5.6) | -0.92 (t -0.3) | -15.78 / -16.31 | n/a (always in) | 113% | DEAD |
| 11 | 200-day moving average | Brock, Lakonishok & LeBaron 1992 | index | 1953-1991: +2.52 (t 2.1) | 1993-2016: +0.54 (t 0.2) | +0.75 (t 0.3) | +1.82 / -0.74 | 0 of 5 | 72% | FADED |
| 12 | 10-month average, 5 asset classes | Faber 2007 | index | 1992-2006: +1.20 (t 1.2) | 2008-2016: -0.46 (t -0.2) | -0.41 (t -0.1) | -0.68 / -1.00 | 0 of 5 | 133% | DEAD |
| 13 | Bond trend (10-month average) | Faber 2007 (bond leg) | index | 1987-2006: +0.39 (t 0.4) | 2008-2016: -1.48 (t -0.7) | -1.43 (t -0.7) | -4.50 / +0.89 | 0 of 5 | 431% | DEAD |
| 14 | Gold trend (10-month average) | Faber 2007 rule applied to gold (gold is not in the paper) | index | 2001-2006: -1.20 (t -0.5) | 2008-2016: +0.51 (t 0.2) | +0.56 (t 0.2) | -1.34 / -3.36 | 0 of 5 | n/a | FADED |
| 15 | Time-series momentum (12 months) | Moskowitz, Ooi & Pedersen 2012 | index | 1992-2011: +1.24 (t 0.7) | 2013-2016: -1.39 (t -1.1) | -1.36 (t -1.0) | -0.99 / -2.53 | 0 of 5 | 208% | TOO FEW YEARS |
| 16 | Dual momentum | Antonacci 2014 | index | 1997-2013: +5.75 (t 1.7) | 2015-2016: -7.43 (t -1.8) | -7.31 (t -1.8) | -10.01 / -4.46 | 0 of 5 | 226% | TOO FEW YEARS |
| 17 | Sector momentum | Moskowitz & Grinblatt 1999 | index | no data | 2000-2016: +0.08 (t 0.0) | +0.16 (t 0.1) | +2.42 / -2.26 | 0 of 5 | n/a | FADED |
| 18 | Size effect | Banz 1981 | index | 1980-1980: -3.04 (t -0.1) | 1982-2016: -2.44 (t -1.0) | -2.44 (t -1.0) | -9.33 / +4.45 | n/a (always in) | n/a | DEAD |
| 19 | 2-day RSI pullback | Connors & Alvarez 2008 (unverified) | index | 1993-2007: +3.19 (t 2.4) | 2009-2016: +0.77 (t 0.4) | +1.01 (t 0.5) | -0.28 / +1.78 | 0 of 5 | 70% | FADED |
| 20 | Three down days | Connors & Sen 2004 (unverified) | index | 1993-2003: +7.43 (t 2.6) | 2005-2016: +2.03 (t 0.7) | +2.66 (t 1.0) | +2.93 / +1.20 | 0 of 5 | 68% | FADED |
| 21 | VIX stretch | Connors & Alvarez 2008 (unverified) | index | 1993-2007: +3.26 (t 2.3) | 2009-2016: +1.42 (t 0.7) | +1.82 (t 0.8) | +0.74 / +2.12 | 0 of 5 | 50% | FADED |
| 22 | Close position in the day's range | practitioner sources about 2012-13 (unverified) | index | 1993-2012: +5.46 (t 2.7) | 2014-2016: +2.49 (t 0.7) | +4.53 (t 1.2) | -2.66 / +7.63 | 0 of 5 | 43% | TOO FEW YEARS |
| 23 | Stock momentum 12-1 | Jegadeesh & Titman 1993 | stock list, survivors | 1973-1992: +8.34 (t 3.5) | 1994-2016: +5.18 (t 1.9) | +5.48 (t 2.0) | +7.67 / +2.68 | 1 of 5 | 37% | FADED |
| 24 | One-month reversal | Jegadeesh 1990 | stock list, survivors | 1972-1989: +3.51 (t 1.4) | 1991-2016: -0.26 (t -0.1) | +0.66 (t 0.3) | +1.65 / -2.17 | 0 of 5 | 85% | DEAD |
| 25 | One-week reversal | Lehmann 1990 | stock list, survivors | 1972-1989: +19.39 (t 7.6) | 1991-2016: +9.50 (t 3.8) | +13.54 (t 5.5) | +16.39 / +2.61 | 0 of 5 | 43% | ALIVE strong |
| 26 | 52-week high | George & Hwang 2004 | stock list, survivors | 1973-2003: -1.54 (t -1.5) | 2005-2016: -2.91 (t -1.6) | -2.79 (t -1.6) | -4.38 / -1.45 | 0 of 5 | n/a | DEAD |
| 27 | Low volatility (alpha) | Blitz & van Vliet 2007 | stock list, survivors | 1975-2006: -0.88 (t -0.6) | 2008-2016: +0.37 (t 0.1) | +0.49 (t 0.2) | +1.37 / -2.57 | 0 of 5 | n/a | FADED |
| 28 | Lottery stocks (stay out) (alpha) | Bali, Cakici & Whitelaw 2011 | stock list, survivors | 1972-2010: -1.03 (t -1.9) | 2012-2016: -2.08 (t -2.3) | -1.91 (t -2.1) | -1.75 / -2.10 | 0 of 5 | n/a | TOO FEW YEARS |
| 29 | High-volume return premium | Gervais, Kaniel & Mingelgrin 2001 | stock list, survivors | 1972-2000: +0.26 (t 0.3) | 2002-2016: -0.51 (t -0.5) | +0.94 (t 0.8) | +2.19 / -3.22 | 0 of 5 | 44% | DEAD |
| 30 | Own-month seasonality | Heston & Sadka 2008 | stock list, survivors | 1977-2007: +4.84 (t 2.6) | 2009-2016: +0.77 (t 0.3) | +1.72 (t 0.7) | -1.55 / +3.09 | 0 of 5 | 70% | FADED |

Counts:

- index-level effects (22): DEAD 7, FADED 11, TOO FEW YEARS 4
- stock-list effects, survivors (8): FADED 3, DEAD 3, ALIVE strong 1, TOO FEW YEARS 1
- decay of the gross edge, for the 18 judged effects that had a positive edge on at least 5 years before publication: median 70%, smallest 37%, largest 431%; 18 of 18 shrank, 4 changed sign
- judged effects with a before-publication net t of 2 or more: 13; of these, with an after-publication net t of 2 or more: 1

Stock-list rows (#23-#30) are **weaker evidence** than index rows: the list is about 75 companies that are big today (survivors),
and the comparison is the list's own equal-weighted average. Rows marked "(alpha)" are judged on risk-adjusted return, as planned.

### The same result by family (one family is one finding, not several)

- **A. Day of the week (#1, #2): dead.** Skipping Mondays gained 8.3% a year before costs in 1953-1979 (t 8.2); after 1980 it gains
  1.5% before costs and loses 1.3% after. Fridays: +5.2% gross before 1973, -0.2% after.
- **B. Turn of the month and pre-holiday (#4, #5): one faded, one dead.** Turn of the month: +4.0% (t 4.5) before 1988, +1.25% (t 1.0)
  after, -0.85% in 2007-2016. Pre-holiday days: +1.9% (t 5.8) before 1990, -0.3% after.
- **C. Seasons (#6, #7, #8): faded.** Sell in May: +2.9% (t 2.9) before 2002, +1.75% (t 0.7) in the 14 years after. January barometer
  +1.9% (t 1.5) over 44 years after publication, the best index-level number in the study and still short of the mark.
  January in small caps +0.4% (t 0.4).
- **D. Fed meetings (#9): too few years.** +1.9% a year (t 2.5) in 1994-2014, which is mostly the paper's own sample; one year after.
- **E. Overnight (#10): dead.** Before costs the night beat the day by 7.4% a year (t 3.2) in 1993-2007; in 2009-2016 the gap is
  -0.9%. Two trades a day cost about 15% a year, so it was never tradable by a retail account.
- **F. Trend on indexes and asset classes (#11-#16): no extra return at the same exposure.** 200-day rule after 1992: +0.5% a year
  (t 0.2) against holding the S&P 500 at 73% exposure; it did cut the worst drop (-22% against -44%). Faber's five-asset rule
  after 2007: -0.5% a year against the same funds at the same exposure, worst drop -18% against -32%. Same as START_HERE
  already says: smaller losses, no real edge. Time-series momentum and dual momentum: too few years.
- **G. Relative momentum (#17, #23, #26): faded or dead.** Sector momentum +0.1% (t 0.0) after 1999. Stock momentum +5.2% (t 1.9)
  after 1993, but see the luck check below: it also "passed" with picks that were 1438 days stale, which says the survivor
  list rewards holding past winners whatever the timing. 52-week high: negative before and after on this list.
- **H. Size (#18): dead.** The small-cap fund trailed the S&P 500 fund by 2.4% a year after 1981 (a fund that was actively
  managed in the 1980s; IWM against SPY from 2001 is +4.2%, t 1.6; Russell 2000 against S&P 500 index from 1988 is +0.9%, t 0.4).
- **I. Short pullbacks on SPY (#3, #19-#22): faded.** All positive after publication, none above t 0.7: RSI(2) +0.8%, three down days
  +2.0%, VIX stretch +1.4%, Turnaround Tuesday +0.7%. Before publication they had t-values of 2.3 to 2.7. This is one family
  (they fire on the same days), so it is one faded finding, not four.
- **J. Stock reversal (#24, #25): one dead, one ALIVE on survivors.** See the frozen rule.
- **K. Low risk (#27, #28): nothing.** Low-volatility stocks had no alpha on this list; leaving out "lottery" stocks cost about 2% a
  year of alpha, the opposite of the paper, because on a survivors list the wildest stocks are the ones that became giants.
- **L. Volume (#29) and M. own-month seasonality (#30): dead and faded.** The published 5-year seasonality setting gives +0.8% (t 0.3)
  after 2008. Its 10-year neighbour gives +9.4% (t 3.4), which I report and do not use: neighbours are not for choosing, and
  needing 10 years of history narrows a survivors list further. If someone wants it, it needs its own plan.

### Neighbours, one bar late, tradable ETF versions

Full tables: `out/neighbours.md`, `out/detail.md`, `out/robustness.md`. No published setting is an isolated spike or an isolated
hole: where the published setting is dead or faded, so are its neighbours (two exceptions, both reported above and not used:
#30 with 10 years, and #7 from 15 December, +2.6%, t 2.3). On SPY instead of the index, after publication: turn of the month
+1.1% (t 0.7), pre-holiday -0.3%, sell in May +1.8% (t 0.7), 200-day rule -0.4%. For date rules "one bar late" means doing it
on the wrong day, and the edge duly vanishes; for the pullback rules buying at the signal's own close (a peek by this
project's rules) does not rescue them (`out/neighbours.md`).

### Luck check

Effects with a verdict and a signal that can be slid in time: 23 (the two always-invested rules, #10 and #18, and the TOO FEW YEARS rules are left out).

Real ALIVE count among them: 1.

| Slide (trading days) | ALIVE verdicts | t-values of 2 or more |
|---|---|---|
| 307 | 0 of 23 | 0 |
| 683 | 0 of 23 | 0 |
| 1061 | 0 of 23 | 0 |
| 1438 | 1 of 23 | 1 |
| 1817 | 0 of 23 | 0 |

Luck average: 0.20 ALIVE per run, against 1 real. Real t-values of 2 or more (AFTER window, net): 1.

Rules that came out ALIVE in a slid run: #23 at slide 1438 (t 2.7)

## Frozen rules

One rule qualifies under the plan (ALIVE, positive after costs in 2007-2016). No index-level rule qualifies, so the other two
slots stay empty.

### R1. One-week reversal in stocks: a BUY signal (stock selection, always invested)

- **Symbols:** the stock list in `universe.js` (77 names with data by 2016; a stock joins once it has six closes).
  **Pine version (R1-pine):** a script can read 40 other symbols, so use these 40, chosen as the earliest-listed, not by results:
  `IBM XOM CVX MRK JNJ MCD DIS GE BA CAT MMM HON KO PG MO TXN WFC HAL PFE BMY F DE PEP LLY WMT AIG BAC CVS TGT CL C FDX AMD INTC JPM ABT LOW CMCSA NKE AAPL`.
- **When:** at the close of the last trading session of each week (normally Friday).
- **Signal:** for every stock in the list, 5-session return = close / close five sessions earlier - 1, on dividend-adjusted closes.
  Rank them. The BUY list is the fifth with the lowest return (round(0.2 x number of stocks): 15 of 77, 8 of 40).
- **Entry:** buy every stock on the BUY list at the close of the next session (normally Monday), equal weights.
- **Exit:** hold one week; at the next Monday close sell whatever is no longer on the new list and buy the newcomers.
  There is no stop and no stay-out condition; none was tested.
- **On a TradingView chart:** the chart symbol is a BUY at Monday's close if its 5-session return at the last close of the
  previous week ranked in the lowest fifth of the list (the other symbols read with `request.security`); it is a SELL at the
  next Monday close unless it qualifies again.
- **Costs assumed:** 0.05% a side. About 81 times the account traded per year, so costs take about 4% a year (8% at double cost).

### R1: One-week reversal, full stock list (the rule as tested, #25)

| Window | Net edge over the list average, % a year (t) | Gross | At double cost | One bar late (t) | Alpha (t), beta | Rule: return, vol, Sharpe, worst drop | List average: return, vol, Sharpe, worst drop | Turnover a year |
|---|---|---|---|---|---|---|---|---|
| before publication 1972-1989 | +19.39 (7.6) | +23.59 | +15.19 | +10.49 (4.1) | +18.54 (7.4), 1.10 | 40.0%, 21.9, 1.29, -39.8% | 16.3%, 17.5, 0.50, -49.3% | 84.1 |
| AFTER publication 1991-2016 | +9.50 (3.8) | +13.54 | +5.46 | +4.75 (2.0) | +6.34 (2.6), 1.18 | 30.3%, 25.8, 1.05, -52.3% | 20.2%, 19.3, 0.92, -50.5% | 80.9 |
| after, 1st half 1991-2003 | +16.44 (4.3) | +20.52 | +12.37 | +10.34 (2.8) | +12.61 (3.4), 1.18 | 46.5%, 25.6, 1.46, -38.3% | 26.3%, 18.4, 1.14, -32.7% | 81.6 |
| after, 2nd half 2004-2016 | +2.54 (0.8) | +6.55 | -1.46 | -0.85 (-0.3) | +0.03 (0.0), 1.18 | 15.8%, 26.0, 0.65, -52.3% | 14.5%, 20.1, 0.71, -50.5% | 80.2 |
| last ten years 2007-2016 | +2.29 (0.6) | +6.26 | -1.68 | -2.22 (-0.6) | -0.23 (-0.1), 1.17 | 14.4%, 28.3, 0.59, -52.3% | 13.6%, 22.0, 0.66, -50.5% | 79.5 |

Same rule with its picks slid later in time (luck check, AFTER window, net edge): 307: -0.52 (t -0.2); 683: +3.15 (t 1.6); 1061: -2.23 (t -1.2); 1438: -1.06 (t -0.5); 1817: -2.84 (t -1.5)

Peek test: {"checked":370832,"mismatches":0}

Net edge by calendar year, in % (sum of the daily differences):

| 1972 | 1973 | 1974 | 1975 | 1976 | 1977 | 1978 | 1979 | 1980 | 1981 | 1982 | 1983 | 1984 | 1985 | 1986 | 1987 | 1988 | 1989 | 1990 | 1991 | 1992 | 1993 | 1994 | 1995 | 1996 | 1997 | 1998 | 1999 | 2000 | 2001 | 2002 | 2003 | 2004 | 2005 | 2006 | 2007 | 2008 | 2009 | 2010 | 2011 | 2012 | 2013 | 2014 | 2015 | 2016 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| +14.7 | +21.7 | +30.5 | +40.4 | +16.3 | -12.9 | +12.0 | +10.1 | +23.7 | +38.9 | +18.0 | +22.3 | +13.7 | +8.0 | +25.4 | +45.6 | +11.5 | +1.0 | +16.3 | +21.0 | +22.0 | +0.9 | +9.2 | +18.7 | +20.1 | +8.2 | +19.6 | +30.0 | +32.7 | +7.2 | +9.1 | +15.2 | -7.7 | +11.9 | +5.9 | +4.8 | +11.6 | +20.2 | +1.8 | -20.7 | -6.4 | +12.6 | -1.7 | +6.7 | -6.1 |

### R1-pine: One-week reversal, 40-name list (the version a Pine script can read, line F1)

| Window | Net edge over the list average, % a year (t) | Gross | At double cost | One bar late (t) | Alpha (t), beta | Rule: return, vol, Sharpe, worst drop | List average: return, vol, Sharpe, worst drop | Turnover a year |
|---|---|---|---|---|---|---|---|---|
| before publication 1972-1989 | +18.42 (7.6) | +22.62 | +14.21 | +10.29 (4.3) | +17.78 (7.4), 1.08 | 37.4%, 21.3, 1.23, -39.8% | 15.2%, 17.3, 0.45, -49.3% | 84.2 |
| AFTER publication 1991-2016 | +5.58 (2.1) | +9.65 | +1.51 | +1.92 (0.8) | +2.97 (1.2), 1.19 | 20.9%, 25.3, 0.77, -64.2% | 16.1%, 18.4, 0.76, -55.5% | 81.4 |
| after, 1st half 1991-2003 | +10.37 (2.9) | +14.50 | +6.25 | +5.93 (1.7) | +8.03 (2.3), 1.14 | 32.7%, 23.3, 1.16, -49.9% | 21.1%, 17.2, 0.96, -33.1% | 82.5 |
| after, 2nd half 2004-2016 | +0.77 (0.2) | +4.78 | -3.24 | -2.10 (-0.6) | -1.75 (-0.5), 1.22 | 10.2%, 27.1, 0.45, -64.2% | 11.3%, 19.4, 0.59, -55.5% | 80.3 |
| last ten years 2007-2016 | +0.57 (0.1) | +4.55 | -3.41 | -3.32 (-0.7) | -2.13 (-0.5), 1.23 | 9.0%, 29.9, 0.42, -64.2% | 10.8%, 21.3, 0.56, -55.5% | 79.6 |

Same rule with its picks slid later in time (luck check, AFTER window, net edge): 307: +0.47 (t 0.2); 683: -0.83 (t -0.4); 1061: -2.96 (t -1.4); 1438: -2.01 (t -1.0); 1817: -2.14 (t -1.0)

Peek test: {"checked":192640,"mismatches":0}

Net edge by calendar year, in % (sum of the daily differences):

| 1972 | 1973 | 1974 | 1975 | 1976 | 1977 | 1978 | 1979 | 1980 | 1981 | 1982 | 1983 | 1984 | 1985 | 1986 | 1987 | 1988 | 1989 | 1990 | 1991 | 1992 | 1993 | 1994 | 1995 | 1996 | 1997 | 1998 | 1999 | 2000 | 2001 | 2002 | 2003 | 2004 | 2005 | 2006 | 2007 | 2008 | 2009 | 2010 | 2011 | 2012 | 2013 | 2014 | 2015 | 2016 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| +14.7 | +21.7 | +29.9 | +38.9 | +16.2 | -12.6 | +12.0 | +10.1 | +23.7 | +37.4 | +12.9 | +23.7 | +15.7 | +25.5 | +23.4 | +28.4 | +4.2 | -1.8 | +13.2 | +8.8 | +12.3 | -10.1 | +10.3 | +18.8 | +2.3 | +5.1 | +18.8 | +40.6 | +20.1 | -4.8 | +2.2 | +10.6 | +0.9 | +4.8 | -1.4 | +0.2 | +16.9 | +8.3 | +4.0 | -11.3 | -18.1 | +2.3 | -6.9 | +13.8 | -3.4 |

**Locked years, one command:** `YQ_SET=lock YQ_DATA=<full data> node run_locked.js 20170101 20261231`.
Pass mark, written now: R1 net edge above zero with t of 2 or more, and R1-pine net edge above zero. My own forecast is that
it fails: the last 13 years in the data already look like zero.

## How it could be wrong: the three weakest points of the one ALIVE result

1. **Survivors, and this rule is the one they flatter most.** The list holds no company that fell and never came back
   (no Lehman, Enron or WorldCom). A rule that buys the week's biggest losers is exactly where those missing companies would
   have hurt, and its best years are the crashes (2000: +33%, 2009: +20%, 1987: +46%). The comparison with the list average
   does not remove this. The true edge is lower by an amount this data cannot measure.
2. **It has been fading for as long as it has been public.** Net edge over the list: +19.4% a year before publication,
   +16.4% in 1991-2003, +2.5% (t 0.8) in 2004-2016, with alpha 0.0 in 2004-2016. Since 2004 it loses money at double cost
   (-1.5%) and when traded one bar late (-0.9%). On the 40-name list a Pine script can read, 2004-2016 is +0.8% (t 0.2).
   It passes the pre-set marks on the strength of the 1990s.
3. **Execution.** It needs about 15 stocks replaced every week and the result depends on the first day: one bar late halves it
   (+4.75%, t 2.0, 1991-2016). Yahoo's old opening prices are unusable (often just the previous close, see below), so the test
   buys at the next close; a market-on-close order on 15 names every Monday is assumed to fill at the printed close for 0.05%.
   The engine also keeps weights equal every day without charging for it.

Weak points of the study as a whole: before-publication windows start where our data starts and mostly overlap each paper's own
sample, so a high "before" number is expected; several stand-ins are not what the papers used (a Vanguard small-cap fund,
the S&P 500 for the Dow, a gold future for gold); t-values treat days as independent; and I knew these effects' reputations
when I chose the 30, though not when fixing settings (they are the published ones).

## What changed after the plan was written (both logged in `PLAN.md` before the run they affect)

1. **False opening prices.** Yahoo's "open" for stocks equals the previous close on 54% of sessions in 1970-1989 and 23% in
   1990-2000 (6% after 2000). Buying "at the next open" there means buying at the signal's own close, which flatters reversal
   rules. I found this after the first run, when #25 already showed ALIVE (t 4.2). The eight stock-list rules now trade at the
   close of the next day, which uses closing prices only; the first-run tables are kept in `out_first_pass/`. The change
   lowered #25's after-publication edge from +10.5% to +9.5% and did not change any verdict.
2. **One portability line** for the frozen rule (the 40-name list above), because Pine cannot read 77 symbols.

Citations are from memory as the brief asked; those marked "unverified" in `PLAN.md` (Turnaround Tuesday, the three Connors
rules, the close-in-range rule, the year of the January barometer, journal status of the overnight paper) may have details
wrong. Each was run as written in the plan regardless.

## Checks and test count

- engine check, SPY 200-day rule, next open: largest daily difference between my engine and yq.run from 1980 on = 0.0e+0 over 9327 days
- engine check, SPY 200-day rule, next close, double cost: largest daily difference between my engine and yq.run from 1980 on = 0.0e+0 over 9327 days
- engine check, 5-market changing mix (fund, stocks, ETF, future): largest daily difference between my engine and yq.run from 1980 on = 0.0e+0 over 9327 days
- sanity, SPY held 2003-2016 on my engine: 8.95% a year, Sharpe 0.487 (START_HERE says about 8.95%, 0.49)
- calendar: 19530102 to 20161230, 16111 sessions. Mode: dev. Last bar on disk must be <= 20161231 in dev mode: yes
- pre-holiday rule: 497 holiday closures found 1953-2016, 7.77 a year (min 5, max 8); Ariel's list has 8 a year
- open = previous close, share of sessions (unadjusted prices), periods 1970-89 / 1990-2000 / 2001-16: stock list 54% / 23% / 6%; SPY no data / 5% / 1%; 9 sector SPDRs no data / 6% / 4%
- peek test: 3154480 weight values rebuilt on shortened data across the 30 rules, mismatches = 0
- tests run: 30 verdict tests, 62 neighbour settings, 7 tradable-ETF lines, 150 luck-check slots (5 slides x 30 rules)

Per START_HERE: two periods (before and after publication, plus both halves of "after"); luck check (above); like with like
(close-to-close rules against close-to-close holding, same exposure); one number per day; survivors labelled; costs and double
costs; against holding with Sharpe, worst drop, time invested and alpha (`out/detail.md`); neighbours; one bar late; peek test
with zero mismatches. The bar for 30 one-sided tests: about 0.7 false ALIVE expected at t 2 by luck, so only t of 3 or more
deserves attention, and only #25 has it.

## Files

`PLAN.md` (written first), `lib.js` (engine, checked equal to `yq.run`), `effects.js` (the 30 rules), `run.js`, `frozen.js`,
`run_locked.js`, `fetch_long.js` (S&P 500 and T-bill history back to 1950 from the same Yahoo endpoint), `run_all.sh`,
`out/` (every table printed by the code), `out_first_pass/` (tables of the first run). No price data is in git.
