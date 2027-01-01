# Earnings days: plan, written before any price or result was seen (2026-12-31)

Question: around earnings reports, is there a rule a long-only swing trader can use: buy before, buy after a good reaction,
or simply stay out? And the plain one: hold through the report or not?

Nothing below has been run yet. At the time of writing, the price source and the SEC are both blocked in this session;
access has been asked for. If it is not granted, `RESULTS.md` says so in its first line and the work stops there.

## 1. Data

**Prices.** Yahoo daily bars through the shared `fetch.js` with `YQ_END=20161231`, loaded only through `yq.js` (dev mode hides
anything after 2016-12-31). Prices are adjusted for splits and dividends. Extra tickers (list B) are fetched by a copy of the
same downloader in this folder, with the same end date.

**Report dates (first choice: real dates).** SEC EDGAR, no key, generic client name. For every company: the list of its filings
(`data.sec.gov/submissions`), filtered to on or before 2016-12-31 before anything is written to disk.
- A report = an 8-K carrying item 2.02 "Results of Operations and Financial Condition" (old numbering: item 12, in force from
  2003-03-28). Real dates therefore start in spring 2003. Before that there is no reliable public tag.
- Item 2.02 is also used for other things (pre-announcements, monthly sales of retailers). To keep one report per quarter, each
  10-Q / 10-K is matched to one 8-K filed after the period end and no later than the 10-Q / 10-K itself. The exact tie-break
  rule is chosen after looking at the filing lists, **using only things that have no direction**: filing times, counts, the
  company's usual delay, the size (never the sign) of the price move, volume, and words in the filing. It is frozen and
  appended to this plan before any signed return is computed.
- Reaction day `R` = the first trading day whose close comes after the 8-K's acceptance time (accepted before 16:00 New York
  time on a trading day: that day; otherwise the next trading day). So a report after the close moves the NEXT bar, as it should.
- Foreign filers with no 8-Ks (for example BABA, SHOP) and companies listed after 2016 have no events and drop out. Said in results.
- Date quality is measured, not assumed: the share of events where `R` has the largest absolute move of the five days around
  it, and the average absolute move on `R-2 .. R+2`.

**Report dates before 2003 (proxy, labelled as such everywhere).** For 1994-2002 only: in each quarter, inside the company's own
usual reporting window (taken from its real 2003-2016 dates: its median day-of-quarter, plus or minus 12 calendar days), the proxy
report day is the day with the largest `|close-to-close return| / own 60-day volatility * sqrt(volume / own 60-day median volume)`.
Its agreement with real dates is measured on 2003-2016 (exact day, and within one day) and printed. The proxy is used only as a
third, weaker replication for families A1-A4, B, C and D. It is never used for A5, E or F, because picking the day by the size
of its move would bias them. The direction of the proxy day is used only where the rule already waits for the reaction (B, C, D).

**Stocks.** List A = the `stock` list in `universe.js` (83 tickers there; the brief says 85). List B = about 100 other large
US companies written down now, before any data: `universe_extra.js`. Both lists are survivors (companies that are still listed
and mostly big today); list B was typed from memory of large companies of the 2003-2016 years, so it is a little less tilted to
today's winners, but it is still survivors. Tickers Yahoo no longer serves are dropped and listed. List A is the main test.
List B is a second sample of stocks used only to see whether a list-A result repeats.

## 2. Periods

- Real dates: DISCOVER 2003-04-01 to 2009-12-31, CONFIRM 2010-01-01 to 2016-12-31 (the two halves of the history that exists).
- Proxy dates: 1994-01-01 to 2002-12-31, shown as a third column, never counted as a pass on its own.
- Index tests that need no report dates (F1-F3): the rulebook's 1994-2006 and 2007-2016.
- Nothing after 2016-12-31 is fetched, looked up or reasoned from.

## 3. How every test is measured

- Each trading day is split in two pieces: overnight (previous close to open) and day (open to close). A position is a set of pieces.
- Normal: for each piece, the stock's return minus the equal-weight average of its own list on the same piece (takes out the
  market), minus that stock's own average of that difference for the same kind of piece in the same period (takes out the
  survivor's own drift). Overnight is only ever compared with overnight, open-to-close with open-to-close. Call the result "abnormal".
- ONE NUMBER PER DAY: on each calendar day, the abnormal returns of all stocks held by the test that day are averaged into one
  number. The t-value is the mean of those daily numbers over its standard error. Long holds therefore do not count one event many times.
- Reaction size `z` = close-to-close return on `R` divided by the stock's own daily volatility (standard deviation of its daily
  returns over `R-60 .. R-1`). Relative volume = volume on `R` / median volume of `R-60 .. R-1`. Both are known at the close of `R`.
- Drift after a report starts at the **open of `R+1`** (decided at the close of `R`). Exit at the close of `R+h`.
  One-bar-late version: start at the open of `R+2`.
- Costs: 0.05% per side for stocks, 0.03% for ETFs; shown at double cost too. An event trade is two sides.

## 4. The tests (64, fixed now)

**A. Before the report (5).** Buy at the open of `R-k`, sell at the close of `R-1` (never holds the report): k = 1, 3, 5, 10
(A1-A4). A5: hold the report itself, close of `R-1` to close of `R` (this is the "hold through or not" number; also reported:
how big a normal reaction day is in units of a normal day, and how often it is worse than -2 and -3 normal days).

**B. Drift after the report (30).** Five reaction groups: big up `z >= 2`; up `0.5 <= z < 2`; flat `|z| < 0.5`;
down `-2 < z <= -0.5`; big down `z <= -2`. Five holds: 1, 3, 5, 20, 60 days. 25 cells, plus the gap between big up and big
down at each hold (5). Big down is the bad-report mirror of big up.

**C. Volume (12).** Good `z >= 1` and bad `z <= -1`, each split into high volume (relative volume >= 2) and normal (< 2),
holds 5 and 20 days: 8 cells, plus high-minus-normal for each (4).

**D. Second day (10).** D1, D2: after big up / big down, the whole next day, close of `R` to close of `R+1`.
D3-D10: good (`z >= 1`) or bad (`z <= -1`), split by whether day `R+1` closed in the same direction as the reaction or against
it; bought at the open of `R+2`, held 5 and 20 days (8 cells).

**E. A swing rule that refuses to hold a report (3).** Three base rules per stock, equal weight across list A, trade at the next open:
E1 always hold; E2 hold while the close is above its 50-day average; E3 buy when RSI(2) < 10 with the close above its 200-day
average, sell when the close is above its 5-day average or after 10 days. Each is run as written and again with the report
skipped: out at the close of `R-1`, back in at the open of `R+1` if the rule still wants to be in. The test is the daily
difference between the two versions (after costs), plus return, volatility, Sharpe, worst drop and time invested for both.
Neighbours shown: out from the open of `R-1`; back in at the close of `R`.

**F. Index in earnings season (4).** F1: SPY daily close-to-close return on days dated Jan 15-Feb 10, Apr 15-May 10,
Jul 15-Aug 10, Oct 15-Nov 10 against all other days. F2: SPY on days dated the 1st-14th of Jan, Apr, Jul, Oct against all
other days. F3: QQQ, same windows as F1. F4: SPY on the busiest tenth of days by number of list A+B companies with `R` on that
day (real dates, 2003-2016 halves) against other days. Size of the move (not direction) in and out of season is printed as description only.

## 5. Pass marks

A test PASSES only if all of these hold:
1. same sign in DISCOVER and CONFIRM, |t| >= 2.0 in each, and |t| >= 3.5 on the two together (64 tests plus neighbours is "about a hundred");
2. luck check: the whole set of 64 tests is rerun with every report date slid by +221, +347, +599, +851 and +1103 trading
   days inside each stock's own history (wrapping around; these land mid-quarter, away from real reports), and the season
   windows slid the same way. The number of tests passing mark 1 on real dates must be clearly above the number on slid dates.
   A softer count (same sign, |t| >= 2 in both halves) is reported for real and slid dates side by side;
3. the average abnormal gain per trade is still positive after 0.10% (and shown after 0.20%) for a BUY rule. A STAY OUT rule
   needs no cost test but must say what it saves;
4. neighbouring settings have the same sign (reaction threshold 1.5 / 2.5 / 3, holds either side, volume threshold 1.5 / 3);
5. one bar late: same sign and at least half the size;
6. list B: same sign;
7. peek test: the rule's positions rebuilt on data cut short at eight dates match exactly (zero mismatches).

Same sign in both halves with |t| between 2 and 3.5 together is written as "weak, not proven". Everything else is "fail".
For any rule that is frozen for trading: return per year, volatility, Sharpe, worst drop, share of time invested, and alpha
against holding list A equally (and against SPY) with its t-value.

The slid-date run doubles as a second question worth an answer: is the drift after a big earnings day any different from the
drift after an equally big move on an ordinary day?

## 6. What will be handed in

`RESULTS.md` (verdict, scoreboard of all 64, at most 3 frozen rules with their Pine v6 wording, weakest points, and a plain
"hold through earnings or not" answer), `run_all.sh` (fetch + every table), `run_locked.sh <from> <to>` for the frozen rules.
No price files and no SEC files in git.

## 7. Additions after this line are dated and made before the thing they describe is run

### 2026-12-31, addition 1: the report-date rule, frozen before any signed return was computed

Seen so far: only filing lists (forms, dates, times, item numbers). No return of any kind has been computed yet.
What the filing lists showed: of about 9,300 quarters (10-Q / 10-K filed from April 2003), 83% have exactly one 8-K tagged
2.02 / 12 between the period end and the 10-Q / 10-K, 11% have two or more, 6% have none (most of those in 2003, when the tag was new).
Acceptance times cluster at 6-9am and just after 4pm New York time, as expected for results announcements.

Frozen rule (`build_events.js`):
1. Quarter = one 10-Q, 10-K or 10-K405 with a period end `P`, filed on day `F`. Amendments are ignored.
2. Candidates = 8-Ks with item 2.02 or 12, filed after `P` and on or before `F`.
3. One candidate: that is the report. No candidate: no event for that quarter (nothing is guessed).
4. Several candidates: the full text of each is fetched from EDGAR and scored 0-3 for containing an income statement, a balance
   sheet and a cash-flow statement (results announcements carry them; monthly sales and pre-announcements do not). Highest
   score wins; ties go to the earliest accepted. If every score is 0: the earliest candidate filed at least 10 days after `P`,
   else the earliest.
5. Companies that changed SEC number (mergers, new holding companies): the older number is used until the first filing of
   the newer one. MRK: the present number was Schering-Plough's before 2009-11-03, so it counts only from that day.
6. Reaction day `R` as in section 1. Events with fewer than 80 bars before `R` are skipped (no volatility yet).
7. Tickers dropped, known before any return: no price on Yahoo (EA, JNPR, BK, WBA, K, JWN, X from list B; SNAP, UBER, PLTR,
   COIN, NIO, RIVN from list A: listed after 2016), foreign filers without 8-Ks (BABA, SHOP). BRK-B rarely files a tagged 8-K
   and will have few events.

Real dates are thin in 2003 because of the 6% gap above; the DISCOVER period keeps its planned start and simply has few 2003 events.

### 2027-01-01, addition 2: follow-up checks, written after the first full run and before running them

The first full run (sections 0-10 of `out/analysis.txt`) showed three things that the plan as written cannot settle:

1. Family E passes its mark on slid dates too (skipping ANY day four times a year loses money after costs). So the planned
   E test mostly measures trading cost. Added: E at zero cost, on real dates and on the slid dates, side by side. Only the gap
   between real and slid says anything about reports.
2. All five planned slide offsets are a whole number of quarters plus half a quarter, so every slid run looks at the same
   mid-quarter spot. Added: five more offsets at mixed spots in the quarter: +263, +412, +655, +930, +1201 trading days.
   Both sets are reported; the pass rule is unchanged.
3. Description only, no pass or fail, not counted as ideas: the average abnormal return on each day from R-20 to R+20
   (lists A and B), and the main rows rerun on lists A and B pooled into one panel.

Frozen-rule reporting (decided now, before it is computed): a BUY rule is also shown as a small portfolio on list A:
every live signal gets 1 / max(5, number of live signals) of the account, idle money earns T-bills, every change of
weight pays cost. Reported: return per year, volatility, Sharpe, worst drop, time invested, alpha against holding list A
equally and against SPY. Peek test: positions rebuilt with all prices and volumes hidden after eight cut dates.

Count of tests so far: 64 planned. Robustness reruns of the same 64 (one bar late, list B, 6 neighbouring settings, 5 slid
runs, proxy) are not new ideas. Addition 2 adds no new ideas either: item 1 is two of the planned E tests at another cost,
item 3 is description.

### 2027-01-01, addition 3: one more test, written before it is run (test 65)

Reason: TradingView's manual (read today) documents `request.earnings()` and the `earnings.future_*` variables but does not
say whether a report released after the close appears on the report day's bar or on the next bar. Rule 1 as tested needs
the reaction bar. So one variant that needs no timing knowledge is added:

**V1, "two-bar" version of the big-up rule.** Report bar `E` = the first trading day on or after the New York calendar date
of the 8-K (this imitates a calendar that only knows the report date). Own volatility = standard deviation of daily returns
over the 60 bars before `E`. At the close of `E+1`, take whichever of the two days `E`, `E+1` moved more (in absolute
close-to-close terms). If that move is +2 volatilities or more: buy at the open of `E+2`, sell at the close of `E+4`
(three days held). Mirror for -2 or less is reported as description. Same pass marks as the other tests; lists A and B.
Total ideas tested: 65.
