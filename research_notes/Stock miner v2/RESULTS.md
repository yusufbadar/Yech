Price source: reachable. The Yahoo host was blocked when this session started, was opened in the environment settings while the plan and code were being written, and everything below runs on Yahoo daily bars that stop at 2016-12-30. No other source was used. Sanity check matches the rulebook (SPY held 2003-2016: 8.95% a year, Sharpe 0.49, `out/check.txt`).

# Stock miner v2: results

Panel: 321 large and mid-size US stocks that all traded before 2005. **They are survivors**: every one still exists and is sizeable today. (Held equally, this list made 23.6% a year in 1994-2006 against 10.9% for SPY. That gap is the survivor flattery, not skill. Every result below is therefore measured against each stock's own normal day, and the important ones also against the same list held equally.)

Periods: A = discover, 1994-2006. B = confirm, 2007-2016. Nothing after 2016-12-31 was downloaded or looked at.

## Verdict

1. **What is real:** the bigger search does find something beyond the two known families, and it is far above luck: 321 ideas pass the strictest bar against 0, 0, 0, 0, 0, 0, 1, 0 in eight time-slid reruns (322 against 0 when the 20 biggest market days are removed). They are all warnings, not buys: a stock does about 7 to 10 hundredths of a percent a day worse than normal for 1 to 3 days after it closes at a new 52-week high while stretched, and about 0.16% to 0.21% worse in the next day session when it has just had a heavy-volume crash day while the VIX is low.
2. **What is not real:** there is no new BUY signal (3 buy ideas against 0 to 1 by luck), nothing at all at holds of 10, 20 or 60 days, and neither warning pays for selling a stock and buying it back once costs are counted in 2007-2016. On the wider list the first miner's own eight rules keep their sign but none reaches the strict bar again.
3. **How sure:** quite sure the two warnings are not luck, look-ahead or crash-day artefacts in 1994-2016; not sure they are worth anything to a small long-only account. They are "do not buy this stock for a few days" notes worth roughly 0.1% to 0.4% per purchase, on a survivor list, and the new-high one was close to zero in 2012-2016.

## Scoreboard

t = how many standard errors the average is away from zero, computed on ONE number per day (all stocks in a position averaged). "bp" = hundredths of a percent. Luck = the same search with every signal slid in time (8 reruns).

### The search, by kind of idea (all days)

| Idea group | Tested | A: \|t\| >= 4 | ... and confirmed in B (same sign, \|t\| >= 2) | STRICT: A \|t\| >= 4 and B \|t\| >= 2.5 | STRICT by luck (8 reruns) | After costs | Pass? |
|---|---|---|---|---|---|---|---|
| Single conditions (147 x 6 holds) | 882 | 1 | 1 | 0 | 0 each | n/a | fail |
| Pairs | 63,972 | 72 | 17 | 7 | 0 each | warnings only | 7 is above luck but not "clearly" (needs 10 more than luck) |
| Triples (from 1,290 promising pairs) | 224,504 | 2,764 | 540 | 314 | 0,0,0,0,0,0,1,0 | warnings only | clearly above luck |
| **All** | **289,358** | **2,837** | **558** | **321** | **0,0,0,0,0,0,1,0** | see below | **clearly above luck** |
| Buy side only | (same) | | | 3 | 0,0,0,0,0,0,1,0 | all three are at or below zero one bar late in B | **fail: not above luck** |
| Holds of 10, 20, 60 days | half of the single and pair tests | | | 0 | | | **fail: nothing** |

### Named results

| Idea | Hold | A: t (bp a day) | B: t (bp a day) | Luck | After costs | Pass? |
|---|---|---|---|---|---|---|
| **F1 new-high sag**: stock closes at a new 250-day high and is unusually far above its 50-day average | 3 days | -4.1 (-7.5) | -3.6 (-7.9) | its family has 220 strict members; luck makes 0 to 1 in total | as a sell-and-rebuy: +0.98% a year in A (t 3.1), +0.05% in B (t 0.1); at double cost +0.61% and -0.30% | **pass as STAY OUT; fail as SELL** |
| **F2 bad-news drift**: big down day on heavy volume in the last 10 days, stock still jumpy, VIX low | 1 day | -4.3 (-21.0) | -4.1 (-16.0) | about 25 strict members around the same measurement | +0.07% and +0.06% a year (t 1.4, 1.1): too few stocks flagged to matter | **pass as STAY OUT; fail as SELL** |
| "New 250-day high" alone | 3 days | -2.7 (-4.7) | -3.3 (-7.6) | | | same sign, below the strict bar |
| "Heavy-volume crash in last 10 days" alone | 1 day | -6.1 (-15.6) | -2.2 (-6.1) | | | same sign, B below 2.5 |
| Strict buy 1: 5-day dip inside a strong 20 days | 1 day | +4.4 (+25.1) | +2.6 (+13.7) | buy side 3 against 0 to 1 | one bar late B: -0.1 | fail |
| Strict buy 2: same, also beating SPY over 20 days | 1 day | +4.0 (+29.7) | +2.6 (+15.4) | same | one bar late B: -1.2 | fail |
| Strict buy 3: heavy volume, calm week, few up days | 1 day | +4.0 (+14.5) | +2.8 (+11.9) | same | +0.08% and +0.05% per trade: below a round trip | fail |
| Known family 2, first miner's best: good day in a stock that lagged SPY for 20 days | 1 day | -1.2 (-3.7) | -2.9 (-9.4) | | below a round trip | same sign, fails the strict bar here (was -4.1 / -4.3 on 85 stocks) |
| Known family 2, the other seven first-miner rules | 1 day | -1.9 to -3.2 | -1.0 to -2.6 | | below a 0.10% round trip in at least one period | same sign, none passes here |
| Known family 2, best version found here: 3-day pop with a gap up inside a weak 20 days | 1 day | -4.7 (-24.2) | -3.8 (-22.6) | 8 strict members | | passes (already known) |
| Known family 1 (washout buy): oversold stock on a day SPY closes near its low | 3 days | +3.1 (+9.3) | +1.9 (+8.3) | | +0.34% and +0.39% per trade | same sign, fails the strict bar here |
| Known family 1: stock on a losing streak, SPY closes near its low | 3 days | +2.4 (+6.7) | +2.1 (+8.6) | | +0.23% and +0.31% per trade | same sign, fails the strict bar here |
| New measurements that found nothing: same calendar month of earlier years, sector strength (4 versions), volume dry-up, volatility rank | all | | | | | fail: 0 to 3 of the 321 strict members each |

Every single condition at every hold is in `out/singles.txt`; every count is in `out/summary.txt`.

## Real against luck at |t| 3, 3.5 and 4

All days. Luck = range over the 8 slid reruns (shifts 377, 611, 987, 1291, 1597, 2113, 2584, 2971 days, fixed in the plan).

| Bar in period A | Real | Luck | Real, confirmed in B | Luck, confirmed in B |
|---|---|---|---|---|
| \|t\| >= 3 | 23,304 | 742 to 3,199 | 2,674 | 1 to 69 |
| \|t\| >= 3.5 | 8,960 | 96 to 832 | 1,347 | 0 to 19 |
| \|t\| >= 4 | 2,837 | 9 to 163 | 558 | 0 to 1 |
| STRICT (A >= 4, B >= 2.5) | | | 321 | 0,0,0,0,0,0,1,0 |

One caution about this table: the real run tests more triples than a luck run (224,504 against 12,765 to 34,742), because real data has more promising pairs (1,290 against 78 to 175). That is part of the finding, not a flaw, but it means the fair comparison is the "confirmed" columns, where luck almost never survives.

## The crash-day trap

The whole search and its 8 luck reruns were repeated with the 20 biggest S&P 500 move days of 1994-2016 removed.

| Bar | Real | Luck | Real, confirmed in B | Luck, confirmed in B |
|---|---|---|---|---|
| \|t\| >= 3 | 26,468 | 807 to 4,534 | 2,812 | 1 to 78 |
| \|t\| >= 3.5 | 10,183 | 107 to 1,518 | 1,422 | 0 to 22 |
| \|t\| >= 4 | 3,287 | 8 to 289 | 601 | 0 |
| STRICT | | | 322 | 0 in all 8 |

Nothing changes. The survivors are not made by crash days. (This is expected once you see what they are: they fire on stocks at new highs and after single-stock crashes, not on market crash days.) For the two frozen rules I also removed the 20 biggest days of each period separately and ignored signals fired on those days: t stays between -3.5 and -4.4.

## Families

The 321 survivors fall into 39 families by the rule fixed in the plan (daily results correlated 0.5 or more). 34 families are new, holding 313 survivors; the known "lagging stock pops, then sags" family holds 8; the known "washout bounce" holds 0 at this bar. Counted by what they lean on (`out/themes.txt`):

- 235 use "at or near a 52-week high" (a new measurement).
- 25 use "heavy-volume crash in the last 10 days" (a new measurement).
- 20 more use "top 20% of the list by 12-month return" together with overbought readings.
- 293 of the 321 use at least one of the 17 new measurements; 28 use only the first miner's.
- By hold: 64 at 1 day, 231 at 3 days, 26 at 5 days, none at 10, 20 or 60.

In plain words the new material is one idea seen from several sides: **a stock that has just been pushed to an extreme gives some of it back over the next one to three days.** The first miner saw this only for laggards that pop. On a wider list it is at least as visible for leaders at new highs, and after single-stock crashes (where the "giving back" is a further slide during the day session).

### The 10 strongest families (leader of each)

"Per trade" = extra return of one unbroken stay in one stock, against that stock's own normal. "Clears" = the loss per trade is bigger than the round-trip cost in both periods. Label by the plan's wording; see the note under the table.

| # | Rule in plain words (all at the close; act from the next open) | Hold | Kind | A: t, bp/day, days in position | B: t, bp/day, days | Per trade A / B | Clears 0.10% / 0.20% | Label |
|---|---|---|---|---|---|---|---|---|
| 1 | New 250-day high, unusually far above its 50-day average, closed higher in its day range than most stocks (family of 220, NEW) | 3 | warning | -4.9, -10.2, 3150 | -4.7, -10.6, 2251 | -0.35% / -0.29% | yes / yes | SELL by wording, STAY OUT in practice |
| 2 | Stock among the 20% closest to their 52-week high, SPY had an unusually good day and an unusually good 20 days (4, NEW) | 3 | warning | -4.3, -13.1, 460 | -4.4, -19.2, 277 | -0.44% / -0.60% | yes / yes | SELL by wording; mostly a market effect in B (against the list: t -1.5) |
| 3 | Unusually high 2-day RSI, long winning streak, but closed lower in its range than most stocks (2, NEW) | 1 | warning | -4.1, -16.5, 1666 | -4.1, -15.1, 1402 | -0.12% / -0.13% | yes / no | SELL by wording; nearly gone one bar late (t -1.5 / -1.2) |
| 4 | Far above its 50-day average, high 2-day RSI, top 20% of the list by 12-month return (9, NEW) | 1 | warning | -4.1, -15.5, 2588 | -4.8, -14.3, 1812 | -0.18% / -0.17% | yes / no | SELL by wording |
| 5 | Heavy-volume crash day in the last 10 days, last 5 days unusually jumpy, VIX unusually low (5, NEW) = **F2** | 1 | warning | -4.3, -21.0, 848 | -4.1, -16.0, 661 | -0.18% / -0.16% | yes / no | STAY OUT |
| 6 | Unusually high 3-day return with a gap up, inside an unusually low 20-day return (1, KNOWN family 2) | 1 | warning | -4.7, -24.2, 1715 | -3.8, -22.6, 909 | -0.15% / -0.32% | yes / no | SELL by wording |
| 7 | New 250-day high after an unusually strong 5 days, with no big single day in the last 20 (2, NEW) | 3 | warning | -4.3, -15.3, 2081 | -3.6, -10.6, 1424 | -0.40% / -0.44% | yes / yes | SELL by wording; weak at the 15% setting (t -2.1 / -2.7) |
| 8 | New 250-day high, high 2-day RSI, unusually many up days in the last 20 (4, NEW) | 1 | warning | -4.0, -10.6, 2880 | -3.6, -8.5, 1864 | -0.09% / -0.06% | no / no | STAY OUT |
| 9 | New 250-day high on a Friday, closed higher in its range than most stocks (3, NEW) | 3 | warning | -4.3, -14.9, 1740 | -3.6, -10.7, 1221 | -0.35% / -0.31% | yes / yes | SELL by wording |
| 10 | Far below its 200-day average, last 5 days unusually jumpy, on a Friday (14, NEW) | 1 | warning | -4.2, -22.9, 642 | -3.5, -23.4, 464 | -0.11% / -0.19% | yes / no | **fails**: sign flips one bar late in B (+0.7) and at a 3-day hold |

None of the ten is a BUY. Nine of the ten pass every check in the plan (one bar late, neighbouring holds, neighbouring settings, against the list, crash days out, data checks); number 10 fails. Full detail per rule: `out/eval_top.txt`, `out/eval_neighbours.txt`.

Note on the SELL label. The plan calls a rule SELL when it loses more than 0.10% per trade against the stock's own normal. That wording turned out too generous, so I do not use it for the frozen rules: when the sale and the re-purchase are actually simulated with costs, the gain is about 1% a year in A and nothing in B (table further down). So read every "SELL by wording" above as **STAY OUT**.

## Frozen rules (2, both STAY OUT)

Chosen by rules written before their extra checks were run (PLAN.md appendix 2): the strongest member of a new family that can be coded on the chart symbol, and a pair in preference to a triple.

"Unusually high" and "unusually low" always mean this exact ranking: take the value today and the previous 250 daily values of the same measurement (at least 200 of them must exist); count how many of the previous values are strictly below today's; if that share is above 0.80 it is HIGH, if below 0.20 it is LOW. All prices are adjusted for splits and dividends (in TradingView: turn dividend adjustment on).

### F1, new-high sag. STAY OUT of this stock for 3 trading days.

- Needs: the chart symbol only.
- Condition 1: today's close is the highest close of the last 250 trading days (today included).
- Condition 2: `close / SMA(close, 50) - 1` is unusually HIGH by the ranking above.
- Signal at the close of a day when both are true. From the next open until the close three sessions later, do not open a new position in this stock. Each new signal restarts the three days (signals often repeat; the average stay is 4.8 days).
- What it measured: -7.5 bp a day in A (t -4.1), -7.9 in B (t -3.6); against the list held equally -7.3 and -6.8 (t -4.9 and -4.1); one bar late -6.0 and -5.8 (t -3.3 and -2.6). About 13 of the 321 stocks signal on an average day.

### F2, bad-news drift. STAY OUT of this stock for the next day session.

- Needs: the chart symbol and the VIX (`request.security("CBOE:VIX", "D", close)`).
- `r` = close / previous close - 1. `v60` = standard deviation of `r` over 60 days (population form, which is what `ta.stdev` gives).
- Shock day: `abs(r) > 3 * v60[1]` and `volume > 2 * SMA(volume, 20)[1]`.
- Condition 1: the most recent shock day within the last 10 bars (today included) was a DOWN day.
- Condition 2: `stdev(r, 5) / v60` is unusually HIGH.
- Condition 3: the VIX close is unusually LOW.
- Signal at the close when all three are true. Do not buy this stock at the next open; the measured damage is in the next open-to-close session (-21.0 bp in A, -16.0 in B, t -4.3 and -4.1). It is still there one bar late (t -3.8 and -3.1) and at holds of 2 and 3 days (t -2.7 to -3.2). About 1 to 2 of the 321 stocks signal on an average day.

### The locked years

    cd "research_notes/Stock miner v2"
    export YQ_DATA="$PWD/data_all"                     # a fresh folder, so the open-years files are not mixed up
    node "../Quant ideas backtest/fetch.js" "$YQ_DATA" # the shared symbols (SPY, ^VIX, sector ETFs ...), this time without YQ_END
    node fetch2.js "$YQ_DATA"                          # the 328 stocks, without YQ_END
    YQ_SET=lock node run_locked.js 20170101 20261231

`run_locked.js` runs exactly the rules in `frozen.json` on the given dates and nothing else. I ran it only on 1994-2006 and 2007-2016 (`out/frozen_dev.txt`).

Pass mark, written before the locked years are opened: a rule is confirmed only if "against the list" has t of -2 or lower AND "raw return minus the list's raw return" is negative. My own guess: F2 is more likely to hold than F1.

### Against holding (the rules simulated as real trades with costs)

Hold all 321 stocks equally; when a stock is flagged, sell it at the next open, keep that money in T-bills, buy it back at the open after the flag ends. Stocks cost 0.05% a side (and 0.10% for the double-cost line).

| | 1994-2006 | 2007-2016 |
|---|---|---|
| Same list simply held: return, volatility, Sharpe, worst drop | 23.63%, 15.58, 1.19, -29.4% | 13.69%, 22.27, 0.66, -48.3% |
| SPY held | 10.89%, 17.40, 0.46, -47.3% | 6.75%, 20.80, 0.39, -55.4% |
| F1: return, volatility, Sharpe, worst drop, time invested | 23.94%, 14.92, 1.26, -29.0%, 91% | 13.46%, 21.74, 0.66, -47.2%, 92% |
| F1: alpha against the list (at the same market exposure) | +0.98% a year, t 3.1 | +0.05% a year, t 0.1 |
| F1 at double cost: alpha against the list | +0.61% a year, t 1.9 | -0.30% a year, t -0.8 |
| F2: return, volatility, Sharpe, worst drop, time invested | 23.68%, 15.55, 1.20, -29.4%, 100% | 13.74%, 22.24, 0.66, -48.3%, 100% |
| F2: alpha against the list | +0.07% a year, t 1.4 | +0.06% a year, t 1.1 |
| F2 at double cost: alpha against the list | +0.04% a year, t 0.7 | +0.02% a year, t 0.3 |

So neither rule beats holding once it is traded. The big alphas against SPY in the output file (6% to 12% a year) are the survivor list itself, not the rules; ignore them. What is left is the free use: if you were going to buy a flagged stock anyway, wait.

## How it could be wrong: the three weakest points

1. **The size in the confirm period is much smaller per trade than per day.** One number per day gives F1 -6.8 bp a day against the list in 2007-2016. But weighted by trade (which is what a trader lives), the loss against the list is -0.36% per stay in A and only -0.08% in B. The daily average is pulled by days when few stocks are at new highs (2008: -43 bp a day, 2009: -23, 2015: -12), while the calm years with many signals show nothing (2012: +2.1, 2013: +3.8, 2016: +0.8). F1 was below normal in 17 of 23 years but may simply be "new highs fail in rough markets", and it had nearly faded by the end of the data. (`out/byyear.txt`. F2 is steadier: below normal in 20 of the 21 years that had more than one signal day, -0.13% and -0.11% per trade against the list.)
2. **"Normal" is measured with hindsight, and the list is survivors.** A stock's normal day is its average over the whole period, which includes the run-up that caused the signal, so anything that follows a rise looks slightly worse than it is. I measured this on made-up random walks: 0 to -2.6 bp a day (t -0.2 to -1.1) for F1, against -7.5 to -7.9 measured. I also dropped "normal" altogether (raw return minus the list's raw return the same day): F1 t -4.8 and -3.8, F2 t -3.7 and -3.9. So the bias does not make the result, but it can inflate a losing-side t by up to about a point, which means some of the 321 that sit just above the bar would not pass without it. By the same argument it FLATTERS buy-after-a-fall rules such as the known washout family. And a list of survivors has no dead companies in it, so nothing here says what a crash in a stock that later died looked like.
3. **Two million tests, and choices made after seeing results.** 1,978,323 ideas were tested across the 18 runs (289,358 in the main real run). The luck reruns cover the search itself, but three things came after the first real results: the bias attack, the choice of which family member to freeze (written down before running their checks, but after seeing the family), and dropping the SELL label. Yahoo data also has faults I did not clean: 29 one-day moves above 50%, at least two of them errors (DHR 2016-07-05, TSCO 1994-02-18), and in 2.93% of bars the open equals the close, which usually means the open is missing (`out/datacheck.txt`). Removing the 50% moves and starting period A in 2000 left both frozen rules standing (F1: t -4.2 / -3.6 and -2.9 / -3.6). The shared loader also deletes a price spike that reverses the next day, which uses one bar of hindsight; my peek test cannot see that because it works after the loader.

## Method checks

- **Peek test:** all 147 conditions for all 321 stocks rebuilt on data cut short at 6 dates with garbage after the cut: 483,679,052 flags compared, 0 mismatches. A deliberately cheating flag is caught (`out/peek.txt`).
- **Self-test on made-up random walks (no real prices):** pure noise gives 0 strict survivors in the "real" run and 0 in slid runs; an effect planted on purpose (+0.4% in the day session after a 2-standard-deviation fall) is found as 452 strict survivors, all buys, all 1-day, and vanishes when slid (`out/selftest.txt`, rerun with `./selftest.sh`).
- **Like with like:** entry day open-to-close against the stock's normal open-to-close day; later days close-to-close against normal close-to-close.
- **One number per day**, always. Also shown per trade, because the two differ (weak point 1).
- **One bar late, neighbouring holds (2, 4, 5 days), neighbouring settings (15% and 25%; ranking window 200 and 300):** same sign in both periods for both frozen rules (`out/eval_named.txt`, `out/eval_named_neighbours.txt`).
- **Count of tests:** 1,978,323 in the 18 search runs. Follow-up: 10 leaders and 21 named rules, about 17 variants each, plus 4 neighbour settings.
- **Deliberate change from the first miner:** a repeated signal extends an open position instead of counting as a new purchase.

## Files and how to rerun

    cd "research_notes/Stock miner v2"
    ./run_all.sh          # download to 2016-12-31, sanity check, peek test, 18 search runs, families, all checks (1 to 2 hours, 4 cores)
    ./selftest.sh         # the made-up-data self-test (about 15 minutes)

`PLAN.md` (written and committed before any price was downloaded; three dated appendices, each committed before what it describes was run), `stocks.js` (the list), `fetch2.js`, `lib2.js` (measurements and the position engine), `miner2.js` (the search), `families.js`, `eval2.js`, `detail.js`, `peek2.js`, `singles.js`, `themes.js`, `byyear.js`, `summary.js`, `synth.js`, `run_locked.js`, `frozen.json`, `named_rules.json`, and every output in `out/`. No price file is in git.
