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

@@scoreboard@@

Counts:

@@summary@@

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

@@luck@@

## Frozen rules

One rule qualifies under the plan (ALIVE, positive after costs in 2007-2016). No index-level rule qualifies, so the other two
slots stay empty.

### R1. One-week reversal in stocks: a BUY signal (stock selection, always invested)

- **Symbols:** the stock list in `universe.js` (77 names with data by 2016; a stock joins once it has six closes).
  **Pine version (R1-pine):** a script can read 40 other symbols, so use these 40, chosen as the earliest-listed, not by results:
  `@@list40@@`.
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

@@frozen@@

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

@@checks@@

Per START_HERE: two periods (before and after publication, plus both halves of "after"); luck check (above); like with like
(close-to-close rules against close-to-close holding, same exposure); one number per day; survivors labelled; costs and double
costs; against holding with Sharpe, worst drop, time invested and alpha (`out/detail.md`); neighbours; one bar late; peek test
with zero mismatches. The bar for 30 one-sided tests: about 0.7 false ALIVE expected at t 2 by luck, so only t of 3 or more
deserves attention, and only #25 has it.

## Files

`PLAN.md` (written first), `lib.js` (engine, checked equal to `yq.run`), `effects.js` (the 30 rules), `run.js`, `frozen.js`,
`run_locked.js`, `fetch_long.js` (S&P 500 and T-bill history back to 1950 from the same Yahoo endpoint), `run_all.sh`,
`out/` (every table printed by the code), `out_first_pass/` (tables of the first run). No price data is in git.
