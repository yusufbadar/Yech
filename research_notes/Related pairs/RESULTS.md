# RESULTS: related pairs

Everything ran. Price source: the rulebook's own (Yahoo chart endpoint through `fetch.js`, `YQ_END=20161231`), 176 of 184 symbols (the 8 missing were listed after 2016); `check.js` printed SPY 8.95% a year, Sharpe 0.487, as the rulebook expects. No bar after 2016-12-31 was written to disk, printed or tested. (Yahoo's host was blocked in the session's default cloud environment; the session was moved to the existing "Yech" environment, which allows it. No other source was used.)

## Verdict

1. **The partner adds nothing a long-only trader can use.** None of the 180 long-only tests passed (biggest discovery t 2.55; the six luck runs reached 1.97 to 2.90 by themselves), buying the laggard earned about 33 bp per trade over a normal stretch in 1994-2006 and 8 bp in 2007-2016 before cost (nothing after doubled cost in the second period), and the same markets bought after a plain dip with no partner at all earned 119 and 47 bp.
2. **There is a small real effect underneath, and it has faded.** With the market's ups and downs taken out, laggards did beat their peers over the next week (20-day z-score: +15 bp per trade in 1994-2006, +11 bp in 2007-2016) and leaders lagged them, and the classic long-short version shows it clearly (t 6.8 and 3.1), but the long-short profit per trade fell from about 75 bp in 1994-2002 to 22 bp in 2003-2009 and 16 bp in 2010-2016, which is the size of the trading costs.
3. **How sure:** very sure that no rule here is worth coding as a BUY signal on the tested markets (large US stocks and big ETFs, daily bars); fairly sure the small peer-relative effect is real; not sure at all that it survives after 2016, and I expect the locked years to show nothing tradable.

## Scoreboard

180 long-only tests = 6 panels x 15 settings x 2 sides, plus the long-short version (comparison only) and the appendix measurement. Discovery 1994-2006, confirmation 2007-2016. t-values are before cost, one number per day, bought at the next open. bp = hundredths of a percent. This table is machine-made (`out/scoreboard.md`); all 180 rows one by one, with every column, are in `out/report.md`.

| idea | panel | settings | discovery t (lowest .. highest) | confirmation t (lowest .. highest) | reach the pass mark for an edge | same mark in the 6 luck runs | excess per trade after 2x cost, bp (disc / conf) | beat the same-sized-drop control | beat both placebo partners | PASS |
|---|---|---|---|---|---|---|---|---|---|---|
| Buy the LAGGARD | A index twins | 15 | -1.78 .. 1.30 | -0.62 .. 0.98 | 0 | 0, 0, 0, 0, 0, 0 | 10.5 / -17.5 | 0 | 0 | 0 of 15 |
| Buy the LAGGARD | B sector vs SPY | 15 | -0.60 .. 1.58 | -0.99 .. 1.15 | 0 | 0, 0, 0, 0, 0, 0 | 13.2 / -20.2 | 0 | 0 | 0 of 15 |
| Buy the LAGGARD | C competitors | 15 | 0.25 .. 2.54 | -0.12 .. 1.14 | 0 | 0, 0, 0, 0, 0, 0 | 19.9 / -8.9 | 0 | 0 | 0 of 15 |
| Buy the LAGGARD | D-F metals, bonds, regions | 15 | -1.05 .. 0.54 | -0.58 .. 1.36 | 0 | 0, 0, 0, 0, 0, 0 | -21.1 / 23.1 | 0 | 0 | 0 of 15 |
| Buy the LAGGARD | all 41 fixed pairs | 15 | 0.45 .. 2.55 | -0.07 .. 0.86 | 0 | 0, 0, 0, 0, 0, 0 | 15.9 / -7.5 | 0 | 0 | 0 of 15 |
| Buy the LAGGARD | G rule-chosen partner | 15 | 0.33 .. 2.54 | -1.15 .. 1.48 | 0 | 0, 0, 0, 0, 0, 0 | 33.8 / -6.7 | 0 | 0 | 0 of 15 |
| Buy the LEADER | A index twins | 15 | -0.80 .. 1.00 | -1.44 .. 0.38 | 0 | 0, 0, 0, 0, 0, 0 | -1.1 / -33.0 | 0 | 1 | 0 of 15 |
| Buy the LEADER | B sector vs SPY | 15 | -1.29 .. 0.33 | -1.47 .. 0.53 | 0 | 0, 0, 0, 0, 0, 0 | -22.2 / -43.5 | 0 | 3 | 0 of 15 |
| Buy the LEADER | C competitors | 15 | -2.25 .. 0.99 | -0.48 .. 0.42 | 0 | 0, 0, 0, 0, 0, 0 | -38.0 / -33.0 | 0 | 2 | 0 of 15 |
| Buy the LEADER | D-F metals, bonds, regions | 15 | -1.92 .. 0.56 | -0.96 .. 0.81 | 0 | 0, 0, 0, 0, 0, 0 | -52.1 / -4.5 | 0 | 0 | 0 of 15 |
| Buy the LEADER | all 41 fixed pairs | 15 | -2.21 .. 0.41 | -0.63 .. 0.26 | 0 | 0, 0, 0, 0, 0, 0 | -30.9 / -30.9 | 0 | 5 | 0 of 15 |
| Buy the LEADER | G rule-chosen partner | 15 | -2.32 .. 0.09 | -0.75 .. 0.77 | 0 | 0, 0, 0, 0, 0, 0 | -35.6 / -28.1 | 0 | 9 | 0 of 15 |
| Long-short (comparison only) | A index twins | 15 | -2.12 .. 1.55 | -0.22 .. 3.35 | 0 | 0, 0, 0, 0, 0, 0 | after 1x cost on both legs: -0.5 / 3.5 | n/a | n/a | not a deliverable |
| Long-short (comparison only) | B sector vs SPY | 15 | -0.12 .. 1.80 | -0.49 .. 1.63 | 0 | 0, 0, 0, 0, 0, 0 | after 1x cost on both legs: 23.4 / 11.4 | n/a | n/a | not a deliverable |
| Long-short (comparison only) | C competitors | 15 | -0.31 .. 5.61 | -0.73 .. 3.34 | 2 | 0, 0, 0, 0, 0, 0 | after 1x cost on both legs: 38.0 / 4.1 | n/a | n/a | not a deliverable |
| Long-short (comparison only) | D-F metals, bonds, regions | 15 | -1.27 .. 2.92 | -0.37 .. 1.74 | 0 | 0, 0, 0, 0, 0, 0 | after 1x cost on both legs: 19.1 / 15.7 | n/a | n/a | not a deliverable |
| Long-short (comparison only) | all 41 fixed pairs | 15 | 0.49 .. 6.80 | 0.08 .. 3.12 | 2 | 0, 0, 0, 0, 0, 0 | after 1x cost on both legs: 29.7 / 7.6 | n/a | n/a | not a deliverable |
| Long-short (comparison only) | G rule-chosen partner | 15 | 0.45 .. 6.29 | -0.79 .. 2.50 | 1 | 0, 0, 0, 0, 0, 0 | after 1x cost on both legs: 27.7 / 4.2 | n/a | n/a | not a deliverable |
| Appendix: LAGGARD measured against the list held equally | A index twins | 15 | -1.85 .. 0.89 | -0.19 .. 3.36 | 0 (mark 4 / 2.5) | 0, 0, 0, 0, 0, 0 | -10.8 / -2.5 | 0 | 2 | measurement only |
| Appendix: LAGGARD measured against the list held equally | B sector vs SPY | 15 | -0.51 .. 2.47 | -0.50 .. 1.73 | 0 (mark 4 / 2.5) | 0, 0, 0, 0, 0, 0 | 2.3 / 0.0 | 0 | 1 | measurement only |
| Appendix: LAGGARD measured against the list held equally | C competitors | 15 | 0.16 .. 3.99 | -0.21 .. 3.00 | 0 (mark 4 / 2.5) | 0, 0, 0, 0, 0, 0 | 12.0 / -3.2 | 0 | 0 | measurement only |
| Appendix: LAGGARD measured against the list held equally | D-F metals, bonds, regions | 15 | -0.54 .. 1.31 | -1.44 .. 1.65 | 0 (mark 4 / 2.5) | 0, 0, 0, 0, 0, 0 | -4.7 / 5.4 | 0 | 0 | measurement only |
| Appendix: LAGGARD measured against the list held equally | all 41 fixed pairs | 15 | 0.40 .. 4.36 | -0.46 .. 2.86 | 1 (mark 4 / 2.5) | 0, 0, 0, 0, 0, 0 | 7.1 / -2.4 | 1 | 0 | measurement only |
| Appendix: LAGGARD measured against the list held equally | G rule-chosen partner | 15 | 0.41 .. 5.35 | -1.82 .. 1.97 | 0 (mark 4 / 2.5) | 0, 0, 0, 0, 0, 0 | 21.6 / -4.9 | 0 | 1 | measurement only |
| Appendix: LEADER measured against the list held equally | A index twins | 15 | -1.31 .. 0.92 | -3.28 .. 0.47 | 0 (mark 4 / 2.5) | 0, 0, 0, 0, 0, 0 | -20.4 / -18.0 | 0 | 4 | measurement only |
| Appendix: LEADER measured against the list held equally | B sector vs SPY | 15 | -2.23 .. 0.12 | -1.84 .. 1.53 | 0 (mark 4 / 2.5) | 0, 0, 0, 0, 0, 0 | -33.2 / -23.4 | 0 | 0 | measurement only |
| Appendix: LEADER measured against the list held equally | C competitors | 15 | -4.31 .. 1.15 | -1.17 .. 0.78 | 0 (mark 4 / 2.5) | 0, 0, 0, 0, 0, 0 | -46.0 / -27.3 | 0 | 0 | measurement only |
| Appendix: LEADER measured against the list held equally | D-F metals, bonds, regions | 15 | -1.97 .. 0.71 | -1.68 .. 1.47 | 0 (mark 4 / 2.5) | 0, 0, 0, 0, 0, 0 | -35.8 / -22.3 | 0 | 0 | measurement only |
| Appendix: LEADER measured against the list held equally | all 41 fixed pairs | 15 | -5.37 .. 0.40 | -1.70 .. 0.35 | 0 (mark 4 / 2.5) | 0, 0, 0, 0, 0, 0 | -39.7 / -25.7 | 0 | 0 | measurement only |
| Appendix: LEADER measured against the list held equally | G rule-chosen partner | 15 | -6.13 .. -0.66 | -2.40 .. 1.43 | 0 (mark 4 / 2.5) | 0, 0, 0, 0, 0, 0 | -47.1 / -30.3 | 0 | 1 | measurement only |

How to read the columns:
- "Pass mark for an edge": t at least 3.5 in discovery and at least 2 with the same sign in confirmation (fixed in `PLAN.md` for about 180 tests).
- "Same-sized-drop control": what the same kind of market earned after any day with an equal drop of its own, partner ignored. Counted when the trade beats it with t at least 2 in each period and 3 overall.
- "Placebo partners": the same rule with the least-correlated market as partner, and with the true partner's returns slid in time (5 runs). Counted when the true partner's excess per trade is above all six in both periods (for the LEADER rows this means less negative, so it is not a point in favour of anything).
- "PASS" needs all of it plus positive after doubled cost and one bar late. Nothing passed.

## What the numbers say, in plain words

**1. Is there any edge in buying the laggard, long-only?** Not one we can see. Over the 15 settings on all 41 fixed pairs the average excess per trade was 33.0 bp in discovery and 8.2 bp in confirmation, with t-values between 0.45 and 2.55 in discovery and between -0.07 and 0.86 in confirmation. Sliding the signals in time, which destroys any real link, produced discovery t-values just as big (largest 2.61, 2.07, 2.57, 2.90, 1.97, 2.40 in the six runs against 2.55 for the real search). After doubled cost the confirmation period is negative on five of six panels.

**2. Does the partner beat a plain dip?** No, on every way of asking.
- The plain dip rule (same code, partner replaced by a constant, so "the market fell below its own 20/60/120-day band") earned 119.0 bp per trade in discovery and 46.7 bp in confirmation on the same markets, against 33.0 and 8.2 for the laggard rule. A pair signal deliberately removes the part of a drop that the partner shares. That shared, market-wide part is the part that bounces (this agrees with the "washout" already known in this repo).
- Against the same-sized-drop control the laggard trade's extra return had t between -0.61 and 1.72 in discovery and -0.38 and 0.60 in confirmation (all fixed pairs). Zero of 90 laggard rules reached the mark.
- With a partner that has nothing to do with the market (least-correlated), the "laggard" rule earned more, not less: 82.3 and 56.5 bp. With the true partner slid in time: 80.1 and 52.5 bp. In 0 of 90 laggard rules did the true partner beat all placebo partners in both periods.
- Rule-chosen pairs (group G, nothing picked with hindsight) say the same: 52.5 and 10.2 bp for the laggard, 106.0 and 50.2 bp for the plain dip. Closer pairs were not better: for the reference rule, pairs with correlation 0.8 or more earned 48.0 bp in discovery and -6.9 bp in confirmation; pairs below 0.6 earned 72.7 and 11.9.

**3. Is anything real underneath?** Yes, a small peer-relative effect, found with the measurement I appended to the plan after the first run (see "Changes to the plan"). Long-only trades carry the whole market's noise, which hides anything small. Measured against the same list held equally:
- Laggard, 20-day z-score below -1.5, all fixed pairs: +14.6 bp per trade in discovery (t 4.07), +10.5 bp in confirmation (t 2.86); the only one of 180 rules to reach the stricter appendix mark, with none in the luck runs (largest slid discovery t 2.17 to 2.64 against 6.13 real). One bar late it is still +8.6 and +11.2 bp. After doubled cost it is -2.3 and -5.2 bp.
- Leader, same setting: -19.1 bp (t -5.37) and -5.2 bp (t -1.44). On rule-chosen pairs -27 bp (t -6.13) and -10 bp (t -2.40). Buying what has just outrun its partner was the worst thing tested, but it misses the mark in the second period.
- Only the 20-day window shows this. At 60 and 120 days, and on 5-day and 20-day return differences, it is weaker or absent.
- In these relative terms the true partner does slightly better than a placebo partner once trades are matched on the size of the market's own drop (all fixed pairs, Z20 k1.5: t 3.75 for the true partner, 1.70 for the least-correlated one, 0.42 to 2.05 for the slid ones; true partner on top in 34 of 90 laggard rules where about 13 would be chance). That is worth about 8 to 10 bp per trade. It is the whole of what the partner adds, and it is smaller than a round trip at doubled cost (12 bp for ETFs, 20 bp for stocks).

**4. Has it faded?** Yes. Excess per trade, all fixed pairs, mean of the 15 settings:

| version | 1994-2002 | 2003-2009 | 2010-2016 |
|---|---|---|---|
| long-short (classic pairs trade), bp (t) | 74.5 (3.56) | 22.0 (0.67) | 16.0 (1.30) |
| long-only laggard, bp (t) | 54.2 (1.40) | -6.7 (0.12) | 16.8 (0.43) |
| laggard against the list, Z20 k1.5 only, bp (t) | 25.6 (4.41) | 8.3 (1.44) | 5.8 (1.99) |
| leader against the list, Z20 k1.5 only, bp (t) | -28.6 (-5.32) | -8.1 (-1.80) | -2.9 (-0.72) |

Rule-chosen pairs, long-short: 64.2 (2.88), 32.3 (1.36), 5.6 (0.22). This matches the published weakening of pairs trading after about 2002. The best long-short rule (Z20 k1.5, all fixed pairs) made 33.7 bp per trade in discovery and 15.8 in confirmation before cost, and 16.8 and 0.0 after ordinary cost on both legs, before any fee for borrowing the short side. Five of 90 long-short rules reach the 3.5 / 2 mark (none in the luck runs, five again one bar late), so the effect is real before cost; it just no longer pays.

**5. Against holding** (ten slots of 10%, next open, ordinary cost, 1994-2016; `out/portfolio.md`):

| account | return/yr | volatility | Sharpe | worst drop | time invested | alpha vs the same list held equally |
|---|---|---|---|---|---|---|
| the 64 markets of the fixed pairs held equally | 14.3% | 18.6% | 0.68 | -47.3% | 100% | |
| SPY held | 9.07% | 18.95% | 0.42 | -55.4% | 100% | -4.35% (t -3.96) |
| reference rule (Z60 k2 laggard) | 9.52% | 15.9% | 0.50 | -45.0% | 60% | -0.98% (t -0.52) |
| near miss (Z20 k1.5 laggard) | 15.01% | 19.1% | 0.70 | -43.7% | 86% | +1.56% (t 0.93); at 2x cost -1.68% (t -1.00) |
| mirror (Z20 k1.5 leader) | 2.18% | 17.6% | 0.07 | -61.8% | 86% | -9.67% (t -6.34); 1994-2006 -12.64% (t -6.06), 2007-2016 -5.31% (t -2.46) |

The list itself beats SPY because it is made of survivors, so every rule is judged against the list, not against SPY. At the same volatility as holding the list (which made 15.1%), the reference rule would have made about 11.7% and the near miss 15.4%. On rule-chosen pairs the near miss has alpha +1.06% (t 0.52) over 1994-2016 and -3.30% (t -1.23) in 2007-2016. Neither laggard rule beats holding. Per symbol (all-in while a trade is open, against holding that symbol, 82 pair directions): the reference rule has positive alpha on 38, t at least 2 on 1 and t at most -2 on 2, which is what chance gives. The leader mirror has positive alpha on 16 of 82 and t at most -2 on 11.

**6. Timing.** Every signal uses the two closes of day t. Every pass/fail number buys at the open of day t+1 and sells at the open of the day after the exit signal. Mean excess per trade over the 15 laggard settings, all fixed pairs: same close 38.8 / 4.4 bp, next open 33.0 / 8.2 bp, one bar late 27.0 / 13.1 bp. Nothing here depends on trading at a price earlier than the last bar used. Peek test (`yq.leak`, signals rebuilt on data cut at 8 dates) on the three recorded rules on both panels and on a placebo: 0 mismatches each; a deliberately cheating copy was caught.

**7. Other checks.** Neighbours: the laggard is positive in both periods in 10 of 15 settings on all fixed pairs and 13 of 15 on rule-chosen pairs, the leader in 1 and 0, so the signs are consistent across settings even though no size is significant. Direction in group B (reference rule): buying the lagging sector 48.6 / 21.4 bp (t 1.19 / 1.03), buying SPY when it lags a sector -9.1 / -11.2 bp. By pair (reference rule): 30 of 82 directions positive in both periods, 16 negative in both, 36 mixed; no single pair stands out (largest discovery t 2.32, and it does not repeat).

**Survivors.** The stocks are companies that are big today, and group C was picked knowing both competitors survived. Every return above is measured against that market's own normal return, or against the same list held equally, never raw.

**Count of tests.** 180 long-only pass/fail tests fixed in advance; the same 180 re-measured against the list (appendix, added after the first run, stricter mark); 90 long-short numbers for comparison. Each was also run at 3 timings, 2 cost levels, with 2 placebo families and 6 luck shifts, which are checks on the same rules. No other idea or setting was tried.

## Frozen rules

**None.** No rule passed, so there is nothing to code as a BUY, SELL or STAY OUT signal from this topic. For the coordinator's locked-year check, three rules are recorded with what I expect, so the prediction can fail:

| recorded rule | entry (close of day t) | exit | what I expect after 2016 | signal type |
|---|---|---|---|---|
| R0 reference: Z60 k2 LAGGARD | z60 crosses below -2 | gap half closed, or 10 days | excess per trade near zero, t below 2 | none (do not trade) |
| R1 near miss: Z20 k1.5 LAGGARD | z20 crosses below -1.5 | gap half closed, or 10 days | long-only t below 2; against the list a few bp per trade at most; negative after cost | none (do not trade) |
| R2 mirror: Z20 k1.5 LEADER | z20 crosses above +1.5 | gap half closed the other way, or 10 days | negative against the list, small | none; at most a weak "do not chase" hint |

Exact definition, written for Pine Script v6 on the chart symbol X with partner Y read by `request.security` (both with dividend adjustment on, daily bars):

    r    = math.log(close / request.security(Y, "D", close))
    gap  = r - ta.sma(r, N)              // N = 20 or 60
    z    = gap / ta.stdev(r, N)          // population standard deviation, today included
    LAGGARD entry: z <= -k and z[1] > -k and no open trade   -> buy at the next bar's open
    LAGGARD exit:  gap >= 0.5 * (gap on the entry bar), or 10 bars after the entry signal -> sell at the next bar's open
    LEADER:        mirror image (z >= +k and z[1] < +k; exit when gap <= 0.5 * gap on the entry bar, or 10 bars)

Symbols each recorded rule needs (chart symbol / partner, both directions tested): SPY/DIA, SPY/QQQ, SPY/IWM, SPY/MDY, QQQ/XLK, QQQ/SMH; XLF, XLK, XLE, XLV, XLI, XLP, XLY, XLU, XLB each with SPY; KO/PEP, HD/LOW, V/MA, XOM/CVX, JPM/BAC, UPS/FDX, WMT/TGT, MRK/PFE, GS/MS, T/VZ, F/GM, AMD/INTC, C/WFC, SLB/HAL, CAT/DE, MMM/HON, PG/CL, M/KSS, BMY/LLY, QCOM/TXN; GLD/SLV, GLD/GDX; TLT/IEF, LQD/HYG; EFA/EEM, EFA/SPY. The rule-chosen version (group G) needs all markets of classes `etf`, `sector`, `stock` in `universe.js` except BIL and SHY (118 have bars before 2017), and cannot be coded on one chart.

Locked years, one command, no edits (needs the coordinator's data folder with bars after 2016):

    YQ_SET=lock YQ_DATA=/path/to/full/data ./run_locked.sh 20170101 20261231

It prints, for R0, R1 and R2 on every panel: trades, excess per trade and t, after 1x and 2x cost, one bar late, against the list, the plain dip rule, the least-correlated partner, the same-sized-drop control and the long-short version; then the same rules as a ten-slot account against holding, with the peek test. `out/recorded_rules_2007_2016.md` is the same table on the confirmation years as a dry run. Without `YQ_SET=lock` the script refuses dates after 2016.

## How it could be wrong

1. **The long-only tests are weak instruments.** A long-only trade carries all of the market's noise, so these tests could not have detected an edge much smaller than about 30 bp per trade (at the 20-day setting, 24 bp per trade gave t 2.55). "Nothing usable" rests on two legs: no test passed, and the effect that does show up when the noise is removed (10 to 15 bp per trade) is about the size of the cost. That second measurement was added after I had seen the first results. I raised its bar and ran its own luck check, but it is still a measurement chosen after looking, and only one setting of 180 reaches its mark.
2. **The markets are the easy ones.** Large surviving US stocks and big ETFs on daily bars, with competitor pairs picked by hindsight. Published pairs profits were largest in small, thinly traded stocks and at shorter horizons; nothing here speaks for those. Old Yahoo opening prices for stocks are not always exact, which touches every "next open" number before about 2000. Ratios use dividend-adjusted closes; a TradingView chart without dividend adjustment will show false gaps on ex-dividend days.
3. **The same-sized-drop control is coarse.** It matches a trade to days with an equal drop of the market's own (0.5-wide bands of its own z-score, pooled over the markets of the group, in units of volatility, averages taken inside each period), but not to how fresh the drop is. The placebo partners also beat that control now and then, which is why I rely on the direct comparison with the plain dip rule and the placebo partners for the verdict. A finer control could move the "partner adds 8 to 10 bp" figure either way; it would not move the long-only result. Rule details I fixed without testing alternatives (enter only on a fresh cross, exit at half the gap or 10 days, ten slots first come first served) were never tuned, so a better exit may exist, but tuning it now would be fitting.

## Changes to the plan (all dated in `PLAN.md`)

- Appendix 1 was added after the first full run and before running what it describes: the list-relative measurement, plus one-bar-late and luck runs for the long-short numbers. It cannot pass a rule.
- The account table also shows the near miss (Z20 k1.5) and its mirror, not only the reference rule, because they are the strongest things the search found. No new test.
- The per-market version of the same-sized-drop control was run for the relative measurement only (column "per-market control" in `out/report.md` section 8). The plan required it only if a rule passed; none did.
- The plan's appendix says group G has 129 markets; 118 of them have bars before 2017, and those are what was used.
- `out/search.json` (1.5 MB of intermediate numbers) is not committed; `./run_all.sh` rebuilds it.

## Rerun

    cd "research_notes/Related pairs" && ./run_all.sh     # download to 2016-12-31, sanity check, 180 tests, tables, accounts: about 3 minutes

Files: `PLAN.md` (written first), `pairs_lib.js` (pairs, gap measures, trades, scoring, controls), `search.js` (the grid), `report.js` (tables), `portfolio.js` (accounts, peek test, self-check), `run_locked.js` / `run_locked.sh`, `out/report.md`, `out/scoreboard.md`, `out/portfolio.md`, `out/check.txt`.
