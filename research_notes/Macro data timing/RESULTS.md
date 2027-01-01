Data sources were reachable: prices from Yahoo's public chart endpoint, economic series and their first-release history from the St. Louis Fed (FRED / ALFRED), no key, nothing dated after 2016-12-31. The shared engine reproduces the rulebook's sanity figure (SPY held 2003-2016: 8.95% a year, Sharpe 0.487).

# Macro data timing: results

Question: does public economic data (not prices) help decide between stocks, bonds and cash once a month, and does it add
anything once the plain 10-month price average rule is known?

## Verdict

**What is real:** as a group, economic warning signs do line up with weak stock months more often than luck allows, even when
every number is used only as it was first published: 12 of the 104 pre-declared rules clear a soft mark, against 2.6 on average
(9 at the 95th percentile) when the same search is re-run on 344 time-slid copies of the signals. **What is not:** no single
rule passes (0 of 104), the whole effect comes from two bear markets (2000-02 and 2008-09; without them the best t-values fall
to about 2 or below; in 1980-1998 the rules average t 0.6 and in 1968-1980 t -0.3), and macro data does not demonstrably add to
the 10-month price rule (2 soft winners against 0.7 by luck, which 14% of lucky runs match). **How sure:** quite sure that
there is no proven rule here, and that the popular "it called every recession" record is worthless for timing stocks; not
sure whether the weak group effect is a small real edge or two lucky events.

What to do with this as a retail investor: nothing yet. If you want one thing to watch, it is "unemployment above its
12-month average while price is below its 10-month average" (rule 2 below), and it is frozen here as **not proven**.

## What was tested

- 13 economic warnings, each with one setting fixed in `PLAN.md` before any data was downloaded, plus 13 "count of warnings"
  rules. A warning is either on or off at each month end.
- 4 ways to trade each of those 26 signals, so 104 pre-declared rules: leave stocks for T-bills when the warning is on;
  leave only when the warning is on AND price is below its 10-month average; and the same two with long Treasury bonds
  instead of T-bills.
- Stocks: `VFINX` (S&P 500 fund, dividends included). Bonds: `VUSTX`. Cash: 13-week T-bill yield (`^IRX`). Decision on the
  last trading day of the month, trade at the first close of the next month, 0.03% cost per side.
- Stocks-or-cash sample: November 1980 to December 2016 (434 months). Discovery half to November 1998, confirmation half after.
  Stocks-or-bonds sample: June 1986 to December 2016 (367 months), halved in August 2001.
- Every rule was run on four versions of the economic data: **no delay** (the cheat), **proper delay**, **one more month**,
  and **first-release** (each month's numbers exactly as they stood in the Fed's archive on that decision day, so neither
  late publication nor later revision can leak in). First-release data exists for the whole test window for unemployment,
  industrial production, housing starts, retail sales, CPI and M2; for jobless claims only from 2009 and for the financial
  conditions index only from 2011.

| Short name | Warning is on when | Share of months on |
|---|---|---|
| CURVE | 10-year Treasury yield minus 3-month bill yield is below 0 | 8% |
| CREDIT | Baa minus Aaa corporate yield is above its own 12-month average | 47% |
| DOLLAR | dollar index is above its 12-month average | 53% |
| FCI | Chicago Fed financial conditions index is above 0 | 26% |
| CLAIMS | 4-week average of jobless claims is at least 10% above a year earlier | 18% |
| UNRATE_MA | unemployment rate is above its 12-month average | 34% |
| UNRATE_RISE | 3-month average unemployment is at least 0.5 above its low of the previous 12 months | 23% |
| INDPRO | industrial production is below its level 12 months earlier | 22% |
| HOUSING | 3-month average of housing starts is more than 10% below a year earlier | 21% |
| RETAIL | retail sales after inflation are below their level 12 months earlier | 20% |
| MONEY | M2 after inflation is below its level 12 months earlier | 19% |
| REALRATE | 3-month bill yield minus 12-month inflation is above 2 points | 42% |
| INFLATION | 12-month inflation is more than 1 point higher than a year before | 22% |
| ALL>=k | at least k of the 13 warnings are on (k = 2 to 7) | 82% down to 14% |
| ECON>=k | at least k of the 9 released statistics (CLAIMS to INFLATION) are on (k = 1 to 4) | 84% down to 22% |
| FIN>=k | at least k of the 4 market-based ones (CURVE to FCI) are on (k = 1 to 3) | 76% down to 12% |

## Benchmarks (what every rule has to beat)

| | Period | % a year | Volatility | Sharpe | Worst drop | Time in stocks |
|---|---|---|---|---|---|---|
| Hold `VFINX` | 1980-2016 | 10.91 | 17.7 | 0.43 | -55% | 100% |
| T-bills | 1980-2016 | 4.38 | | | | 0% |
| 10-month price rule (TREND10), stocks or cash | 1980-2016 | 10.73 | 13.1 | 0.52 | -33% | 76% |
| Hold `VFINX` | 1986-2016 | 9.82 | 18.3 | 0.43 | -55% | 100% |
| Hold `VUSTX` | 1986-2016 | 7.72 | 10.4 | 0.45 | -18% | 0% |
| TREND10, stocks or bonds | 1986-2016 | 11.68 | 14.4 | 0.61 | -33% | 77% |

TREND10 itself is not proven either: its alpha against holding is 2.68% a year with t 2.07 over the whole window, and that
is -0.12% (t -0.08) in the discovery half and +4.19% (t 2.25) in the confirmation half. Its worst drop of 33% is the October
1987 crash, which no monthly rule can dodge. The 8-month and 12-month versions give the same picture (t 2.24 and 2.18).

## Scoreboard

The t-value is the t of the rule's alpha (its extra return per year at the same risk) against what it must beat: holding
stocks for "stocks or cash"; holding stocks and TREND10 for "cash only if price trend is also down"; a fixed mix of stocks and
bonds for "stocks or bonds"; that mix and TREND10-with-bonds for the last kind. Discovery t, confirmation t and the first
"full" column use revised data with the proper delay; the next column is the same rule on first-release data. "Luck" is the
share of time-slid copies of the same rule that do at least as well. The last number column is the rule's return after
doubled costs with holding's return for the same window in brackets.

Pass needs all of: positive alpha in both halves, full t of at least 3.5 (316 settings were tried, so the bar is 3.5), luck
under 0.05, both of those on revised AND first-release data, still positive in both halves at double cost and one month late,
neighbouring settings agreeing, zero peek-test mismatches. "Watch" is the same with t of at least 2.

**Result: 0 pass, 7 watch, 97 fail.**

| Idea | Rule | Discovery t | Confirmation t | Full t, revised data | Full t, first-release data | Luck: share of slid runs as good (first-release) | % a year at double cost (holding) | Result |
|---|---|---|---|---|---|---|---|---|
| CURVE | stocks or cash | 1.6 | 0.5 | 1.4 | 1.4 | 0.11 | 11.4 (10.9) | fail |
| CREDIT | stocks or cash | 0.2 | 1.8 | 1.7 | 1.7 | 0.06 | 9.2 (10.9) | fail |
| DOLLAR | stocks or cash | 0.1 | 1.0 | 1.1 | 1.1 | 0.22 | 8.4 (10.9) | fail |
| FCI | stocks or cash | 1.4 | 1.3 | 1.8 | 1.8 | 0.11 | 10.3 (10.9) | fail |
| CLAIMS | stocks or cash | -0.1 | 2.0 | 1.9 | 1.9 | 0.03 | 11.2 (10.9) | fail |
| UNRATE_MA | stocks or cash | 0.0 | 2.2 | 2.0 | 2.3 | 0.04 | 10.7 (10.9) | fail |
| UNRATE_RISE | stocks or cash | -0.4 | 2.3 | 2.0 | 1.9 | 0.08 | 11.1 (10.9) | fail |
| INDPRO | stocks or cash | 0.0 | 2.1 | 2.1 | 1.3 | 0.14 | 11.2 (10.9) | fail |
| HOUSING | stocks or cash | 2.2 | 1.3 | 2.5 | 2.5 | 0.01 | 11.8 (10.9) | watch, not proven |
| RETAIL | stocks or cash | 0.6 | 2.1 | 2.3 | 1.3 | 0.14 | 11.5 (10.9) | fail |
| MONEY | stocks or cash | -0.3 | -0.1 | -0.6 | -0.9 | 0.78 | 9.5 (10.9) | fail |
| REALRATE | stocks or cash | 0.1 | -0.6 | -1.0 | -0.9 | 0.81 | 6.9 (10.9) | fail |
| INFLATION | stocks or cash | 1.0 | 0.6 | 1.2 | 1.0 | 0.17 | 10.3 (10.9) | fail |
| ALL>=2 | stocks or cash | -0.3 | 1.7 | 1.2 | 1.8 | 0.10 | 5.7 (10.9) | fail |
| ALL>=3 | stocks or cash | 3.2 | 2.7 | 4.4 | 3.4 | 0.00 | 11.4 (10.9) | fail |
| ALL>=4 | stocks or cash | 1.1 | 2.2 | 2.5 | 3.3 | 0.01 | 10.6 (10.9) | watch, not proven |
| ALL>=5 | stocks or cash | 0.2 | 2.6 | 2.4 | 1.6 | 0.14 | 11.4 (10.9) | fail |
| ALL>=6 | stocks or cash | 0.3 | 1.4 | 1.5 | 1.0 | 0.23 | 10.7 (10.9) | fail |
| ALL>=7 | stocks or cash | 0.5 | 1.3 | 1.6 | 1.3 | 0.17 | 11.0 (10.9) | fail |
| ECON>=1 | stocks or cash | 0.1 | 2.5 | 2.0 | 1.5 | 0.18 | 6.5 (10.9) | fail |
| ECON>=2 | stocks or cash | 1.9 | 1.9 | 2.8 | 2.3 | 0.04 | 10.1 (10.9) | watch, not proven |
| ECON>=3 | stocks or cash | 0.9 | 2.3 | 2.4 | 2.4 | 0.04 | 10.9 (10.9) | fail |
| ECON>=4 | stocks or cash | -0.5 | 2.0 | 1.6 | 1.3 | 0.20 | 10.6 (10.9) | fail |
| FIN>=1 | stocks or cash | 1.5 | 1.7 | 2.1 | 2.1 | 0.05 | 6.9 (10.9) | fail |
| FIN>=2 | stocks or cash | 0.7 | 1.3 | 1.7 | 1.5 | 0.11 | 9.6 (10.9) | fail |
| FIN>=3 | stocks or cash | 1.2 | 1.8 | 2.4 | 2.8 | 0.01 | 12.0 (10.9) | watch, not proven |
| CURVE | cash only if price trend is also down | 0.5 | 1.0 | 1.1 | 1.1 | 0.12 | 11.4 (10.9) | fail |
| CREDIT | cash only if price trend is also down | 0.6 | -0.2 | 1.0 | 1.0 | 0.14 | 11.5 (10.9) | fail |
| DOLLAR | cash only if price trend is also down | 1.4 | -1.0 | 0.5 | 0.5 | 0.30 | 11.2 (10.9) | fail |
| FCI | cash only if price trend is also down | 1.4 | 0.5 | 1.1 | 1.2 | 0.12 | 11.8 (10.9) | fail |
| CLAIMS | cash only if price trend is also down | 0.5 | 1.4 | 1.9 | 1.9 | 0.02 | 12.6 (10.9) | fail |
| UNRATE_MA | cash only if price trend is also down | 0.2 | 1.8 | 2.1 | 2.6 | 0.01 | 12.7 (10.9) | watch, not proven |
| UNRATE_RISE | cash only if price trend is also down | 0.6 | 1.3 | 1.9 | 1.8 | 0.02 | 12.6 (10.9) | fail |
| INDPRO | cash only if price trend is also down | 0.5 | 1.1 | 1.7 | 1.9 | 0.04 | 12.4 (10.9) | fail |
| HOUSING | cash only if price trend is also down | 0.4 | 0.9 | 1.2 | 1.2 | 0.10 | 12.0 (10.9) | fail |
| RETAIL | cash only if price trend is also down | 1.4 | 1.5 | 2.3 | 0.6 | 0.24 | 12.9 (10.9) | fail |
| MONEY | cash only if price trend is also down | 0.3 | -1.1 | -0.8 | -1.5 | 0.90 | 10.5 (10.9) | fail |
| REALRATE | cash only if price trend is also down | -0.4 | -0.1 | -1.1 | -1.1 | 0.82 | 10.0 (10.9) | fail |
| INFLATION | cash only if price trend is also down | 0.6 | 0.2 | 0.4 | 0.3 | 0.35 | 11.2 (10.9) | fail |
| ALL>=2 | cash only if price trend is also down | 1.0 | 0.8 | 1.5 | 1.7 | 0.05 | 11.1 (10.9) | fail |
| ALL>=3 | cash only if price trend is also down | 1.3 | 1.4 | 2.3 | 1.5 | 0.09 | 12.1 (10.9) | fail |
| ALL>=4 | cash only if price trend is also down | 0.8 | 1.1 | 1.8 | 2.3 | 0.01 | 12.2 (10.9) | fail |
| ALL>=5 | cash only if price trend is also down | 1.3 | 1.4 | 2.3 | 1.4 | 0.06 | 12.8 (10.9) | fail |
| ALL>=6 | cash only if price trend is also down | 0.9 | 0.8 | 1.5 | 1.3 | 0.06 | 12.2 (10.9) | fail |
| ALL>=7 | cash only if price trend is also down | 0.7 | 0.8 | 1.4 | 1.1 | 0.09 | 12.1 (10.9) | fail |
| ECON>=1 | cash only if price trend is also down | -2.9 | 1.4 | 1.2 | 0.9 | 0.28 | 11.1 (10.9) | fail |
| ECON>=2 | cash only if price trend is also down | 1.1 | 1.5 | 2.1 | 1.5 | 0.07 | 12.3 (10.9) | fail |
| ECON>=3 | cash only if price trend is also down | 0.8 | 1.2 | 1.9 | 1.7 | 0.02 | 12.5 (10.9) | fail |
| ECON>=4 | cash only if price trend is also down | -0.0 | 1.0 | 1.3 | 1.3 | 0.06 | 12.0 (10.9) | fail |
| FIN>=1 | cash only if price trend is also down | 1.3 | 0.7 | 1.6 | 1.6 | 0.07 | 11.5 (10.9) | fail |
| FIN>=2 | cash only if price trend is also down | 1.3 | -0.9 | 0.6 | 0.3 | 0.37 | 11.3 (10.9) | fail |
| FIN>=3 | cash only if price trend is also down | 1.5 | 0.5 | 1.5 | 2.0 | 0.01 | 12.2 (10.9) | fail |
| CURVE | stocks or bonds | 1.2 | -1.4 | 0.4 | 0.4 | 0.28 | 9.8 (9.8) | fail |
| CREDIT | stocks or bonds | 0.1 | 1.1 | 0.9 | 0.9 | 0.19 | 9.8 (9.8) | fail |
| DOLLAR | stocks or bonds | 1.2 | -0.7 | 0.0 | 0.0 | 0.47 | 8.4 (9.8) | fail |
| FCI | stocks or bonds | 0.3 | 1.8 | 1.5 | 1.6 | 0.07 | 10.6 (9.8) | fail |
| CLAIMS | stocks or bonds | 0.4 | 1.6 | 1.4 | 1.4 | 0.07 | 10.7 (9.8) | fail |
| UNRATE_MA | stocks or bonds | 0.4 | 2.0 | 1.7 | 1.9 | 0.03 | 11.6 (9.8) | fail |
| UNRATE_RISE | stocks or bonds | 0.1 | 2.6 | 2.0 | 2.0 | 0.05 | 12.3 (9.8) | fail |
| INDPRO | stocks or bonds | 0.1 | 2.0 | 1.6 | 0.8 | 0.18 | 11.5 (9.8) | fail |
| HOUSING | stocks or bonds | 0.6 | 1.7 | 1.6 | 1.7 | 0.04 | 11.1 (9.8) | fail |
| RETAIL | stocks or bonds | 0.7 | 2.1 | 1.9 | 1.2 | 0.08 | 11.5 (9.8) | fail |
| MONEY | stocks or bonds | -0.5 | 0.4 | -0.2 | -0.3 | 0.61 | 9.5 (9.8) | fail |
| REALRATE | stocks or bonds | -0.5 | -1.3 | -0.6 | -0.4 | 0.60 | 7.3 (9.8) | fail |
| INFLATION | stocks or bonds | 0.7 | 1.0 | 1.3 | 1.1 | 0.13 | 11.5 (9.8) | fail |
| ALL>=2 | stocks or bonds | 1.0 | 0.9 | 1.1 | 1.4 | 0.10 | 8.6 (9.8) | fail |
| ALL>=3 | stocks or bonds | 3.0 | 1.9 | 3.1 | 2.0 | 0.02 | 12.7 (9.8) | watch, not proven |
| ALL>=4 | stocks or bonds | 1.8 | 1.5 | 2.2 | 2.6 | 0.00 | 11.7 (9.8) | watch, not proven |
| ALL>=5 | stocks or bonds | 0.1 | 2.4 | 1.8 | 1.3 | 0.09 | 11.6 (9.8) | fail |
| ALL>=6 | stocks or bonds | -0.4 | 1.6 | 1.0 | 1.0 | 0.13 | 10.0 (9.8) | fail |
| ALL>=7 | stocks or bonds | 0.6 | 1.3 | 1.3 | 0.9 | 0.16 | 10.6 (9.8) | fail |
| ECON>=1 | stocks or bonds | 1.0 | 1.8 | 1.9 | 1.4 | 0.13 | 9.7 (9.8) | fail |
| ECON>=2 | stocks or bonds | 1.7 | 1.9 | 2.4 | 1.9 | 0.03 | 12.1 (9.8) | fail |
| ECON>=3 | stocks or bonds | 0.3 | 2.3 | 1.8 | 2.1 | 0.02 | 11.4 (9.8) | fail |
| ECON>=4 | stocks or bonds | -0.0 | 2.3 | 1.8 | 1.5 | 0.07 | 11.4 (9.8) | fail |
| FIN>=1 | stocks or bonds | 1.8 | -0.1 | 0.7 | 0.7 | 0.24 | 8.2 (9.8) | fail |
| FIN>=2 | stocks or bonds | 0.6 | 0.6 | 0.8 | 0.5 | 0.28 | 9.9 (9.8) | fail |
| FIN>=3 | stocks or bonds | 1.4 | 1.2 | 1.5 | 1.9 | 0.00 | 10.9 (9.8) | fail |
| CURVE | bonds only if price trend is also down | 1.4 | 2.3 | 1.3 | 1.3 | 0.07 | 10.7 (9.8) | fail |
| CREDIT | bonds only if price trend is also down | -0.1 | -0.5 | -0.5 | -0.5 | 0.67 | 11.4 (9.8) | fail |
| DOLLAR | bonds only if price trend is also down | 2.1 | -2.0 | -0.7 | -0.7 | 0.75 | 9.9 (9.8) | fail |
| FCI | bonds only if price trend is also down | 0.1 | 0.8 | 0.6 | 1.0 | 0.11 | 11.7 (9.8) | fail |
| CLAIMS | bonds only if price trend is also down | 1.0 | 1.0 | 1.3 | 1.3 | 0.08 | 12.3 (9.8) | fail |
| UNRATE_MA | bonds only if price trend is also down | 0.7 | 1.7 | 1.6 | 2.0 | 0.03 | 12.8 (9.8) | fail |
| UNRATE_RISE | bonds only if price trend is also down | 0.8 | 1.4 | 1.1 | 1.0 | 0.11 | 12.3 (9.8) | fail |
| INDPRO | bonds only if price trend is also down | -0.3 | 1.5 | 1.0 | 1.1 | 0.13 | 12.0 (9.8) | fail |
| HOUSING | bonds only if price trend is also down | -0.5 | 1.3 | 0.8 | 0.8 | 0.19 | 11.4 (9.8) | fail |
| RETAIL | bonds only if price trend is also down | 0.8 | 1.6 | 1.6 | 0.6 | 0.25 | 12.6 (9.8) | fail |
| MONEY | bonds only if price trend is also down | 0.2 | -1.0 | -0.7 | -1.0 | 0.81 | 9.5 (9.8) | fail |
| REALRATE | bonds only if price trend is also down | -1.1 | 2.3 | -0.8 | -0.7 | 0.72 | 9.3 (9.8) | fail |
| INFLATION | bonds only if price trend is also down | 0.5 | 0.0 | 0.3 | 0.2 | 0.40 | 11.5 (9.8) | fail |
| ALL>=2 | bonds only if price trend is also down | 1.6 | -0.7 | 0.5 | 0.9 | 0.19 | 11.8 (9.8) | fail |
| ALL>=3 | bonds only if price trend is also down | 2.0 | 0.4 | 1.6 | 1.0 | 0.10 | 12.8 (9.8) | fail |
| ALL>=4 | bonds only if price trend is also down | 0.8 | 0.7 | 0.8 | 1.7 | 0.04 | 11.9 (9.8) | fail |
| ALL>=5 | bonds only if price trend is also down | 1.0 | 1.1 | 1.2 | 0.6 | 0.22 | 12.4 (9.8) | fail |
| ALL>=6 | bonds only if price trend is also down | -0.2 | 0.9 | 0.5 | 0.6 | 0.20 | 11.3 (9.8) | fail |
| ALL>=7 | bonds only if price trend is also down | 1.3 | 0.6 | 0.7 | 0.5 | 0.25 | 11.5 (9.8) | fail |
| ECON>=1 | bonds only if price trend is also down | -2.4 | 1.1 | 1.1 | 1.0 | 0.21 | 12.0 (9.8) | fail |
| ECON>=2 | bonds only if price trend is also down | 1.3 | 1.3 | 1.7 | 1.3 | 0.09 | 12.7 (9.8) | fail |
| ECON>=3 | bonds only if price trend is also down | 0.1 | 1.5 | 1.1 | 1.3 | 0.07 | 12.1 (9.8) | fail |
| ECON>=4 | bonds only if price trend is also down | -0.6 | 1.4 | 0.8 | 0.9 | 0.12 | 11.7 (9.8) | fail |
| FIN>=1 | bonds only if price trend is also down | 1.9 | -0.5 | 0.5 | 0.5 | 0.32 | 11.9 (9.8) | fail |
| FIN>=2 | bonds only if price trend is also down | 0.9 | -1.5 | -0.7 | -0.8 | 0.75 | 10.6 (9.8) | fail |
| FIN>=3 | bonds only if price trend is also down | 2.0 | 0.0 | 0.6 | 1.2 | 0.07 | 11.3 (9.8) | fail |

Whole-search luck check (the search re-run on 344 time-slid copies, all signals slid together; "winner" = positive alpha in
both halves and full t of at least 2):

| Data version | Rules counted | Real winners | Slid runs: average / 95th percentile / most | Share of slid runs with as many | Best real t | Best t of a slid run: average / 95th percentile / highest |
|---|---|---|---|---|---|---|
| Revised, proper delay | all 104 | 21 | 2.6 / 9 / 15 | 0.000 | 4.36 | 2.37 / 3.41 / 4.68 |
| First-release | all 104 | 12 | 2.6 / 9 / 16 | 0.023 | 3.40 | 2.36 / 3.31 / 4.05 |
| First-release | macro alone (52) | 10 | 2.0 / 7 / 12 | 0.015 | 3.40 | 2.23 / 3.22 / 3.92 |
| First-release | macro inside trend (52) | 2 | 0.7 / 3 / 8 | 0.140 | 2.65 | 1.92 / 2.78 / 4.05 |
| First-release | stocks or bonds (52) | 3 | 1.0 / 5 / 16 | 0.119 | 2.58 | 1.93 / 2.98 / 3.92 |

Read it like this: on the data an investor really had, the search produces 12 winners where luck produces about 3 and
sometimes 16; the single best rule has t 3.40 where the best rule of a purely lucky search reaches 3.31 one time in twenty
and 4.05 at most. That is "probably not pure luck", not "found a rule".

## The publication trap: how big is the cheat?

Same rules, stocks or cash, alpha in % a year against holding, on three versions of the data:

| Rule | No delay, revised numbers (the cheat) | Proper delay, revised numbers | First-release numbers | t: cheat / proper / first-release |
|---|---|---|---|---|
| UNRATE_MA | 3.40 | 2.64 | 2.95 | 2.63 / 2.04 / 2.30 |
| UNRATE_RISE | 2.40 | 2.47 | 2.39 | 1.93 / 1.97 / 1.91 |
| INDPRO | 2.02 | 2.57 | 1.53 | 1.64 / 2.06 / 1.25 |
| HOUSING | 2.16 | 3.10 | 3.14 | 1.82 / 2.48 / 2.53 |
| RETAIL | 3.66 | 2.81 | 1.69 | 2.88 / 2.26 / 1.34 |
| MONEY | -0.84 | -0.49 | -0.82 | -1.01 / -0.56 / -0.90 |
| INFLATION | 1.42 | 1.50 | 1.28 | 1.20 / 1.23 / 1.05 |
| ALL>=3 | 3.36 | 4.96 | 3.96 | 2.95 / 4.36 / 3.40 |
| ALL>=4 | 3.91 | 3.24 | 4.22 | 3.05 / 2.53 / 3.32 |
| ALL>=5 | 3.58 | 3.08 | 2.04 | 2.81 / 2.41 / 1.60 |
| Average of the 19 rules built on released statistics | 2.18 | 2.19 | 1.91 | rules with t of at least 2: 8 / 10 / 6 |

Three things, none of them what I expected:

1. **The delay alone costs nothing on average** (2.18 against 2.19). These warnings switch on for many months at a time, so
   acting a month later hurts about as often as it helps. Single rules move by up to 1.6 points either way, which is noise.
2. **Revisions are the real cheat, about 0.3% a year on average and much more for single series.** Retail sales is the
   showcase: t 2.88 with the cheat, 1.34 on what was actually published. In the whole search, winners drop from 21 on revised
   data to 12 on first-release data.
3. **The best-looking number in this study is a revised-data artefact.** "At least 3 of 13 warnings" scores t 4.36 on revised
   data with the proper delay, 2.95 with no delay, 3.40 on first-release data. A rule whose t moves between 3.0 and 4.4 on
   versions of the same information is telling you how wide the noise is.

Two series could not be cleaned: jobless claims have no archive before 2009 and the financial conditions index none before
2011, and that index is re-estimated over its whole history every week (before 2011 every value is a back-fill that nobody
saw). Their results are upper bounds.

The full table for all 104 rules is in `results/cheat.csv`; how many months each warning differs between versions is in
`results/vintage_vs_revised.csv` (retail sales: 31 of 434 months).

## Does macro add anything once price trend is known?

Not demonstrably. The 26 "cash only if price trend is also down" rules are measured against holding AND the plain TREND10 rule:

- On first-release data 2 of 26 reach t 2 (UNRATE_MA 2.65, ALL>=4 2.31), none in the discovery half, and a lucky search
  matches that 14% of the time. Average t: 0.55 in discovery, 0.75 in confirmation.
- What these rules actually do is stay invested through price dips that come without economic weakness. UNRATE_MA with trend
  is in stocks 87% of the time against 76% for TREND10 alone, makes 13.25% a year against 10.73% for TREND10 and 10.91% for
  holding (first-release data, 1980-2016), with the same 33% worst drop as TREND10.
- All of that gain is in the second half: its alpha against holding and TREND10 is +0.40% a year (t 0.50) in 1980-1998 and
  +3.11% (t 2.30) in 1998-2016. Take out 2000-02 and 2008-09 and the full-sample t is 1.31.
- The plain month-by-month test says the same (proper-delay data): stocks made 0.84% a month over T-bills after "no
  unemployment warning" and 0.16% after a warning; gap 0.68% a month, t 1.40, and t 1.27 once the price trend is accounted for.

## Recessions: "it called them all" (7 events)

Scored on 1968-2016 with proper-delay data. Timely = first warning between 12 months before the business-cycle peak and 3
months after it. False alarm = a run of warning months that touches no recession window.

| Warning | Timely | Late | Missed | False-alarm runs (months) | What the stocks-or-cash rule did with it, 1980-2016 (t, first-release) |
|---|---|---|---|---|---|
| CURVE | 7 of 7 | 0 | 0 | 0 (0) | 1.42 |
| CLAIMS | 7 of 7 | 0 | 0 | 9 (13) | 1.92 |
| UNRATE_MA | 7 of 7 | 0 | 0 | 13 (32) | 2.30 |
| RETAIL | 7 of 7 | 0 | 0 | 9 (14) | 1.34 |
| CREDIT | 7 of 7 | 0 | 0 | 20 (121) | 1.67 |
| INFLATION | 7 of 7 | 0 | 0 | 18 (68) | 1.05 |
| HOUSING | 6 of 7 | 0 | 1 | 5 (16) | 2.53 |
| INDPRO | 5 of 7 | 2 | 0 | 4 (18) | 1.25 |
| UNRATE_RISE | 3 of 7 | 4 | 0 | 1 (2) | 1.91 |
| MONEY | 5 of 7 | 0 | 2 | 5 (50) | -0.90 |
| REALRATE | 5 of 7 | 0 | 2 | 4 (27) | -0.91 |
| DOLLAR (from 1971) | 5 of 6 | 1 | 0 | 15 (153) | 1.10 |
| FCI (from 1973) | 4 of 5 | 0 | 1 | 6 (45) | 1.83 |
| 10-month price rule, for comparison | 7 of 7 | 0 | 0 | 21 (74) | 2.07 |

- **The yield curve is the perfect example of the trap.** Seven recessions, seven timely calls, not one false alarm in 49 years,
  and as a stock-timing rule it is worth t 1.42. It warned 12 months or more before the 2007 peak, switched off again, and the
  rule then sat in stocks for the whole 53% fall of 2007-09.
- Six of the thirteen warnings "called all seven". Five of those six are also on for 22% to 47% of all months in 1968-2016,
  with 9 to 20 false-alarm runs each. Calling every recession is easy when you call often.
- The warning that gives almost no false alarms on the real economy, UNRATE_RISE (1 run in 49 years), is late in 4 of 7
  recessions: its first warning came 4 to 9 months after the peak.
- Per recession: first-warning lead and what holding and each rule lost in the bear market around it are in
  `results/report.md` (section "Recessions") and `results/recessions_detail.csv`. Example, unemployment above its 12-month
  average: first warning 5, -2, 4, 12, 9, 6 and 5 months before the seven peaks (negative = after); in the 2007-09 fall of 53%
  the stocks-or-cash rule ended +2%; in the fall around the 2001 recession (-31% inside its window) it lost 15%; in 1973-74
  (-46%) it lost 15%. Price index without dividends on both sides.
- With no-delay data the average lead of the released statistics is 5.6 months, with the proper delay 5.4 (leads are capped
  at 12 by the window, so this understates the one-month shift).

## Attacks on the best results

| Attack | What happened |
|---|---|
| Remove 2000-02 and 2008-09 | Every "watch" rule falls to about t 2.5 or less on first-release data: HOUSING 2.51, ALL>=4 stocks-or-cash 1.92, ECON>=2 1.42, FIN>=3 1.48, UNRATE_MA with trend 1.31, ALL>=3 stocks-or-bonds 0.87, ALL>=4 stocks-or-bonds 1.35. ALL>=3 stocks-or-cash: 3.40 to 2.31 |
| Remove one episode at a time (1981-82, autumn 1987, 2000-02, 2008-09) | ALL>=3 stocks-or-cash on first-release data: 3.34, 3.13, 3.02, 2.98. No single episode carries it; the two big bears together do |
| Leave one warning out of the count | ALL>=3 stocks-or-cash, first-release: t between 3.05 and 3.88 over the 13 variants, all 13 positive in both halves. It does not hang on one series. Weakest without REALRATE, a warning that is useless on its own (t -0.9): the count works by being out of stocks a lot, not by a clever ingredient |
| Neighbouring k | ALL>=2 is a warning 82% of the time and fails in the discovery half on revised data; ALL>=4 has t 2.53 revised and 3.32 first-release. Which k is best flips with the data version |
| The 1970s (secondary sample, index without dividends, which flatters timing) | 1968-1980: the 26 stocks-or-cash rules average t -0.29; only 10 of 26 have positive alpha. ALL>=3: t -0.45. UNRATE_RISE: t -3.16. TREND10: t 0.71 |
| Discovery half alone (1980-1998) | On first-release data 2 of 26 stocks-or-cash rules reach t 2 (HOUSING 2.21, ALL>=3 3.08); the average t is 0.62. In the confirmation half the average is 1.49 |
| Stocks-or-bonds benchmark | My plan measured these rules against stocks only. Bonds alone "beat" stocks by 5.25% a year on that measure (t 2.86), so 17 of 52 rules reached t 2 and one reached 4.12 with no skill. Against a fixed stock-bond mix: 4 of 52 reach t 2, none 3.5, and that 4.12 is 3.11 (2.03 on first-release data). Correction A6 in `PLAN.md` |
| Double cost, one month late | The three pre-named rules keep their sign (table below). Trading is rare: 0.5 to 1.2 switches a year |
| Peek test | Signals rebuilt on data cut at 8 dates: 23,680 values checked on proper-delay data and 7,696 on first-release data, 0 mismatches. The no-delay version, which cheats on purpose, shows 96 mismatches, so the test can see a peek |

What ALL>=3 does, block by block (first-release data, % a year): 1980-84 rule 12.5 / hold 12.9 (in stocks 10% of the time,
T-bills paid 11.4%); 1985-89 18.5 / 16.6; 1990-94 6.8 / 10.6; 1995-99 22.3 / 26.8; 2000-04 7.8 / -1.9; 2005-09 2.2 / 0.3;
2010-16 6.4 / 13.2. It wins when T-bills pay well or stocks crash, and gives up half the return of a normal bull market.

## Frozen rules

Nothing passed, so nothing is frozen as a finding. As fixed in `PLAN.md` section 11 before testing, these three are frozen
**as not proven** so the locked years can judge them. Numbers: first-release data, 1980-11 to 2016-12, 0.03% a side.

| | % a year | Worst drop | Time in stocks | Switches a year | Alpha against holding (t) | Alpha against holding and TREND10 (t) | Discovery / confirmation t of that last alpha |
|---|---|---|---|---|---|---|---|
| Hold `VFINX` | 10.91 | -55% | 100% | 0 | | | |
| 1. TREND10 | 10.73 | -33% | 76% | 1.2 | 2.68 (2.07) | | |
| 2. UNRATE_MA with trend | 13.25 | -33% | 87% | 0.5 | 3.91 (3.36) | 2.25 (2.65) | 0.50 / 2.30 |
| 3. ALL>=4 with trend | 12.66 | -33% | 84% | 0.7 | 3.76 (3.06) | 1.74 (2.31) | 0.37 / 2.21 |

At double cost: 10.69, 13.23 and 12.64% a year. One month late: 10.26, 12.60 and 12.89% a year.

**Rule 1. TREND10 (the benchmark). BUY and SELL.**
- Symbol: the chart symbol (`SPY` or `VFINX`), monthly bars, prices adjusted for dividends.
- On the last trading day of each month: if the close is above the average of the last 10 month-end closes (this one
  included), be in stocks; otherwise be in T-bills (or a money-market fund). Orders go in at the close of the first trading
  day of the next month.
- TradingView: chart symbol only. Turn dividend adjustment on, or the average is a little off.

**Rule 2. Unemployment with trend. A STAY OUT signal on top of rule 1 (it can only keep you in stocks longer than rule 1).**
- On the last trading day of each month take the latest unemployment rate that has been published (the previous month's).
  Warning = that rate is above the average of the last 12 published monthly rates, itself included.
- Be in T-bills only when the warning is on AND the close is at or below its 10-month average. In every other case be in
  stocks. Trade at the close of the first trading day of the next month.
- TradingView: `FRED:UNRATE` through `request.security` (as far as I know `ECONOMICS:USUR` carries the same number). I had no
  way to open TradingView from this session, so check the ticker exists before coding.
- Two traps when coding it. (a) TradingView stamps each month's rate on the month it describes, but it is published in the
  first week of the following month: at a month end use the value one monthly bar back, never the current bar's. (b)
  TradingView holds today's revised history, not the first releases. A backtest there is the "revised, proper delay" column
  of this study (t 2.06 against holding and TREND10), not the first-release one, and that cannot be fixed inside Pine.

**Rule 3. Count of warnings with trend. STAY OUT signal.**
- At each month end count how many of the 13 warnings in the table above are on, each with its publication delay (market
  yields and the dollar: this month; weekly series: weeks that ended at least 5 days ago; monthly statistics: last month's).
- Be in T-bills only when at least 4 are on AND the close is at or below its 10-month average. Otherwise stocks.
- TradingView symbols, to be checked for the same reason: `FRED:GS10`, `FRED:TB3MS`, `FRED:BAA`, `FRED:AAA`, `TVC:DXY`,
  `FRED:NFCI`, `FRED:ICSA`, `FRED:UNRATE`, `FRED:INDPRO`, `FRED:HOUST`, `FRED:RSAFS`, `FRED:CPIAUCSL`, `FRED:M2SL`. Thirteen
  `request.security` calls is within Pine's limit of 40. If any of them is missing on TradingView, this rule cannot be coded
  there as tested. Exact formulas: `macro.py`, function `build_signals`.

**Opening the locked years, one command, no edits:**

    cd "research_notes/Macro data timing" && ./run_locked.sh 20170101 20261231

It downloads prices and economic data up to the second date into its own folder and prints, for that range, holding,
TREND10 and rules 2 and 3 on first-release and on revised data (return, worst drop, alpha and t against holding and against
holding plus TREND10). Add `--all` to list all 104 pre-declared rules. I ran it only on 2010-01-01 to 2016-12-31 to see it
work; there rule 2 never left stocks and equals holding (12.68% a year), TREND10 made 6.02%.

## How it could be wrong: the three weakest points of the best result

1. **Two events.** Everything that looks good comes from 2000-02 and 2008-09. Without them the best rule has t 2.3 and the
   favourite (unemployment with trend) 1.3. In the 18 years before 1998 and the 13 years before 1980 these rules added
   next to nothing. My expectation for the locked years is the discovery half again: rules 2 and 3 close to TREND10 or to
   holding, unless a long bear market with a slow, visible recession falls inside them.
2. **The settings were written in 2026 by someone who knows the literature.** "Unemployment above its 12-month average plus
   trend" was popularised in 2016 and the 0.5-point rise rule in 2019, both after looking at this same history. Fixing
   the settings before my first test does not make 1980-2016 unseen. The luck check answers "is this better than a
   randomly-timed signal of the same shape", not "was this shape chosen with hindsight".
3. **The luck evidence is thin where it matters.** On first-release data the whole search beats the slid runs in 97.7% of
   cases and the best rule in 95.6%; for "adds to trend" it is 86%. Those numbers sit on a null (rotating the signals in time)
   that I chose, on plain least-squares t-values of monthly returns, and on two series (claims, financial conditions) that
   could not be tested on first-release data before 2009 and 2011.

Smaller ones: `VFINX` needed a repair on 8 days in 1980-86 (below); the stocks-or-bonds window has only 3 recessions; the
retail series is two official series spliced in 1992; cash is the 13-week bill yield, which a retail money-market fund
only approximates.

## Data notes

- **`VFINX` from the shared price source is wrong before 1987.** Its "adjusted" price leaves out year-end capital-gain payouts:
  8 days, 24.6% together. Unrepaired, holding makes 14.76% a year in the discovery half; repaired, 16.56%. The repair rule was
  fixed in `PLAN.md` (A2) before any test; details and the other funds affected are in `FUND_DATA_WARNING.md`. At the owner's
  request in this session a warning was added to `research_notes/START_HERE.md` and to the fund line of `universe.js`
  (separate commit; nothing else outside this folder was touched, and the shared engine was not changed).
- "Revised" data is the Fed archive as it stood on 2016-12-31, so no revision made after the lock date is in any file.
- Corrections made after the first full run, all of which made the tests stricter, are listed in `PLAN.md` (A6 to A9):
  the stocks-or-bonds benchmark, "a pass needs both data versions", a faulty bear-market measurement, the attack list.

## Count of tests, and how to rerun

104 pre-declared rules and 212 neighbour settings (316 in all) on proper-delay data; the 104 again on three other data
versions, at double cost and one month late; 52 secondary-sample rows; 3 trend lengths; about 230 diagnostic runs in the
attacks. Bar used: |t| of 3.5.

    cd "research_notes/Macro data timing" && ./run_all.sh        # about 3 minutes; writes results/report.md and results/*.csv

Every number in this file is in `results/report.md` or one of the csv files next to it. Files: `PLAN.md` (written first, with
dated appendices), `fetch_data.py` (download), `macro.py` (signals, engine, statistics), `run_all.py` (all tables),
`run_locked.sh` / `run_locked.py` (locked years), `check_yq.js` (sanity figure), `check_funds.js` (fund price check).
