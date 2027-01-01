# PLAN: macro data timing (written 2026-12-31, before any data was downloaded or any test run)

Question: does public economic data (not prices) help decide between stocks, bonds and cash on a monthly schedule,
and does it add anything once the plain 10-month price average rule is known?

Nothing below has been tested yet. When this file was written the price and economic data hosts were not even reachable
from this session, so no number has been seen. Anything added later is appended at the bottom with a date, before it is run.

## 1. Data

Prices (Yahoo public chart endpoint, same one as `Quant ideas backtest/fetch.js`, fetched with the end date 2016-12-31 so
later bars never reach the disk): `VFINX` (S&P 500 fund, dividends included), `^GSPC` (index, no dividends, trading calendar),
`VUSTX` (long Treasury fund), `VFITX` (intermediate Treasury fund), `^IRX` (13-week T-bill yield, cash rate), `DX-Y.NYB`
(dollar index), `SPY` (only to reproduce the `check.js` sanity figure).

Economic series (St. Louis Fed, keyless CSV download; observations up to 2016-12-31 only):

| Short name | Series | What it is |
|---|---|---|
| CURVE | `GS10`, `TB3MS` | 10-year Treasury yield minus 3-month bill (bill converted from discount to bond-equivalent yield) |
| CREDIT | `BAA`, `AAA` (neighbour: `BAA` minus `GS10`) | Moody's Baa minus Aaa corporate yield |
| CLAIMS | `ICSA` | weekly initial jobless claims; I build the 4-week average myself |
| UNRATE | `UNRATE` | unemployment rate |
| INDPRO | `INDPRO` | industrial production |
| HOUSING | `HOUST` | housing starts |
| RETAIL | `RSAFS` from 1992, `RETAIL` (discontinued) before, divided by `CPIAUCSL` | real retail sales. If `RETAIL` is not served, this series runs from 1992 only and I say so |
| MONEY | `M2SL` divided by `CPIAUCSL` | real M2 |
| REALRATE | `TB3MS` minus 12-month change of `CPIAUCSL` | real short rate |
| INFLATION | `CPIAUCSL` | inflation trend |
| DOLLAR | Yahoo `DX-Y.NYB` | the dollar |
| FCI | `NFCI` (neighbour: `ANFCI`) | Chicago Fed financial conditions index |
| (scoring only) | `USREC` | NBER recession months. Used only to score hits and misses, never as a signal |

"Nothing after 2016-12-31" also applies to revisions where the source allows: the revised data set is requested as it stood on
2016-12-31 (ALFRED vintage date) if that endpoint works without a key; if not, today's revised numbers cut at 2016-12-31 are
used and that is stated in the results.

## 2. The publication trap: four versions of every signal

Decisions are taken on the last trading day of month t and traded at the first close of month t+1.

- **L0 "no delay" (the cheat):** the number that describes month t is used at the end of month t. Impossible in real life.
- **L1 "proper delay":** the number that describes month t-1 is used at the end of month t (so the position it drives is held in
  month t+1, the second month after the month the number describes, as the brief requires). All monthly releases used here
  (jobs, production, housing, retail, CPI, M2) are out before the end of the following month. Weekly claims: only weeks that ended
  at least 5 days before the decision day (they are published on the Thursday after the week ends).
- **L2 "one more month":** one month later still. Extra safety, and it doubles as the "one bar late" test for the signal.
- **V "vintage":** for each decision day, the series exactly as it was published on that day (ALFRED), where ALFRED has vintages
  that far back. This removes revisions as well as the delay. Where a series has no vintage old enough, V falls back to L1 for
  those months and the coverage is reported. If the keyless vintage download cannot be made to work in reasonable effort, V is
  dropped, results rest on L1, and revisions are stated as a known weakness.

Series that are market prices (CURVE, CREDIT, DOLLAR) are known the day they happen and are not revised, so their proper
version is the month-t value (L0 = proper); L1 is shown for them only as a lateness test. FCI is weekly (proper: weeks ending at
least 5 days before the decision day) but is re-estimated over its whole history every week and was first published in 2011;
before 2011 every value is a back-fill that nobody could have seen. That cannot be repaired with a delay and will be flagged.

**The verdict rests on the proper version (L1, or month-t for market prices) and on V where available.** For every rule the
results show L0 against proper: that gap is the size of the cheat.

## 3. Signals (a "warning" is 1 or 0 each month). One main setting each, fixed now, plus neighbours

| # | Name | Main warning | Neighbours |
|---|---|---|---|
| 1 | CURVE | 10y minus 3m (monthly averages) below 0 | below +0.5, +0.25, -0.25; below 0 in any of the last 6 months |
| 2 | CREDIT | Baa minus Aaa above its own 12-month average | 6, 9, 18, 24-month average |
| 3 | DOLLAR | dollar index month-end close above its 12-month average | 6, 9, 18, 24 |
| 4 | FCI | latest published NFCI above 0 | above -0.25, +0.25; ANFCI above 0; NFCI above its 52-week average |
| 5 | CLAIMS | 4-week average at least 10% above its value 52 weeks earlier | 0%, 5%, 15%, 20% |
| 6 | UNRATE_MA | unemployment rate above its 12-month average | 6, 9, 18, 24 |
| 7 | UNRATE_RISE | 3-month average of the unemployment rate at least 0.5 above the lowest 3-month average of the previous 12 months | 0.3, 0.4, 0.6, 0.7 |
| 8 | INDPRO | industrial production below its level 12 months earlier | 3, 6, 9, 18 months earlier |
| 9 | HOUSING | 3-month average of housing starts more than 10% below a year earlier | 0%, 5%, 15%, 20% |
| 10 | RETAIL | real retail sales below their level 12 months earlier | 12-month change below -2%, -1%, +1%, +2% |
| 11 | MONEY | real M2 below its level 12 months earlier | 12-month change below -2%, -1%, +1%, +2% |
| 12 | REALRATE | 3-month bill minus 12-month CPI inflation above 2 points | 1, 1.5, 2.5, 3 |
| 13 | INFLATION | 12-month CPI inflation more than 1 point higher than 12 months before | 0, 0.5, 1.5, 2 |

The direction of every warning is fixed here from common reasoning (tight money, weak activity, stress = bad for stocks) and is
not flipped after seeing results. A rule whose sign comes out wrong is reported as wrong.

Combinations (count of main-setting warnings, proper versions; a series that does not exist yet counts as no warning):

- ALL: warning when at least k of the 13 are on, k = 2, 3, 4, 5, 6, 7
- ECON (numbers 5 to 13, the released statistics): k = 1, 2, 3, 4
- FIN (numbers 1 to 4, market-based): k = 1, 2, 3

There is no "main k". A count rule can pass only at a k whose two neighbours (k-1 and k+1, where they exist) have the same
sign in both halves.

## 4. Rules built from each warning W (26 signals x 4 rules = 104 pre-declared tests)

- **SC** stocks or cash: hold `VFINX` when W = 0, T-bills when W = 1.
- **SC+T** macro inside trend: T-bills only when W = 1 AND the price trend is down, otherwise `VFINX`.
- **SB** and **SB+T**: the same with `VUSTX` instead of T-bills (neighbour: `VFITX`).

Price trend ("TREND10", the benchmark to beat): `VFINX` dividend-adjusted month-end close above the average of its last 10
month-end closes (current one included) = up. Neighbour for the benchmark itself: 8 and 12 months.

Benchmarks: HOLD (`VFINX`), TREND10 (stocks or cash; stocks or bonds for the SB family), and holding `VUSTX`.

## 5. Samples and periods

- **Primary, stocks or cash:** from the first month in which `VFINX` has 10 month-end closes on Yahoo, to 2016-12. The months
  are cut in two equal halves: first half = discovery, second half = confirmation (the code prints the boundary).
- **Primary, stocks or bonds:** from the first month `VUSTX` and the trend both exist, to 2016-12, halved the same way.
- **Secondary, labelled as such, never used for a pass:** stocks or cash from 1968 on `^GSPC` before the fund starts. `^GSPC`
  has no dividends, so the rule collects full T-bill interest when out while holding is missing its dividends; this flatters
  timing by roughly the dividend yield times the share of time out. It is shown only because it adds the 1970 and 1974 recessions.
- The recession scorecard (section 8) needs no returns and starts when each signal starts (1967 at the latest for most).

## 6. Engine and costs

Python, daily closes. The position decided on the last trading day of a month applies from the first close of the next month
(for these funds that is exactly what `yq.js` does). Idle money earns `^IRX`/252 per trading day. Cost 0.03% per side
(a stocks-to-bonds switch is two sides); every table also at double cost. The engine is checked against the rulebook's sanity
figure (SPY held 2003-2016: about 8.95% a year, Sharpe 0.49) before anything else is run.

## 7. Numbers reported for every test, per half and in full

Return per year, volatility, Sharpe, worst drop, share of time in stocks, switches per year (daily engine); and, on months
measured first close to first close (one number per month):

- **t-alone:** alpha of the rule against HOLD, with its t-value (regression of the rule's monthly excess return on HOLD's).
- **t-given-trend:** alpha with t-value when TREND10's excess return is added to that regression ("does it add to trend?").
  For the +T rules this is the headline number.
- **warning-month test:** average stock excess return in the month after a warning against the month after no warning
  (like with like: same market, same kind of month), with t; and the same with the trend state as a control.

## 8. Recessions: hits, misses, false alarms (the "6 events" trap)

NBER peak P and trough T from `USREC`. For every signal (main setting, proper version, and L0 beside it) and every recession:

- first warning month inside [P-12, T]; lead in months against P (positive = before the peak)
- **timely hit** if that first warning is at or before P+3; **late hit** if later but before T; **miss** if none
- stock result: `^GSPC` month-end price from its high inside [P-12, T] to its low after that high; what holding lost there
  and what the SC rule lost there (price only on both sides)
- **false alarms:** runs of warning months that touch no [P-12, T] window: number of runs and number of months

A rule is NOT allowed to pass because it "called them all". With 5 to 7 recessions that is a fit to a handful of events;
the pass marks below are about returns in two separate halves and the luck check.

## 9. Luck check (time-slid signal)

Every warning series is slid in time (rotated) by every whole number of months from 12 to N-12, where N is the sample length,
so its on/off pattern and its share of time on are kept but its timing against the market is destroyed. For +T rules only the
macro warning is slid; the trend stays real (the question there is whether macro adds to trend). Reported:

- per rule: where the real t sits among the slid t's (share of slid runs that do as well or better)
- for the whole search: with all 26 signals slid together by the same amount, how many of the 104 rules are "winners"
  (positive alpha in both halves and full-sample t at least 2) in each slid run: average, 95th percentile and maximum, next to
  the real count. If the real count is not clearly above the slid counts, nothing was found.

## 10. Pass marks (fixed now)

Count of tests: 104 pre-declared rules, about 210 neighbour rules, each seen in up to four data versions; call it a few hundred.
So the bar is |t| of 3.5.

A rule **passes** only if all of these hold on the proper (or vintage) data version:

1. alpha positive in discovery AND in confirmation (t-alone for SC and SB; t-given-trend for SC+T and SB+T)
2. full-sample t of that alpha at least 3.5
3. fewer than 5% of slid runs do as well
4. still positive in both halves at double cost, and one month late (L2)
5. at least 3 of its 4 neighbours positive in both halves
6. peek test: the signal rebuilt on data cut at 8 different dates matches the full build exactly (zero mismatches)

"**Worth watching, not proven**": 1, 3, 4, 5, 6 hold and the full-sample t is at least 2. Anything else: **fail**.

"Smaller drops" alone is never a pass. Results state what the rule makes against holding at the same risk (the alpha).

## 11. Frozen rules and the locked years

At most three rules are frozen: the ones that pass. If nothing passes, `run_locked` still runs three rules named here in
advance, so the coordinator can watch them on the locked years, and the results label them "not proven":

1. TREND10 (the benchmark)
2. UNRATE_MA SC+T (out only when unemployment is above its 12-month average and price is below its 10-month average)
3. ALL count k = 4, SC+T

`run_locked.sh FROM TO` downloads into a separate folder with the end date TO and scores only FROM..TO. I will run it only on
dates before 2017 to show it works.

## 12. What I expect

Most of this to fail. The honest prior: unemployment-type rules are known in the literature (which is a selection effect in
itself), the yield curve leads by so long that it is poor for timing, and the delay should remove a visible part of every
"no delay" result.

---

## Appended 2026-12-31, after the data was downloaded and checked, still before any signal or rule was run

Nothing in this section comes from a backtest. It records what the data check found and fixes the handling in advance.

**A1. Sanity figure reproduced.** The shared engine (`yq.js`) on the prices downloaded here prints SPY held 2003-2016 at
8.95% a year, Sharpe 0.487, as the rulebook says. The Python engine gives the same figures for `VFINX` (9.00%, 0.488) as `yq.js`.

**A2. Yahoo's `VFINX` is wrong on 8 days in 1980-1986, and this would bias every timing test.** On one or two days late each
December from 1980 to 1986 the "adjusted" fund price falls 1.2% to 6.6% while the S&P 500 index does not move: year-end
capital-gain payouts that Yahoo's adjustment does not know about (its event list for the fund holds dividends only). Left alone,
holding the fund loses about 27% that it did not really lose, and any rule that happens to be in cash on those days is credited
with dodging a loss that never happened. Repair rule, fixed now: a day is repaired when the fund's return is more than 1 point
below the index's return and the gap is not undone on the day before or the day after; on such a day the fund's return is
replaced by the index's price return. That selects exactly these days: 1980-12-30, 1981-12-29, 1982-12-28, 1983-12-28,
1984-12-28, 1985-12-27, 1986-12-09, 1986-12-30. All results use the repaired series; holding is also shown unrepaired once so
the size of the problem is on record. This matters for every other session that uses `VFINX` before 1987.

**A3. Bond funds, same illness, 3 days.** `VUSTX` falls 5.7% on 1992-12-11 and rises 6.8% on 1992-12-31 (a payout booked on the
wrong day; it cancels inside one holding month), and `VFITX` falls 3.2% on 1993-12-31, each time with the other Treasury fund
flat. Repair rule: when `VFITX` minus 0.45 times `VUSTX` differs from zero by more than 2 points on a day, with no reversal
on the day before or after, the fund that moved more than 2% gets the other fund's return scaled by 0.45 (or by 1/0.45).

**A4. Vintage data works, and covers the test window.** The St. Louis Fed's ALFRED download form gives, without a key, every
value ever published with its publication day. First vintages: unemployment 1960, industrial production 1927, housing starts
1960, retail sales 1966 (`RETAIL` to 2001, `RSAFS` after), CPI 1972, M2 1980-02, jobless claims 2009-05, NFCI 2011-05. So
version V is real first-release data for the whole primary window (1980 on) for signals 6 to 13, and only from 2009 / 2011 for
claims and the financial conditions index (proper-delay values before that). The "revised" data set is the ALFRED vintage of
2016-12-31, so no revision made after that day is in any file. In that vintage the Moody's yields end in 2016-09 and the
recession flag in 2014-08; missing months count as "no warning" / "no recession".

**A5. Clarifications of the plan above (no change of substance).**
- The "one bar late" test in pass mark 4 delays the whole position by one month (macro signal and price trend together). For
  the plain SC and SB rules on monthly statistics this is the same thing as L2; for the +T rules it is stricter.
- CREDIT has five neighbours (four averaging lengths and the Baa-minus-Treasury spread), FCI four. Pass mark 5 reads
  "at least three quarters of the neighbours".
- The weekly-data version L0 uses every week that ended on or before the decision day, published or not.
- t-values are from plain least squares on monthly returns, as in `yq.js`; the luck check is the judge of whether they mean anything.

---

## Appended 2026-12-31, after the first full run. Corrections that make the test stricter, and the attack list

The first full run was looked at before this section was written. Its scoreboard is kept in git history
(`results/` of the commit that adds this section's code is the corrected one). What changes and why:

**A6. The stocks-or-bonds benchmark in the plan was too easy (my mistake).** Section 7 measured SB rules by alpha against
holding stocks. But over 1986-2016 simply holding the bond fund has an "alpha" of about 5% a year against stocks (t 2.9): bonds
had a great run and move differently from stocks. Any rule that sits in bonds half the time collects that with no timing skill
at all; one count rule "passed" on exactly this. Like with like demands the comparison with a fixed mix. From now on the alpha
of SB and SB+T rules is measured against holding stocks AND holding bonds together (and TREND10 stocks-or-bonds as well for
SB+T). The old number stays in the table as "t vs stocks only" for the record. The luck check uses the same corrected benchmark.

**A7. A pass needs the mark on BOTH data versions.** Section 10 said "on the proper (or vintage) data version". Read strictly
from now on: both halves positive, the full-sample t mark (3.5 for a pass, 2 for "worth watching") and the luck mark (under 5%)
must all hold on the proper-delay data AND on the first-release (vintage) data. First-release data is what an investor
actually saw, so where the two disagree the vintage one rules.

**A8. Faulty measurement fixed.** The "bear market around each recession" was defined as the S&P 500 high inside the window
to the low after that high. When the index ends the window at a new high (1980, 1990-91) that gives zero. It is now the
largest fall between two month-ends inside the window [peak-12 months, trough]. No effect on any pass mark.

**A9. Attacks on the best results (diagnostics, not new ideas; none of them can turn a fail into a pass).** For every rule
that is not a plain fail, and in any case for the count rules ALL>=3, ALL>=4 and UNRATE_MA:
- alpha with single episodes removed: 1981-82, 1987 (September to November), 2000-02, 2008-09, one at a time
- leave one signal out of the count (13 variants) on both data versions
- the whole-search luck check repeated on first-release data, and where the best real t sits among the best t of each slid search
- alpha per half on first-release data next to revised data

Count of tests after this section: unchanged for the pre-declared rules (104 + 212 neighbours); the attacks add about 80
diagnostic runs that are reported but cannot pass anything.

**A10 (2027-01-01, bookkeeping only).** A2 says the 8 `VFINX` days cost "about 27%": that was the plain sum of the gaps.
Compounded it is 24.6% (`check_funds.js`). During this session the owner asked for the fund-price finding to be written into
the shared rulebook: `research_notes/START_HERE.md` and the fund comment in `Quant ideas backtest/universe.js` were edited in
a separate commit for that reason only. No other file outside this folder was changed; `yq.js` was not touched.
