Data source worked: Yahoo daily bars (to 2016-12-31 only) and the Ken French daily US market file (1926-2016) were downloaded, the sanity check printed SPY 2003-2016 = 8.95% a year, Sharpe 0.487, and everything below was run. No bar after 2016-12-31 was downloaded or looked at.

# Leveraged funds (2x and 3x daily): results

Question: under what conditions, if any, did 2x or 3x daily leverage beat plain holding at equal risk, and what rule keeps a trader out of the periods that destroy these funds?

Rerun everything with `bash run_all.sh` (about 15 seconds once the data is on disk). Every number here is printed by that command into `out/*.txt`; the file and section are named next to each table.

## Verdict

1. **What is real:** a 2x or 3x daily fund is the plain fund held bigger, minus a fixed bill of 1.5% (2x) or 2.0% (3x) a year and minus a "decay" that grows with the square of volatility (about 2% a year for a 3x fund in a quiet year, 17% in a wild one, 60% in a crash year); leverage paid only while the index was above its 200-day average (2x grew faster than 1x in 19 of 22 uptrend cases, in 3 of 18 downtrend cases), and a 3x S&P 500 fund bought in March 2000 was still down 50% at the end of 2016.
2. **What is not real:** none of the 17 timing rules (trend, calm-market, both, ladder, washout add-on, Kelly) beat simply holding the plain 1x fund at the same volatility: pooled t-values were between -2.3 and +1.3 in the discovery years (to 2006) and between -2.0 and +1.2 in the confirmation years (2007-2016), against pass marks of 3.5 and 2.0, and the trend and ladder rules were behind (t about -2) in 2007-2016 once the 2008 crash is taken out.
3. **How sure:** sure that nothing here passes and that buy-and-hold 3x is a bad idea; less sure that the trend gate is worthless, because it did beat same-risk holding in 1927-1979 (t 2.5 to 3.4), it made the worst drop shallower than same-risk holding in 9 or 10 of 11 series-periods, and a test built on about nine bear markets cannot tell "no edge" from "a small edge".

In one line for the trader: **a leveraged fund is not a better bet than the plain fund, only a bigger one; the 200-day gate does not add return for the risk taken, it is a seat belt that made the slow bear markets survivable and did nothing in the one-day crash of 1987.**

## Scoreboard

POOL = one number per day: the average, over S&P 500, Nasdaq 100, small caps and semiconductors, of (rule minus the plain 1x fund held at the constant size that gives the rule's own volatility). Discovery = first scored day to 2006; confirmation = 2007-2016. Luck check = the same rule with its positions slid in time 20 different ways; the column says how many of the 20 slid (meaningless) versions scored at least as well as the real one. After-cost result = return per year minus the same-risk benchmark, after 0.03% per side. Source: `out/04_rules.txt` section H and `out/05_washout.txt` section G.

| Rule | What it does | Discovery t | Confirmation t | Confirmation t without 2008 | 1927-79 t (total market) | Luck: slid runs at or above real, of 20 (disc / conf) | After costs, minus same-risk per year (disc / conf) | Result |
|---|---|---|---|---|---|---|---|---|
| T2c | uptrend: 2x fund, else cash | -0.06 | -0.19 | -2.00 | 2.46 | 3 / 5 | -0.2% / -1.4% | FAIL |
| T3c | uptrend: 3x fund, else cash | 0.07 | -0.10 | -1.92 | 2.70 | 3 / 5 | 0.4% / -1.0% | FAIL |
| T2h | uptrend: 2x, else 1x | 0.38 | 0.18 | -1.61 | 3.30 | 2 / 5 | 0.7% / 0.6% | FAIL |
| T3h | uptrend: 3x, else 1x | 0.44 | 0.23 | -1.62 | 3.44 | 2 / 5 | 1.7% / 1.5% | FAIL |
| V2c | calm: 2x, else cash | -0.82 | -0.70 | -2.32 | -0.60 | 5 / 10 | -3.1% / -4.7% | FAIL |
| V3c | calm: 3x, else cash | -0.66 | -0.62 | -2.21 | -0.35 | 5 / 10 | -3.7% / -6.2% | FAIL |
| V2h | calm: 2x, else 1x | -0.21 | -0.27 | -1.72 | 0.18 | 4 / 10 | -0.3% / -0.8% | FAIL |
| V3h | calm: 3x, else 1x | -0.07 | -0.23 | -1.75 | 0.46 | 3 / 10 | -0.2% / -1.4% | FAIL |
| B2c | uptrend and calm: 2x, else cash | -0.90 | -0.75 | -2.51 | -0.25 | 8 / 12 | -3.0% / -4.8% | FAIL |
| B3c | uptrend and calm: 3x, else cash | -0.77 | -0.67 | -2.40 | -0.09 | 8 / 12 | -3.8% / -6.4% | FAIL |
| B2h | uptrend and calm: 2x, else 1x | -0.17 | -0.32 | -1.91 | 0.65 | 7 / 11 | -0.2% / -0.9% | FAIL |
| B3h | uptrend and calm: 3x, else 1x | -0.02 | -0.27 | -1.92 | 0.94 | 6 / 10 | -0.1% / -1.5% | FAIL |
| STEP2 | ladder 2x / 1x / 1x / cash | -0.21 | -0.40 | -2.23 | 1.54 | 4 / 9 | -0.6% / -2.5% | FAIL |
| STEP3 | ladder 3x / 2x / 1x / cash | 0.05 | -0.23 | -2.07 | 2.27 | 3 / 9 | 0.2% / -2.2% | FAIL |
| KLAG | last decade's best constant leverage (Kelly) | -2.30 | -1.96 | -0.64 | 0.94 | 18 / 17 | -8.3% / -19.7% | FAIL |
| W2 | 1x, but 2x for 3 days after a washout day | 1.16 | 0.98 | 0.38 | no data | 0 / 1 | 4.8% / 3.5% | FAIL |
| W3 | 1x, but 3x for 3 days after a washout day | 1.34 | 1.17 | 0.50 | no data | 0 / 1 | 11.3% / 8.4% | FAIL |

Notes on the scoreboard.

- **Pass mark** (written in `PLAN.md` before any test): discovery t at least 3.5 and confirmation t at least 2.0, same sign without 2000-02 and without 2008, clearly better than the slid runs, same sign at double cost and one bar late, all neighbour settings the same sign, peek test clean. Nothing came near mark 1, so nothing is even "suggestive".
- **Tests counted:** 17 rules at their primary settings; with neighbours, timings and cost levels 240 rule variants (218 + 22); with the luck runs 17,645 t-values (14,165 + 3,480). That count is why the bar is 3.5 and not 2.
- **Luck check, whole scoreboard:** the number of rules passing the strict mark, and the softer mark (2.0 and 1.0), is 0 for the real rules and 0 for every one of the 20 slid runs. A slid rule has a median t of about -0.5 to -1.4 in discovery and -0.2 to -0.7 in confirmation (Kelly aside): moving in and out of leverage at random loses to holding still at the same risk, because it pays switching costs and concentrates risk. The real trend rules sit near zero, a little better than random and no better than holding still.
- **Costs, one bar late, neighbours:** doubling the cost or trading one bar later moves no t-value by more than about 0.4 (`out/04_rules.txt` B). Every neighbour setting (average 100 to 300 days, volatility window 10 to 60 days, median look-back 504 days to all history, 40th to 60th percentile) gives a POOL t between -1.6 and +0.7 (section C). The best case anywhere is "trade at the same close the signal is computed on", t 1.4, which cannot be done.
- **Peek test:** every position series rebuilt on data cut short at 8 dates: 180,600 values checked, 0 mismatches; washout signal 4,816 checked, 0 mismatches; real-fund signals in `run_locked.js` 31,304 checked, 0 mismatches.
- **Washout add-on (W2, W3):** the only family with the right sign everywhere it was looked at (W3 ahead of same-risk in 8 of 8 ETF-periods, W2 in 7 of 8; 0 or 1 of 20 slid runs as good) but the size is too small to tell from luck (t 1.2 to 1.3), it halves without 2008, and at five times the cost it is gone (W3: t 0.5 / 0.0). It is a small known effect, not a proven one.
- **Always-2x and always-3x** are their own same-risk benchmark, so they have no row. Against the plain 1x fund their alpha is exactly the bill: -1.5% and -2.0% a year in every series and period (`out/04_rules.txt` A2).

## Frozen rules

None of these passed. They are frozen because the brief asks for runnable rules and because the coordinator should be able to check the "nothing works" claim on the locked years. Settings are the primary ones from `PLAN.md`, not the best-scoring neighbours. Each rule is written once and applies to whichever leveraged fund is traded.

Words used below. BASE = the plain 1x fund of the index: SPY (S&P 500), QQQ (Nasdaq 100), IWM (small caps), SOXX (semiconductors), daily bars, dividend-adjusted close. FUND = the leveraged fund: SSO or UPRO, QLD or TQQQ, UWM or TNA, SOXL.

- **UP** = today's BASE close is above the simple average of its last 200 closes.
- **CALM** = the standard deviation of the last 20 daily percent changes of BASE is below the median of that same number over the last 1260 trading days (at least 252 values needed; in Pine `ta.stdev(ret, 20, true)` against `ta.percentile_nearest_rank(vol, 1260, 50)`).
- **WASHOUT DAY** = at least 7 of the 9 sector funds XLF XLK XLE XLV XLI XLP XLY XLU XLB finish the day with (close - low) / (high - low) below 0.2.
- Every decision uses closes of the day just ended and is traded the next session (next open on the real funds).

**Rule 1: TREND GATE (a STAY OUT rule). Result: FAIL as an edge; it made the worst drop shallower.**
BUY the FUND when UP becomes true. SELL to cash when UP becomes false. STAY OUT (cash, T-bills) while UP is false. Codes `T2c` (2x fund) and `T3c` (3x fund).

**Rule 2: LADDER (BUY and SELL by rung). Result: FAIL as an edge; smallest drops of the always-invested rules.**
For a 3x fund (`STEP3`): UP and CALM: hold the 3x fund. UP, not CALM: hold the 2x fund. CALM, not UP: hold BASE. Neither: STAY OUT in cash.
For a 2x fund (`STEP2`): UP and CALM: hold the 2x fund. Exactly one of the two: hold BASE. Neither: STAY OUT in cash.

**Rule 3: WASHOUT ADD-ON (a BUY rule). Result: FAIL (weak, not proven).**
Hold BASE. After a WASHOUT DAY, at the next open swap BASE for the FUND; at the open three sessions after that swap back to BASE. A new washout day during the hold restarts the three sessions. Codes `W2`, `W3`.

Coding in Pine v6: put the strategy on the FUND's chart and read BASE and the nine sector funds with `request.security(symbol, "D", ...)` (dividend-adjusted, `lookahead = barmerge.lookahead_off`, values of the closed bar). Rule 1 and Rule 3 are then a plain long/flat strategy on the FUND. Rule 2 needs three different funds; on one chart it can only be imitated by position size (for example 100% / 67% / 33% / 0% of a 3x fund), and that imitation was **not tested** here.

Run them on any dates, no edits:

```bash
node run_locked.js 20070101 20161231
```

```bash
YQ_END=99999999 YQ_DATA=/path/to/a/new/empty/folder bash run_all.sh
```

```bash
YQ_SET=lock YQ_DATA=/path/to/that/folder node run_locked.js 20170101 20261231
```

The first line is the confirmation years (output saved in `out/run_locked_2007_2016.txt`). The second and third are for the coordinator only: they download the locked years into a fresh folder and score the frozen rules on them. `run_locked.js` prints the synthetic funds (Part 1) and the real funds SSO, UPRO, QLD, TQQQ, UWM, TNA, SOXL through the shared engine `yq.run` (Part 2), with the same-risk benchmark and the peek test.

What the real funds showed in 2007-2016 (Part 2): trend gate on SSO 7.29% a year with a worst drop of -43.4%, against SPY 6.75% and -55.4%, and against same-risk SPY +0.2% a year (t 0.03). The synthetic version gave 7.6% and -42.6%, so model and real fund agree. On the 3x funds, which only exist from 2008-2010 onwards and so saw no bear market, every trend and ladder rule lost to same-risk holding by 9% to 21% a year (for example T3c on TQQQ -20.8% a year, t -2.16): with no crash to avoid, the gate only sells dips and buys them back higher.

## How it could be wrong

1. **Too few crashes to be sure either way.** The whole case for or against a trend gate rests on about nine separate bear markets (1929-32, 1968-70, 1973-74, 1987, 1990, 1995-96, 1997-98, 2000-02, 2007-09). A t-value near zero from that sample does not prove the edge is zero; it says an edge, if there is one, is too small to see. The older record leans the other way (1927-1979: t 2.5 to 3.4 for the trend rules), so "no edge after 1980" could be the unlucky half, or "edge before 1980" could be a market that no longer exists. I cannot tell which.
2. **The long history is built, not observed.** No leveraged fund existed before 2006. The model matches the real funds well from 2006 to 2016 (daily correlation 0.992 to 0.999, drift within 0.6% a year), but those were years of near-zero interest rates and working markets. Before that: S&P dividends for 1980-1987 are rebuilt from a fund's payouts; Nasdaq to 1999, small caps to 1989 and semiconductors to 2001 have no dividends (understating 1x by 0.5% to 1.4% a year); T-bill rates before 1970 are coarse; and whether a real 3x fund could have traded, borrowed and survived on 19 October 1987 (model: -61.4% in one day) or in 1929-32 is an assumption.
3. **The yardstick and the fill decide the answer.** "Same risk" here means same volatility, with the benchmark's size chosen after the fact, and trades at the next close. Judged by worst drop instead, the trend and ladder rules look good (see below); judged by return per unit of volatility they look like nothing. A trader who cannot sit through -60% is not indifferent between the two. And the indexes are survivors picked with hindsight: the US market, the Nasdaq 100 and semiconductors are the winners of this period, so even the "plain holding" numbers flatter leverage.

---

# Supporting evidence, in the order of the brief

## 1. The model and how well it matches the real funds

Daily return of a synthetic fund = L x index return (with dividends) - (L - 1) x (T-bill rate + 0.5%) - 0.95% a year, floored at -100% (a fund that reaches zero stays at zero; the intraday low is checked too).

Series (`out/01_data.txt`): S&P 500 from 1980 (11.6% a year, worst drop -55.3%), Nasdaq 100 from 1985-10 (13.1%, -83.0%), small caps from 1987-09 (9.0%, -58.6%), semiconductors from 1994-05 (10.4%, -85.5%), US total market from 1926-07 (9.8%, -84.1%).

Validation against the real funds, first day of each fund to 2016-12-30 (`out/02_validate.txt`):

| Real fund | Model | From | Daily correlation | Daily tracking error | Real per year | Model per year | Drift per year | Pass |
|---|---|---|---|---|---|---|---|---|
| SSO | 2x S&P 500 | 2006-06 | 0.9929 | 0.31% | 9.0% | 9.2% | -0.13% | PASS |
| UPRO | 3x S&P 500 | 2009-06 | 0.9970 | 0.23% | 38.3% | 38.1% | +0.15% | PASS |
| QLD | 2x Nasdaq 100 | 2006-06 | 0.9924 | 0.33% | 17.4% | 17.5% | -0.14% | PASS |
| TQQQ | 3x Nasdaq 100 | 2010-02 | 0.9986 | 0.18% | 43.9% | 43.1% | +0.57% | PASS |
| UWM | 2x small caps | 2007-01 | 0.9950 | 0.33% | 5.1% | 5.2% | -0.11% | PASS |
| TNA | 3x small caps | 2008-11 | 0.9988 | 0.23% | 32.4% | 33.1% | -0.49% | PASS |
| SOXL | 3x semiconductors | 2010-03 | 0.9962 | 0.39% | 30.2% | 29.6% | +0.51% | PASS |

The daily misses mostly cancel: the tracking error over 21 days is about the same size as over one day for five of the seven funds (0.14% to 0.37%; TNA 0.53% and SOXL 1.14% are the exceptions). Drift by calendar year stays within about 2% except TNA in 2009-2010 (-2.4%, +3.2%) and SOXL in 2013-2014 (+3.4%, +2.8%). One deliberate failure is shown in the file: SOXL against the semiconductor *price* index without dividends drifts 4.8% a year, which is why dividends are in every series where they could be found.

## 2. Decay, and the two crashes in full

**Buy and hold, whole history, after financing and fee** (`out/03_decay.txt` A):

| Index | From | 1x per year / worst drop / $1 became | 2x | 3x |
|---|---|---|---|---|
| S&P 500 | 1980 | 11.6% / -55.3% / $57 | 13.6% / -88.1% / $113 | 12.9% / -98.1% / $90 |
| Nasdaq 100 | 1985-10 | 13.1% / -83.0% / $47 | 13.8% / -98.8% / $56 | 7.6% / -100.0% / $9.79 |
| Small caps | 1987-09 | 9.0% / -58.6% / $12 | 8.6% / -87.8% / $11 | 4.5% / -98.1% / $3.61 |
| Semiconductors | 1994-05 | 10.4% / -85.5% / $9.37 | 1.2% / -99.8% / $1.32 | -19.1% / -100.0% / $0.01 |
| US total market | 1926-07 | 9.8% / -84.1% / $4,565 | 11.5% / -98.4% / $18,377 | 10.8% / -99.9% / $10,569 |

Return per unit of risk (Sharpe) of 2x and 3x is below 1x in every row. Tripling the risk of the S&P 500 added 1.3% a year and a 98% drop.

**Decay by volatility regime.** 3x fund on the US total market, one-year windows that do not overlap, 1926-2016 (`out/03_decay.txt` B). "Decay" is what daily resetting alone costs per year, before financing and fee; the textbook says -(L x L - L) / 2 x variance.

| Volatility of the year | Years | Average 1x return | 3 x that | Average 3x fund | Fund beat 3 x index in | Decay per year, 3x (textbook) | Decay per year, 2x |
|---|---|---|---|---|---|---|---|
| under 10% | 25 | 16.7% | 50.1% | 49.5% | 28% of years | -2.2% (-2.2%) | -0.7% |
| 10-15% | 34 | 13.5% | 40.4% | 35.3% | 18% | -4.5% (-4.4%) | -1.5% |
| 15-20% | 14 | 17.2% | 51.5% | 43.4% | 14% | -8.3% (-8.2%) | -2.8% |
| 20-30% | 15 | -0.1% | -0.2% | -5.2% | 20% | -17.2% (-16.5%) | -5.6% |
| 30-40% | 3 | 0.4% | 1.3% | -7.1% | 33% | -42.8% (-40.7%) | -14.0% |
| over 40% | 3 | -14.7% | -44.0% | -27.5% | 67% | -60.3% (-60.9%) | -20.1% |

Two things a beginner should take from this table. First, decay is not a mystery fee, it is arithmetic, and it quadruples when volatility doubles. Second, the "3 x index" comparison is a poor guide: in a strongly trending quiet year the 3x fund can beat 3 x the index (compounding helps), and in a crash year it also "beats" it because a fund cannot lose 132%; what matters is what the money became. The same tables for the other four series and for one-month windows are in the file.

**Financing was not always cheap** (`out/03_decay.txt` A2). Yearly bill of the 3x fund (financing on the borrowed two thirds, plus fee): 1970s 14.6%, 1980s 19.7%, 1990s 11.7%, 2000s 7.3%, 2010s 2.1%. For the 2x fund: 7.8%, 10.3%, 6.3%, 4.1%, 1.5%. The decade the real 3x funds have lived in is the cheapest on record.

**2000-2002, bought at the close of 2000-03-24, window ends 2002-10-09** (`out/03_decay.txt` C2):

| Index | Fund | Return over the window | Deepest point after purchase (date) | Back to even | Years under water |
|---|---|---|---|---|---|
| S&P 500 | 1x | -47.4% | -47.4% (2002-10-09) | 2006-10-23 | 6.6 |
| | 2x | -78.7% | -88.1% (2009-03-09) | 2014-07-03 | 14.3 |
| | 3x | -92.3% | -98.1% (2009-03-09) | not by 2016-12-30, still -49.7% | over 16.8 |
| Nasdaq 100 | 1x | -82.9% | -82.9% (2002-10-09) | 2015-02-20 | 14.9 |
| | 2x | -98.7% | -98.8% (2009-03-09) | not by 2016-12-30, still -79.9% | over 16.8 |
| | 3x | -100.0% | -100.0% (2009-03-09) | not by 2016-12-30, still -98.9% | over 16.8 |
| Small caps | 1x | -41.6% | -41.6% (2002-10-09) | 2003-12-01 | 3.7 |
| | 2x | -75.2% | -75.2% (2002-10-09) | 2006-01-09 | 5.8 |
| | 3x | -91.1% | -97.8% (2009-03-09) | not by 2016-12-30, still -48.7% | over 16.8 |
| Semiconductors | 1x | -83.5% | -85.0% (2008-11-20) | not by 2016-12-30, still -13.4% | over 16.8 |
| | 2x | -99.2% | -99.7% (2008-11-20) | not by 2016-12-30, still -95.7% | over 16.8 |
| | 3x | -100.0% | -100.0% (2008-11-20) | not by 2016-12-30, still -100.0% | over 16.8 |

**2008, bought at the close of 2007-10-09, window ends 2009-03-09:**

| Index | Fund | Return over the window | Deepest point after purchase (date) | Back to even | Years under water |
|---|---|---|---|---|---|
| S&P 500 | 1x | -55.3% | -55.3% (2009-03-09) | 2012-04-02 | 4.5 |
| | 2x | -84.4% | -84.4% (2009-03-09) | 2013-10-18 | 6.0 |
| | 3x | -95.6% | -95.6% (2009-03-09) | 2015-02-17 | 7.4 |
| Nasdaq 100 | 1x | -51.6% | -52.0% (2008-11-20) | 2010-11-02 | 3.1 |
| | 2x | -81.5% | -81.5% (2009-03-09) | 2012-02-28 | 4.4 |
| | 3x | -94.2% | -94.2% (2009-03-09) | 2013-09-10 | 5.9 |
| Small caps | 1x | -58.4% | -58.4% (2009-03-09) | 2011-01-14 | 3.3 |
| | 2x | -87.3% | -87.3% (2009-03-09) | 2013-10-01 | 6.0 |
| | 3x | -97.0% | -97.0% (2009-03-09) | not by 2016-12-30, still -32.1% | over 9.2 |
| Semiconductors | 1x | -61.3% | -65.6% (2008-11-20) | 2013-06-18 | 5.7 |
| | 2x | -89.2% | -90.5% (2008-11-20) | 2014-12-03 | 7.2 |
| | 3x | -97.7% | -97.9% (2008-11-20) | not by 2016-12-30, still -38.3% | over 9.2 |

The 2x S&P fund bought in 2000 did not reach its low in 2002 but in 2009: two bear markets nine years apart were one 14-year hole. The older ones (section C of the file): 1929-32 on the total market -84.1% / -98.4% / -99.9% for 1x / 2x / 3x, back to even after 15.4 / 21.7 / 25.7 years; 1987 on the S&P 500 -32.9% / -58.8% / -78.0%, back after 1.7 / 3.6 / 6.0 years.

**Rolling ten-year holds** (section D; a new window every 21 trading days): the 3x fund ended ahead of 1x in 51% of windows on the S&P 500, 42% on the Nasdaq 100, 27% on small caps, 0% on semiconductors, 57% on the total market since 1926; it lost more than half the money in 15%, 44%, 21%, 95% and 16% of them. A coin flip to finish ahead, with a real chance of losing most of the stake over a decade.

## 3. Under what conditions did leverage pay?

Growth of each fund by market state, the state known at the previous close (`out/03_decay.txt` E). Count over 11 series-periods (four indexes in two periods each, total market in three); a state needs 100 days in a period to count:

| State | Series-periods | 2x grew faster than 1x | 3x grew faster than 1x | 3x lost money | 1x lost money |
|---|---|---|---|---|---|
| uptrend, calm | 11 | 8 | 8 | 3 | 0 |
| uptrend, volatile | 11 | 11 | 9 | 0 | 0 |
| downtrend, calm | 7 | 2 | 2 | 5 | 4 |
| downtrend, volatile | 11 | 1 | 1 | 8 | 3 |

Example, S&P 500 1981-2006: uptrend and calm (47% of days) 1x / 2x / 3x grew 13.5% / 19.1% / 24.4% a year; uptrend and volatile (30%) 15.4% / 20.9% / 24.6%; downtrend and calm (8%) -10.7% / -32.0% / -54.9%; downtrend and volatile (15%) 13.2% / 11.7% / 1.6%.

So the condition is the **trend**, not the calm. "Only when volatility is low" on its own was the worst idea tested after Kelly: quiet markets also occur on the way down, and the strong rebounds happen while volatility is still high.

Then why do the trend rules not pass? Because the fair comparison is not "2x in uptrends against 1x always", it is against 1x held at the same average risk, about 1.5x all the time. That plain position also collects the uptrends. What the gate adds is avoiding the downtrends, and what it costs is every false alarm (about 5.7 switches a year on the S&P 500, each one selling low and buying back higher). Over 1981-2016 the two came out even; over 1927-1979 the gate was ahead; outside 2000-02 and 2008 the gate was behind.

**What the rules did do: shallower crashes** (`out/04_rules.txt` F). In 19 index-level bear markets (about nine separate events) the rule lost less than its own same-risk benchmark in 16 (T2c), 16 (T3c), 18 (STEP2) and 15 (STEP3) of them, and its worst drop was shallower than the benchmark's in 9, 10, 10 and 11 of 11 series-periods. The exception that matters is **1987**: the S&P 500 was above its 200-day average until the crash, so the gate did nothing: T2c -58.8% and T3c -78.0% from the August peak, worse than same-risk holding (-43.7% and -60.5%). A 200-day gate protects against slow bear markets, not against a one-day crash.

**Kelly (best constant leverage) per decade** (`out/03_decay.txt` F). S&P 500: 1980s 2.5x, 1990s 5x or more, 2000s 0x (cash), 2010s 5x or more; whole history 2.25x (13.8% a year against 11.6% at 1x). Nasdaq 100: 2.25x, 4.25x, 0x, 5x; whole history 1.5x. Small caps: 0x, 5x, 0.5x, 3.25x; whole history 1.5x. Semiconductors: 2.25x, 0x, 3x; whole history 1.0x. The "best" leverage of one decade says nothing about the next: using last decade's answer (KLAG) chose 3x for the 2000s (2.25x on semiconductors) and cash or 0.5x for the 2010s, and was the worst rule tested ($1 became $6.00 on the S&P 500, $0.05 on the Nasdaq 100). Over the whole history the best constant was 1x to 2.25x. Never 3x.

## 4. The traps the brief named

- **A 3x fund can lose more than 33% in a day.** Modelled properly (floor at -100%, intraday low checked, a dead fund stays dead). It happened to no 2x or 3x fund in any series: the S&P 500 fell 20.45% on 1987-10-19, giving -40.93% for 2x and -61.41% for 3x in one day; the index would have had to fall 33.3%. Other 3x days beyond -33%: Nasdaq 100 -45.30% and -35.12% (1987-10-19 and -26), small caps -37.66% (1987-10-19) and -33.73% (2008-12-01), semiconductors -34.97% (2000-04-14), total market -52.30% (1987), -34.64% and -33.74% (1929-10-29 and -28). The real TNA lost 35.1% on 2008-12-01. A 5x S&P 500 fund would have been wiped out in 1987 (`out/01_data.txt`, `out/03_decay.txt` F).
- **Financing at old rates, not today's.** Every series pays the T-bill rate of its own day plus 0.5%; see the decade table in section 2.
- **Results that begin in 2009.** Every table starts from the synthetic history (1980, 1985, 1987, 1994, and 1926 for the total market). The 2009-2016 window alone shows UPRO at 37.45% a year and makes every timing rule look like a drag.
- **"It avoided 2008" is one event.** Every rule is also scored without 2007-10 to 2009-03 and without 2000-03 to 2002-12, and the bear markets are counted as events, not days. Without 2008 the confirmation t of every trend, calm and ladder rule is between -1.6 and -2.5.

## 5. The plain table

All-days numbers from the synthetic history, each index from its own start (`out/04_rules.txt` G). "Under water" = longest time below an earlier high. None of the "would use" rules is an edge; each is the least bad way to hold that fund if you are going to hold it anyway.

| Fund type | If you hold it anyway, the rule I would use | The rule I would never use | The honest cost |
|---|---|---|---|
| **2x S&P 500** (SSO) | Trend gate (Rule 1): 12.7% a year, worst drop -60.3%, 5.5 years under water. (Always 2x: 12.9%, -88.1%, 14.3 years. Plain 1x: 11.1%, -55.3%, 6.1 years.) | Buy and hold; "calm only" (V2c: 8.8% a year, -69.2%, worse than 1x on both counts); last decade's Kelly. | No better than the plain fund held at 1.5x: +0.3% a year in both periods on the S&P 500 (t 0.10 and 0.05), nothing when pooled over the four indexes (t -0.06 and -0.19). About 6 switches a year, most of them false alarms. Still -58.8% in the 1987 crash. Pooled, it was behind same-risk holding in 2007-2016 once 2008 is removed (t -2.00). |
| **3x S&P 500** (UPRO) | Ladder (Rule 2, STEP3): 13.9% a year, worst drop -67.2%, 7.8 years under water. (Trend gate T3c: 14.5%, -79.8%.) | Buy and hold: -98.1%, under water from March 2000 to beyond the end of the data (16.8+ years). Kelly from the last decade: 5.1% a year, -98.1%. | A two-thirds loss at some point is the expected price. 11 to 15 switches a year. Against same-risk holding: +0.5% and +1.7% a year on the S&P 500 (t 0.13 and 0.18), -2.2% a year in 2007-2016 pooled over the four indexes. -58.9% in the 1987 crash. |
| **2x Nasdaq 100** (QLD) | Ladder (STEP2): 13.3% a year, worst drop -59.6%, 6.7 years under water. (Plain 1x: 12.6%, -83.0%, 14.9 years.) | Buy and hold (-98.8%); "2x in uptrends, else 1x" (T2h: -91.3%, still under water at the end). | Mostly in the 1x fund or cash (average leverage 1.21): this is a way to hold less Nasdaq in bear markets, not more in bull markets. No edge over same-risk holding. |
| **3x Nasdaq 100** (TQQQ) | Ladder (STEP3): 15.5% a year, worst drop -80.2%, 10.0 years under water. | Buy and hold: bought in March 2000, down 100.0% (rounded) by 2009 and still down 98.9% in 2016. T3h (-96.0%). Kelly ($1 became $0.05). | Even the best rule lost four fifths and took ten years to come back. I would not hold this with money that matters. |
| **2x / 3x small caps** (UWM, TNA) | None. No cash-gate or ladder rule beat the plain 1x fund (10.0% a year): trend gate 7.7% (2x) and 7.5% (3x), ladder 6.5% and 7.0%. "Leveraged in uptrends, else 1x" made 10.5% (2x) and 10.2% (3x), for worst drops of -73.2% and -89.6% against -58.6%. | Trend gate on 3x (T3c: -90.1%, under water from 2000 to the end). Buy and hold 3x (-98.1%). | The gate did worse than doing nothing on this index (1988-2016). Always-2x made 11.0% a year against 10.0% for the plain fund, with a worst drop of -87.8% against -58.6%: one extra percent a year for 29 more points of loss. |
| **3x semiconductors** (SOXL) | None. Every rule ended below the plain 1x fund (6.9% a year): trend gate 0.1% a year with -99.3%, ladder 3.1% with -95.1%. | Any long-term holding: buy and hold turned $1 into $0.00 (-27.2% a year from 1995) while the index itself made 6.9% a year. | Volatility was above 30% in 11 of the 22 one-year windows, and in those years the decay of a 3x fund was 31% to 88% a year before any financing. The 2010-2016 record of the real SOXL (30.2% a year) is a bull market, not a property of the fund. |
| **Any of them, for days not years** | Washout add-on (Rule 3): positive in 8 of 8 ETF-periods for 3x. | Treating it as proven, or trading it with wide spreads. | t 1.2 to 1.3, half of it from 2008, gone at five times the cost. Leveraged on about a quarter of all days, so the worst drop is deeper than 1x (-70.7% against -55.2% on SPY in 2007-2016). |

## Counts, plan and deviations

- `PLAN.md` was committed before any download or test. Three dated addenda were appended before the runs they affect: (1) data repairs found before any fund was built (two mutual-fund series had bad daily data before 1988-1990 and were replaced by index prices plus recorded dividends; one Nasdaq total-return symbol had no bars before 2017); (2) warm-up 320 days instead of 272, years measured in calendar time because the pre-1952 market traded six days a week, washout periods 1999-2006 and 2007-2016; (3) T-bill rates for the total-market series taken from `^IRX` from 1970 because the French file rounds the daily rate to 0.01%.
- Two pieces of the plan could not be done as written: the bear list in the plan named 1937-38, but the fall from the 1937 peak did not separate from the 1929-45 hole as an episode of its own under the 30% rule; and washout rules have no history before 1998-12 (the sector funds start there), so they have no 1927-79 column.
- Tests: 17 primary rules, 240 variants, 17,645 t-values including luck runs. Nothing was dropped from the scoreboard.
- Files: `PLAN.md`, `lf.js` (fund model and statistics), `wash.js`, `fetch_extra.js`, `01_data.js` to `05_washout.js`, `run_locked.js`, `run_all.sh`, outputs in `out/`. No price file is in git. Nothing outside this folder was edited.
