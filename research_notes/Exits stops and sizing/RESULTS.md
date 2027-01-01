Data note: the price source (Yahoo, through the shared `fetch.js`) was blocked in the environment this session started in. It became reachable after the session was moved to the repository's own "Yech" environment, which allows that one host. No other source was used. `check.js` printed SPY 2003-2016 at 8.95% a year, Sharpe 0.487, as the rulebook expects. The latest bar on disk is 2016-12-31; nothing later was downloaded to disk, printed or used.

# Exits, stops and sizing: which designs improve results, and which only feel safe

Survivors warning: the stock list is companies that are big today. That flatters holding on and works against stops, because the
stocks a stop is meant to save you from (the ones that went to zero) are not in the list. The ETF list does not have that
problem, so every table shows ETFs and stocks separately.

## Verdict

1. **What is real:** in 402 tests on 1994-2016 (118 ETFs and stocks, three kinds of entry), no stop, profit target, trailing
   stop, break-even move, scale-out or sizing rule made the account better at equal risk in both periods; the one "IMPROVES" is
   holding random entries 120 days instead of 20, which only means paying costs less often.
2. **What is not real:** the safety, because stops and close targets raise the win rate or shrink the worst single trade while
   297 of the 324 stop-type designs had a bigger worst drop of the account at equal risk, a stop resting in the market was filled
   near the day's low (that day's close was 0.27% to 0.90% above the fill, t about 10 to 17), and tight trailing stops on trend
   entries were among the worst designs of all (t down to -6.3, worse than in all five shuffled "nothing can work" worlds).
3. **How sure:** very sure that none of it helps on this data (1 of 351 exit tests passes, and 270 of the 324 stop-type designs
   are below zero in both periods), fairly sure that most of the harm is the built-in price of an exit (cost per day held, idle
   money after a stop, gaps) because shuffled data shows nearly the same damage, and not sure that it carries over to stocks
   that fail, because our stocks are survivors.

## Scoreboard

How to read it. Every design is compared with "same entry, sell after N days, no stop" (N = 20 for random entries, 5 for the dip,
60 for the trend entry), on exactly the same trades. Because a stop also cuts the time in the market, raw profit is not a fair
yardstick; the t-values compare the two accounts after scaling both to the same risk, one number per day (details in `PLAN.md`).
Negative t = the design is worse than simply selling after N days.

- IMPROVES: better in both periods, pooled t of 3.5 or more, still better at double cost, on ETFs alone and on stocks alone.
- HURTS: worse in both periods, pooled t of -3.5 or less, also under the optimistic bar rule.
- ONLY FEELS SAFE: no real difference, but the win rate is 5 points higher or the worst single trade is smaller, while the
  equal-risk result is not better. (With a -88% trade in the base, almost any stop "makes the worst trade smaller", which is why
  this label is so common.)
- NO REAL DIFFERENCE: everything else.

Tests counted: 117 exits x 3 entries = 351; 7 sizing rules x 3 = 21; 27 close-only stops and 3 runs of the candidate default,
added to the plan later with a date = 402. Bar for that count: |t| 3.5.

### T1. Scoreboard by family (every design is listed one by one in T5 to T7)

t = equal-risk difference from the base exit of that entry (negative = worse than just selling after N days). "Against shuffled" = where the real t sits against the same design in five worlds where no exit can truly work: worse / same / better than its built-in price.

| Entry | Family | Designs | Discovery t | Confirmation t | Pooled t | Pooled t at double cost | Against shuffled: worse / same / better | Of 5 shuffles, average HURTS / IMPROVES per design | IMPROVES | HURTS | ONLY FEELS SAFE | NO REAL DIFFERENCE | Pass? |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| random | time | 6 | -6.7 to +1.9 | -6.2 to +3.2 | -9.2 to +3.6 | -19.7 to +5.8 | 0 / 3 / 3 | 2.2 / 0.0 | 1 | 3 | 0 | 2 | see T5-T7 |
| random | stop+time | 45 | -9.6 to -0.2 | -7.3 to +0.8 | -11.6 to +0.4 | -20.8 to +1.0 | 9 / 34 / 2 | 2.8 / 0.0 | 0 | 28 | 14 | 3 | FAIL (none improves) |
| random | target | 3 | -1.1 to +1.0 | +0.2 to +1.0 | -0.4 to +1.2 | -1.0 to +0.9 | 0 / 3 / 0 | 0.0 / 0.0 | 0 | 0 | 1 | 2 | FAIL (none improves) |
| random | stop+target+time | 15 | -9.7 to -1.9 | -4.9 to +0.5 | -10.4 to -0.9 | -15.4 to -1.4 | 1 / 13 / 1 | 1.7 / 0.0 | 0 | 4 | 11 | 0 | FAIL (none improves) |
| random | bracket only | 15 | -9.7 to +0.4 | -5.0 to +1.6 | -10.4 to +1.0 | -15.5 to +1.4 | 1 / 11 / 3 | 1.2 / 0.0 | 0 | 4 | 4 | 7 | FAIL (none improves) |
| random | break-even | 4 | -4.2 to -2.3 | -1.4 to +0.3 | -4.0 to -1.4 | -4.6 to -2.3 | 0 / 4 / 0 | 1.5 / 0.0 | 0 | 1 | 3 | 0 | FAIL (none improves) |
| random | scale-out | 6 | -4.8 to -2.7 | -1.4 to +0.2 | -4.4 to -1.8 | -5.4 to -2.7 | 0 / 6 / 0 | 3.0 / 0.0 | 0 | 3 | 3 | 0 | FAIL (none improves) |
| random | trail+time | 9 | -6.5 to -2.8 | -2.5 to +0.1 | -6.3 to -2.2 | -7.4 to -2.4 | 4 / 5 / 0 | 1.2 / 0.0 | 0 | 5 | 4 | 0 | FAIL (none improves) |
| random | trail alone | 9 | -6.5 to -0.1 | -2.4 to +0.7 | -6.3 to +0.4 | -7.2 to +0.7 | 2 / 7 / 0 | 0.8 / 0.0 | 0 | 3 | 5 | 1 | FAIL (none improves) |
| random | short average | 3 | -4.8 to +1.6 | -2.9 to -0.0 | -5.1 to +1.1 | -7.3 to -1.7 | 1 / 1 / 1 | 0.7 / 0.0 | 0 | 2 | 0 | 1 | FAIL (none improves) |
| random | average trail | 2 | -3.2 to -0.7 | -2.0 to -0.6 | -2.7 to -1.9 | -2.9 to -1.5 | 1 / 1 / 0 | 0.0 / 0.0 | 0 | 0 | 0 | 2 | FAIL (none improves) |
| dip | time | 6 | -1.0 to -0.1 | -1.3 to +0.5 | -1.3 to +0.2 | -1.0 to +0.7 | 5 / 1 / 0 | 0.0 / 0.0 | 0 | 0 | 4 | 2 | FAIL (none improves) |
| dip | stop+time | 45 | -2.6 to -0.5 | -2.0 to +0.2 | -2.8 to -0.6 | -3.8 to -0.1 | 27 / 14 / 4 | 0.0 / 0.0 | 0 | 0 | 45 | 0 | FAIL (none improves) |
| dip | target | 3 | -0.7 to +0.6 | +1.1 to +1.7 | +0.7 to +1.2 | +0.5 to +1.2 | 0 / 2 / 1 | 0.0 / 0.0 | 0 | 0 | 0 | 3 | FAIL (none improves) |
| dip | stop+target+time | 15 | -3.0 to -0.5 | -1.3 to +0.2 | -2.7 to -0.5 | -3.7 to -0.8 | 0 / 1 / 14 | 0.6 / 0.0 | 0 | 0 | 15 | 0 | FAIL (none improves) |
| dip | bracket only | 15 | -2.8 to -0.6 | -1.7 to +0.7 | -2.7 to -0.0 | -3.6 to +0.4 | 12 / 2 / 1 | 0.2 / 0.0 | 0 | 0 | 15 | 0 | FAIL (none improves) |
| dip | break-even | 4 | -1.8 to -0.6 | -1.3 to -0.4 | -1.9 to -1.2 | -2.4 to -1.6 | 0 / 1 / 3 | 0.0 / 0.0 | 0 | 0 | 4 | 0 | FAIL (none improves) |
| dip | scale-out | 6 | -2.1 to -0.8 | -0.7 to -0.5 | -2.0 to -0.9 | -2.6 to -1.4 | 0 / 0 / 6 | 0.3 / 0.0 | 0 | 0 | 6 | 0 | FAIL (none improves) |
| dip | trail+time | 9 | -1.7 to -0.5 | -1.4 to -0.5 | -1.6 to -1.1 | -2.2 to -1.3 | 0 / 4 / 5 | 0.1 / 0.0 | 0 | 0 | 9 | 0 | FAIL (none improves) |
| dip | trail alone | 9 | -1.8 to -0.7 | -1.1 to +0.3 | -2.0 to -0.3 | -1.9 to +0.2 | 9 / 0 / 0 | 0.0 / 0.0 | 0 | 0 | 9 | 0 | FAIL (none improves) |
| dip | short average | 3 | -1.3 to -0.7 | -1.0 to +0.1 | -1.6 to -0.5 | -1.4 to -0.5 | 2 / 0 / 1 | 0.0 / 0.0 | 0 | 0 | 3 | 0 | FAIL (none improves) |
| dip | average trail | 2 | -1.3 to -0.4 | -0.9 to -0.3 | -1.1 to -1.0 | -0.7 to -0.5 | 2 / 0 / 0 | 0.0 / 0.0 | 0 | 0 | 0 | 2 | FAIL (none improves) |
| trend | time | 6 | -4.4 to +0.9 | -3.1 to +0.7 | -5.2 to +0.8 | -7.2 to +1.0 | 4 / 2 / 0 | 0.0 / 0.0 | 0 | 2 | 2 | 2 | FAIL (none improves) |
| trend | stop+time | 45 | -5.6 to -1.8 | -3.5 to -0.9 | -6.3 to -2.0 | -8.5 to -2.1 | 36 / 9 / 0 | 0.6 / 0.0 | 0 | 31 | 14 | 0 | FAIL (none improves) |
| trend | target | 3 | -0.4 to +0.1 | +0.1 to +0.7 | -0.2 to +0.5 | -0.7 to +0.4 | 3 / 0 / 0 | 0.0 / 0.0 | 0 | 0 | 2 | 1 | FAIL (none improves) |
| trend | stop+target+time | 15 | -6.3 to -1.6 | -3.2 to -0.9 | -6.8 to -1.8 | -9.0 to -2.1 | 5 / 10 / 0 | 0.9 / 0.0 | 0 | 3 | 12 | 0 | FAIL (none improves) |
| trend | bracket only | 15 | -6.3 to +0.4 | -3.2 to -0.2 | -6.8 to +0.1 | -9.0 to +0.3 | 4 / 11 / 0 | 0.8 / 0.0 | 0 | 3 | 11 | 1 | FAIL (none improves) |
| trend | break-even | 4 | -3.0 to -2.4 | -2.4 to -1.5 | -3.8 to -3.0 | -4.1 to -3.5 | 0 / 4 / 0 | 0.3 / 0.0 | 0 | 1 | 3 | 0 | FAIL (none improves) |
| trend | scale-out | 6 | -2.9 to -1.8 | -2.2 to -1.6 | -3.4 to -2.6 | -4.0 to -3.1 | 0 / 6 / 0 | 0.7 / 0.0 | 0 | 0 | 6 | 0 | FAIL (none improves) |
| trend | trail+time | 9 | -5.6 to -2.1 | -3.2 to -1.1 | -6.3 to -2.3 | -7.0 to -2.4 | 9 / 0 / 0 | 0.6 / 0.0 | 0 | 8 | 1 | 0 | FAIL (none improves) |
| trend | trail alone | 9 | -5.6 to -0.7 | -3.2 to -0.9 | -6.3 to -1.1 | -7.1 to -1.0 | 8 / 1 / 0 | 0.7 / 0.0 | 0 | 7 | 2 | 0 | FAIL (none improves) |
| trend | short average | 3 | -5.6 to -4.1 | -3.2 to -2.7 | -5.9 to -5.2 | -8.4 to -6.7 | 2 / 1 / 0 | 1.3 / 0.0 | 0 | 3 | 0 | 0 | FAIL (none improves) |
| trend | average trail | 2 | -4.1 to -2.3 | -2.8 to -2.2 | -4.5 to -3.7 | -4.9 to -3.7 | 2 / 0 / 0 | 0.0 / 0.0 | 0 | 2 | 0 | 0 | FAIL (none improves) |

Totals per entry (117 exit designs each). "Stop-type" = the 108 designs that are not a plain time exit or a target alone.

| Entry | IMPROVES | HURTS | HURTS if the bar were 4 instead of 3.5 | ONLY FEELS SAFE | NO REAL DIFFERENCE | Pooled t below zero | Below zero in both periods | Above zero in both periods | Stop-type designs with t below zero in both periods | Stop-type designs whose worst drop at equal risk is bigger than the base's | Designs that lift the win rate by 5 points or more |
|---|---|---|---|---|---|---|---|---|---|---|---|
| random | 1 | 53 | 47 | 45 | 18 | 102 | 81 | 7 | 78 of 108 | 89 of 108 | 3 |
| dip | 0 | 0 | 0 | 110 | 7 | 113 | 89 | 1 | 86 of 108 | 102 of 108 | 5 |
| trend | 0 | 60 | 52 | 53 | 4 | 113 | 110 | 2 | 106 of 108 | 106 of 108 | 3 |


The other scoreboards: every single design with its discovery t, confirmation t, luck columns, double-cost result and verdict
is in tables T5 (random), T6 (dip) and T7 (trend) at the end. Sizing is T4. The tests added later are T3.

### T2. Luck and engine checks: how many verdicts the same grid gives when it should give none

| Entry | Run | Trades simulated (all years) | IMPROVES (of 117) | HURTS (of 117) |
|---|---|---|---|---|
| random | REAL data, all markets, full period | 339485 | 1 | 53 |
| random | real data, the 63 markets with full history, 1999-2016 | 258873 | 0 | 53 |
| random | shuffled days, run 1 (same markets) | 258873 | 0 | 47 |
| random | shuffled days, run 2 (same markets) | 258873 | 0 | 39 |
| random | shuffled days, run 3 (same markets) | 258873 | 0 | 25 |
| random | shuffled days, run 4 (same markets) | 258873 | 0 | 47 |
| random | shuffled days, run 5 (same markets) | 258873 | 0 | 70 |
| dip | REAL data, all markets, full period | 41699 | 0 | 0 |
| dip | real data, the 63 markets with full history, 1999-2016 | 26271 | 0 | 0 |
| dip | shuffled days, run 1 (same markets) | 26271 | 0 | 3 |
| dip | shuffled days, run 2 (same markets) | 26334 | 0 | 6 |
| dip | shuffled days, run 3 (same markets) | 26397 | 0 | 3 |
| dip | shuffled days, run 4 (same markets) | 26271 | 0 | 5 |
| dip | shuffled days, run 5 (same markets) | 26271 | 0 | 0 |
| dip | signals slid by 250 days | 41975 | 0 | 2 |
| dip | signals slid by 500 days | 41487 | 0 | 0 |
| dip | signals slid by 1000 days | 41716 | 6 | 0 |
| dip | signals slid by 1500 days | 41055 | 0 | 5 |
| dip | signals slid by 2500 days | 40761 | 0 | 10 |
| trend | REAL data, all markets, full period | 12177 | 0 | 60 |
| trend | real data, the 63 markets with full history, 1999-2016 | 9274 | 0 | 57 |
| trend | shuffled days, run 1 (same markets) | 8702 | 0 | 35 |
| trend | shuffled days, run 2 (same markets) | 8789 | 0 | 4 |
| trend | shuffled days, run 3 (same markets) | 8723 | 0 | 3 |
| trend | shuffled days, run 4 (same markets) | 8670 | 0 | 3 |
| trend | shuffled days, run 5 (same markets) | 8628 | 0 | 26 |
| trend | signals slid by 250 days | 12178 | 0 | 18 |
| trend | signals slid by 500 days | 12178 | 0 | 4 |
| trend | signals slid by 1000 days | 12178 | 0 | 31 |
| trend | signals slid by 1500 days | 12178 | 0 | 10 |
| trend | signals slid by 2500 days | 12178 | 0 | 59 |

Reading added after the first run (plan, appendix A3): where each design's real t sits against its own five shuffled values. By chance alone a real value lands below all five about 1 time in 6 (about 20 of 117 designs) and above all five just as often.

| Entry | Real t below all five shuffles (worse than the built-in price) | Inside the shuffled range | Above all five (better) |
|---|---|---|---|
| random | 19 | 88 | 10 |
| dip | 57 | 25 | 35 |
| trend | 73 | 44 | 0 |


What the luck tables say, in plain words:

- IMPROVES: 1 in the real data, 0 in the shuffled worlds, 6 in one of the ten slid-signal runs. So "improves" is not above luck.
  Nothing improves.
- HURTS on random entries: 53 real against 25 to 70 in the shuffled worlds. That is not above the shuffled count. The shuffled
  world still has costs, gaps and a rising market, so its "hurts" are not luck; they are what the exit costs by construction.
  Conclusion: on random entries the market adds nothing to the damage, and takes nothing away.
- HURTS on trend entries: 57 to 60 real against 3 to 35 shuffled, and 73 of 117 designs sit below all five of their shuffled
  values (about 20 would by chance). Getting out of a trend entry early did cost more than the built-in price.
- Dip entries: no design reaches HURTS or IMPROVES. All 108 stop-type designs are below zero, none is far enough below to count.

## Frozen rules

All three can be coded in Pine Script v6 on a daily chart. `run_locked.js` runs exactly these, with no settings to edit:

    node run_locked.js 20170101 20261231        (the coordinator sets YQ_SET=lock and YQ_DATA first)

### Rule 1: BUY. Washout dip, sold after five days, with no stop

- Symbols needed: XLF XLK XLE XLV XLI XLP XLY XLU XLB, daily, through `request.security` (high, low, close of each).
- Signal, at the daily close: for each of the nine, position in range = (close - low) / (high - low). If at least 7 of the 9
  are below 0.20, today is a washout.
- Entry: buy the chart symbol at the next day's open. One position at a time (`pyramiding = 0`): a new washout while the
  position is open is ignored.
- Exit: after the fifth daily close in the trade, sell at the next open (five bars open to open). In Pine: when
  `bar_index - entryBar >= 4` and a position is open, call `strategy.close`; the order fills at the next open.
- No `stop`, no `limit`, no trailing, no partial exit. If a stop is wanted anyway, the only kind that cost nothing in the test
  is a wide one checked at the close (10% under entry, sold next open): t -0.3 against the plain rule.
- Why these numbers: 5 days, because the extra return is in the first days (per day held: 13.7 bp at 3 days, 12.2 at 5, 8.2 at
  10, 7.7 at 20, against about 5 for a random day) and the neighbours 3 and 10 days are no better (t -0.4 and -1.3). No stop,
  because all 45 stop-plus-time designs were below zero (t -0.6 to -2.8).

Discovery (1999-2006):

**Frozen rules on 19990101 to 20061231**

Data mode: dev. Calendar ends 20161230. Days scored: 2011. Markets: 118.

**Rule 1 (BUY): washout dip, sell after 5 days, no stop**

**Rule 1 and what a stop does to it** (dip entries, identical trades for every row; t = equal-risk difference from the first row, one number per day)

| Exit | Trades | Average trade | Win rate | Won per $1 lost | Worst trade | Days held | Sharpe | Worst drop at equal risk | t vs first row | ETF only | Stocks only | At double cost |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T5: sell at the open 5 days after entry, no stop, no target | 14712 | 0.60% | 55.3% | 1.43 | -42% | 5.0 | 0.78 | -15.8% | (first row) |  |  |  |
| S_a2_T5: same, plus a 2-ATR stop resting in the market | 14712 | 0.53% | 54.4% | 1.37 | -42% | 4.7 | 0.75 | -17.0% | -0.64 | +0.20 | -0.84 | -0.91 |
| S_p5_T5: same, plus a 5% stop resting in the market | 14712 | 0.43% | 52.6% | 1.30 | -42% | 4.6 | 0.65 | -16.3% | -1.63 | -0.82 | -1.66 | -1.99 |

**Rule 1** as one account (dip entries, T5; one position per market, stake = account / number of markets; all figures over T-bills, after costs)

|  | Return per year | Volatility | Sharpe | Worst drop (compounded) | Days with a position | Average share invested | Return at the volatility of holding the panel | Alpha vs holding the panel (t) | Alpha vs holding SPY (t) |
|---|---|---|---|---|---|---|---|---|---|
| the rule (10107 trades) | 7.99% | 10.98% | 0.73 | -19.2% | 30% | 30% | 13.49% | +3.80% (1.22), beta 0.35 | +7.41% (2.31), beta 0.34 |
| holding every market in the panel equally | 11.86% | 18.53% | 0.64 | -36.1% | 100% | 100% | 11.86% |  |  |
| holding SPY | 1.72% | 18.32% | 0.09 | -52.1% | 100% | 100% |  |  |  |

Predictions written before the locked years were opened: Rule 1 row 1 keeps a positive alpha against holding the panel, and rows 2 and 3 (the stops) have t at or below zero. Rule 2: the default has t near zero against the time exit and above zero against the textbook bracket. Rule 3: t below zero on both entries.

Confirmation (2007-2016):

**Frozen rules on 20070101 to 20161231**

Data mode: dev. Calendar ends 20161230. Days scored: 2518. Markets: 118.

**Rule 1 (BUY): washout dip, sell after 5 days, no stop**

**Rule 1 and what a stop does to it** (dip entries, identical trades for every row; t = equal-risk difference from the first row, one number per day)

| Exit | Trades | Average trade | Win rate | Won per $1 lost | Worst trade | Days held | Sharpe | Worst drop at equal risk | t vs first row | ETF only | Stocks only | At double cost |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T5: sell at the open 5 days after entry, no stop, no target | 26987 | 0.61% | 57.4% | 1.47 | -88% | 5.0 | 0.68 | -13.7% | (first row) |  |  |  |
| S_a2_T5: same, plus a 2-ATR stop resting in the market | 26987 | 0.43% | 55.5% | 1.30 | -49% | 4.6 | 0.58 | -16.3% | -1.24 | -1.04 | -1.33 | -1.49 |
| S_p5_T5: same, plus a 5% stop resting in the market | 26987 | 0.34% | 54.2% | 1.24 | -32% | 4.6 | 0.55 | -20.6% | -0.93 | -0.79 | -0.98 | -1.26 |

**Rule 1** as one account (dip entries, T5; one position per market, stake = account / number of markets; all figures over T-bills, after costs)

|  | Return per year | Volatility | Sharpe | Worst drop (compounded) | Days with a position | Average share invested | Return at the volatility of holding the panel | Alpha vs holding the panel (t) | Alpha vs holding SPY (t) |
|---|---|---|---|---|---|---|---|---|---|
| the rule (18501 trades) | 7.25% | 12.16% | 0.60 | -23.4% | 33% | 33% | 11.67% | +2.51% (0.88), beta 0.42 | +4.03% (1.42), beta 0.39 |
| holding every market in the panel equally | 11.37% | 19.58% | 0.58 | -47.8% | 100% | 100% | 11.37% |  |  |
| holding SPY | 8.17% | 20.84% | 0.39 | -56.1% | 100% | 100% |  |  |  |

Predictions written before the locked years were opened: Rule 1 row 1 keeps a positive alpha against holding the panel, and rows 2 and 3 (the stops) have t at or below zero. Rule 2: the default has t near zero against the time exit and above zero against the textbook bracket. Rule 3: t below zero on both entries.

Read this honestly: as one account the rule is invested about a third of the time, has a Sharpe of 0.73 and 0.60 in the two
periods, and its alpha against holding the same markets is positive but not significant (t 1.22 and 0.88). Scaled to the risk of
holding the panel it makes 13.5% and 11.7% a year over T-bills against 11.9% and 11.4% for holding. That is "about the same as
holding, with a third of the time in the market", not "beats holding". The claim frozen here is about the exit: adding a stop
does not improve it.

### Rule 2: SELL. The default bracket for a long swing trade

- Applies to any long entry that is meant to be held for weeks (tested on the trend entry and on random entries).
- Profit target: a limit order 30% above the entry price. In Pine: `strategy.exit(id, from_entry, limit = entryPrice * 1.30)`.
- Stop: 10% below the entry price, but checked only at the daily close: if `close <= entryPrice * 0.90`, call `strategy.close`
  and the sale happens at the next open. Do not pass `stop=` to `strategy.exit` (that rests the stop in the market intraday).
- No trailing stop (`trail_points`, `trail_price`, `trail_offset` unused), no move to break-even, no partial exit
  (`qty_percent` unused), no time exit (a 250-day safety cap was in the test and almost never matters).
- Symbols needed: the chart symbol only.

Discovery (1994-2006), then confirmation (2007-2016), for rules 2 and 3:

**Frozen rules on 19940101 to 20061231**

Data mode: dev. Calendar ends 20161230. Days scored: 3274. Markets: 118.

**Rule 2 (SELL): the default bracket for a long swing trade**

**Rule 2 on trend entries** (trend entries, identical trades for every row; t = equal-risk difference from the first row, one number per day)

| Exit | Trades | Average trade | Win rate | Won per $1 lost | Worst trade | Days held | Sharpe | Worst drop at equal risk | t vs first row | ETF only | Stocks only | At double cost |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T60: sell after 60 days, no stop | 4297 | 4.12% | 62.8% | 2.23 | -68% | 60.0 | 0.86 | -22.6% | (first row) |  |  |  |
| DEF_c10_G3R: 10% stop checked at the close (sold next open), limit target +30%, no trailing stop, no time exit | 4297 | 7.97% | 54.8% | 2.60 | -31% | 124.3 | 0.95 | -23.5% | +0.74 | +0.30 | +0.99 | +0.82 |
| S_a2_G2R_T250: textbook bracket: 2-ATR stop resting in the market, target at 2R | 4297 | 0.71% | 39.9% | 1.23 | -17% | 19.3 | 0.42 | -53.6% | -3.17 | -1.73 | -3.05 | -3.59 |

**Rule 2 on random entries (placebo)** (random entries, identical trades for every row; t = equal-risk difference from the first row, one number per day)

| Exit | Trades | Average trade | Win rate | Won per $1 lost | Worst trade | Days held | Sharpe | Worst drop at equal risk | t vs first row | ETF only | Stocks only | At double cost |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T20: sell after 20 days, no stop | 120831 | 1.39% | 57.2% | 1.52 | -65% | 20.0 | 0.86 | -25.6% | (first row) |  |  |  |
| DEF_c10_G3R: 10% stop checked at the close (sold next open), limit target +30%, no trailing stop, no time exit | 120831 | 7.19% | 52.2% | 2.33 | -49% | 114.0 | 0.96 | -30.3% | +0.79 | +1.00 | +0.89 | +1.18 |
| S_a2_G2R_T250: textbook bracket: 2-ATR stop resting in the market, target at 2R | 120831 | 0.94% | 40.2% | 1.26 | -47% | 20.3 | 0.56 | -41.7% | -3.33 | -2.02 | -3.26 | -3.38 |

Default bracket against the textbook bracket directly, equal-risk t: trend entries +3.13, random entries +2.65 (positive = the default is better).

**Rule 2** as one account (trend entries, DEF_c10_G3R; one position per market, stake = account / number of markets; all figures over T-bills, after costs)

|  | Return per year | Volatility | Sharpe | Worst drop (compounded) | Days with a position | Average share invested | Return at the volatility of holding the panel | Alpha vs holding the panel (t) | Alpha vs holding SPY (t) |
|---|---|---|---|---|---|---|---|---|---|
| the rule (1546 trades) | 7.29% | 9.23% | 0.79 | -27.1% | 100% | 62% | 13.98% | -0.09% (-0.07), beta 0.43 | +3.99% (2.54), beta 0.42 |
| holding every market in the panel equally | 17.15% | 17.68% | 0.97 | -36.1% | 100% | 100% | 17.15% |  |  |
| holding SPY | 7.89% | 17.40% | 0.45 | -52.1% | 100% | 100% |  |  |  |

**Rule 3 (STAY OUT of this exit): the 3-ATR chandelier trailing stop**

**Rule 3 on trend entries** (trend entries, identical trades for every row; t = equal-risk difference from the first row, one number per day)

| Exit | Trades | Average trade | Win rate | Won per $1 lost | Worst trade | Days held | Sharpe | Worst drop at equal risk | t vs first row | ETF only | Stocks only | At double cost |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T60: sell after 60 days, no stop | 4297 | 4.12% | 62.8% | 2.23 | -68% | 60.0 | 0.86 | -22.6% | (first row) |  |  |  |
| TR_c3_T250: chandelier trailing stop, 3 x ATR(22) under the highest high | 4297 | 0.32% | 41.6% | 1.13 | -19% | 19.8 | 0.06 | -50.8% | -5.02 | -2.60 | -4.92 | -5.30 |

**Rule 3 on random entries (placebo)** (random entries, identical trades for every row; t = equal-risk difference from the first row, one number per day)

| Exit | Trades | Average trade | Win rate | Won per $1 lost | Worst trade | Days held | Sharpe | Worst drop at equal risk | t vs first row | ETF only | Stocks only | At double cost |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T20: sell after 20 days, no stop | 120831 | 1.39% | 57.2% | 1.52 | -65% | 20.0 | 0.86 | -25.6% | (first row) |  |  |  |
| TR_c3_T250: chandelier trailing stop, 3 x ATR(22) under the highest high | 120831 | 0.72% | 42.1% | 1.26 | -48% | 21.2 | 0.37 | -43.8% | -4.31 | -1.64 | -4.56 | -4.31 |

Predictions written before the locked years were opened: Rule 1 row 1 keeps a positive alpha against holding the panel, and rows 2 and 3 (the stops) have t at or below zero. Rule 2: the default has t near zero against the time exit and above zero against the textbook bracket. Rule 3: t below zero on both entries.

**Frozen rules on 20070101 to 20161231**

Data mode: dev. Calendar ends 20161230. Days scored: 2518. Markets: 118.

**Rule 2 (SELL): the default bracket for a long swing trade**

**Rule 2 on trend entries** (trend entries, identical trades for every row; t = equal-risk difference from the first row, one number per day)

| Exit | Trades | Average trade | Win rate | Won per $1 lost | Worst trade | Days held | Sharpe | Worst drop at equal risk | t vs first row | ETF only | Stocks only | At double cost |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T60: sell after 60 days, no stop | 5036 | 2.47% | 61.9% | 1.87 | -70% | 59.2 | 0.67 | -21.4% | (first row) |  |  |  |
| DEF_c10_G3R: 10% stop checked at the close (sold next open), limit target +30%, no trailing stop, no time exit | 5036 | 5.89% | 55.4% | 2.30 | -27% | 147.8 | 0.70 | -12.9% | +0.24 | +0.02 | +0.59 | +0.35 |
| S_a2_G2R_T250: textbook bracket: 2-ATR stop resting in the market, target at 2R | 5036 | 0.57% | 39.4% | 1.24 | -21% | 19.8 | 0.48 | -19.5% | -1.28 | -1.39 | -1.10 | -1.65 |

**Rule 2 on random entries (placebo)** (random entries, identical trades for every row; t = equal-risk difference from the first row, one number per day)

| Exit | Trades | Average trade | Win rate | Won per $1 lost | Worst trade | Days held | Sharpe | Worst drop at equal risk | t vs first row | ETF only | Stocks only | At double cost |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T20: sell after 20 days, no stop | 140598 | 0.76% | 56.8% | 1.33 | -89% | 19.9 | 0.47 | -34.0% | (first row) |  |  |  |
| DEF_c10_G3R: 10% stop checked at the close (sold next open), limit target +30%, no trailing stop, no time exit | 140598 | 5.29% | 52.2% | 2.05 | -63% | 134.2 | 0.72 | -21.8% | +1.42 | +1.45 | +1.41 | +1.68 |
| S_a2_G2R_T250: textbook bracket: 2-ATR stop resting in the market, target at 2R | 140598 | 0.76% | 39.9% | 1.26 | -90% | 20.3 | 0.48 | -41.8% | +0.05 | -0.01 | +0.04 | +0.05 |

Default bracket against the textbook bracket directly, equal-risk t: trend entries +1.03, random entries +1.05 (positive = the default is better).

**Rule 2** as one account (trend entries, DEF_c10_G3R; one position per market, stake = account / number of markets; all figures over T-bills, after costs)

|  | Return per year | Volatility | Sharpe | Worst drop (compounded) | Days with a position | Average share invested | Return at the volatility of holding the panel | Alpha vs holding the panel (t) | Alpha vs holding SPY (t) |
|---|---|---|---|---|---|---|---|---|---|
| the rule (1389 trades) | 7.29% | 9.29% | 0.78 | -15.9% | 100% | 66% | 15.35% | +3.51% (1.67), beta 0.33 | +4.76% (2.24), beta 0.31 |
| holding every market in the panel equally | 11.37% | 19.58% | 0.58 | -47.8% | 100% | 100% | 11.37% |  |  |
| holding SPY | 8.17% | 20.84% | 0.39 | -56.1% | 100% | 100% |  |  |  |

**Rule 3 (STAY OUT of this exit): the 3-ATR chandelier trailing stop**

**Rule 3 on trend entries** (trend entries, identical trades for every row; t = equal-risk difference from the first row, one number per day)

| Exit | Trades | Average trade | Win rate | Won per $1 lost | Worst trade | Days held | Sharpe | Worst drop at equal risk | t vs first row | ETF only | Stocks only | At double cost |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T60: sell after 60 days, no stop | 5036 | 2.47% | 61.9% | 1.87 | -70% | 59.2 | 0.67 | -21.4% | (first row) |  |  |  |
| TR_c3_T250: chandelier trailing stop, 3 x ATR(22) under the highest high | 5036 | 0.40% | 40.8% | 1.21 | -23% | 21.3 | 0.27 | -19.7% | -2.12 | -2.52 | -1.80 | -2.35 |

**Rule 3 on random entries (placebo)** (random entries, identical trades for every row; t = equal-risk difference from the first row, one number per day)

| Exit | Trades | Average trade | Win rate | Won per $1 lost | Worst trade | Days held | Sharpe | Worst drop at equal risk | t vs first row | ETF only | Stocks only | At double cost |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T20: sell after 20 days, no stop | 140598 | 0.76% | 56.8% | 1.33 | -89% | 19.9 | 0.47 | -34.0% | (first row) |  |  |  |
| TR_c3_T250: chandelier trailing stop, 3 x ATR(22) under the highest high | 140598 | 0.56% | 41.5% | 1.24 | -67% | 21.6 | 0.34 | -35.2% | -0.98 | -0.95 | -0.97 | -0.99 |

Predictions written before the locked years were opened: Rule 1 row 1 keeps a positive alpha against holding the panel, and rows 2 and 3 (the stops) have t at or below zero. Rule 2: the default has t near zero against the time exit and above zero against the textbook bracket. Rule 3: t below zero on both entries.

Read this honestly too: the default bracket is not better than simply selling after 60 days (t +0.74 and +0.24). As one
account on trend entries it had a Sharpe of 0.79 and 0.78; against holding the panel its alpha was -0.09% a year (t -0.07) in
the first period and +3.51% (t 1.67) in the second, so no proven edge over holding. What it buys is a bounded, simple plan
that costs nothing measurable. It is better than the textbook bracket (2-ATR stop, 2R target) with t +3.1 in discovery and +1.0 in confirmation on
trend entries, +2.9 pooled: below the 3.5 bar, so "probably better", not proven. It was also picked after looking at the
results, which flatters it. The locked years are the first fair test.

### Rule 3: STAY OUT of this exit. The 3-ATR chandelier trailing stop (and its tighter relatives)

- The exit: stop = highest high since entry minus 3 x ATR(22), moved up at each close, resting in the market.
- On trend entries it turned an average trade of +3.23% (sell after 60 days) into +0.36%, Sharpe 0.78 into 0.15, t -5.0 in
  discovery and -2.1 in confirmation. On random entries t -4.3 and -1.0. Its own shuffled-world values run from -3.9 to -1.2 on
  trend entries, so on those it is worse than its built-in price.
- The same holds for every trailing stop tested on trend entries except the widest: 17 of 18 have pooled t between -2.3 and
  -6.3; the 15% trailing stop with no time limit has -1.1.

Predictions for the locked years, written before they are opened: Rule 1 keeps a positive alpha against holding the panel, and
both stop rows have t at or below zero. Rule 2 has t near zero against the time exit and above zero against the textbook
bracket. Rule 3 has t below zero on both entries.

## How it could be wrong: the three weakest points

1. **Survivors and a rising market.** Holding the 118 markets equally had a Sharpe of 0.79 over 1994-2016. In a world like that,
   anything that takes you out of the market costs money, and the stocks that would have rewarded a stop are missing. On ETFs
   alone the stop results are milder on random and dip entries (the 10% stop on random entries: t -1.6 on ETFs, -2.0 on
   stocks; the 2-ATR stop on dip entries: -0.6 on ETFs, -1.5 on stocks) but not on trend entries (10% stop: -2.2 on ETFs,
   -2.1 on stocks). A single stock that is not yet a survivor could behave differently, and a long falling market (Japan
   after 1990) is not in this data.
2. **Daily bars.** The order of the high and the low inside a day is unknown, intraday stop fills rest on Yahoo's daily lows
   (42 bars were clamped as bad prints, 23 of them in HD; a handful of odd opening prints remain, such as KRE on 2008-09-19),
   and stops are assumed to fill exactly at the stop price unless the open gapped, which is kinder than a fast market.
   The finding "a resting stop is filled near the low" could partly be bad lows in the data. The close-only stops do not depend
   on the lows at all, and they also failed to improve anything, which is why the recommendation uses them.
3. **The account model and the yardstick.** Every signal is its own trade with a fixed stake and the account is a basket of
   about 100 markets; one TradingView chart with one position is lumpier. The test is a Sharpe difference, so it says nothing
   in favour of a stop for someone whose only goal is to cap the loss of one trade (a stop does that: worst trade -25% instead
   of -70% on trend entries with a 10% stop). The trend entry itself showed no edge over random entries here (5.4 bp per day
   held against 5.6), so "what a stop does to a truly good trend entry" is not really tested. And the reading of the shuffled
   worlds as "built-in price" was chosen after seeing the first run.

## What each kind of exit did

All numbers are from tables T5 to T7 (full period, after costs; t = pooled equal-risk t against the base).

- **Time exit, nothing else.** The base. On random entries a shorter hold is worse only because costs are paid more often:
  cost per day held is 2.98 bp at 3 days, 0.45 at 20, 0.15 at 60, against a gross drift of about 5 to 6 bp a day. That alone gives
  t -9.2 for 3 days and +3.3 for 60 days. Lesson: exits that shorten the trade must earn back their own extra cost.
- **Hard stops (2, 5, 8, 10, 15%; 1, 2, 3, 4 ATR) with the base time exit.** All 27 cases are below zero. Random: -1.9 to -4.0.
  Dip: -1.3 to -2.1. Trend: -2.0 to -4.0. Wider is a little less bad; ATR stops are no better than percent stops of similar
  width (4 ATR: -2.6, -1.6, -3.2; 15%: -2.3, -1.5, -2.0). The 2% stop on a 20-day random trade wins 28% of the time instead
  of 57%, and the longest losing run on the median chart goes from 8 to 18 trades in a row.
- **The same stops checked only at the close (added later).** Better than the resting version in all 27 cases (t +1.0 to +4.5,
  four of them above 3.5), and still not better than no stop (-3.4 to +0.2). So a good part of what a resting stop costs is
  the intraday fill, and removing that gets a stop up to "harmless", not to "helpful".
- **After the stop.** On the day of an intraday stop-out the close was on average 0.27% to 0.90% above the fill. Over the next
  five days price beat its normal move in 1994-2006 (t 1.6 to 4.0) and did nothing special in 2007-2016 (t -0.3 to 0.7).
  In neither period did it go on falling more than normal. A stop did not get you out before further damage; at best it made
  no difference. 9% to 18% of stop-outs were gaps, filled 0.8% to 3.9% beyond the stop price.
- **Profit target alone (1R, 2R, 3R; R = 2 ATR).** No real difference: random -0.4, +1.2, +0.9; dip +0.7, +0.7, +1.2; trend
  -0.2, -0.1, +0.5. A close target lifts the win rate a lot (trend entries: 79.9% with a 1R target against 62.3%) while the
  average trade falls from 3.23% to 1.28% and the equal-risk result does not move. A higher win rate is not a better result.
- **Stop plus target.** Tight brackets are the worst things in the whole study: a 1-ATR stop with a 1R target has an average
  trade of -0.02% on random entries (t -10.4). The textbook 2-ATR stop with a 2R target: -2.3, -1.6, -3.1. Wide brackets are
  harmless: a 10% stop with a 2R or 3R target and no time limit: +0.9 and +1.0 on random, -0.1 and -0.0 on dip, -0.1 and +0.1
  on trend.
- **Move the stop to break-even after +1R.** Worse than the plain stop it starts from, in every case: random -1.4 to -4.0, dip
  -1.2 to -1.9, trend -3.0 to -3.8. It converts winners that dipped back into scratch trades.
- **Sell half at +1R.** Random -1.8 to -4.4, dip -0.9 to -2.0, trend -2.6 to -3.4. With the stop then moved to entry the win
  rate on trend entries is 54.5% against 33.5% for the same stop without it, and the average trade drops from 1.34% to 0.60%.
  Feels safe, is not.
- **Trailing stops.** Random: -6.3 to +0.4. Dip: -2.0 to -0.3. Trend: -6.3 to -1.1. The tighter, the worse. The 2-ATR chandelier
  on trend entries has a negative average trade (-0.05%).
- **Sell after a close below an average.** On trend entries 5, 10, 20, 50 days: -5.9, -5.9, -4.5, -3.7. On random: -5.1, -4.5,
  -2.7, -1.9. "Sell after the first close above the 5-day average" on dip entries: win rate 65.0% against 56.7% and no
  difference at equal risk (-0.5); it is a 3-day time exit with a nicer win rate.

## Sizing

Table T4. None of the seven sizing rules reaches the bar on any entry.

- **Equal risk per trade (size from the stop distance)** and **volatility scaling**: no effect on the Sharpe (t +1.0, -0.5, -0.3
  and +0.8, -0.6, 0.0). They do shrink the worst single trade (random entries: -73% of a stake instead of -89% with volatility
  scaling; -31% instead of -61% with equal risk on the 2-ATR stop), because volatile names get less money. A reasonable habit
  that neither costs nor earns.
- **Kelly.** The leverage measured on the first period was about 4.8 times the tested stake for all three entries. Applied to
  the second period, full Kelly had a worst drop of 87% to 99%, half Kelly 55% to 87%, and on random entries full Kelly grew
  0.1% a year against 7.4% unlevered. The first period overstated the edge (Sharpe 0.86 became 0.47), and Kelly doubles that
  mistake. Rolling half-Kelly was no better than a fixed size (t +0.2, -1.2, -1.0). For a small account: no more than a
  quarter of a Kelly estimate, which here is about the plain tested stake.
- **Adding to winners:** leans worse on every entry (t -1.5 to -2.1). **Adding to losers:** leans better (t +0.2 to +1.7), lifts
  the win rate by 3 to 9 points, and makes the worst trade 1.3 to 2.6 full stakes (-134% to -256%). Neither is
  significant. Adding to losers is the clearest "feels good, hides the risk" case in the sizing table.

## The traps in the brief, and what was done

- **Stop and target in the same bar.** Main result: stop first. Optimistic bound: target first (column "Optimistic t" in T5-T7).
  The choice never changes a verdict or the sign of a t; the largest effect on an average trade is 0.04 points (table in T3).
- **Gap through a stop.** Filled at the open. See "After the stop": up to 18% of stop-outs, 0.8% to 3.9% worse than the stop.
  A stop does not cap the loss: the worst trade with a 2% stop was still -40% on random entries.
- **Tight stops and costs.** In this design the number of trades is fixed, so the cost shows up as cost per day in the market:
  0.45 bp a day for the 20-day base, 0.94 with a 2% stop, 2.76 for the 1-ATR/1R bracket. Every table has a double-cost column;
  at double cost all tight designs get worse (for example the 1-ATR stop on random entries goes from -4.0 to -5.1).
- **Win rate from a close target.** Shown above: the win rate rises, the result does not.
- **Like with like.** The column "t vs same length" compares each design with the plain time exit of similar holding time, so
  a stop is not blamed for merely shortening the trade. The stops stay below zero there too.
- **One bar late.** Column in T5-T7. Entering one bar later changes no sign among the 197 results with |t| of 2 or more.

## Recommended default for the TradingView strategy

In words, with the evidence for each number. Nothing here "improved" the result; this is the setting that gives a clean
take-profit and stop-loss on every trade at no measurable cost.

| Setting | Value | Evidence |
|---|---|---|
| Stop-loss distance | 10% below the entry price | Wide beats tight on every entry. At the close, 10% has t -1.2, -0.3, -1.3 against no stop (random, dip, trend); its neighbours 8% (-1.0, -0.1, -1.8) and 15% (-1.4, -0.4, -1.0) agree; 2% and 5% are worse (-2.8 and -1.4 on random, -3.1 and -2.6 on trend). |
| How the stop is triggered | Checked at the daily close, sold at the next open (`strategy.close` in an `if`), not `stop=` in `strategy.exit` | The same 10% stop resting in the market is worse by t 3.4 (random), 2.0 (dip), 2.9 (trend). All 27 stop and entry combinations agree in sign. |
| Percent or ATR | Percent | ATR stops were no better at similar width (4 ATR: -2.6, -1.6, -3.2; 15%: -2.3, -1.5, -2.0, resting), and the equal-risk sizing that ATR stops allow added nothing (t +1.0, -0.5, -0.3). Percent is simpler. |
| Take-profit | Limit order 30% above entry (3 times the stop distance) | Targets alone are harmless (t -0.4 to +1.2). Inside a bracket, further is no worse: with the 10% stop, targets at 10%, 20%, 30% give +0.5, +0.9, +1.0 on random and -1.0, -0.1, +0.1 on trend. A target at 1R only buys win rate. |
| Trailing stop | None | 17 of 18 trailing designs on trend entries: t -2.3 to -6.3. |
| Break-even move | None | Worse than the plain stop in all 12 cases (t -1.2 to -4.0). |
| Partial exit | None | Worse in all 18 cases (t -0.9 to -4.4). |
| Time exit | For the dip rule: sell after 5 days and use no bracket at all. For other entries: none | Dip: nothing among 117 designs beat the 5-day exit (best: a 3R target, +1.2). Elsewhere a longer hold was never worse (60, 120, 250 days on random: +3.3, +3.6, +2.9). |
| Position size | Same fraction of the account for every trade; optionally less for volatile names | No sizing rule changed the Sharpe. Volatility scaling cut the worst single trade. |
| Leverage | None | Half Kelly from the first period lost 55% to 87% at its worst in the second. |
| Pyramiding | Off (`pyramiding = 0`) | Adding to winners: t -1.5 to -2.1. Adding to losers: worst trade 1.3 to 2.6 full stakes. |

The whole bracket together, tested as one design (table T3, A4): against selling after N days t +1.6 (random), +0.2 (dip),
+0.7 (trend); against the textbook bracket +2.6, +2.0, +2.9; at double cost and one bar late the same picture.

## What I expected and what happened

`PLAN.md` lists four expectations written before any data was seen.

1. Random entries, no exit creates an edge: confirmed. Tight stops lose "a little" to costs and gaps: they lost more than a
   little (t to -4 for a plain stop, -10 for a tight bracket). Targets raise the win rate and not the Sharpe: confirmed.
2. Dip entries, stops hurt and a short time exit is best: the direction is right (108 of 108 stop-type designs below zero)
   but none is significant; nothing beat the 5-day exit.
3. Trend entries, tight stops hurt and wide trailing stops are neutral: tight stops hurt, and so did every trailing stop but
   the 15% one. Not expected: the trend entry itself was no better than a random entry.
4. Sizing, equal-risk and volatility sizing lower the drops a little at the same return: not confirmed; they shrink the worst
   single trade, but the account's drops and Sharpe do not move reliably. Adding to losers raises the win rate and the worst
   loss together: confirmed.

## How to rerun

    bash "research_notes/Exits stops and sizing/run_all.sh"

It downloads the bars (never later than 2016-12-31) into the git-ignored `data/` folder, runs the engine self-test (41 checks of
the fill rules on hand-made bars), the three grids, sizing, luck checks, the peek test, the follow-ups and the frozen rules,
and rebuilds this file from `RESULTS_src.md` and the numbers in `out/`. Random entries use fixed seeds, so the code is
deterministic: the same price files give the same figures.

The price files themselves are not bit-stable. I ran the whole command twice, each with its own download. Yahoo returned prices
that differ around the sixth significant digit, which can flip a stop that was touched by a hair. The effect, measured by
`node stability.js <data A> <data B> <out A> <out B>`:

**Rerun check: two separate downloads of the same bars**

Price files compared: 176. Files that differ: 123. In those, numbers that differ: 754750 of 5949013; largest relative difference 3.1e-6; series with a different number of bars: 0.

| Entry | Trades, run A | Trades, run B | Verdicts that changed (of 118) | Largest change in a pooled t | Largest change in an average trade, points |
|---|---|---|---|---|---|
| random | 261429 | 261429 | 0 | 0.061 | 0.0013 |
| dip | 41699 | 41699 | 0 | 0.033 | 0.0022 |
| trend | 9333 | 9333 | 0 | 0.060 | 0.0084 |

So a rerun will match this file to about 0.1 in any t and in every verdict, not to the last digit. The sentences in this file
were checked against the first run, which is the one in `out/`.

### T0. Data used

| Entry | Markets (ETF / stock) | Trades, discovery | Trades, confirmation | Base exit | Base: average trade | Base: Sharpe disc / conf |
|---|---|---|---|---|---|---|
| random (ten seeds pooled) | 41 / 77 | 120831 | 140598 | sell after 20 days | 1.05% | 0.86 / 0.47 |
| dip (417 washout days since 1998) | 41 / 77 | 14712 | 26987 | sell after 5 days | 0.61% | 0.78 / 0.68 |
| trend | 41 / 77 | 4297 | 5036 | sell after 60 days | 3.23% | 0.86 / 0.67 |

Calendar 19800102 to 20161230. Bars clamped as bad prints (rule in PLAN.md): NVDA 1, AMD 1, ORCL 1, BAC 1, MS 4, AIG 5, SLB 1, TGT 1, HD 23, F 2, PEP 1, PG 1.

Peek test (signals and trades rebuilt on data cut short at 8 points): random 0 mismatches in 14343424 checks; dip 0 mismatches in 8019773 checks; trend 0 mismatches in 5077151 checks. Control (a rule that looks at tomorrow): 22 mismatches, so the test does catch cheating.


### T3. Follow-ups appended to the plan (2027-01-01)

**A1. The same stop, checked only at the close (sold at the next open), with the base time exit.** t against the base exit, and against the intraday version of the same stop.

| Stop | random: intraday stop, pooled t vs base | random: close-only, t vs base (disc / conf / pooled) | random: close-only vs intraday (disc / conf / pooled) | random: verdict of close-only | dip: intraday stop, pooled t vs base | dip: close-only, t vs base (disc / conf / pooled) | dip: close-only vs intraday (disc / conf / pooled) | dip: verdict of close-only | trend: intraday stop, pooled t vs base | trend: close-only, t vs base (disc / conf / pooled) | trend: close-only vs intraday (disc / conf / pooled) | trend: verdict of close-only |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2% stop | -2.5 | -3.4 / -0.5 / **-2.8** | +1.6 / -0.2 / **+1.0** | ONLY FEELS SAFE | -2.1 | -1.0 / +0.4 / **-0.4** | +2.4 / +1.5 / **+2.8** | ONLY FEELS SAFE | -3.1 | -2.4 / -2.0 / **-3.1** | +1.2 / +0.2 / **+1.0** | ONLY FEELS SAFE |
| 5% stop | -2.0 | -2.1 / +0.2 / **-1.4** | +2.9 / +0.9 / **+2.6** | ONLY FEELS SAFE | -1.8 | -0.4 / +0.3 / **-0.1** | +2.4 / +1.6 / **+2.9** | ONLY FEELS SAFE | -3.2 | -1.9 / -1.7 / **-2.6** | +1.4 / +2.3 / **+2.6** | ONLY FEELS SAFE |
| 8% stop | -1.9 | -1.9 / +0.4 / **-1.0** | +3.3 / +1.2 / **+3.2** | ONLY FEELS SAFE | -1.4 | -0.1 / -0.0 / **-0.1** | +1.6 / +1.5 / **+2.1** | ONLY FEELS SAFE | -2.5 | -1.4 / -1.2 / **-1.8** | +2.3 / +1.6 / **+2.8** | ONLY FEELS SAFE |
| 10% stop | -2.1 | -1.9 / +0.2 / **-1.2** | +3.7 / +1.0 / **+3.4** | ONLY FEELS SAFE | -1.5 | -0.2 / -0.2 / **-0.3** | +1.3 / +1.5 / **+2.0** | ONLY FEELS SAFE | -2.3 | -1.2 / -0.6 / **-1.3** | +2.0 / +2.1 / **+2.9** | ONLY FEELS SAFE |
| 15% stop | -2.3 | -1.9 / -0.1 / **-1.4** | +3.1 / +1.3 / **+3.1** | ONLY FEELS SAFE | -1.5 | -0.4 / -0.2 / **-0.4** | +1.3 / +1.3 / **+1.9** | ONLY FEELS SAFE | -2.0 | -1.4 / +0.0 / **-1.0** | +1.9 / +1.5 / **+2.4** | ONLY FEELS SAFE |
| 1-ATR stop | -4.0 | -3.4 / -1.4 / **-3.4** | +3.6 / +1.2 / **+3.4** | ONLY FEELS SAFE | -1.7 | -0.4 / +0.2 / **-0.1** | +2.2 / +1.3 / **+2.5** | ONLY FEELS SAFE | -4.0 | -2.3 / -2.0 / **-3.0** | +2.7 / +0.8 / **+2.5** | ONLY FEELS SAFE |
| 2-ATR stop | -3.3 | -2.3 / -1.0 / **-2.3** | +4.1 / +1.6 / **+4.0** | ONLY FEELS SAFE | -1.3 | +0.4 / -0.1 / **+0.2** | +1.7 / +1.6 / **+2.3** | NO REAL DIFFERENCE | -3.2 | -1.7 / -2.2 / **-2.7** | +2.4 / +1.1 / **+2.4** | ONLY FEELS SAFE |
| 3-ATR stop | -2.8 | -1.8 / -0.6 / **-1.7** | +3.9 / +1.4 / **+3.7** | ONLY FEELS SAFE | -1.5 | +0.4 / -0.1 / **+0.2** | +1.7 / +1.7 / **+2.4** | NO REAL DIFFERENCE | -3.7 | -2.4 / -2.0 / **-3.1** | +2.2 / +2.4 / **+3.2** | ONLY FEELS SAFE |
| 4-ATR stop | -2.6 | -1.7 / -0.2 / **-1.3** | +3.8 / +2.1 / **+4.2** | NO REAL DIFFERENCE | -1.6 | +0.3 / -0.4 / **-0.1** | +1.7 / +1.5 / **+2.3** | NO REAL DIFFERENCE | -3.2 | -1.6 / -1.3 / **-2.0** | +3.9 / +2.4 / **+4.5** | ONLY FEELS SAFE |

**A2. What price did after an intraday stop-out** (random entries, base exit 20 days). "Same-day close" = that day's close against the stop fill. "vs normal" = the move from that close over the next days, minus the same market's normal move over the same span. One number per day; t in brackets.

| Stop | Period | Trades stopped | Of those, gapped through | Average gap fill against the stop price | Same-day close against the fill | Next day vs normal | Next 5 days vs normal | Next 20 days vs normal |
|---|---|---|---|---|---|---|---|---|
| 2% stop | discovery | 73% | 9% | -1.02% | +0.27% (14.8) | -0.02% (-0.9) | +0.16% (1.6) | +0.18% (0.5) |
| 2% stop | confirmation | 65% | 14% | -0.88% | +0.29% (15.8) | -0.01% (-0.3) | -0.03% (-0.3) | -0.08% (-0.2) |
| 5% stop | discovery | 44% | 11% | -1.60% | +0.39% (15.3) | +0.02% (0.5) | +0.28% (2.3) | +0.34% (0.9) |
| 5% stop | confirmation | 36% | 15% | -1.30% | +0.46% (15.9) | +0.01% (0.3) | +0.09% (0.6) | +0.18% (0.3) |
| 8% stop | discovery | 27% | 12% | -2.18% | +0.52% (14.8) | +0.09% (1.9) | +0.46% (3.0) | +0.35% (0.7) |
| 8% stop | confirmation | 21% | 16% | -1.83% | +0.54% (12.4) | +0.03% (0.4) | +0.11% (0.5) | +0.22% (0.3) |
| 10% stop | discovery | 19% | 13% | -2.71% | +0.60% (14.8) | +0.18% (2.6) | +0.68% (3.8) | +0.50% (0.9) |
| 10% stop | confirmation | 15% | 17% | -1.98% | +0.59% (10.9) | +0.02% (0.2) | +0.16% (0.6) | +0.24% (0.3) |
| 15% stop | discovery | 9% | 14% | -3.93% | +0.81% (11.8) | +0.20% (1.9) | +0.82% (2.7) | +0.74% (0.9) |
| 15% stop | confirmation | 7% | 17% | -2.23% | +0.90% (9.6) | +0.03% (0.3) | +0.27% (0.7) | -0.05% (-0.0) |
| 1-ATR stop | discovery | 69% | 10% | -1.20% | +0.30% (16.6) | -0.02% (-0.8) | +0.25% (2.5) | +0.24% (0.8) |
| 1-ATR stop | confirmation | 69% | 15% | -0.83% | +0.29% (15.5) | -0.03% (-1.0) | -0.01% (-0.1) | +0.02% (0.1) |
| 2-ATR stop | discovery | 45% | 11% | -1.62% | +0.41% (16.2) | +0.06% (1.6) | +0.31% (2.7) | +0.30% (0.9) |
| 2-ATR stop | confirmation | 46% | 17% | -1.02% | +0.38% (15.2) | -0.00% (-0.1) | +0.07% (0.6) | -0.01% (-0.0) |
| 3-ATR stop | discovery | 27% | 13% | -2.11% | +0.45% (13.5) | +0.22% (5.0) | +0.54% (4.0) | +0.62% (1.6) |
| 3-ATR stop | confirmation | 29% | 17% | -1.20% | +0.43% (13.2) | +0.02% (0.4) | +0.01% (0.1) | -0.16% (-0.4) |
| 4-ATR stop | discovery | 16% | 14% | -2.59% | +0.52% (11.9) | +0.31% (5.4) | +0.60% (4.0) | +0.42% (1.0) |
| 4-ATR stop | confirmation | 18% | 18% | -1.51% | +0.43% (12.2) | -0.06% (-0.9) | +0.11% (0.7) | -0.00% (-0.0) |

**A4. The candidate default bracket** (10% stop checked at the close, +30% target, no trailing stop, no time exit). Picked after looking, so these open-year numbers flatter it.

| Entry | Trades | Average trade | Win rate | Won per $1 lost | Days held | Worst trade | Sharpe disc / conf | t vs base (disc / conf / pooled) | Double cost, pooled t | One bar late, pooled t | t vs the same bracket with an intraday stop | t vs textbook bracket, 2-ATR stop and 2R target (disc / conf / pooled) | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| random | 261429 | 6.17% | 52.2% | 2.18 | 125 | -63% | 0.96 / 0.72 | +0.8 / +1.4 / +1.6 | +2.0 | +1.5 | +2.6 | +2.7 / +1.1 / +2.6 | NO REAL DIFFERENCE |
| dip | 41699 | 6.59% | 54.3% | 2.32 | 131 | -63% | 0.61 / 0.89 | -0.5 / +0.8 / +0.2 | +0.6 | +0.9 | +1.2 | +1.4 / +1.4 / +2.0 | NO REAL DIFFERENCE |
| trend | 9333 | 6.85% | 55.1% | 2.44 | 137 | -31% | 0.95 / 0.70 | +0.7 / +0.2 / +0.7 | +0.8 | +0.6 | +2.3 | +3.1 / +1.0 / +2.9 | NO REAL DIFFERENCE |

**Trap: stop and target inside one bar.** Main rule = the stop came first. Optimistic bound = the target came first. The designs where the choice matters most:

| Entry | Design | In words | Average trade, stop first | Average trade, target first | Win rate, stop first | Win rate, target first | Pooled t, stop first | Pooled t, target first |
|---|---|---|---|---|---|---|---|---|
| random | S_p5_G1R_T250 | 5% stop, target at 1R, no time exit | 0.47% | 0.48% | 55.6% | 55.8% | -1.3 | -1.2 |
| random | S_p5_G1R_TN | 5% stop, target at 1R, else sell after N days | 0.29% | 0.31% | 54.6% | 54.8% | -2.1 | -1.8 |
| random | S_a1_G1R_TN | 1-ATR stop, target at 1R, else sell after N days | -0.01% | -0.00% | 51.9% | 52.1% | -10.4 | -9.5 |
| random | S_a1_G1R_T250 | 1-ATR stop, target at 1R, no time exit | -0.02% | -0.00% | 51.8% | 52.1% | -10.4 | -9.5 |
| dip | S_p5_G1R_T250 | 5% stop, target at 1R, no time exit | 0.68% | 0.72% | 57.8% | 58.2% | -0.9 | -0.7 |
| dip | S_p5_G1R_TN | 5% stop, target at 1R, else sell after N days | 0.28% | 0.32% | 55.5% | 55.9% | -2.0 | -1.4 |
| dip | S_a1_G1R_T250 | 1-ATR stop, target at 1R, no time exit | 0.16% | 0.19% | 54.3% | 54.9% | -2.7 | -2.2 |
| dip | S_a1_G1R_TN | 1-ATR stop, target at 1R, else sell after N days | 0.16% | 0.18% | 54.1% | 54.6% | -2.7 | -2.2 |
| trend | S_a1_G1R_TN | 1-ATR stop, target at 1R, else sell after N days | -0.07% | -0.06% | 51.5% | 51.8% | -6.8 | -6.4 |
| trend | S_a1_G1R_T250 | 1-ATR stop, target at 1R, no time exit | -0.07% | -0.06% | 51.5% | 51.8% | -6.8 | -6.4 |
| trend | S_p5_G1R_TN | 5% stop, target at 1R, else sell after N days | 0.49% | 0.49% | 56.2% | 56.2% | -2.7 | -2.6 |
| trend | S_p5_G1R_T250 | 5% stop, target at 1R, no time exit | 0.55% | 0.55% | 56.3% | 56.3% | -2.5 | -2.4 |

Designs whose pooled t changes sign between the two assumptions: random: 0, dip: 0, trend: 0 (of 117 each).


### T4. Sizing (each against a fixed amount per trade on the same exit)

**RANDOM entries (the placebo)**, N = 20 days

| Sizing | Compared with | Average trade (in units of a normal stake) | Win rate | Won per $1 lost | Worst trade (units of a normal stake) | Sharpe disc / conf | Worst drop at equal risk, disc / conf | t disc | t conf | t pooled | ETF t | Stock t | Double cost t | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| fixed amount, sell after N days | (base) | 1.05% | 57.0% | 1.42 | -89% | 0.86 / 0.47 | -25.6% / -34.0% |  |  |  |  |  |  | BASE |
| fixed amount, 2-ATR stop, else sell after N days | (base) | 0.56% | 45.9% | 1.22 | -61% | 0.61 / 0.36 | -34.6% / -40.1% |  |  |  |  |  |  | BASE |
| equal risk: stake x min(3, 4% / stop distance), 2-ATR stop, else N days | fixed, 2-ATR stop | 0.49% | 45.9% | 1.24 | -31% | 0.64 / 0.52 | -38.1% / -26.4% | +0.3 | +1.1 | +1.0 | +1.7 | +1.1 | +0.6 | NO REAL DIFFERENCE |
| volatility scaled: stake x min(3, 1.5% / 20-day volatility), sell after N days | fixed, time exit | 1.01% | 57.0% | 1.44 | -73% | 0.86 / 0.60 | -27.1% / -25.0% | +0.0 | +1.0 | +0.8 | +1.4 | +1.0 | +0.5 | NO REAL DIFFERENCE |
| rolling half-Kelly leverage (last 750 days, 0 to 2), sell after N days | fixed, time exit | 1.59% | 50.4% | 1.46 | -131% | 0.89 / 0.48 | -19.8% / -25.5% | +0.2 | +0.0 | +0.2 | -0.6 | +0.2 | +0.2 | NO REAL DIFFERENCE |
| add one unit at +1R, sell all after N days | fixed, time exit | 1.29% | 50.7% | 1.39 | -180% | 0.84 / 0.43 | -26.5% / -36.4% | -0.7 | -1.5 | -1.5 | -1.1 | -1.8 | -2.2 | NO REAL DIFFERENCE |
| add a unit at +1R and at +2R, sell all after N days | fixed, time exit | 1.31% | 49.4% | 1.38 | -180% | 0.80 / 0.40 | -27.0% / -36.8% | -1.2 | -1.7 | -2.1 | -1.6 | -2.2 | -2.7 | NO REAL DIFFERENCE |
| add one unit at -1R, sell all after N days | fixed, time exit | 1.55% | 63.7% | 1.48 | -174% | 0.94 / 0.49 | -23.4% / -29.6% | +2.0 | +0.3 | +1.7 | +1.1 | +1.8 | +1.6 | NO REAL DIFFERENCE |
| add a unit at -1R and at -2R, sell all after N days | fixed, time exit | 1.75% | 65.5% | 1.52 | -256% | 0.97 / 0.49 | -20.9% / -26.5% | +1.9 | +0.2 | +1.5 | +1.1 | +1.5 | +1.4 | NO REAL DIFFERENCE |

Kelly, measured on the discovery period and applied to the confirmation period (mean/variance leverage = 4.88 times the tested stake):

| Size | Leverage on the tested stake | Growth per year over T-bills, 2007-2016 | Worst drop, 2007-2016 |  |
|---|---|---|---|---|
| as tested (1x) | 1.00x | 7.4% | -51.3% |  |
| quarter Kelly | 1.22x | 8.6% | -59.3% |  |
| half Kelly | 2.44x | 11.7% | -86.9% |  |
| full Kelly | 4.88x | 0.1% | -99.4% |  |
| double Kelly | 9.76x | -63.2% | -100.0% |  |

**DIP entries (washout day)**, N = 5 days

| Sizing | Compared with | Average trade (in units of a normal stake) | Win rate | Won per $1 lost | Worst trade (units of a normal stake) | Sharpe disc / conf | Worst drop at equal risk, disc / conf | t disc | t conf | t pooled | ETF t | Stock t | Double cost t | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| fixed amount, sell after N days | (base) | 0.61% | 56.7% | 1.46 | -88% | 0.78 / 0.68 | -15.8% / -13.7% |  |  |  |  |  |  | BASE |
| fixed amount, 2-ATR stop, else sell after N days | (base) | 0.47% | 55.1% | 1.32 | -49% | 0.75 / 0.58 | -17.0% / -16.3% |  |  |  |  |  |  | BASE |
| equal risk: stake x min(3, 4% / stop distance), 2-ATR stop, else N days | fixed, 2-ATR stop | 0.31% | 55.1% | 1.26 | -20% | 0.66 / 0.59 | -13.9% / -17.0% | -0.8 | +0.1 | -0.5 | -0.1 | -0.5 | -1.2 | ONLY FEELS SAFE |
| volatility scaled: stake x min(3, 1.5% / 20-day volatility), sell after N days | fixed, time exit | 0.49% | 56.7% | 1.39 | -42% | 0.62 / 0.73 | -14.8% / -16.2% | -1.4 | +0.4 | -0.6 | -0.1 | -0.7 | -1.2 | ONLY FEELS SAFE |
| rolling half-Kelly leverage (last 750 days, 0 to 2), sell after N days | fixed, time exit | 0.71% | 56.5% | 1.39 | -176% | 0.63 / 0.59 | -14.9% / -18.4% | -1.0 | -0.7 | -1.2 | -1.2 | -1.2 | -1.5 | NO REAL DIFFERENCE |
| add one unit at +1R, sell all after N days | fixed, time exit | 0.60% | 54.5% | 1.42 | -88% | 0.78 / 0.58 | -16.9% / -14.0% | -0.1 | -2.3 | -1.7 | -1.6 | -1.7 | -2.0 | NO REAL DIFFERENCE |
| add a unit at +1R and at +2R, sell all after N days | fixed, time exit | 0.59% | 54.5% | 1.41 | -88% | 0.77 / 0.56 | -16.8% / -14.8% | -0.1 | -2.4 | -1.8 | -1.7 | -1.8 | -2.1 | NO REAL DIFFERENCE |
| add one unit at -1R, sell all after N days | fixed, time exit | 0.75% | 59.8% | 1.54 | -173% | 0.78 / 0.71 | -14.6% / -14.0% | -0.1 | +0.4 | +0.2 | -0.3 | +0.4 | +0.2 | NO REAL DIFFERENCE |
| add a unit at -1R and at -2R, sell all after N days | fixed, time exit | 0.82% | 60.1% | 1.60 | -253% | 0.79 / 0.73 | -15.1% / -13.9% | +0.1 | +0.6 | +0.5 | -0.1 | +0.6 | +0.5 | NO REAL DIFFERENCE |

Kelly, measured on the discovery period and applied to the confirmation period (mean/variance leverage = 4.79 times the tested stake):

| Size | Leverage on the tested stake | Growth per year over T-bills, 2007-2016 | Worst drop, 2007-2016 |  |
|---|---|---|---|---|
| as tested (1x) | 1.00x | 13.1% | -26.5% |  |
| quarter Kelly | 1.20x | 15.3% | -31.1% |  |
| half Kelly | 2.40x | 24.7% | -55.2% |  |
| full Kelly | 4.79x | 18.1% | -97.2% |  |
| double Kelly | 9.58x | -100.0% | -100.0% | ACCOUNT WIPED OUT |

**TREND entries (55-day high above the 200-day average)**, N = 60 days

| Sizing | Compared with | Average trade (in units of a normal stake) | Win rate | Won per $1 lost | Worst trade (units of a normal stake) | Sharpe disc / conf | Worst drop at equal risk, disc / conf | t disc | t conf | t pooled | ETF t | Stock t | Double cost t | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| fixed amount, sell after N days | (base) | 3.23% | 62.3% | 2.05 | -70% | 0.86 / 0.67 | -22.6% / -21.4% |  |  |  |  |  |  | BASE |
| fixed amount, 2-ATR stop, else sell after N days | (base) | 1.34% | 33.5% | 1.47 | -21% | 0.65 / 0.41 | -25.9% / -19.3% |  |  |  |  |  |  | BASE |
| equal risk: stake x min(3, 4% / stop distance), 2-ATR stop, else N days | fixed, 2-ATR stop | 1.23% | 33.5% | 1.45 | -21% | 0.64 / 0.39 | -21.7% / -13.5% | -0.2 | -0.3 | -0.3 | +0.7 | -0.2 | -0.5 | NO REAL DIFFERENCE |
| volatility scaled: stake x min(3, 1.5% / 20-day volatility), sell after N days | fixed, time exit | 3.56% | 62.3% | 2.12 | -61% | 0.87 / 0.66 | -18.6% / -13.1% | +0.1 | -0.0 | +0.0 | +1.2 | -0.0 | -0.0 | NO REAL DIFFERENCE |
| rolling half-Kelly leverage (last 750 days, 0 to 2), sell after N days | fixed, time exit | 5.08% | 58.2% | 2.01 | -127% | 0.83 / 0.51 | -16.2% / -22.7% | -0.4 | -1.1 | -1.0 | -1.8 | -0.9 | -1.0 | NO REAL DIFFERENCE |
| add one unit at +1R, sell all after N days | fixed, time exit | 5.02% | 56.9% | 2.01 | -123% | 0.83 / 0.64 | -19.9% / -19.2% | -1.4 | -1.1 | -1.8 | -1.2 | -1.7 | -1.9 | NO REAL DIFFERENCE |
| add a unit at +1R and at +2R, sell all after N days | fixed, time exit | 6.00% | 53.8% | 2.01 | -171% | 0.81 / 0.62 | -17.7% / -18.2% | -1.4 | -1.1 | -1.7 | -1.7 | -1.5 | -1.9 | NO REAL DIFFERENCE |
| add one unit at -1R, sell all after N days | fixed, time exit | 5.16% | 68.2% | 2.09 | -134% | 0.90 / 0.72 | -21.0% / -22.0% | +1.0 | +1.2 | +1.5 | +1.8 | +1.3 | +1.4 | NO REAL DIFFERENCE |
| add a unit at -1R and at -2R, sell all after N days | fixed, time exit | 6.32% | 71.4% | 2.15 | -192% | 0.94 / 0.73 | -18.9% / -21.4% | +1.3 | +1.0 | +1.6 | +1.8 | +1.3 | +1.5 | NO REAL DIFFERENCE |

Kelly, measured on the discovery period and applied to the confirmation period (mean/variance leverage = 4.76 times the tested stake):

| Size | Leverage on the tested stake | Growth per year over T-bills, 2007-2016 | Worst drop, 2007-2016 |  |
|---|---|---|---|---|
| as tested (1x) | 1.00x | 9.7% | -29.8% |  |
| quarter Kelly | 1.19x | 11.3% | -34.6% |  |
| half Kelly | 2.38x | 19.6% | -59.2% |  |
| full Kelly | 4.76x | 23.8% | -86.8% |  |
| double Kelly | 9.52x | -16.8% | -99.7% |  |


### T5. RANDOM entries (the placebo): every design, as a difference from "same entry, sell after 20 days, no stop"

Base row shows the base's own values; every other row shows design minus base (win rate and Sharpe in points). Full dev period unless marked. "Cost per day held" is the cost itself, not a difference. Trades: 261429 (ten seeds; losing runs are the average of the ten single-seed runs). "Worst run" = longest run of losing trades on one chart (median market / worst market). "Worst drop, same stake" = the account's worst drop as a multiple of the base's, with the same money in every trade; "at equal risk" = difference in points after scaling every design to 10% yearly volatility. t columns: equal-risk difference (PLAN.md); "same length" = against the plain time exit with the nearest holding time; "optimistic" = target-before-stop bar rule; "shuffled" = range of t in five shuffled-day worlds and where the real value (same markets) sits.

| Design | In words | Days held | Average trade | Per day held, bp | Cost per day held, bp | Win rate | Won per $1 lost | Worst trade | Worst run | Worst drop, same stake | Worst drop at equal risk | Sharpe disc / conf | t disc | t conf | t pooled | t vs same length | ETF t | Stock t | Double cost t | Optimistic t | One bar late t | Shuffled | Pooled t, range over ten seeds | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T3 | sell after 3 days, no stop | 3.0 | -0.96 | -2.0 | 2.98 | -5.6 | -0.34 | +4 | -1 / -2 | 0.16x | -0.7 | -0.33 / -0.27 | -6.7 | -6.2 | **-9.2** |  | -4.7 | -8.4 | -19.7 | -9.2 | -9.9 | -9.6 to -6.9: same | -5.6 to -2.1 | HURTS |
| T5 | sell after 5 days, no stop | 5.0 | -0.84 | -1.1 | 1.79 | -4.3 | -0.27 | -3 | -1 / -1 | 0.26x | -0.5 | -0.16 / -0.16 | -4.7 | -5.3 | **-7.1** |  | -4.6 | -6.3 | -15.1 | -7.1 | -8.2 | -7.2 to -5.6: same | -4.7 to -0.9 | HURTS |
| T10 | sell after 10 days, no stop | 10.0 | -0.56 | -0.3 | 0.90 | -2.3 | -0.16 | -1 | -1 / -1 | 0.52x | -0.8 | -0.05 / -0.06 | -2.2 | -3.6 | **-4.1** |  | -2.8 | -3.8 | -8.9 | -4.1 | -3.5 | -5.5 to -2.4: same | -3.6 to 0.1 | HURTS |
| **T20** (base) | sell after 20 days, no stop | 20.0 | 1.05% | 5.3 | 0.45 | 57.0% | 1.42 | -89% | 8 / 16 | 1.00x (-64.3%) | -35.4% | 0.86 / 0.47 |  |  |  |  |  |  |  |  |  |  |  | BASE |
| T60 | sell after 60 days, no stop | 59.6 | +2.30 | +0.4 | 0.15 | +4.5 | +0.49 | -6 | +3 / +10 | 2.85x | +1.4 | +0.04 / +0.07 | +1.9 | +2.8 | **+3.3** |  | +3.1 | +2.8 | +5.8 | +3.3 | +3.2 | +1.2 to +2.2: better | 0.4 to 3.7 | NO REAL DIFFERENCE |
| T120 | sell after 120 days, no stop | 118.4 | +5.94 | +0.6 | 0.08 | +8.1 | +1.11 | -9 | +7 / +20 | 5.44x | +2.9 | +0.06 / +0.12 | +1.8 | +3.2 | **+3.6** |  | +3.3 | +3.1 | +5.7 | +3.6 | +3.5 | +1.0 to +2.4: better | 1.3 to 4.2 | IMPROVES |
| T250 | sell after 250 days, no stop | 243.0 | +14.16 | +1.0 | 0.04 | +12.7 | +2.31 | -10 | +13 / +36 | 10.80x | +5.5 | +0.08 / +0.15 | +1.4 | +2.6 | **+2.9** |  | +2.7 | +2.4 | +4.4 | +2.9 | +2.8 | +0.6 to +2.2: better | 1.4 to 3.7 | NO REAL DIFFERENCE |
| S_p2_T3 | 2% stop, else sell after 3 days | 2.5 | -1.04 | -5.0 | 3.58 | -13.9 | -0.41 | +52 | +1 / +8 | 0.21x | -46.2 | -0.80 / -0.60 | -7.0 | -4.6 | **-8.2** | -5.2 (T3) | -4.6 | -8.3 | -15.6 | -8.2 | -8.2 | -8.5 to -6.8: same | -7.0 to -4.1 | HURTS |
| S_p2_T5 | 2% stop, else sell after 5 days | 3.7 | -1.01 | -4.1 | 2.44 | -17.0 | -0.38 | +48 | +3 / +15 | 0.23x | -28.2 | -0.69 / -0.39 | -6.2 | -2.8 | **-6.4** | -3.0 (T3) | -3.3 | -6.5 | -11.3 | -6.4 | -6.3 | -7.0 to -4.9: same | -5.8 to -3.0 | HURTS |
| S_p2_T10 | 2% stop, else sell after 10 days | 6.0 | -0.94 | -3.5 | 1.49 | -22.6 | -0.34 | +48 | +6 / +22 | 0.30x | -17.7 | -0.63 / -0.22 | -5.2 | -1.5 | **-4.7** | -3.0 (T5) | -1.9 | -5.1 | -7.3 | -4.7 | -4.5 | -5.9 to -2.0: same | -5.2 to -2.9 | HURTS |
| S_p2_T20 | 2% stop, else sell after 20 days | 9.5 | -0.80 | -2.6 | 0.94 | -28.6 | -0.26 | +48 | +10 / +35 | 0.44x | -14.0 | -0.43 / -0.05 | -3.3 | -0.3 | **-2.5** | -2.0 (T10) | -0.6 | -2.8 | -3.9 | -2.5 | -2.4 | -4.4 to -1.0: same | -2.6 to -1.9 | ONLY FEELS SAFE |
| S_p2_T60 | 2% stop, else sell after 60 days | 19.2 | -0.41 | -1.9 | 0.47 | -37.4 | -0.06 | +47 | +20 / +62 | 0.61x | +3.1 | -0.23 / -0.01 | -1.5 | -0.1 | **-1.1** | -1.1 (T20) | +0.3 | -1.4 | -1.4 | -1.1 | -1.0 | -3.1 to -0.5: same | -1.6 to -0.2 | ONLY FEELS SAFE |
| S_p5_T3 | 5% stop, else sell after 3 days | 2.9 | -1.01 | -4.0 | 3.08 | -6.7 | -0.39 | +52 | -1 / -0 | 0.24x | -29.7 | -0.68 / -0.45 | -9.6 | -5.8 | **-10.9** | -6.8 (T3) | -6.0 | -10.3 | -19.0 | -10.9 | -10.7 | -8.5 to -7.2: worse | -6.7 to -4.3 | HURTS |
| S_p5_T5 | 5% stop, else sell after 5 days | 4.6 | -0.95 | -3.0 | 1.92 | -6.5 | -0.35 | +45 | -0 / +3 | 0.27x | -13.9 | -0.51 / -0.28 | -7.2 | -3.2 | **-7.4** | -5.0 (T5) | -4.6 | -7.1 | -12.1 | -7.4 | -7.8 | -7.3 to -5.7: same | -5.4 to -3.1 | HURTS |
| S_p5_T10 | 5% stop, else sell after 10 days | 8.5 | -0.81 | -2.5 | 1.05 | -7.5 | -0.29 | +45 | +1 / +8 | 0.44x | -10.6 | -0.42 / -0.16 | -5.3 | -1.5 | **-4.8** | -4.0 (T10) | -2.7 | -4.8 | -6.7 | -4.8 | -4.6 | -5.4 to -1.7: same | -5.0 to -2.7 | HURTS |
| S_p5_T20 | 5% stop, else sell after 20 days | 15.1 | -0.53 | -1.8 | 0.59 | -10.3 | -0.20 | +45 | +3 / +14 | 0.73x | -9.5 | -0.26 / -0.02 | -2.7 | -0.1 | **-2.0** | -2.0 (T20) | -0.8 | -2.0 | -2.6 | -2.0 | -2.0 | -4.0 to -0.5: same | -2.4 to -1.3 | ONLY FEELS SAFE |
| S_p5_T60 | 5% stop, else sell after 60 days | 34.7 | +0.33 | -1.3 | 0.26 | -18.7 | +0.03 | +44 | +10 / +30 | 1.28x | +0.9 | -0.14 / +0.06 | -1.0 | +0.3 | **-0.5** | -1.1 (T60) | +0.6 | -0.7 | -0.4 | -0.5 | -0.5 | -2.4 to -0.0: same | -0.8 to 0.3 | ONLY FEELS SAFE |
| S_p8_T3 | 8% stop, else sell after 3 days | 3.0 | -0.99 | -3.3 | 3.00 | -5.9 | -0.37 | +45 | -1 / -2 | 0.21x | -17.7 | -0.56 / -0.39 | -9.2 | -5.9 | **-10.7** | -6.0 (T3) | -6.4 | -9.8 | -19.2 | -10.7 | -10.7 | -9.3 to -7.7: same | -7.0 to -3.4 | HURTS |
| S_p8_T5 | 8% stop, else sell after 5 days | 4.9 | -0.92 | -2.5 | 1.83 | -4.9 | -0.33 | +45 | -1 / -0 | 0.28x | -9.3 | -0.41 / -0.28 | -7.4 | -4.1 | **-8.2** | -5.3 (T5) | -6.0 | -7.5 | -13.3 | -8.2 | -8.6 | -7.3 to -5.9: same | -5.7 to -2.8 | HURTS |
| S_p8_T10 | 8% stop, else sell after 10 days | 9.4 | -0.74 | -2.0 | 0.95 | -4.0 | -0.26 | +45 | -0 / +1 | 0.50x | -8.0 | -0.32 / -0.15 | -5.3 | -1.9 | **-5.1** | -4.2 (T10) | -3.9 | -4.9 | -7.0 | -5.1 | -4.8 | -5.0 to -2.3: same | -4.7 to -2.8 | HURTS |
| S_p8_T20 | 8% stop, else sell after 20 days | 17.5 | -0.37 | -1.4 | 0.51 | -4.0 | -0.15 | +45 | +1 / +8 | 0.80x | -4.1 | -0.20 / -0.01 | -2.6 | -0.1 | **-1.9** | -1.9 (T20) | -1.3 | -1.8 | -2.3 | -1.9 | -1.9 | -3.4 to -0.6: same | -2.1 to -1.3 | ONLY FEELS SAFE |
| S_p8_T60 | 8% stop, else sell after 60 days | 43.6 | +0.87 | -0.9 | 0.21 | -8.1 | +0.10 | +43 | +7 / +22 | 1.68x | +0.9 | -0.08 / +0.09 | -0.7 | +0.6 | **-0.1** | -0.7 (T60) | +0.5 | -0.1 | +0.2 | -0.1 | -0.1 | -2.1 to +0.4: same | -0.6 to 0.9 | ONLY FEELS SAFE |
| S_p10_T3 | 10% stop, else sell after 3 days | 3.0 | -0.99 | -3.0 | 2.99 | -5.7 | -0.36 | +45 | -1 / -2 | 0.19x | -10.8 | -0.49 / -0.37 | -8.7 | -6.3 | **-10.6** | -5.8 (T3) | -5.8 | -9.9 | -19.5 | -10.6 | -10.7 | -9.2 to -7.5: same | -6.7 to -3.3 | HURTS |
| S_p10_T5 | 10% stop, else sell after 5 days | 4.9 | -0.91 | -2.3 | 1.81 | -4.6 | -0.32 | +42 | -1 / -0 | 0.29x | -8.8 | -0.37 / -0.27 | -7.5 | -4.4 | **-8.4** | -5.7 (T5) | -5.9 | -7.8 | -13.9 | -8.4 | -8.7 | -7.5 to -6.0: same | -5.7 to -2.9 | HURTS |
| S_p10_T10 | 10% stop, else sell after 10 days | 9.6 | -0.71 | -1.7 | 0.93 | -3.2 | -0.25 | +42 | -1 / +1 | 0.53x | -7.9 | -0.26 / -0.15 | -5.3 | -2.1 | **-5.3** | -4.2 (T10) | -4.0 | -5.1 | -7.3 | -5.3 | -5.0 | -5.1 to -2.9: same | -4.9 to -2.5 | HURTS |
| S_p10_T20 | 10% stop, else sell after 20 days | 18.3 | -0.31 | -1.2 | 0.49 | -2.3 | -0.14 | +42 | +1 / +6 | 0.86x | -3.6 | -0.17 / -0.02 | -2.7 | -0.3 | **-2.1** | -2.1 (T20) | -1.6 | -2.0 | -2.4 | -2.1 | -2.1 | -3.0 to -0.9: same | -2.3 to -1.6 | ONLY FEELS SAFE |
| S_p10_T60 | 10% stop, else sell after 60 days | 47.5 | +1.13 | -0.7 | 0.19 | -3.9 | +0.14 | +42 | +5 / +19 | 1.86x | +1.4 | -0.05 / +0.10 | -0.5 | +0.7 | **+0.2** | -0.6 (T60) | +0.6 | +0.1 | +0.5 | +0.2 | +0.2 | -1.8 to +0.4: same | -0.4 to 1.2 | NO REAL DIFFERENCE |
| S_p15_T3 | 15% stop, else sell after 3 days | 3.0 | -0.97 | -2.5 | 2.98 | -5.6 | -0.35 | +45 | -1 / -2 | 0.18x | -6.2 | -0.39 / -0.34 | -7.6 | -6.4 | **-9.9** | -4.5 (T3) | -5.0 | -9.3 | -19.4 | -9.9 | -10.1 | -9.7 to -7.6: same | -6.2 to -3.0 | HURTS |
| S_p15_T5 | 15% stop, else sell after 5 days | 5.0 | -0.87 | -1.7 | 1.79 | -4.4 | -0.30 | +42 | -1 / -1 | 0.29x | -6.6 | -0.24 / -0.24 | -6.1 | -4.7 | **-7.6** | -4.3 (T5) | -5.2 | -6.9 | -13.8 | -7.6 | -8.2 | -7.9 to -6.4: better | -5.1 to -1.9 | HURTS |
| S_p15_T10 | 15% stop, else sell after 10 days | 9.9 | -0.64 | -1.1 | 0.91 | -2.6 | -0.21 | +40 | -1 / 0 | 0.57x | -7.5 | -0.14 / -0.14 | -4.4 | -2.8 | **-5.0** | -3.7 (T10) | -4.2 | -4.6 | -7.7 | -5.0 | -4.7 | -5.5 to -2.8: same | -4.6 to -1.8 | HURTS |
| S_p15_T20 | 15% stop, else sell after 20 days | 19.3 | -0.21 | -0.9 | 0.46 | -0.7 | -0.10 | +40 | +0 / +3 | 1.01x | -5.3 | -0.10 / -0.05 | -2.5 | -0.7 | **-2.3** | -2.3 (T20) | -1.9 | -2.1 | -2.6 | -2.3 | -2.2 | -2.7 to -1.3: same | -2.4 to -1.8 | ONLY FEELS SAFE |
| S_p15_T60 | 15% stop, else sell after 60 days | 53.3 | +1.53 | -0.4 | 0.17 | +1.3 | +0.22 | +40 | +4 / +15 | 2.24x | +0.7 | -0.01 / +0.09 | -0.2 | +0.8 | **+0.4** | -0.5 (T60) | +0.4 | +0.4 | +1.0 | +0.4 | +0.5 | -1.2 to +0.5: same | -0.2 to 1.4 | NO REAL DIFFERENCE |
| S_a1_T3 | 1-ATR stop, else sell after 3 days | 2.6 | -1.04 | -4.6 | 3.41 | -10.3 | -0.41 | +44 | +0 / +0 | 0.26x | -40.9 | -0.73 / -0.56 | -9.2 | -7.0 | **-11.5** | -7.7 (T3) | -5.6 | -11.7 | -19.6 | -11.5 | -11.8 | -8.3 to -7.2: worse | -7.3 to -4.4 | HURTS |
| S_a1_T5 | 1-ATR stop, else sell after 5 days | 3.8 | -0.99 | -3.8 | 2.32 | -13.7 | -0.38 | +44 | +1 / +3 | 0.31x | -27.6 | -0.61 / -0.42 | -7.9 | -4.9 | **-9.0** | -4.0 (T3) | -5.1 | -9.1 | -14.1 | -9.0 | -9.3 | -6.9 to -5.3: worse | -6.4 to -4.4 | HURTS |
| S_a1_T10 | 1-ATR stop, else sell after 10 days | 6.2 | -0.93 | -3.3 | 1.43 | -20.6 | -0.35 | +39 | +3 / +8 | 0.48x | -25.2 | -0.55 / -0.33 | -6.4 | -3.4 | **-6.9** | -4.3 (T5) | -4.1 | -7.2 | -9.4 | -6.9 | -6.9 | -5.6 to -2.2: worse | -6.4 to -4.0 | HURTS |
| S_a1_T20 | 1-ATR stop, else sell after 20 days | 9.8 | -0.76 | -2.3 | 0.91 | -27.8 | -0.27 | +36 | +7 / +16 | 0.60x | -12.8 | -0.40 / -0.18 | -4.1 | -1.6 | **-4.0** | -3.2 (T10) | -2.4 | -4.3 | -5.1 | -4.0 | -4.2 | -4.4 to -1.2: worse | -4.3 to -2.8 | HURTS |
| S_a1_T60 | 1-ATR stop, else sell after 60 days | 19.2 | -0.29 | -1.3 | 0.47 | -37.6 | -0.08 | +30 | +16 / +37 | 0.90x | -0.1 | -0.22 / -0.09 | -1.8 | -0.7 | **-1.7** | -1.7 (T20) | -1.0 | -1.9 | -1.8 | -1.7 | -1.8 | -2.7 to -0.2: same | -2.2 to -0.3 | ONLY FEELS SAFE |
| S_a2_T3 | 2-ATR stop, else sell after 3 days | 2.9 | -0.99 | -3.3 | 3.03 | -5.9 | -0.37 | +36 | -1 / -1 | 0.20x | -13.8 | -0.53 / -0.40 | -9.2 | -7.3 | **-11.6** | -7.5 (T3) | -5.9 | -11.2 | -20.8 | -11.6 | -11.9 | -9.2 to -7.1: worse | -6.9 to -4.0 | HURTS |
| S_a2_T5 | 2-ATR stop, else sell after 5 days | 4.7 | -0.92 | -2.4 | 1.89 | -5.3 | -0.33 | +36 | -1 / -0 | 0.29x | -8.8 | -0.39 / -0.29 | -7.6 | -5.5 | **-9.2** | -6.4 (T5) | -5.4 | -9.0 | -14.9 | -9.2 | -9.6 | -7.0 to -5.5: worse | -6.3 to -3.5 | HURTS |
| S_a2_T10 | 2-ATR stop, else sell after 10 days | 8.5 | -0.78 | -2.1 | 1.05 | -6.6 | -0.28 | +36 | -0 / +0 | 0.51x | -9.1 | -0.35 / -0.21 | -5.9 | -3.4 | **-6.6** | -5.7 (T10) | -4.3 | -6.9 | -8.8 | -6.6 | -6.3 | -5.0 to -1.9: worse | -6.0 to -3.6 | HURTS |
| S_a2_T20 | 2-ATR stop, else sell after 20 days | 14.6 | -0.49 | -1.4 | 0.61 | -11.1 | -0.20 | +28 | +2 / +4 | 0.78x | -5.3 | -0.24 / -0.11 | -3.4 | -1.3 | **-3.3** | -3.3 (T20) | -2.0 | -3.6 | -3.9 | -3.3 | -3.4 | -4.0 to -0.7: same | -3.6 to -2.3 | ONLY FEELS SAFE |
| S_a2_T60 | 2-ATR stop, else sell after 60 days | 31.9 | +0.36 | -0.8 | 0.28 | -22.5 | -0.01 | +21 | +8 / +21 | 1.50x | +0.1 | -0.15 / -0.04 | -1.4 | -0.3 | **-1.2** | -1.2 (T20) | -0.6 | -1.5 | -1.0 | -1.2 | -1.3 | -2.2 to +0.2: same | -1.9 to -0.2 | ONLY FEELS SAFE |
| S_a3_T3 | 3-ATR stop, else sell after 3 days | 3.0 | -0.97 | -2.5 | 2.99 | -5.7 | -0.35 | +36 | -1 / -2 | 0.16x | -2.9 | -0.40 / -0.33 | -7.8 | -7.0 | **-10.5** | -4.9 (T3) | -5.2 | -9.8 | -20.5 | -10.5 | -10.9 | -9.6 to -7.5: same | -6.0 to -2.7 | HURTS |
| S_a3_T5 | 3-ATR stop, else sell after 5 days | 4.9 | -0.88 | -1.8 | 1.81 | -4.5 | -0.30 | +30 | -1 / -1 | 0.28x | -4.4 | -0.27 / -0.23 | -6.5 | -5.4 | **-8.4** | -5.1 (T5) | -5.3 | -7.9 | -14.8 | -8.4 | -8.9 | -7.3 to -5.8: same | -5.6 to -2.7 | HURTS |
| S_a3_T10 | 3-ATR stop, else sell after 10 days | 9.4 | -0.67 | -1.3 | 0.95 | -3.2 | -0.23 | +30 | -1 / -0 | 0.53x | -5.9 | -0.20 / -0.14 | -4.9 | -3.4 | **-5.9** | -4.7 (T10) | -3.9 | -6.1 | -8.4 | -5.9 | -5.6 | -5.0 to -2.4: worse | -5.3 to -2.1 | HURTS |
| S_a3_T20 | 3-ATR stop, else sell after 20 days | 17.2 | -0.30 | -0.9 | 0.52 | -3.7 | -0.14 | +27 | +0 / +1 | 0.91x | -3.8 | -0.15 / -0.06 | -3.0 | -1.0 | **-2.8** | -2.8 (T20) | -1.6 | -3.1 | -3.2 | -2.8 | -2.8 | -3.4 to -0.9: same | -3.1 to -2.3 | ONLY FEELS SAFE |
| S_a3_T60 | 3-ATR stop, else sell after 60 days | 40.7 | +0.94 | -0.4 | 0.22 | -11.4 | +0.09 | +19 | +5 / +13 | 1.89x | +0.9 | -0.08 / +0.03 | -0.9 | +0.3 | **-0.4** | -1.5 (T60) | -0.1 | -0.6 | +0.0 | -0.4 | -0.4 | -2.0 to +0.5: same | -1.1 to 0.6 | ONLY FEELS SAFE |
| S_a4_T3 | 4-ATR stop, else sell after 3 days | 3.0 | -0.96 | -2.3 | 2.98 | -5.6 | -0.34 | +27 | -1 / -2 | 0.16x | -1.7 | -0.36 / -0.30 | -7.2 | -6.8 | **-9.9** | -3.2 (T3) | -5.1 | -9.1 | -20.2 | -9.9 | -10.3 | -9.4 to -7.6: better | -5.8 to -2.3 | HURTS |
| S_a4_T5 | 4-ATR stop, else sell after 5 days | 5.0 | -0.86 | -1.4 | 1.80 | -4.4 | -0.29 | +33 | -1 / -1 | 0.27x | -2.6 | -0.21 / -0.21 | -5.3 | -5.4 | **-7.6** | -3.4 (T5) | -5.3 | -6.9 | -14.4 | -7.6 | -8.2 | -7.5 to -6.1: same | -5.3 to -1.8 | HURTS |
| S_a4_T10 | 4-ATR stop, else sell after 10 days | 9.8 | -0.63 | -0.9 | 0.92 | -2.5 | -0.20 | +26 | -1 / -1 | 0.54x | -4.5 | -0.12 / -0.12 | -3.8 | -3.6 | **-5.2** | -3.7 (T10) | -4.2 | -5.1 | -8.1 | -5.2 | -4.8 | -4.9 to -2.8: same | -5.0 to -1.4 | HURTS |
| S_a4_T20 | 4-ATR stop, else sell after 20 days | 18.5 | -0.19 | -0.6 | 0.48 | -1.2 | -0.10 | +19 | +0 / +1 | 0.97x | -3.2 | -0.10 / -0.05 | -2.7 | -1.0 | **-2.6** | -2.6 (T20) | -1.7 | -2.8 | -2.9 | -2.6 | -2.6 | -2.6 to -0.7: same | -3.1 to -2.1 | ONLY FEELS SAFE |
| S_a4_T60 | 4-ATR stop, else sell after 60 days | 46.7 | +1.33 | -0.2 | 0.19 | -4.4 | +0.16 | +5 | +4 / +12 | 2.20x | +0.4 | -0.04 / +0.05 | -0.6 | +0.6 | **+0.0** | -1.2 (T60) | +0.2 | -0.2 | +0.6 | +0.0 | +0.0 | -1.9 to +1.0: same | -0.7 to 1.2 | NO REAL DIFFERENCE |
| G1R_TN | target at 1R (R = 2 ATR), no stop, else sell after N days | 13.8 | -0.30 | +0.2 | 0.65 | +8.1 | -0.08 | +3 | -2 / -2 | 0.63x | +4.9 | -0.06 / +0.03 | -1.1 | +0.5 | **-0.4** | +1.0 (T10) | +0.2 | -0.3 | -1.0 | -0.4 | -0.6 | -1.6 to +1.1: same | -1.7 to 0.6 | ONLY FEELS SAFE |
| G2R_TN | target at 2R (R = 2 ATR), no stop, else sell after N days | 18.4 | -0.05 | +0.2 | 0.49 | +0.7 | -0.02 | 0 | 0 / 0 | 0.92x | +0.6 | +0.02 / +0.02 | +0.7 | +1.0 | **+1.2** | +1.2 (T20) | +1.7 | +1.0 | +0.9 | +1.2 | +1.0 | -0.6 to +1.8: same | 0.0 to 2.1 | NO REAL DIFFERENCE |
| G3R_TN | target at 3R (R = 2 ATR), no stop, else sell after N days | 19.6 | -0.01 | +0.1 | 0.46 | +0.1 | -0.00 | 0 | 0 / 0 | 0.98x | +0.2 | +0.01 / +0.00 | +1.0 | +0.2 | **+0.9** | +0.9 (T20) | +2.1 | +0.3 | +0.8 | +0.9 | +0.6 | -0.2 to +2.1: same | -0.0 to 1.7 | NO REAL DIFFERENCE |
| S_a1_G1R_TN | 1-ATR stop, target at 1R, else sell after N days | 3.2 | -1.07 | -5.7 | 2.76 | -5.1 | -0.43 | +36 | -1 / +0 | 0.31x | -48.8 | -1.10 / -0.59 | -9.7 | -4.9 | **-10.4** | -6.9 (T3) | -6.3 | -10.1 | -15.4 | -9.5 | -11.2 | -9.2 to -7.2: same | -7.6 to -6.2 | HURTS |
| S_a1_G1R_T250 | 1-ATR stop, target at 1R, no time exit | 3.2 | -1.07 | -5.8 | 2.76 | -5.1 | -0.43 | +25 | -1 / +0 | 0.32x | -49.8 | -1.10 / -0.60 | -9.7 | -5.0 | **-10.4** | -7.0 (T3) | -6.3 | -10.2 | -15.5 | -9.5 | -11.3 | -9.2 to -7.2: same | -7.6 to -6.2 | HURTS |
| S_a1_G2R_TN | 1-ATR stop, target at 2R, else sell after N days | 5.6 | -0.95 | -3.4 | 1.60 | -19.7 | -0.36 | +36 | +3 / +9 | 0.40x | -23.1 | -0.62 / -0.28 | -6.0 | -2.4 | **-6.0** | -3.8 (T5) | -3.5 | -6.1 | -8.5 | -5.8 | -6.6 | -5.5 to -4.3: worse | -5.8 to -3.6 | HURTS |
| S_a1_G2R_T250 | 1-ATR stop, target at 2R, no time exit | 5.8 | -0.95 | -3.5 | 1.55 | -20.2 | -0.36 | +25 | +4 / +10 | 0.45x | -27.1 | -0.62 / -0.31 | -6.0 | -2.6 | **-6.1** | -4.0 (T5) | -3.6 | -6.2 | -8.4 | -5.9 | -6.6 | -5.4 to -4.2: worse | -5.8 to -3.7 | HURTS |
| S_a1_G3R_TN | 1-ATR stop, target at 3R, else sell after N days | 7.4 | -0.86 | -2.7 | 1.20 | -25.3 | -0.32 | +36 | +6 / +14 | 0.49x | -17.7 | -0.49 / -0.21 | -5.0 | -1.8 | **-4.8** | -4.1 (T10) | -2.8 | -4.9 | -6.5 | -4.8 | -5.1 | -5.2 to -2.6: same | -5.5 to -3.1 | HURTS |
| S_a1_G3R_T250 | 1-ATR stop, target at 3R, no time exit | 8.3 | -0.85 | -2.8 | 1.07 | -27.9 | -0.32 | +25 | +7 / +18 | 0.63x | -23.7 | -0.51 / -0.22 | -5.0 | -1.7 | **-4.8** | -4.1 (T10) | -3.2 | -4.7 | -6.1 | -4.7 | -4.8 | -5.0 to -2.1: same | -5.2 to -3.2 | HURTS |
| S_a2_G1R_TN | 2-ATR stop, target at 1R, else sell after N days | 9.1 | -0.75 | -2.0 | 0.98 | -2.7 | -0.29 | +28 | 0 / +2 | 0.50x | -6.1 | -0.38 / -0.13 | -4.7 | -1.3 | **-4.3** | -3.5 (T10) | -2.3 | -4.3 | -5.6 | -4.2 | -4.6 | -4.4 to -2.6: same | -4.4 to -2.7 | HURTS |
| S_a2_G1R_T250 | 2-ATR stop, target at 1R, no time exit | 10.3 | -0.73 | -2.1 | 0.87 | -2.5 | -0.29 | -1 | +0 / +3 | 0.67x | -12.1 | -0.41 / -0.17 | -4.6 | -1.4 | **-4.2** | -3.5 (T10) | -3.0 | -4.1 | -5.1 | -4.2 | -4.5 | -4.3 to -2.0: same | -4.5 to -2.8 | HURTS |
| S_a2_G2R_TN | 2-ATR stop, target at 2R, else sell after N days | 13.1 | -0.54 | -1.4 | 0.68 | -10.3 | -0.22 | +28 | +2 / +4 | 0.72x | -6.5 | -0.24 / -0.09 | -3.2 | -1.0 | **-3.0** | -2.1 (T10) | -1.6 | -3.2 | -3.7 | -3.0 | -3.2 | -4.5 to -1.1: same | -3.3 to -2.3 | ONLY FEELS SAFE |
| S_a2_G2R_T250 | 2-ATR stop, target at 2R, no time exit | 20.3 | -0.21 | -1.1 | 0.44 | -16.9 | -0.16 | -1 | +6 / +17 | 1.23x | -9.8 | -0.29 / +0.01 | -3.3 | +0.0 | **-2.3** | -2.3 (T20) | -1.4 | -2.3 | -2.4 | -2.3 | -2.5 | -3.1 to +0.6: same | -2.5 to -1.5 | NO REAL DIFFERENCE |
| S_a2_G3R_TN | 2-ATR stop, target at 3R, else sell after N days | 14.3 | -0.50 | -1.4 | 0.63 | -11.0 | -0.21 | +28 | +2 / +4 | 0.76x | -5.4 | -0.23 / -0.11 | -3.2 | -1.3 | **-3.2** | -3.2 (T20) | -1.7 | -3.5 | -3.8 | -3.2 | -3.3 | -4.4 to -0.5: same | -3.4 to -2.2 | ONLY FEELS SAFE |
| S_a2_G3R_T250 | 2-ATR stop, target at 3R, no time exit | 30.4 | +0.33 | -0.7 | 0.30 | -24.0 | -0.04 | -1 | +12 / +29 | 1.70x | -7.4 | -0.26 / +0.11 | -2.8 | +0.9 | **-1.4** | -1.4 (T20) | -0.0 | -1.6 | -1.1 | -1.4 | -1.5 | -2.7 to +0.8: same | -1.7 to -0.4 | NO REAL DIFFERENCE |
| S_a3_G1R_TN | 3-ATR stop, target at 1R, else sell after N days | 14.1 | -0.43 | -0.9 | 0.63 | -1.3 | -0.18 | +27 | +0 / +0 | 0.76x | -4.2 | -0.17 / -0.04 | -2.9 | -0.6 | **-2.5** | -1.4 (T10) | -1.3 | -2.6 | -3.2 | -2.5 | -2.5 | -3.1 to -1.0: same | -2.9 to -1.1 | ONLY FEELS SAFE |
| S_a3_G1R_T250 | 3-ATR stop, target at 1R, no time exit | 21.8 | -0.05 | -0.7 | 0.41 | +0.1 | -0.12 | +4 | +2 / +7 | 1.40x | -9.3 | -0.25 / +0.03 | -3.1 | +0.2 | **-2.0** | -2.0 (T20) | -1.5 | -1.8 | -1.9 | -2.0 | -2.0 | -2.6 to +0.6: same | -2.3 to -1.0 | ONLY FEELS SAFE |
| S_a3_G2R_TN | 3-ATR stop, target at 2R, else sell after N days | 16.8 | -0.31 | -0.9 | 0.53 | -3.7 | -0.14 | +27 | +0 / +1 | 0.89x | -3.8 | -0.14 / -0.06 | -2.7 | -1.0 | **-2.6** | -2.6 (T20) | -1.3 | -2.9 | -3.0 | -2.6 | -2.6 | -3.5 to -0.7: same | -2.7 to -1.8 | ONLY FEELS SAFE |
| S_a3_G2R_T250 | 3-ATR stop, target at 2R, no time exit | 43.6 | +1.16 | -0.2 | 0.21 | -13.2 | +0.08 | +4 | +10 / +25 | 2.45x | -6.7 | -0.19 / +0.17 | -2.2 | +1.4 | **-0.6** | -1.4 (T60) | +0.5 | -0.8 | -0.1 | -0.6 | -0.5 | -2.3 to +1.1: same | -0.8 to 0.5 | ONLY FEELS SAFE |
| S_a3_G3R_TN | 3-ATR stop, target at 3R, else sell after N days | 17.1 | -0.30 | -0.9 | 0.52 | -3.7 | -0.14 | +27 | +0 / +1 | 0.89x | -3.4 | -0.15 / -0.06 | -3.0 | -0.9 | **-2.8** | -2.8 (T20) | -1.4 | -3.1 | -3.2 | -2.8 | -2.7 | -3.3 to -0.7: same | -3.0 to -2.0 | ONLY FEELS SAFE |
| S_a3_G3R_T250 | 3-ATR stop, target at 3R, no time exit | 63.3 | +2.31 | +0.0 | 0.14 | -18.9 | +0.27 | +4 | +16 / +39 | 3.36x | -4.9 | -0.14 / +0.22 | -1.6 | +1.6 | **+0.0** | -0.7 (T60) | +0.9 | -0.2 | +0.6 | +0.0 | -0.0 | -1.8 to +0.8: same | -0.3 to 1.0 | NO REAL DIFFERENCE |
| S_p5_G1R_TN | 5% stop, target at 1R, else sell after N days | 10.8 | -0.76 | -2.6 | 0.82 | -2.4 | -0.27 | +52 | -0 / +0 | 0.48x | -14.8 | -0.43 / +0.01 | -3.0 | +0.1 | **-2.1** | -1.6 (T10) | +0.0 | -2.2 | -3.2 | -1.8 | -2.3 | -5.2 to -3.1: better | -2.5 to -1.0 | ONLY FEELS SAFE |
| S_p5_G1R_T250 | 5% stop, target at 1R, no time exit | 19.5 | -0.58 | -2.9 | 0.46 | -1.4 | -0.22 | +52 | +1 / +11 | 0.57x | -8.2 | -0.39 / +0.09 | -2.3 | +0.4 | **-1.3** | -1.3 (T20) | +0.7 | -1.7 | -1.9 | -1.2 | -1.5 | -4.9 to -2.3: better | -1.6 to -0.6 | ONLY FEELS SAFE |
| S_p5_G2R_TN | 5% stop, target at 2R, else sell after N days | 13.7 | -0.59 | -1.9 | 0.65 | -8.6 | -0.22 | +48 | +2 / +5 | 0.61x | -11.0 | -0.27 / +0.06 | -2.3 | +0.4 | **-1.4** | -0.8 (T10) | -0.0 | -1.4 | -2.1 | -1.3 | -1.4 | -5.0 to -1.4: same | -1.8 to -0.6 | ONLY FEELS SAFE |
| S_p5_G2R_T250 | 5% stop, target at 2R, no time exit | 35.1 | +0.07 | -2.1 | 0.26 | -14.6 | -0.05 | +48 | +7 / +29 | 0.96x | -1.8 | -0.20 / +0.21 | -1.2 | +1.0 | **-0.2** | -0.6 (T60) | +1.5 | -0.4 | -0.2 | -0.2 | -0.1 | -3.5 to -0.3: same | -0.5 to 0.2 | ONLY FEELS SAFE |
| S_p5_G3R_TN | 5% stop, target at 3R, else sell after N days | 14.6 | -0.55 | -1.8 | 0.61 | -9.8 | -0.20 | +45 | +3 / +10 | 0.66x | -10.0 | -0.26 / +0.04 | -2.4 | +0.2 | **-1.5** | -1.5 (T20) | -0.3 | -1.5 | -2.2 | -1.5 | -1.5 | -4.2 to -0.7: same | -2.2 to -0.7 | ONLY FEELS SAFE |
| S_p5_G3R_T250 | 5% stop, target at 3R, no time exit | 48.6 | +0.67 | -1.7 | 0.19 | -20.9 | +0.09 | +45 | +12 / +33 | 1.28x | +2.4 | -0.12 / +0.21 | -0.7 | +0.9 | **+0.2** | -0.2 (T60) | +1.6 | +0.0 | +0.3 | +0.2 | +0.2 | -2.7 to +0.3: same | -0.1 to 0.5 | NO REAL DIFFERENCE |
| S_p10_G1R_TN | 10% stop, target at 1R, else sell after N days | 16.6 | -0.38 | -1.3 | 0.54 | -0.6 | -0.15 | +42 | 0 / +1 | 0.67x | -1.6 | -0.17 / +0.07 | -1.9 | +0.5 | **-0.9** | -0.9 (T20) | -0.2 | -0.8 | -1.4 | -0.9 | -1.0 | -2.8 to -0.5: same | -1.3 to -0.3 | ONLY FEELS SAFE |
| S_p10_G1R_T250 | 10% stop, target at 1R, no time exit | 55.5 | +1.09 | -1.4 | 0.16 | +4.5 | +0.14 | +42 | +4 / +26 | 1.63x | -0.2 | -0.08 / +0.26 | -0.5 | +1.2 | **+0.5** | +0.1 (T60) | +1.3 | +0.7 | +0.7 | +0.5 | +0.5 | -1.8 to +0.6: same | 0.3 to 0.8 | NO REAL DIFFERENCE |
| S_p10_G2R_TN | 10% stop, target at 2R, else sell after N days | 18.0 | -0.32 | -1.2 | 0.50 | -2.1 | -0.14 | +42 | +1 / +3 | 0.75x | -0.7 | -0.17 / +0.02 | -2.4 | +0.2 | **-1.6** | -1.6 (T20) | -0.9 | -1.4 | -1.9 | -1.5 | -1.6 | -2.6 to -0.6: same | -2.0 to -1.0 | ONLY FEELS SAFE |
| S_p10_G2R_T250 | 10% stop, target at 2R, no time exit | 93.6 | +2.98 | -1.0 | 0.10 | -5.5 | +0.41 | +42 | +12 / +29 | 2.73x | +3.8 | +0.02 / +0.22 | +0.2 | +1.1 | **+0.9** | +0.2 (T120) | +1.6 | +1.0 | +1.2 | +0.9 | +0.9 | -1.5 to +0.5: better | 0.7 to 1.4 | NO REAL DIFFERENCE |
| S_p10_G3R_TN | 10% stop, target at 3R, else sell after N days | 18.2 | -0.31 | -1.2 | 0.49 | -2.3 | -0.14 | +42 | +1 / +5 | 0.80x | -1.7 | -0.17 / -0.01 | -2.6 | -0.1 | **-1.9** | -1.9 (T20) | -1.3 | -1.8 | -2.2 | -1.9 | -2.0 | -2.8 to -0.5: same | -2.2 to -1.3 | ONLY FEELS SAFE |
| S_p10_G3R_T250 | 10% stop, target at 3R, no time exit | 116.1 | +4.34 | -0.6 | 0.08 | -8.9 | +0.62 | +42 | +16 / +38 | 3.37x | +6.4 | +0.06 / +0.21 | +0.4 | +1.1 | **+1.0** | +0.3 (T120) | +1.5 | +1.1 | +1.4 | +1.0 | +1.0 | -1.3 to +0.1: better | 0.7 to 1.5 | NO REAL DIFFERENCE |
| S_a2_BE_TN | 2-ATR stop, moved to entry after +1R, else sell after N days | 13.7 | -0.58 | -1.8 | 0.65 | -18.8 | -0.22 | +28 | +3 / +10 | 0.75x | -6.3 | -0.33 / -0.13 | -4.2 | -1.4 | **-4.0** | -3.0 (T10) | -2.5 | -4.1 | -4.6 | -4.0 | -4.0 | -4.4 to -0.6: same | -4.4 to -3.2 | HURTS |
| S_a2_BE_G2R_TN | 2-ATR stop, moved to entry after +1R, target 2R, else sell after N days | 12.3 | -0.61 | -1.7 | 0.73 | -17.4 | -0.23 | +28 | +3 / +9 | 0.69x | -7.8 | -0.30 / -0.12 | -3.7 | -1.2 | **-3.5** | -2.6 (T10) | -2.2 | -3.6 | -4.2 | -3.5 | -3.7 | -5.1 to -1.0: same | -3.8 to -2.3 | ONLY FEELS SAFE |
| S_p5_BE_TN | 5% stop, moved to entry after +1R, else sell after N days | 14.3 | -0.60 | -2.1 | 0.63 | -16.1 | -0.20 | +48 | +6 / +23 | 0.71x | -13.6 | -0.34 / -0.01 | -3.0 | -0.1 | **-2.2** | -2.2 (T20) | -1.0 | -2.2 | -2.9 | -2.2 | -2.1 | -4.6 to -0.5: same | -2.6 to -1.5 | ONLY FEELS SAFE |
| S_p5_BE_G2R_TN | 5% stop, moved to entry after +1R, target 2R, else sell after N days | 13.1 | -0.64 | -2.1 | 0.68 | -13.7 | -0.22 | +48 | +4 / +13 | 0.58x | -12.4 | -0.30 / +0.04 | -2.3 | +0.3 | **-1.4** | -0.9 (T10) | -0.3 | -1.4 | -2.3 | -1.3 | -1.5 | -5.6 to -1.3: same | -1.8 to -0.7 | ONLY FEELS SAFE |
| S_a2_H1R_TN | 2-ATR stop, sell half at +1R, rest after N days | 14.6 | -0.62 | -2.3 | 0.61 | -7.1 | -0.23 | +28 | +1 / +3 | 0.64x | -6.0 | -0.29 / -0.12 | -4.3 | -1.4 | **-4.0** | -4.0 (T20) | -2.3 | -4.2 | -4.9 | -4.0 | -4.2 | -4.8 to -1.7: same | -4.0 to -3.2 | HURTS |
| S_a2_H1R_BE_TN | 2-ATR stop, sell half at +1R then stop to entry, rest after N days | 13.7 | -0.66 | -2.4 | 0.65 | -2.8 | -0.25 | +28 | +0 / +2 | 0.62x | -6.6 | -0.34 / -0.13 | -4.8 | -1.4 | **-4.4** | -3.4 (T10) | -2.6 | -4.5 | -5.4 | -4.3 | -4.6 | -5.0 to -1.6: same | -4.4 to -3.3 | HURTS |
| S_a2_H1R_G3R_TN | 2-ATR stop, sell half at +1R, rest at 3R, else after N days | 14.3 | -0.63 | -2.3 | 0.63 | -7.1 | -0.23 | +28 | +1 / +3 | 0.63x | -6.0 | -0.29 / -0.12 | -4.1 | -1.3 | **-3.8** | -3.8 (T20) | -2.1 | -4.1 | -4.8 | -3.8 | -4.1 | -4.7 to -1.5: same | -4.0 to -2.9 | HURTS |
| S_p5_H1R_TN | 5% stop, sell half at +1R, rest after N days | 15.1 | -0.64 | -2.6 | 0.59 | -7.6 | -0.22 | +52 | +2 / +11 | 0.60x | -12.2 | -0.31 / +0.00 | -2.9 | +0.0 | **-2.0** | -2.0 (T20) | -0.4 | -2.1 | -2.9 | -1.9 | -2.2 | -5.0 to -1.7: same | -2.4 to -1.4 | ONLY FEELS SAFE |
| S_p5_H1R_BE_TN | 5% stop, sell half at +1R then stop to entry, rest after N days | 14.3 | -0.68 | -2.7 | 0.63 | -2.5 | -0.23 | +52 | -0 / +0 | 0.59x | -14.7 | -0.37 / +0.00 | -3.1 | +0.0 | **-2.2** | -2.2 (T20) | -0.5 | -2.2 | -3.1 | -2.0 | -2.2 | -5.3 to -1.7: same | -2.6 to -1.5 | ONLY FEELS SAFE |
| S_p5_H1R_G3R_TN | 5% stop, sell half at +1R, rest at 3R, else after N days | 14.6 | -0.65 | -2.5 | 0.61 | -7.3 | -0.22 | +52 | +2 / +7 | 0.57x | -12.3 | -0.32 / +0.03 | -2.7 | +0.2 | **-1.8** | -1.8 (T20) | -0.1 | -1.8 | -2.7 | -1.6 | -1.9 | -4.9 to -1.8: same | -2.0 to -0.8 | ONLY FEELS SAFE |
| TR_p5_TN | 5% trailing stop, else sell after N days | 11.6 | -0.77 | -2.8 | 0.77 | -13.0 | -0.26 | +52 | +2 / +5 | 0.52x | -14.7 | -0.54 / -0.03 | -3.8 | -0.1 | **-2.8** | -2.3 (T10) | -0.9 | -2.8 | -3.7 | -2.8 | -2.8 | -5.1 to -0.6: same | -3.7 to -1.8 | ONLY FEELS SAFE |
| TR_p5_T250 | 5% trailing stop, no time exit | 25.2 | -0.54 | -3.2 | 0.35 | -16.6 | -0.15 | +52 | +4 / +17 | 0.61x | +0.2 | -0.47 / -0.06 | -2.5 | -0.3 | **-2.0** | -2.0 (T20) | +0.2 | -2.4 | -2.3 | -2.0 | -2.0 | -4.9 to -0.3: same | -2.3 to -1.5 | ONLY FEELS SAFE |
| TR_p10_TN | 10% trailing stop, else sell after N days | 17.1 | -0.45 | -1.8 | 0.52 | -4.6 | -0.17 | +45 | +1 / +5 | 0.88x | -12.0 | -0.32 / +0.01 | -3.4 | +0.1 | **-2.4** | -2.4 (T20) | -1.0 | -2.3 | -2.8 | -2.4 | -2.4 | -3.8 to -0.1: same | -2.6 to -1.7 | ONLY FEELS SAFE |
| TR_p10_T250 | 10% trailing stop, no time exit | 75.1 | +1.57 | -1.8 | 0.12 | -12.0 | +0.36 | +45 | +8 / +32 | 2.04x | +6.2 | -0.24 / +0.09 | -1.2 | +0.4 | **-0.6** | -1.0 (T60) | +0.9 | -0.8 | -0.4 | -0.6 | -0.6 | -2.1 to +0.6: same | -0.8 to -0.2 | ONLY FEELS SAFE |
| TR_p15_TN | 15% trailing stop, else sell after N days | 18.8 | -0.28 | -1.1 | 0.48 | -1.6 | -0.12 | +42 | +0 / +2 | 0.86x | -2.3 | -0.17 / -0.02 | -2.8 | -0.2 | **-2.2** | -2.2 (T20) | -1.6 | -2.0 | -2.4 | -2.2 | -2.2 | -3.0 to -0.9: same | -2.3 to -1.7 | ONLY FEELS SAFE |
| TR_p15_T250 | 15% trailing stop, no time exit | 125.1 | +4.61 | -0.7 | 0.07 | -6.1 | +0.86 | +42 | +12 / +30 | 3.86x | +6.8 | -0.02 / +0.14 | -0.1 | +0.7 | **+0.4** | -0.3 (T120) | +1.1 | +0.2 | +0.7 | +0.4 | +0.4 | -1.6 to +0.5: same | 0.0 to 0.8 | NO REAL DIFFERENCE |
| TR_a2_TN | 2-ATR trailing stop, else sell after N days | 11.6 | -0.73 | -2.5 | 0.77 | -15.9 | -0.27 | +28 | +3 / +7 | 0.72x | -12.7 | -0.48 / -0.19 | -5.2 | -1.7 | **-4.9** | -4.1 (T10) | -3.5 | -5.0 | -5.7 | -4.9 | -5.0 | -4.4 to -0.9: worse | -5.8 to -3.6 | HURTS |
| TR_a2_T250 | 2-ATR trailing stop, no time exit | 14.2 | -0.71 | -2.9 | 0.63 | -17.1 | -0.26 | +16 | +3 / +8 | 0.94x | -16.0 | -0.56 / -0.21 | -5.0 | -1.6 | **-4.7** | -4.7 (T20) | -3.1 | -4.8 | -5.1 | -4.7 | -4.8 | -4.1 to -0.3: worse | -5.5 to -3.5 | HURTS |
| TR_a3_TN | 3-ATR trailing stop, else sell after N days | 15.7 | -0.45 | -1.5 | 0.57 | -8.6 | -0.19 | +28 | +1 / +4 | 0.85x | -5.3 | -0.27 / -0.11 | -4.0 | -1.4 | **-3.8** | -3.8 (T20) | -2.2 | -4.1 | -4.3 | -3.8 | -3.8 | -4.0 to -1.0: same | -4.4 to -3.0 | HURTS |
| TR_a3_T250 | 3-ATR trailing stop, no time exit | 27.6 | -0.10 | -1.8 | 0.33 | -14.8 | -0.09 | +13 | +4 / +13 | 1.43x | -3.5 | -0.36 / -0.12 | -3.1 | -0.9 | **-2.8** | -2.8 (T20) | -1.8 | -2.9 | -2.6 | -2.8 | -2.8 | -3.6 to -0.3: same | -3.3 to -1.9 | ONLY FEELS SAFE |
| TR_a4_TN | 4-ATR trailing stop, else sell after N days | 17.8 | -0.27 | -0.9 | 0.50 | -3.2 | -0.13 | +23 | +0 / +1 | 0.93x | -3.1 | -0.16 / -0.05 | -3.6 | -1.0 | **-3.2** | -3.2 (T20) | -2.0 | -3.4 | -3.5 | -3.2 | -3.2 | -2.8 to -0.6: worse | -3.6 to -2.7 | ONLY FEELS SAFE |
| TR_a4_T250 | 4-ATR trailing stop, no time exit | 45.3 | +0.83 | -1.1 | 0.20 | -12.9 | +0.12 | +10 | +6 / +15 | 2.31x | -1.1 | -0.26 / -0.06 | -2.1 | -0.4 | **-1.8** | -2.6 (T60) | -0.6 | -2.0 | -1.4 | -1.8 | -1.8 | -2.6 to +0.6: same | -2.1 to -0.9 | ONLY FEELS SAFE |
| TR_c2_TN | chandelier 2 ATR, else sell after N days | 9.5 | -0.87 | -3.4 | 0.94 | -17.1 | -0.33 | +27 | +2 / +7 | 0.79x | -29.3 | -0.63 / -0.29 | -6.5 | -2.5 | **-6.3** | -5.6 (T10) | -4.1 | -6.5 | -7.4 | -6.3 | -6.4 | -4.4 to -0.6: worse | -7.1 to -4.3 | HURTS |
| TR_c2_T250 | chandelier 2 ATR, no time exit | 10.5 | -0.88 | -3.7 | 0.85 | -17.4 | -0.33 | +27 | +3 / +8 | 0.93x | -34.3 | -0.68 / -0.32 | -6.5 | -2.4 | **-6.3** | -5.6 (T10) | -3.9 | -6.5 | -7.2 | -6.3 | -6.3 | -4.5 to -0.2: worse | -7.0 to -4.7 | HURTS |
| TR_c3_TN | chandelier 3 ATR, else sell after N days | 14.5 | -0.54 | -1.7 | 0.62 | -11.0 | -0.21 | +23 | +2 / +6 | 0.78x | -5.7 | -0.34 / -0.11 | -4.5 | -1.2 | **-4.0** | -4.0 (T20) | -2.2 | -4.3 | -4.6 | -4.0 | -4.0 | -4.6 to -0.2: same | -4.5 to -2.8 | HURTS |
| TR_c3_T250 | chandelier 3 ATR, no time exit | 21.4 | -0.42 | -2.3 | 0.42 | -15.2 | -0.17 | +21 | +4 / +10 | 1.19x | -7.4 | -0.48 / -0.13 | -4.3 | -1.0 | **-3.7** | -3.7 (T20) | -1.8 | -3.9 | -3.7 | -3.7 | -3.7 | -4.2 to +0.2: same | -3.9 to -2.9 | HURTS |
| TR_c4_TN | chandelier 4 ATR, else sell after N days | 17.2 | -0.34 | -1.1 | 0.52 | -4.8 | -0.15 | +20 | +1 / +3 | 0.91x | -4.3 | -0.21 / -0.07 | -4.0 | -1.1 | **-3.6** | -3.6 (T20) | -1.9 | -3.8 | -4.0 | -3.6 | -3.5 | -3.1 to +0.0: worse | -4.0 to -3.0 | HURTS |
| TR_c4_T250 | chandelier 4 ATR, no time exit | 36.3 | +0.36 | -1.4 | 0.25 | -13.3 | +0.02 | +19 | +5 / +14 | 1.71x | +0.1 | -0.29 / -0.07 | -2.4 | -0.5 | **-2.1** | -2.9 (T60) | -0.7 | -2.2 | -1.8 | -2.1 | -2.1 | -2.5 to +0.6: same | -2.5 to -1.1 | ONLY FEELS SAFE |
| MA5_below | sell after a close below the 5-day average (once price has closed above it) | 5.5 | -0.89 | -2.2 | 1.63 | -13.1 | -0.29 | +9 | +1 / +3 | 0.33x | -3.4 | -0.39 / -0.31 | -4.4 | -2.9 | **-5.1** | -2.8 (T5) | -3.6 | -4.9 | -7.3 | -5.1 | -5.0 | -3.0 to -0.9: worse | -5.8 to -3.1 | HURTS |
| MA10_below | sell after a close below the 10-day average (once price has closed above it) | 8.9 | -0.75 | -1.8 | 1.00 | -13.5 | -0.22 | +6 | +1 / +3 | 0.44x | +2.2 | -0.44 / -0.16 | -4.8 | -1.6 | **-4.5** | -3.8 (T10) | -1.8 | -4.9 | -5.5 | -4.5 | -4.4 | -3.4 to -0.4: same | -4.8 to -3.4 | HURTS |
| MA20_below | sell after a close below the 20-day average (once price has closed above it) | 15.2 | -0.38 | -0.9 | 0.59 | -12.5 | -0.05 | -1 | +1 / +4 | 0.67x | +6.4 | -0.28 / -0.07 | -3.2 | -0.6 | **-2.7** | -2.7 (T20) | -1.2 | -2.7 | -2.9 | -2.7 | -2.8 | -1.3 to -0.2: worse | -3.3 to -1.6 | NO REAL DIFFERENCE |
| MA50_below | sell after a close below the 50-day average (once price has closed above it) | 31.6 | +0.46 | -0.5 | 0.28 | -10.9 | +0.20 | -5 | +2 / +4 | 1.48x | +5.7 | -0.08 / -0.19 | -0.7 | -2.0 | **-1.9** | -1.9 (T20) | -2.3 | -1.3 | -1.5 | -1.9 | -1.9 | -1.9 to +0.2: same | -2.4 to -1.1 | NO REAL DIFFERENCE |
| MA5_above | sell after the first close above the 5-day average, at most 20 days | 2.5 | -0.85 | +2.8 | 3.50 | +2.2 | -0.17 | +9 | -2 / -4 | 0.11x | +15.2 | +0.20 / -0.00 | +1.6 | -0.0 | **+1.1** | +4.2 (T3) | +1.1 | +1.0 | -1.7 | +1.1 | +0.8 | -4.5 to -1.9: better | -0.3 to 0.7 | NO REAL DIFFERENCE |


### T6. DIP entries (washout day): every design, as a difference from "same entry, sell after 5 days, no stop"

Base row shows the base's own values; every other row shows design minus base (win rate and Sharpe in points). Full dev period unless marked. "Cost per day held" is the cost itself, not a difference. Trades: 41699. "Worst run" = longest run of losing trades on one chart (median market / worst market). "Worst drop, same stake" = the account's worst drop as a multiple of the base's, with the same money in every trade; "at equal risk" = difference in points after scaling every design to 10% yearly volatility. t columns: equal-risk difference (PLAN.md); "same length" = against the plain time exit with the nearest holding time; "optimistic" = target-before-stop bar rule; "shuffled" = range of t in five shuffled-day worlds and where the real value (same markets) sits.

| Design | In words | Days held | Average trade | Per day held, bp | Cost per day held, bp | Win rate | Won per $1 lost | Worst trade | Worst run | Worst drop, same stake | Worst drop at equal risk | Sharpe disc / conf | t disc | t conf | t pooled | t vs same length | ETF t | Stock t | Double cost t | Optimistic t | One bar late t | Shuffled | Slid-signal runs with the same verdict | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T3 | sell after 3 days, no stop | 3.0 | -0.20 | +1.5 | 2.92 | -1.4 | -0.08 | +25 | 0 / -1 | 0.66x | +0.6 | -0.20 / +0.08 | -1.0 | +0.5 | **-0.4** |  | -0.1 | -0.4 | -0.7 | -0.4 | -0.8 | -2.3 to -0.1: same | 3 of 5 | ONLY FEELS SAFE |
| **T5** (base) | sell after 5 days, no stop | 5.0 | 0.61% | 12.2 | 1.75 | 56.7% | 1.46 | -88% | 7 / 16 | 1.00x (-29.5%) | -15.3% | 0.78 / 0.68 |  |  |  |  |  |  |  |  |  |  |  | BASE |
| T10 | sell after 10 days, no stop | 10.0 | +0.20 | -4.1 | 0.88 | +0.8 | -0.00 | -4 | +1 / -1 | 2.49x | -7.0 | -0.13 / -0.19 | -0.6 | -1.3 | **-1.3** |  | -1.3 | -1.3 | -1.0 | -1.3 | -0.5 | -1.0 to +1.7: worse | 5 of 5 | NO REAL DIFFERENCE |
| T20 | sell after 20 days, no stop | 19.9 | +0.92 | -4.6 | 0.44 | +3.3 | +0.20 | +3 | +4 / +5 | 4.54x | -8.6 | -0.19 / -0.08 | -0.8 | -0.4 | **-0.9** |  | -0.9 | -0.8 | -0.4 | -0.9 | -0.1 | +0.3 to +1.4: worse | 0 of 5 | ONLY FEELS SAFE |
| T60 | sell after 60 days, no stop | 59.8 | +3.34 | -5.6 | 0.15 | +6.7 | +0.70 | -4 | +10 / +23 | 11.37x | -9.3 | -0.24 / -0.01 | -0.9 | -0.0 | **-0.7** |  | -0.8 | -0.6 | -0.1 | -0.7 | +0.2 | +0.7 to +2.7: worse | 0 of 5 | ONLY FEELS SAFE |
| T120 | sell after 120 days, no stop | 119.0 | +7.00 | -5.8 | 0.08 | +10.3 | +1.36 | -10 | +16 / +51 | 21.93x | -11.9 | -0.15 / +0.04 | -0.5 | +0.2 | **-0.3** |  | -0.4 | -0.2 | +0.3 | -0.3 | +0.6 | +0.7 to +2.2: worse | 0 of 5 | ONLY FEELS SAFE |
| T250 | sell after 250 days, no stop | 245.1 | +15.03 | -5.8 | 0.04 | +15.3 | +2.75 | -10 | +24 / +88 | 38.88x | -10.6 | -0.02 / +0.09 | -0.1 | +0.3 | **+0.2** |  | +0.0 | +0.3 | +0.7 | +0.2 | +1.1 | +0.3 to +2.0: worse | 4 of 5 | NO REAL DIFFERENCE |
| S_p2_T3 | 2% stop, else sell after 3 days | 2.4 | -0.50 | -7.8 | 3.57 | -12.3 | -0.35 | +56 | +4 / +22 | 0.58x | -7.7 | -0.59 / -0.30 | -2.6 | -1.3 | **-2.8** | -2.9 (T3) | -1.6 | -3.1 | -3.8 | -2.8 | -1.9 | -3.6 to -1.8: same | 5 of 5 | ONLY FEELS SAFE |
| S_p2_T5 | 2% stop, else sell after 5 days | 3.6 | -0.40 | -6.5 | 2.43 | -15.0 | -0.27 | +56 | +6 / +22 | 0.80x | -10.6 | -0.35 / -0.16 | -2.2 | -0.8 | **-2.1** | -1.2 (T3) | -0.4 | -2.6 | -3.0 | -2.1 | -0.9 | -2.9 to -1.6: same | 5 of 5 | ONLY FEELS SAFE |
| S_p2_T10 | 2% stop, else sell after 10 days | 5.9 | -0.38 | -8.4 | 1.47 | -21.2 | -0.28 | +56 | +11 / +36 | 1.16x | -12.8 | -0.39 / -0.30 | -1.9 | -1.3 | **-2.3** | -2.3 (T5) | -0.9 | -2.7 | -2.7 | -2.3 | -1.1 | -2.5 to -0.2: worse | 5 of 5 | ONLY FEELS SAFE |
| S_p2_T20 | 2% stop, else sell after 20 days | 9.6 | -0.25 | -8.4 | 0.91 | -27.2 | -0.21 | +56 | +17 / +45 | 1.59x | -13.6 | -0.38 / -0.20 | -1.5 | -0.8 | **-1.6** | -0.7 (T10) | -0.6 | -1.9 | -1.7 | -1.6 | -0.7 | -1.1 to +1.0: worse | 4 of 5 | ONLY FEELS SAFE |
| S_p2_T60 | 2% stop, else sell after 60 days | 19.8 | +0.19 | -8.2 | 0.44 | -35.7 | +0.01 | +56 | +32 / +77 | 2.71x | -14.0 | -0.29 / -0.02 | -1.0 | -0.1 | **-0.8** | -0.1 (T20) | -0.4 | -0.9 | -0.6 | -0.8 | +0.2 | -0.2 to +0.9: worse | 0 of 5 | ONLY FEELS SAFE |
| S_p5_T3 | 5% stop, else sell after 3 days | 2.9 | -0.37 | -3.8 | 3.04 | -3.4 | -0.24 | +56 | 0 / -1 | 0.63x | -1.8 | -0.35 / -0.15 | -1.9 | -0.8 | **-1.9** | -2.3 (T3) | -1.6 | -1.9 | -2.5 | -1.9 | -1.6 | -3.0 to -0.9: same | 5 of 5 | ONLY FEELS SAFE |
| S_p5_T5 | 5% stop, else sell after 5 days | 4.6 | -0.24 | -4.2 | 1.90 | -3.0 | -0.19 | +46 | +1 / +2 | 1.01x | -6.1 | -0.13 / -0.13 | -1.6 | -0.9 | **-1.8** | -1.8 (T5) | -1.1 | -1.9 | -2.3 | -1.8 | -0.9 | -2.5 to -1.3: same | 4 of 5 | ONLY FEELS SAFE |
| S_p5_T10 | 5% stop, else sell after 10 days | 8.5 | -0.16 | -7.0 | 1.03 | -5.4 | -0.21 | +46 | +3 / +11 | 2.00x | -14.1 | -0.22 / -0.27 | -1.2 | -1.4 | **-1.9** | -0.9 (T10) | -1.1 | -2.0 | -1.8 | -1.9 | -1.0 | -1.3 to +0.6: worse | 4 of 5 | ONLY FEELS SAFE |
| S_p5_T20 | 5% stop, else sell after 20 days | 15.1 | +0.15 | -7.2 | 0.58 | -8.0 | -0.12 | +46 | +7 / +30 | 2.83x | -13.7 | -0.25 / -0.13 | -1.1 | -0.6 | **-1.1** | -0.5 (T20) | -0.6 | -1.2 | -0.9 | -1.1 | -0.5 | +0.1 to +1.3: worse | 3 of 5 | ONLY FEELS SAFE |
| S_p5_T60 | 5% stop, else sell after 60 days | 35.4 | +1.02 | -7.6 | 0.25 | -16.7 | +0.08 | +46 | +20 / +52 | 5.44x | -14.9 | -0.26 / +0.02 | -0.9 | +0.1 | **-0.6** | +0.0 (T60) | -0.4 | -0.6 | -0.2 | -0.6 | +0.2 | +0.3 to +1.4: worse | 0 of 5 | ONLY FEELS SAFE |
| S_p8_T3 | 8% stop, else sell after 3 days | 3.0 | -0.30 | -1.8 | 2.95 | -2.0 | -0.19 | +56 | 0 / -1 | 0.61x | +0.2 | -0.28 / -0.06 | -1.5 | -0.4 | **-1.3** | -2.0 (T3) | -1.0 | -1.3 | -1.8 | -1.3 | -1.3 | -2.8 to -0.4: same | 4 of 5 | ONLY FEELS SAFE |
| S_p8_T5 | 8% stop, else sell after 5 days | 4.8 | -0.16 | -3.0 | 1.81 | -0.9 | -0.14 | +46 | 0 / +1 | 0.94x | -2.2 | -0.07 / -0.10 | -1.1 | -1.0 | **-1.4** | -1.4 (T5) | -1.2 | -1.4 | -1.8 | -1.4 | -1.0 | -2.7 to -1.7: better | 5 of 5 | ONLY FEELS SAFE |
| S_p8_T10 | 8% stop, else sell after 10 days | 9.3 | -0.06 | -6.3 | 0.94 | -1.4 | -0.17 | +46 | +2 / +2 | 2.49x | -15.1 | -0.17 / -0.27 | -0.9 | -1.5 | **-1.7** | -0.9 (T10) | -1.5 | -1.7 | -1.5 | -1.7 | -0.9 | -1.5 to +1.3: worse | 2 of 5 | ONLY FEELS SAFE |
| S_p8_T20 | 8% stop, else sell after 20 days | 17.4 | +0.35 | -6.7 | 0.51 | -1.5 | -0.07 | +46 | +6 / +6 | 3.82x | -15.8 | -0.26 / -0.10 | -1.1 | -0.5 | **-1.1** | -0.6 (T20) | -0.9 | -1.1 | -0.8 | -1.1 | -0.4 | +0.2 to +1.4: worse | 0 of 5 | ONLY FEELS SAFE |
| S_p8_T60 | 8% stop, else sell after 60 days | 43.9 | +1.56 | -7.3 | 0.20 | -6.3 | +0.14 | +46 | +17 / +43 | 7.64x | -16.6 | -0.26 / +0.03 | -0.9 | +0.1 | **-0.6** | +0.1 (T60) | -0.6 | -0.5 | -0.2 | -0.6 | +0.3 | +0.4 to +1.6: worse | 0 of 5 | ONLY FEELS SAFE |
| S_p10_T3 | 10% stop, else sell after 3 days | 3.0 | -0.28 | -1.1 | 2.94 | -1.7 | -0.17 | +56 | 0 / -1 | 0.62x | +0.4 | -0.26 / -0.04 | -1.3 | -0.2 | **-1.1** | -2.1 (T3) | -0.9 | -1.1 | -1.6 | -1.1 | -1.2 | -2.7 to -0.2: same | 3 of 5 | ONLY FEELS SAFE |
| S_p10_T5 | 10% stop, else sell after 5 days | 4.9 | -0.13 | -2.5 | 1.78 | -0.5 | -0.12 | +46 | 0 / 0 | 0.90x | -0.5 | -0.04 / -0.10 | -1.0 | -1.1 | **-1.5** | -1.5 (T5) | -1.6 | -1.3 | -1.7 | -1.5 | -1.2 | -3.1 to -1.3: better | 4 of 5 | ONLY FEELS SAFE |
| S_p10_T10 | 10% stop, else sell after 10 days | 9.5 | -0.02 | -6.0 | 0.92 | -0.4 | -0.15 | +46 | +2 / -1 | 2.57x | -13.7 | -0.16 / -0.28 | -0.8 | -1.6 | **-1.7** | -1.0 (T10) | -1.6 | -1.6 | -1.5 | -1.7 | -0.9 | -1.3 to +1.6: worse | 2 of 5 | ONLY FEELS SAFE |
| S_p10_T20 | 10% stop, else sell after 20 days | 18.2 | +0.44 | -6.5 | 0.48 | +0.4 | -0.04 | +46 | +6 / +6 | 4.42x | -17.3 | -0.26 / -0.11 | -1.0 | -0.5 | **-1.1** | -0.7 (T20) | -1.0 | -1.1 | -0.7 | -1.1 | -0.4 | +0.2 to +1.3: worse | 0 of 5 | ONLY FEELS SAFE |
| S_p10_T60 | 10% stop, else sell after 60 days | 47.6 | +1.84 | -7.1 | 0.19 | -2.1 | +0.19 | +46 | +14 / +43 | 8.87x | -17.4 | -0.25 / +0.03 | -0.9 | +0.1 | **-0.6** | +0.1 (T60) | -0.7 | -0.5 | -0.1 | -0.6 | +0.3 | +0.4 to +1.9: worse | 0 of 5 | ONLY FEELS SAFE |
| S_p15_T3 | 15% stop, else sell after 3 days | 3.0 | -0.24 | +0.2 | 2.92 | -1.5 | -0.12 | +56 | 0 / -1 | 0.66x | +0.2 | -0.22 / +0.02 | -1.1 | +0.1 | **-0.7** | -1.8 (T3) | -0.5 | -0.8 | -1.1 | -0.7 | -0.9 | -2.5 to -0.2: same | 3 of 5 | ONLY FEELS SAFE |
| S_p15_T5 | 15% stop, else sell after 5 days | 5.0 | -0.08 | -1.5 | 1.76 | -0.2 | -0.08 | +46 | 0 / 0 | 0.96x | -0.5 | -0.02 / -0.07 | -1.0 | -1.1 | **-1.5** | -1.5 (T5) | -1.9 | -1.3 | -1.7 | -1.5 | -0.7 | -3.5 to -0.1: same | 5 of 5 | ONLY FEELS SAFE |
| S_p15_T10 | 15% stop, else sell after 10 days | 9.8 | +0.07 | -5.3 | 0.89 | +0.5 | -0.10 | +46 | +2 / -1 | 2.51x | -10.0 | -0.14 / -0.25 | -0.6 | -1.6 | **-1.6** | -1.0 (T10) | -1.5 | -1.5 | -1.3 | -1.6 | -0.8 | -1.2 to +1.7: worse | 1 of 5 | ONLY FEELS SAFE |
| S_p15_T20 | 15% stop, else sell after 20 days | 19.2 | +0.58 | -6.0 | 0.46 | +2.4 | +0.01 | +46 | +5 / +5 | 5.19x | -17.7 | -0.25 / -0.12 | -1.0 | -0.6 | **-1.1** | -0.9 (T20) | -1.2 | -1.0 | -0.7 | -1.1 | -0.4 | +0.2 to +1.4: worse | 0 of 5 | ONLY FEELS SAFE |
| S_p15_T60 | 15% stop, else sell after 60 days | 53.2 | +2.26 | -6.8 | 0.17 | +3.1 | +0.27 | +46 | +12 / +42 | 11.62x | -19.9 | -0.25 / -0.01 | -0.9 | -0.0 | **-0.7** | -0.1 (T60) | -0.9 | -0.5 | -0.2 | -0.7 | +0.2 | +0.5 to +2.2: worse | 0 of 5 | ONLY FEELS SAFE |
| S_a1_T3 | 1-ATR stop, else sell after 3 days | 2.6 | -0.38 | -3.1 | 3.40 | -7.8 | -0.25 | +56 | +1 / -1 | 0.56x | -1.1 | -0.40 / -0.09 | -2.0 | -0.5 | **-1.8** | -2.4 (T3) | -1.2 | -1.9 | -2.5 | -1.8 | -2.1 | -3.0 to -1.8: same | 4 of 5 | ONLY FEELS SAFE |
| S_a1_T5 | 1-ATR stop, else sell after 5 days | 3.8 | -0.27 | -3.3 | 2.31 | -11.1 | -0.20 | +46 | +3 / +2 | 0.78x | -2.9 | -0.18 / -0.09 | -1.7 | -0.7 | **-1.7** | -0.5 (T3) | -0.5 | -2.1 | -2.4 | -1.7 | -1.6 | -3.0 to -1.6: same | 4 of 5 | ONLY FEELS SAFE |
| S_a1_T10 | 1-ATR stop, else sell after 10 days | 6.2 | -0.31 | -7.4 | 1.40 | -18.8 | -0.27 | +46 | +5 / +6 | 1.87x | -16.3 | -0.31 / -0.38 | -1.7 | -2.0 | **-2.7** | -2.7 (T5) | -1.7 | -2.9 | -2.7 | -2.7 | -1.8 | -2.0 to +0.3: worse | 4 of 5 | ONLY FEELS SAFE |
| S_a1_T20 | 1-ATR stop, else sell after 20 days | 9.9 | -0.18 | -7.8 | 0.88 | -26.1 | -0.23 | +37 | +10 / +22 | 2.50x | -15.8 | -0.30 / -0.36 | -1.2 | -1.7 | **-2.1** | -1.3 (T10) | -1.4 | -2.2 | -1.9 | -2.1 | -1.4 | -0.5 to +1.1: worse | 2 of 5 | ONLY FEELS SAFE |
| S_a1_T60 | 1-ATR stop, else sell after 60 days | 20.0 | +0.34 | -7.5 | 0.44 | -35.7 | -0.03 | +37 | +26 / +40 | 4.25x | -16.9 | -0.25 / -0.18 | -0.9 | -0.7 | **-1.2** | -0.6 (T20) | -1.3 | -1.1 | -0.9 | -1.2 | -0.2 | +0.1 to +1.1: worse | 1 of 5 | ONLY FEELS SAFE |
| S_a2_T3 | 2-ATR stop, else sell after 3 days | 2.9 | -0.27 | -0.7 | 3.00 | -2.0 | -0.16 | +39 | 0 / -1 | 0.66x | -0.5 | -0.25 / -0.02 | -1.3 | -0.1 | **-1.0** | -1.9 (T3) | -0.8 | -1.1 | -1.5 | -1.0 | -1.4 | -3.1 to -0.8: same | 3 of 5 | ONLY FEELS SAFE |
| S_a2_T5 | 2-ATR stop, else sell after 5 days | 4.7 | -0.14 | -2.2 | 1.88 | -1.6 | -0.13 | +39 | 0 / +1 | 0.97x | -2.2 | -0.03 / -0.10 | -0.6 | -1.2 | **-1.3** | -1.3 (T5) | -0.6 | -1.5 | -1.7 | -1.3 | -1.2 | -3.0 to -2.1: better | 4 of 5 | ONLY FEELS SAFE |
| S_a2_T10 | 2-ATR stop, else sell after 10 days | 8.4 | -0.09 | -6.0 | 1.04 | -4.4 | -0.19 | +38 | +2 / -1 | 2.32x | -12.6 | -0.17 / -0.30 | -0.9 | -1.8 | **-1.9** | -1.2 (T10) | -1.6 | -2.0 | -1.7 | -1.9 | -1.2 | -1.5 to +0.9: worse | 2 of 5 | ONLY FEELS SAFE |
| S_a2_T20 | 2-ATR stop, else sell after 20 days | 14.6 | +0.21 | -6.6 | 0.60 | -9.2 | -0.13 | +38 | +6 / +6 | 3.45x | -13.0 | -0.23 / -0.23 | -0.9 | -1.1 | **-1.4** | -1.3 (T20) | -1.0 | -1.5 | -1.1 | -1.4 | -0.8 | +0.1 to +1.2: worse | 2 of 5 | ONLY FEELS SAFE |
| S_a2_T60 | 2-ATR stop, else sell after 60 days | 32.5 | +1.13 | -6.8 | 0.27 | -20.4 | +0.06 | +33 | +16 / +30 | 6.91x | -16.1 | -0.28 / -0.07 | -1.0 | -0.3 | **-0.9** | -0.3 (T20) | -0.9 | -0.9 | -0.5 | -0.9 | -0.0 | +0.3 to +1.4: worse | 0 of 5 | ONLY FEELS SAFE |
| S_a3_T3 | 3-ATR stop, else sell after 3 days | 3.0 | -0.24 | +0.4 | 2.94 | -1.5 | -0.12 | +52 | 0 / -1 | 0.66x | +0.2 | -0.22 / +0.03 | -1.1 | +0.2 | **-0.7** | -1.7 (T3) | -0.5 | -0.7 | -1.1 | -0.7 | -1.1 | -2.9 to -0.3: same | 3 of 5 | ONLY FEELS SAFE |
| S_a3_T5 | 3-ATR stop, else sell after 5 days | 4.9 | -0.09 | -1.7 | 1.79 | -0.4 | -0.09 | +29 | 0 / +1 | 0.99x | -1.2 | -0.03 / -0.08 | -0.8 | -1.4 | **-1.5** | -1.5 (T5) | -1.6 | -1.5 | -1.7 | -1.5 | -0.9 | -3.9 to -1.9: better | 4 of 5 | ONLY FEELS SAFE |
| S_a3_T10 | 3-ATR stop, else sell after 10 days | 9.3 | +0.06 | -5.1 | 0.94 | -0.5 | -0.11 | +29 | +2 / -1 | 2.30x | -8.8 | -0.11 / -0.25 | -0.6 | -1.5 | **-1.5** | -0.5 (T10) | -1.4 | -1.5 | -1.2 | -1.5 | -0.9 | -1.3 to +1.3: worse | 1 of 5 | ONLY FEELS SAFE |
| S_a3_T20 | 3-ATR stop, else sell after 20 days | 17.1 | +0.50 | -5.7 | 0.51 | -1.4 | -0.02 | +29 | +5 / +5 | 4.38x | -14.3 | -0.22 / -0.14 | -0.9 | -0.7 | **-1.1** | -0.9 (T20) | -1.0 | -1.1 | -0.7 | -1.1 | -0.6 | +0.4 to +1.3: worse | 1 of 5 | ONLY FEELS SAFE |
| S_a3_T60 | 3-ATR stop, else sell after 60 days | 41.3 | +1.85 | -6.3 | 0.21 | -9.2 | +0.19 | +18 | +13 / +26 | 9.14x | -16.5 | -0.26 / -0.00 | -0.9 | -0.0 | **-0.7** | -0.1 (T60) | -0.8 | -0.6 | -0.2 | -0.7 | +0.1 | +0.5 to +1.7: worse | 0 of 5 | ONLY FEELS SAFE |
| S_a4_T3 | 4-ATR stop, else sell after 3 days | 3.0 | -0.23 | +0.6 | 2.93 | -1.5 | -0.11 | +45 | 0 / -1 | 0.66x | +0.5 | -0.22 / +0.03 | -1.1 | +0.2 | **-0.6** | -1.9 (T3) | -0.3 | -0.7 | -1.0 | -0.6 | -0.9 | -2.6 to -0.2: same | 3 of 5 | ONLY FEELS SAFE |
| S_a4_T5 | 4-ATR stop, else sell after 5 days | 4.9 | -0.06 | -1.2 | 1.77 | -0.2 | -0.06 | +24 | 0 / 0 | 1.00x | -0.6 | -0.02 / -0.06 | -0.9 | -1.3 | **-1.6** | -1.6 (T5) | -1.2 | -1.7 | -1.7 | -1.6 | -0.5 | -3.3 to -0.9: same | 4 of 5 | ONLY FEELS SAFE |
| S_a4_T10 | 4-ATR stop, else sell after 10 days | 9.7 | +0.12 | -4.7 | 0.91 | +0.4 | -0.07 | +24 | +2 / -1 | 2.25x | -6.8 | -0.11 / -0.22 | -0.5 | -1.4 | **-1.4** | -0.0 (T10) | -1.3 | -1.3 | -1.1 | -1.4 | -0.7 | -1.3 to +1.6: worse | 0 of 5 | ONLY FEELS SAFE |
| S_a4_T20 | 4-ATR stop, else sell after 20 days | 18.4 | +0.65 | -5.4 | 0.48 | +1.5 | +0.04 | +16 | +5 / +5 | 4.82x | -14.2 | -0.22 / -0.11 | -0.9 | -0.5 | **-1.0** | -0.8 (T20) | -1.0 | -1.0 | -0.6 | -1.0 | -0.4 | +0.2 to +1.5: worse | 0 of 5 | ONLY FEELS SAFE |
| S_a4_T60 | 4-ATR stop, else sell after 60 days | 47.2 | +2.26 | -6.1 | 0.19 | -2.2 | +0.27 | +10 | +11 / +23 | 11.03x | -17.8 | -0.27 / +0.01 | -1.0 | +0.0 | **-0.7** | -0.0 (T60) | -0.9 | -0.6 | -0.2 | -0.7 | +0.2 | +0.5 to +1.9: worse | 0 of 5 | ONLY FEELS SAFE |
| G1R_TN | target at 1R (R = 2 ATR), no stop, else sell after N days | 4.7 | -0.01 | +0.7 | 1.88 | +0.8 | +0.00 | 0 | 0 / -2 | 0.90x | +0.4 | -0.04 / +0.10 | -0.6 | +1.6 | **+0.7** | +0.7 (T5) | +0.9 | +0.7 | +0.5 | +0.7 | +0.0 | -2.3 to +0.2: better | 5 of 5 | NO REAL DIFFERENCE |
| G2R_TN | target at 2R (R = 2 ATR), no stop, else sell after N days | 5.0 | +0.01 | +0.2 | 1.76 | +0.0 | +0.01 | 0 | 0 / 0 | 1.00x | -0.1 | -0.00 / +0.02 | -0.7 | +1.7 | **+0.7** | +0.7 (T5) | +0.5 | +0.8 | +0.6 | +0.7 | +1.2 | -1.0 to +1.1: same | 5 of 5 | NO REAL DIFFERENCE |
| G3R_TN | target at 3R (R = 2 ATR), no stop, else sell after N days | 5.0 | +0.00 | +0.1 | 1.76 | +0.0 | +0.00 | 0 | 0 / 0 | 1.00x | +0.0 | +0.00 / +0.01 | +0.6 | +1.1 | **+1.2** | +1.2 (T5) | +1.8 | +0.8 | +1.2 | +1.2 | +1.8 | -1.4 to +0.7: same | 5 of 5 | NO REAL DIFFERENCE |
| S_a1_G1R_TN | 1-ATR stop, target at 1R, else sell after N days | 2.6 | -0.45 | -6.3 | 3.34 | -2.6 | -0.32 | +46 | 0 / -2 | 0.50x | -2.6 | -0.57 / -0.15 | -3.0 | -0.8 | **-2.7** | -2.6 (T3) | -2.1 | -2.8 | -3.7 | -2.2 | -2.1 | -5.0 to -3.0: better | 2 of 5 | ONLY FEELS SAFE |
| S_a1_G1R_T250 | 1-ATR stop, target at 1R, no time exit | 2.9 | -0.45 | -6.7 | 2.98 | -2.3 | -0.33 | +16 | 0 / -2 | 0.56x | -3.7 | -0.55 / -0.18 | -2.8 | -1.0 | **-2.7** | -2.6 (T3) | -2.1 | -2.8 | -3.6 | -2.2 | -2.2 | -4.6 to -3.0: better | 1 of 5 | ONLY FEELS SAFE |
| S_a1_G2R_TN | 1-ATR stop, target at 2R, else sell after N days | 3.5 | -0.28 | -2.9 | 2.50 | -10.3 | -0.21 | +46 | +3 / +2 | 0.68x | -2.4 | -0.26 / +0.02 | -2.0 | +0.2 | **-1.3** | -0.5 (T3) | -0.1 | -1.7 | -2.0 | -1.1 | -1.7 | -4.2 to -1.8: better | 4 of 5 | ONLY FEELS SAFE |
| S_a1_G2R_T250 | 1-ATR stop, target at 2R, no time exit | 5.4 | -0.28 | -6.2 | 1.61 | -17.6 | -0.27 | +16 | +4 / +6 | 1.10x | -6.5 | -0.31 / -0.20 | -1.8 | -1.2 | **-2.1** | -2.1 (T5) | -1.1 | -2.4 | -2.4 | -2.0 | -2.3 | -2.8 to -1.0: same | 2 of 5 | ONLY FEELS SAFE |
| S_a1_G3R_TN | 1-ATR stop, target at 3R, else sell after N days | 3.7 | -0.27 | -3.0 | 2.35 | -11.0 | -0.20 | +46 | +3 / +2 | 0.78x | -3.4 | -0.22 / -0.02 | -2.0 | -0.2 | **-1.6** | -0.5 (T3) | -0.4 | -2.0 | -2.3 | -1.5 | -1.5 | -3.4 to -1.4: same | 4 of 5 | ONLY FEELS SAFE |
| S_a1_G3R_T250 | 1-ATR stop, target at 3R, no time exit | 8.3 | -0.27 | -8.1 | 1.05 | -26.3 | -0.28 | +16 | +11 / +22 | 2.32x | -16.5 | -0.44 / -0.36 | -2.1 | -1.7 | **-2.7** | -1.8 (T10) | -2.2 | -2.7 | -2.6 | -2.7 | -2.0 | -1.7 to -0.1: worse | 2 of 5 | ONLY FEELS SAFE |
| S_a2_G1R_TN | 2-ATR stop, target at 1R, else sell after N days | 4.3 | -0.15 | -1.6 | 2.02 | -0.7 | -0.13 | +39 | 0 / -1 | 0.87x | -1.9 | -0.07 / +0.00 | -0.8 | +0.0 | **-0.6** | -0.6 (T5) | -0.0 | -0.7 | -1.0 | -0.4 | -1.1 | -3.6 to -1.8: better | 4 of 5 | ONLY FEELS SAFE |
| S_a2_G1R_T250 | 2-ATR stop, target at 1R, no time exit | 9.6 | +0.00 | -5.8 | 0.91 | -0.0 | -0.20 | +31 | +2 / +1 | 2.33x | -11.0 | -0.32 / -0.15 | -1.7 | -0.8 | **-1.7** | -0.7 (T10) | -1.4 | -1.8 | -1.5 | -1.7 | -1.5 | -1.1 to -0.0: worse | 0 of 5 | ONLY FEELS SAFE |
| S_a2_G2R_TN | 2-ATR stop, target at 2R, else sell after N days | 4.6 | -0.14 | -2.0 | 1.89 | -1.5 | -0.13 | +39 | 0 / +1 | 0.97x | -2.3 | -0.04 / -0.08 | -0.7 | -0.9 | **-1.2** | -1.2 (T5) | -0.4 | -1.4 | -1.6 | -1.2 | -1.0 | -2.9 to -2.1: better | 4 of 5 | ONLY FEELS SAFE |
| S_a2_G2R_T250 | 2-ATR stop, target at 2R, no time exit | 20.7 | +0.54 | -6.7 | 0.42 | -15.0 | -0.10 | +31 | +12 / +22 | 5.76x | -19.0 | -0.44 / -0.12 | -1.7 | -0.5 | **-1.6** | -1.4 (T20) | -1.3 | -1.6 | -1.2 | -1.6 | -0.8 | -0.1 to +1.5: worse | 0 of 5 | ONLY FEELS SAFE |
| S_a2_G3R_TN | 2-ATR stop, target at 3R, else sell after N days | 4.7 | -0.14 | -2.1 | 1.88 | -1.6 | -0.13 | +39 | 0 / +1 | 0.97x | -2.2 | -0.03 / -0.09 | -0.6 | -1.1 | **-1.2** | -1.2 (T5) | -0.4 | -1.5 | -1.6 | -1.2 | -1.1 | -2.9 to -2.3: better | 4 of 5 | ONLY FEELS SAFE |
| S_a2_G3R_T250 | 2-ATR stop, target at 3R, no time exit | 32.1 | +1.29 | -6.3 | 0.27 | -21.9 | +0.08 | +31 | +22 / +31 | 7.44x | -17.4 | -0.37 / +0.03 | -1.4 | +0.1 | **-0.9** | -0.3 (T20) | -0.4 | -1.0 | -0.5 | -0.9 | -0.1 | +0.5 to +1.4: worse | 0 of 5 | ONLY FEELS SAFE |
| S_a3_G1R_TN | 3-ATR stop, target at 1R, else sell after N days | 4.8 | -0.08 | -1.3 | 1.82 | -0.2 | -0.09 | +29 | 0 / +1 | 0.99x | -1.5 | -0.05 / -0.03 | -1.2 | -0.5 | **-1.1** | -1.1 (T5) | -1.0 | -1.1 | -1.4 | -1.1 | -0.4 | -3.1 to -1.6: better | 4 of 5 | ONLY FEELS SAFE |
| S_a3_G1R_T250 | 3-ATR stop, target at 1R, no time exit | 21.6 | +0.87 | -5.4 | 0.41 | +2.7 | +0.00 | +15 | +7 / +17 | 6.13x | -16.9 | -0.40 / -0.02 | -1.6 | -0.1 | **-1.2** | -0.9 (T20) | -1.4 | -1.1 | -0.8 | -1.2 | -0.6 | -0.1 to +1.6: worse | 0 of 5 | ONLY FEELS SAFE |
| S_a3_G2R_TN | 3-ATR stop, target at 2R, else sell after N days | 4.9 | -0.09 | -1.6 | 1.79 | -0.4 | -0.09 | +29 | 0 / +1 | 0.99x | -1.2 | -0.02 / -0.07 | -0.7 | -1.3 | **-1.4** | -1.4 (T5) | -1.3 | -1.4 | -1.6 | -1.4 | -0.8 | -3.7 to -2.0: better | 4 of 5 | ONLY FEELS SAFE |
| S_a3_G2R_T250 | 3-ATR stop, target at 2R, no time exit | 46.1 | +2.50 | -5.5 | 0.19 | -10.2 | +0.28 | +15 | +18 / +31 | 10.26x | -16.0 | -0.29 / +0.12 | -1.1 | +0.4 | **-0.4** | +0.4 (T60) | -0.1 | -0.5 | +0.0 | -0.4 | +0.4 | +0.7 to +1.5: worse | 0 of 5 | ONLY FEELS SAFE |
| S_a3_G3R_TN | 3-ATR stop, target at 3R, else sell after N days | 4.9 | -0.09 | -1.6 | 1.79 | -0.4 | -0.09 | +29 | 0 / +1 | 0.99x | -1.2 | -0.03 / -0.08 | -0.8 | -1.3 | **-1.5** | -1.5 (T5) | -1.4 | -1.5 | -1.7 | -1.5 | -0.8 | -3.8 to -1.9: better | 4 of 5 | ONLY FEELS SAFE |
| S_a3_G3R_T250 | 3-ATR stop, target at 3R, no time exit | 68.7 | +3.94 | -5.6 | 0.13 | -15.8 | +0.54 | +15 | +28 / +89 | 12.32x | -12.8 | -0.20 / +0.18 | -0.7 | +0.6 | **-0.0** | +1.1 (T60) | +0.3 | -0.1 | +0.4 | -0.0 | +0.8 | +0.7 to +1.7: worse | 0 of 5 | ONLY FEELS SAFE |
| S_p5_G1R_TN | 5% stop, target at 1R, else sell after N days | 4.2 | -0.33 | -5.7 | 2.06 | -1.1 | -0.25 | +46 | 0 / +1 | 0.83x | -6.4 | -0.31 / -0.12 | -2.1 | -0.7 | **-2.0** | -2.0 (T5) | -0.9 | -2.1 | -2.6 | -1.4 | -0.9 | -3.5 to -2.3: better | 4 of 5 | ONLY FEELS SAFE |
| S_p5_G1R_T250 | 5% stop, target at 1R, no time exit | 19.9 | +0.07 | -8.8 | 0.44 | +1.1 | -0.15 | +46 | +4 / +21 | 1.90x | -11.0 | -0.42 / +0.10 | -1.7 | +0.4 | **-0.9** | -0.2 (T20) | -0.0 | -1.4 | -0.9 | -0.7 | -0.2 | -1.6 to -0.6: same | 1 of 5 | ONLY FEELS SAFE |
| S_p5_G2R_TN | 5% stop, target at 2R, else sell after N days | 4.5 | -0.24 | -4.1 | 1.93 | -2.7 | -0.19 | +46 | +1 / +2 | 0.92x | -5.5 | -0.14 / -0.07 | -1.4 | -0.4 | **-1.3** | -1.3 (T5) | -0.8 | -1.3 | -1.8 | -1.1 | -0.6 | -2.7 to -2.1: better | 5 of 5 | ONLY FEELS SAFE |
| S_p5_G2R_T250 | 5% stop, target at 2R, no time exit | 36.8 | +0.76 | -8.5 | 0.24 | -12.4 | +0.01 | +46 | +13 / +77 | 3.32x | -10.2 | -0.31 / +0.16 | -1.1 | +0.6 | **-0.4** | +0.3 (T60) | +0.4 | -0.8 | -0.1 | -0.4 | +0.2 | +0.2 to +1.1: worse | 0 of 5 | ONLY FEELS SAFE |
| S_p5_G3R_TN | 5% stop, target at 3R, else sell after N days | 4.6 | -0.23 | -4.0 | 1.91 | -2.9 | -0.19 | +46 | +1 / +2 | 0.94x | -5.2 | -0.13 / -0.09 | -1.5 | -0.6 | **-1.5** | -1.5 (T5) | -0.7 | -1.6 | -2.0 | -1.5 | -0.6 | -2.5 to -1.4: better | 5 of 5 | ONLY FEELS SAFE |
| S_p5_G3R_T250 | 5% stop, target at 3R, no time exit | 51.8 | +1.41 | -8.3 | 0.17 | -18.8 | +0.16 | +46 | +21 / +77 | 4.57x | -8.9 | -0.27 / +0.16 | -0.9 | +0.5 | **-0.3** | +0.4 (T60) | +0.4 | -0.6 | +0.1 | -0.3 | +0.4 | +0.5 to +1.2: worse | 0 of 5 | ONLY FEELS SAFE |
| S_p10_G1R_TN | 10% stop, target at 1R, else sell after N days | 4.8 | -0.14 | -2.4 | 1.82 | -0.2 | -0.12 | +46 | 0 / 0 | 0.82x | -0.4 | -0.04 / -0.02 | -0.5 | -0.2 | **-0.5** | -0.5 (T5) | -0.8 | -0.3 | -0.8 | -0.4 | -0.7 | -3.2 to -1.1: better | 5 of 5 | ONLY FEELS SAFE |
| S_p10_G1R_T250 | 10% stop, target at 1R, no time exit | 56.4 | +1.85 | -7.9 | 0.16 | +6.5 | +0.21 | +46 | +11 / +72 | 6.19x | -12.5 | -0.25 / +0.20 | -0.9 | +0.7 | **-0.1** | +0.7 (T60) | +0.3 | -0.2 | +0.3 | -0.1 | +0.5 | +0.4 to +1.3: worse | 0 of 5 | ONLY FEELS SAFE |
| S_p10_G2R_TN | 10% stop, target at 2R, else sell after N days | 4.9 | -0.12 | -2.2 | 1.79 | -0.4 | -0.11 | +46 | 0 / 0 | 0.86x | -0.1 | -0.04 / -0.05 | -0.8 | -0.6 | **-1.0** | -1.0 (T5) | -1.0 | -0.9 | -1.3 | -1.0 | -0.8 | -2.9 to -1.2: better | 5 of 5 | ONLY FEELS SAFE |
| S_p10_G2R_T250 | 10% stop, target at 2R, no time exit | 97.6 | +3.82 | -7.7 | 0.09 | -3.4 | +0.49 | +46 | +25 / +72 | 10.80x | -11.9 | -0.20 / +0.18 | -0.7 | +0.6 | **-0.1** | +0.3 (T120) | +0.5 | -0.2 | +0.4 | -0.1 | +0.7 | +0.4 to +1.6: worse | 0 of 5 | ONLY FEELS SAFE |
| S_p10_G3R_TN | 10% stop, target at 3R, else sell after N days | 4.9 | -0.13 | -2.3 | 1.78 | -0.5 | -0.12 | +46 | 0 / 0 | 0.87x | -0.2 | -0.05 / -0.08 | -1.0 | -0.9 | **-1.3** | -1.3 (T5) | -1.4 | -1.2 | -1.6 | -1.3 | -1.1 | -3.1 to -1.3: better | 5 of 5 | ONLY FEELS SAFE |
| S_p10_G3R_T250 | 10% stop, target at 3R, no time exit | 122.1 | +5.16 | -7.5 | 0.07 | -6.6 | +0.70 | +46 | +29 / +89 | 13.40x | -10.3 | -0.18 / +0.16 | -0.6 | +0.6 | **-0.0** | +0.3 (T120) | +0.4 | -0.2 | +0.4 | -0.0 | +0.7 | +0.3 to +1.7: worse | 0 of 5 | ONLY FEELS SAFE |
| S_a2_BE_TN | 2-ATR stop, moved to entry after +1R, else sell after N days | 4.6 | -0.15 | -2.3 | 1.88 | -2.3 | -0.14 | +39 | +1 / +1 | 0.98x | -2.4 | -0.03 / -0.11 | -0.6 | -1.3 | **-1.3** | -1.3 (T5) | -0.7 | -1.5 | -1.7 | -1.3 | -1.2 | -2.9 to -2.3: better | 4 of 5 | ONLY FEELS SAFE |
| S_a2_BE_G2R_TN | 2-ATR stop, moved to entry after +1R, target 2R, else sell after N days | 4.6 | -0.14 | -2.2 | 1.89 | -2.2 | -0.13 | +39 | +1 / +1 | 0.98x | -2.5 | -0.03 / -0.09 | -0.7 | -1.0 | **-1.2** | -1.2 (T5) | -0.6 | -1.4 | -1.6 | -1.2 | -1.0 | -3.1 to -2.1: better | 4 of 5 | ONLY FEELS SAFE |
| S_p5_BE_TN | 5% stop, moved to entry after +1R, else sell after N days | 4.6 | -0.25 | -4.4 | 1.91 | -4.4 | -0.19 | +46 | +2 / +8 | 1.00x | -6.6 | -0.15 / -0.13 | -1.8 | -0.9 | **-1.9** | -1.9 (T5) | -1.0 | -2.0 | -2.4 | -1.9 | -0.7 | -2.5 to -1.6: same | 4 of 5 | ONLY FEELS SAFE |
| S_p5_BE_G2R_TN | 5% stop, moved to entry after +1R, target 2R, else sell after N days | 4.5 | -0.26 | -4.4 | 1.94 | -3.9 | -0.19 | +46 | +1 / +2 | 0.90x | -5.6 | -0.17 / -0.07 | -1.6 | -0.4 | **-1.4** | -1.4 (T5) | -0.9 | -1.5 | -2.0 | -1.2 | -0.5 | -2.9 to -2.3: better | 5 of 5 | ONLY FEELS SAFE |
| S_a2_H1R_TN | 2-ATR stop, sell half at +1R, rest after N days | 4.7 | -0.15 | -2.3 | 1.88 | -0.9 | -0.13 | +39 | 0 / -1 | 0.92x | -2.2 | -0.05 / -0.05 | -0.8 | -0.6 | **-1.0** | -1.0 (T5) | -0.3 | -1.2 | -1.4 | -0.9 | -1.2 | -3.5 to -2.1: better | 4 of 5 | ONLY FEELS SAFE |
| S_a2_H1R_BE_TN | 2-ATR stop, sell half at +1R then stop to entry, rest after N days | 4.6 | -0.15 | -2.3 | 1.88 | -0.7 | -0.13 | +39 | 0 / -1 | 0.92x | -2.3 | -0.05 / -0.05 | -0.8 | -0.6 | **-1.0** | -1.0 (T5) | -0.4 | -1.2 | -1.5 | -0.9 | -1.2 | -3.6 to -2.2: better | 4 of 5 | ONLY FEELS SAFE |
| S_a2_H1R_G3R_TN | 2-ATR stop, sell half at +1R, rest at 3R, else after N days | 4.7 | -0.14 | -2.2 | 1.88 | -0.9 | -0.13 | +39 | 0 / -1 | 0.92x | -2.2 | -0.05 / -0.04 | -0.8 | -0.5 | **-0.9** | -0.9 (T5) | -0.2 | -1.1 | -1.4 | -0.9 | -1.1 | -3.4 to -2.2: better | 4 of 5 | ONLY FEELS SAFE |
| S_p5_H1R_TN | 5% stop, sell half at +1R, rest after N days | 4.6 | -0.29 | -5.2 | 1.90 | -2.1 | -0.21 | +46 | +1 / +1 | 0.91x | -6.3 | -0.20 / -0.12 | -2.1 | -0.7 | **-2.0** | -2.0 (T5) | -1.0 | -2.1 | -2.6 | -1.7 | -0.9 | -3.2 to -2.5: better | 4 of 5 | ONLY FEELS SAFE |
| S_p5_H1R_BE_TN | 5% stop, sell half at +1R then stop to entry, rest after N days | 4.6 | -0.29 | -5.3 | 1.91 | -1.2 | -0.22 | +46 | 0 / +1 | 0.91x | -6.6 | -0.22 / -0.12 | -2.1 | -0.7 | **-2.0** | -2.0 (T5) | -1.0 | -2.2 | -2.6 | -1.7 | -0.8 | -3.3 to -2.5: better | 4 of 5 | ONLY FEELS SAFE |
| S_p5_H1R_G3R_TN | 5% stop, sell half at +1R, rest at 3R, else after N days | 4.6 | -0.28 | -5.1 | 1.91 | -2.0 | -0.21 | +46 | +1 / +1 | 0.88x | -5.8 | -0.21 / -0.10 | -2.0 | -0.6 | **-1.8** | -1.8 (T5) | -0.9 | -2.0 | -2.4 | -1.5 | -0.8 | -3.1 to -2.3: better | 4 of 5 | ONLY FEELS SAFE |
| TR_p5_TN | 5% trailing stop, else sell after N days | 4.4 | -0.29 | -4.8 | 2.01 | -4.9 | -0.21 | +56 | +1 / +3 | 0.79x | -4.1 | -0.19 / -0.10 | -1.7 | -0.5 | **-1.6** | -1.6 (T5) | -0.9 | -1.7 | -2.2 | -1.6 | -0.7 | -2.5 to -2.0: better | 5 of 5 | ONLY FEELS SAFE |
| TR_p5_T250 | 5% trailing stop, no time exit | 27.2 | +0.23 | -9.1 | 0.32 | -14.0 | +0.01 | +56 | +7 / +30 | 1.74x | -4.8 | -0.35 / +0.08 | -1.4 | +0.3 | **-0.8** | -0.0 (T20) | -0.0 | -1.2 | -0.6 | -0.8 | -0.1 | -1.1 to +0.8: worse | 3 of 5 | ONLY FEELS SAFE |
| TR_p10_TN | 10% trailing stop, else sell after N days | 4.9 | -0.15 | -2.8 | 1.80 | -0.9 | -0.13 | +46 | 0 / 0 | 0.82x | +0.0 | -0.06 / -0.08 | -0.9 | -0.7 | **-1.2** | -1.2 (T5) | -0.6 | -1.2 | -1.5 | -1.2 | -0.6 | -2.9 to -1.8: better | 4 of 5 | ONLY FEELS SAFE |
| TR_p10_T250 | 10% trailing stop, no time exit | 80.5 | +2.51 | -8.3 | 0.11 | -10.1 | +0.51 | +46 | +16 / +84 | 6.87x | -6.4 | -0.28 / +0.06 | -0.9 | +0.2 | **-0.5** | +0.1 (T60) | +0.2 | -0.7 | -0.1 | -0.5 | +0.2 | +0.0 to +1.5: worse | 0 of 5 | ONLY FEELS SAFE |
| TR_p15_TN | 15% trailing stop, else sell after N days | 4.9 | -0.10 | -2.0 | 1.77 | -0.3 | -0.09 | +46 | 0 / 0 | 0.95x | -0.9 | -0.02 / -0.08 | -0.5 | -1.0 | **-1.1** | -1.1 (T5) | -1.0 | -1.0 | -1.3 | -1.1 | -0.4 | -3.1 to -0.4: same | 4 of 5 | ONLY FEELS SAFE |
| TR_p15_T250 | 15% trailing stop, no time exit | 130.8 | +5.31 | -7.7 | 0.07 | -4.3 | +0.94 | +46 | +24 / +72 | 13.07x | -7.4 | -0.22 / +0.10 | -0.7 | +0.3 | **-0.3** | -0.0 (T120) | +0.3 | -0.4 | +0.2 | -0.3 | +0.5 | -0.0 to +1.4: worse | 0 of 5 | ONLY FEELS SAFE |
| TR_a2_TN | 2-ATR trailing stop, else sell after N days | 4.6 | -0.17 | -2.6 | 1.90 | -2.7 | -0.15 | +39 | +1 / +1 | 0.97x | -2.7 | -0.05 / -0.12 | -1.0 | -1.3 | **-1.6** | -1.6 (T5) | -0.7 | -1.9 | -2.0 | -1.6 | -0.9 | -3.0 to -1.9: same | 4 of 5 | ONLY FEELS SAFE |
| TR_a2_T250 | 2-ATR trailing stop, no time exit | 14.4 | +0.03 | -7.8 | 0.61 | -15.0 | -0.14 | +29 | +6 / +17 | 3.27x | -16.3 | -0.40 / -0.22 | -1.7 | -1.0 | **-1.9** | -1.7 (T20) | -1.5 | -1.9 | -1.6 | -1.9 | -1.1 | -0.6 to +0.7: worse | 3 of 5 | ONLY FEELS SAFE |
| TR_a3_TN | 3-ATR trailing stop, else sell after N days | 4.9 | -0.10 | -1.7 | 1.80 | -0.5 | -0.09 | +40 | 0 / +1 | 0.99x | -1.2 | -0.02 / -0.08 | -0.6 | -1.3 | **-1.4** | -1.4 (T5) | -1.5 | -1.3 | -1.6 | -1.4 | -0.7 | -3.8 to -2.3: better | 4 of 5 | ONLY FEELS SAFE |
| TR_a3_T250 | 3-ATR trailing stop, no time exit | 28.2 | +0.66 | -7.7 | 0.31 | -13.4 | -0.00 | +25 | +10 / +17 | 6.23x | -16.9 | -0.41 / -0.17 | -1.5 | -0.7 | **-1.5** | -1.3 (T20) | -1.5 | -1.5 | -1.2 | -1.5 | -0.8 | -0.0 to +1.1: worse | 1 of 5 | ONLY FEELS SAFE |
| TR_a4_TN | 4-ATR trailing stop, else sell after N days | 4.9 | -0.06 | -1.2 | 1.77 | -0.2 | -0.06 | +24 | 0 / 0 | 1.00x | -0.6 | -0.02 / -0.06 | -0.9 | -1.3 | **-1.5** | -1.5 (T5) | -1.1 | -1.6 | -1.7 | -1.5 | -0.3 | -3.1 to -1.1: same | 4 of 5 | ONLY FEELS SAFE |
| TR_a4_T250 | 4-ATR trailing stop, no time exit | 47.4 | +1.89 | -6.9 | 0.19 | -10.7 | +0.28 | +21 | +14 / +26 | 9.32x | -13.9 | -0.26 / -0.09 | -0.9 | -0.3 | **-0.9** | -0.5 (T60) | -0.9 | -0.8 | -0.4 | -0.9 | -0.1 | +0.2 to +1.3: worse | 0 of 5 | ONLY FEELS SAFE |
| TR_c2_TN | chandelier 2 ATR, else sell after N days | 4.4 | -0.20 | -2.9 | 1.98 | -4.8 | -0.17 | +39 | +2 / +1 | 0.96x | -3.9 | -0.09 / -0.10 | -1.3 | -1.0 | **-1.6** | -1.6 (T5) | -0.6 | -1.9 | -2.1 | -1.6 | -1.1 | -2.9 to -2.3: better | 4 of 5 | ONLY FEELS SAFE |
| TR_c2_T250 | chandelier 2 ATR, no time exit | 10.5 | -0.12 | -7.6 | 0.83 | -14.6 | -0.18 | +31 | +4 / +10 | 2.35x | -14.2 | -0.37 / -0.23 | -1.8 | -1.1 | **-2.0** | -1.1 (T10) | -1.6 | -2.1 | -1.9 | -2.0 | -1.5 | -1.2 to +0.6: worse | 3 of 5 | ONLY FEELS SAFE |
| TR_c3_TN | chandelier 3 ATR, else sell after N days | 4.8 | -0.13 | -2.2 | 1.82 | -1.0 | -0.12 | +43 | 0 / +1 | 0.99x | -1.9 | -0.02 / -0.11 | -0.6 | -1.4 | **-1.4** | -1.4 (T5) | -1.3 | -1.4 | -1.7 | -1.4 | -0.7 | -3.3 to -2.2: better | 2 of 5 | ONLY FEELS SAFE |
| TR_c3_T250 | chandelier 3 ATR, no time exit | 21.7 | +0.40 | -7.6 | 0.40 | -13.6 | -0.04 | +30 | +8 / +17 | 4.91x | -17.3 | -0.42 / -0.14 | -1.6 | -0.6 | **-1.5** | -1.3 (T20) | -1.3 | -1.6 | -1.2 | -1.5 | -0.8 | -0.3 to +1.3: worse | 2 of 5 | ONLY FEELS SAFE |
| TR_c4_TN | chandelier 4 ATR, else sell after N days | 4.9 | -0.08 | -1.5 | 1.78 | -0.3 | -0.08 | +26 | 0 / 0 | 0.99x | -0.9 | -0.02 / -0.07 | -1.0 | -1.2 | **-1.6** | -1.6 (T5) | -1.2 | -1.7 | -1.8 | -1.6 | -0.7 | -3.3 to -1.3: same | 4 of 5 | ONLY FEELS SAFE |
| TR_c4_T250 | chandelier 4 ATR, no time exit | 37.5 | +1.25 | -7.3 | 0.24 | -11.6 | +0.15 | +19 | +11 / +22 | 7.81x | -16.0 | -0.35 / -0.10 | -1.2 | -0.4 | **-1.1** | -1.1 (T60) | -0.9 | -1.1 | -0.7 | -1.1 | -0.4 | +0.2 to +1.6: worse | 0 of 5 | ONLY FEELS SAFE |
| MA5_below | sell after a close below the 5-day average (once price has closed above it) | 6.6 | -0.02 | -3.2 | 1.33 | -4.9 | +0.00 | +8 | +1 / +1 | 1.46x | -2.6 | -0.19 / -0.15 | -1.3 | -1.0 | **-1.6** | -1.6 (T5) | -1.9 | -1.4 | -1.4 | -1.6 | -1.0 | -0.8 to +1.8: worse | 2 of 5 | ONLY FEELS SAFE |
| MA10_below | sell after a close below the 10-day average (once price has closed above it) | 10.1 | +0.23 | -4.0 | 0.86 | -5.3 | +0.13 | +6 | +2 / +6 | 2.09x | -4.5 | -0.25 / -0.07 | -1.3 | -0.4 | **-1.2** | +0.3 (T10) | -0.8 | -1.2 | -0.8 | -1.2 | -0.5 | -0.1 to +1.6: worse | 0 of 5 | ONLY FEELS SAFE |
| MA20_below | sell after a close below the 20-day average (once price has closed above it) | 16.7 | +0.65 | -4.7 | 0.53 | -4.2 | +0.31 | -2 | +3 / +5 | 3.38x | -5.5 | -0.31 / -0.05 | -1.3 | -0.3 | **-1.1** | -0.6 (T20) | -1.0 | -1.1 | -0.7 | -1.1 | -0.3 | +0.3 to +1.6: worse | 5 of 5 | NO REAL DIFFERENCE |
| MA50_below | sell after a close below the 50-day average (once price has closed above it) | 32.7 | +1.47 | -5.9 | 0.27 | -4.2 | +0.49 | -5 | +6 / +10 | 6.47x | -7.9 | -0.12 / -0.20 | -0.4 | -0.9 | **-1.0** | -0.4 (T20) | -2.0 | -0.5 | -0.5 | -1.0 | -0.1 | +0.4 to +2.0: worse | 5 of 5 | NO REAL DIFFERENCE |
| MA5_above | sell after the first close above the 5-day average, at most 20 days | 3.1 | -0.06 | +5.4 | 2.81 | +8.3 | +0.17 | +12 | -2 / -6 | 1.22x | -4.0 | -0.14 / +0.01 | -0.7 | +0.1 | **-0.5** | -0.1 (T3) | -0.4 | -0.4 | -0.5 | -0.5 | +0.6 | -2.9 to -0.4: better | 0 of 5 | ONLY FEELS SAFE |


### T7. TREND entries (55-day high above the 200-day average): every design, as a difference from "same entry, sell after 60 days, no stop"

Base row shows the base's own values; every other row shows design minus base (win rate and Sharpe in points). Full dev period unless marked. "Cost per day held" is the cost itself, not a difference. Trades: 9333. "Worst run" = longest run of losing trades on one chart (median market / worst market). "Worst drop, same stake" = the account's worst drop as a multiple of the base's, with the same money in every trade; "at equal risk" = difference in points after scaling every design to 10% yearly volatility. t columns: equal-risk difference (PLAN.md); "same length" = against the plain time exit with the nearest holding time; "optimistic" = target-before-stop bar rule; "shuffled" = range of t in five shuffled-day worlds and where the real value (same markets) sits.

| Design | In words | Days held | Average trade | Per day held, bp | Cost per day held, bp | Win rate | Won per $1 lost | Worst trade | Worst run | Worst drop, same stake | Worst drop at equal risk | Sharpe disc / conf | t disc | t conf | t pooled | t vs same length | ETF t | Stock t | Double cost t | Optimistic t | One bar late t | Shuffled | Slid-signal runs with the same verdict | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| T3 | sell after 3 days, no stop | 3.0 | -3.23 | -5.5 | 2.97 | -12.0 | -1.05 | +32 | 0 / -1 | 0.18x | -43.0 | -0.99 / -0.78 | -4.2 | -3.1 | **-5.2** |  | -2.7 | -5.2 | -7.2 | -5.2 | -5.7 | -3.4 to -1.7: worse | 1 of 5 | HURTS |
| T5 | sell after 5 days, no stop | 5.0 | -3.18 | -4.3 | 1.78 | -10.8 | -1.00 | +36 | 0 / -1 | 0.27x | -42.8 | -0.90 / -0.52 | -4.4 | -2.3 | **-4.8** |  | -2.4 | -5.1 | -6.2 | -4.8 | -5.1 | -3.4 to -1.3: worse | 0 of 5 | HURTS |
| T10 | sell after 10 days, no stop | 10.0 | -2.93 | -2.4 | 0.89 | -7.9 | -0.86 | +27 | 0 / -1 | 0.39x | -30.8 | -0.51 / -0.29 | -3.2 | -1.6 | **-3.4** |  | -2.0 | -3.5 | -4.4 | -3.4 | -3.6 | -3.2 to -1.0: worse | 4 of 5 | ONLY FEELS SAFE |
| T20 | sell after 20 days, no stop | 20.0 | -2.31 | -0.8 | 0.45 | -4.8 | -0.61 | +22 | -1 / +2 | 0.46x | -9.5 | -0.13 / -0.13 | -1.2 | -1.1 | **-1.7** |  | -2.1 | -1.3 | -2.3 | -1.7 | -1.9 | -1.7 to -0.4: worse | 5 of 5 | ONLY FEELS SAFE |
| **T60** (base) | sell after 60 days, no stop | 59.6 | 3.23% | 5.4 | 0.15 | 62.3% | 2.05 | -70% | 5 / 12 | 1.00x (-41.0%) | -24.0% | 0.86 / 0.67 |  |  |  |  |  |  |  |  |  |  |  | BASE |
| T120 | sell after 120 days, no stop | 118.4 | +3.68 | +0.4 | 0.08 | +4.2 | +0.72 | -18 | +1 / +1 | 1.84x | +2.8 | +0.03 / +0.05 | +0.4 | +0.7 | **+0.8** |  | -0.5 | +1.3 | +1.0 | +0.8 | +0.6 | -0.7 to +1.4: same | 5 of 5 | NO REAL DIFFERENCE |
| T250 | sell after 250 days, no stop | 242.4 | +12.06 | +0.9 | 0.04 | +9.1 | +2.18 | -23 | +1 / +1 | 4.52x | +1.3 | +0.09 / -0.01 | +0.9 | -0.1 | **+0.6** |  | -0.8 | +1.0 | +0.8 | +0.6 | +0.4 | -0.3 to +1.2: same | 5 of 5 | NO REAL DIFFERENCE |
| S_p2_T3 | 2% stop, else sell after 3 days | 2.6 | -3.27 | -7.1 | 3.43 | -17.5 | -1.10 | +57 | +1 / +12 | 0.19x | -63.8 | -1.21 / -0.95 | -4.9 | -3.5 | **-5.9** | -1.9 (T3) | -3.4 | -5.8 | -8.3 | -5.9 | -8.7 | -3.5 to -2.1: worse | 3 of 5 | HURTS |
| S_p2_T5 | 2% stop, else sell after 5 days | 3.9 | -3.24 | -5.7 | 2.30 | -20.0 | -1.06 | +54 | +1 / +12 | 0.19x | -44.1 | -1.11 / -0.69 | -4.9 | -2.7 | **-5.4** | -0.1 (T3) | -3.0 | -5.6 | -7.3 | -5.4 | -7.3 | -4.1 to -1.8: worse | 2 of 5 | HURTS |
| S_p2_T10 | 2% stop, else sell after 10 days | 6.4 | -3.17 | -4.5 | 1.39 | -24.8 | -1.00 | +54 | +3 / +12 | 0.20x | -24.8 | -0.94 / -0.50 | -4.4 | -2.1 | **-4.7** | -0.1 (T5) | -2.5 | -4.9 | -6.0 | -4.7 | -6.1 | -3.6 to -1.5: worse | 2 of 5 | HURTS |
| S_p2_T20 | 2% stop, else sell after 20 days | 10.3 | -2.95 | -2.8 | 0.86 | -30.6 | -0.86 | +54 | +5 / +22 | 0.27x | -18.0 | -0.60 / -0.21 | -3.4 | -1.0 | **-3.1** | -0.0 (T10) | -1.8 | -3.2 | -4.1 | -3.1 | -4.8 | -3.1 to -1.5: same | 5 of 5 | ONLY FEELS SAFE |
| S_p2_T60 | 2% stop, else sell after 60 days | 21.1 | -2.56 | -2.2 | 0.42 | -40.6 | -0.65 | +54 | +10 / +22 | 0.39x | -5.2 | -0.33 / -0.27 | -2.6 | -1.8 | **-3.1** | -1.8 (T20) | -2.1 | -3.1 | -3.6 | -3.1 | -3.9 | -3.1 to -1.3: same | 5 of 5 | ONLY FEELS SAFE |
| S_p5_T3 | 5% stop, else sell after 3 days | 2.9 | -3.26 | -6.5 | 3.03 | -12.4 | -1.08 | +50 | 0 / +2 | 0.20x | -55.5 | -1.14 / -0.87 | -5.0 | -3.3 | **-5.8** | -2.5 (T3) | -2.9 | -5.9 | -7.9 | -5.8 | -6.6 | -3.8 to -1.7: worse | 2 of 5 | HURTS |
| S_p5_T5 | 5% stop, else sell after 5 days | 4.8 | -3.22 | -5.2 | 1.87 | -11.8 | -1.04 | +50 | 0 / 0 | 0.26x | -45.7 | -1.05 / -0.63 | -4.9 | -2.7 | **-5.4** | -2.3 (T5) | -2.7 | -5.8 | -6.9 | -5.4 | -5.9 | -4.5 to -1.4: worse | 2 of 5 | HURTS |
| S_p5_T10 | 5% stop, else sell after 10 days | 8.9 | -3.10 | -4.0 | 1.00 | -11.2 | -0.97 | +50 | 0 / +1 | 0.35x | -35.4 | -0.85 / -0.45 | -4.7 | -2.2 | **-4.8** | -3.9 (T10) | -2.3 | -5.1 | -5.9 | -4.8 | -4.9 | -3.8 to -0.8: worse | 2 of 5 | HURTS |
| S_p5_T20 | 5% stop, else sell after 20 days | 16.0 | -2.77 | -2.5 | 0.56 | -12.5 | -0.83 | +50 | 0 / +4 | 0.48x | -24.0 | -0.53 / -0.22 | -3.6 | -1.4 | **-3.6** | -3.7 (T20) | -2.4 | -3.4 | -4.2 | -3.6 | -3.6 | -2.5 to -0.7: worse | 0 of 5 | HURTS |
| S_p5_T60 | 5% stop, else sell after 60 days | 37.2 | -1.85 | -1.7 | 0.24 | -21.0 | -0.57 | +50 | +3 / +9 | 0.70x | -4.9 | -0.22 / -0.25 | -2.3 | -2.2 | **-3.2** | -3.2 (T60) | -2.0 | -3.1 | -3.4 | -3.2 | -3.3 | -3.3 to -0.7: same | 5 of 5 | ONLY FEELS SAFE |
| S_p8_T3 | 8% stop, else sell after 3 days | 3.0 | -3.25 | -6.0 | 2.98 | -12.1 | -1.07 | +50 | 0 / +2 | 0.20x | -51.3 | -1.06 / -0.84 | -4.5 | -3.2 | **-5.5** | -2.2 (T3) | -2.8 | -5.6 | -7.5 | -5.5 | -6.1 | -3.7 to -1.8: worse | 2 of 5 | HURTS |
| S_p8_T5 | 8% stop, else sell after 5 days | 4.9 | -3.20 | -4.8 | 1.81 | -11.0 | -1.02 | +50 | 0 / -1 | 0.28x | -47.5 | -0.97 / -0.58 | -4.6 | -2.6 | **-5.1** | -1.7 (T5) | -2.6 | -5.5 | -6.7 | -5.1 | -5.5 | -4.0 to -1.2: worse | 2 of 5 | HURTS |
| S_p8_T10 | 8% stop, else sell after 10 days | 9.6 | -3.03 | -3.3 | 0.93 | -8.7 | -0.93 | +49 | 0 / -1 | 0.42x | -38.7 | -0.71 / -0.38 | -4.1 | -2.0 | **-4.3** | -3.4 (T10) | -2.1 | -4.6 | -5.3 | -4.3 | -4.8 | -3.3 to -1.1: worse | 2 of 5 | HURTS |
| S_p8_T20 | 8% stop, else sell after 20 days | 18.2 | -2.59 | -1.9 | 0.49 | -7.2 | -0.76 | +45 | -1 / +2 | 0.56x | -22.8 | -0.38 / -0.19 | -2.9 | -1.3 | **-3.0** | -3.0 (T20) | -2.2 | -2.7 | -3.6 | -3.0 | -3.3 | -2.5 to -0.5: worse | 5 of 5 | ONLY FEELS SAFE |
| S_p8_T60 | 8% stop, else sell after 60 days | 46.3 | -1.23 | -1.1 | 0.19 | -10.2 | -0.44 | +45 | +1 / +4 | 0.85x | -3.5 | -0.16 / -0.14 | -2.0 | -1.6 | **-2.5** | -2.5 (T60) | -2.3 | -2.3 | -2.7 | -2.5 | -2.9 | -2.7 to -0.8: same | 5 of 5 | ONLY FEELS SAFE |
| S_p10_T3 | 10% stop, else sell after 3 days | 3.0 | -3.25 | -5.9 | 2.98 | -12.0 | -1.06 | +50 | 0 / -1 | 0.19x | -46.5 | -1.05 / -0.82 | -4.5 | -3.2 | **-5.5** | -2.1 (T3) | -2.8 | -5.5 | -7.5 | -5.5 | -5.8 | -3.5 to -1.9: worse | 1 of 5 | HURTS |
| S_p10_T5 | 10% stop, else sell after 5 days | 5.0 | -3.20 | -4.7 | 1.79 | -10.9 | -1.02 | +50 | 0 / -1 | 0.28x | -45.7 | -0.97 / -0.56 | -4.7 | -2.6 | **-5.1** | -1.8 (T5) | -2.5 | -5.5 | -6.6 | -5.1 | -5.2 | -3.6 to -1.2: worse | 1 of 5 | HURTS |
| S_p10_T10 | 10% stop, else sell after 10 days | 9.8 | -3.03 | -3.4 | 0.91 | -8.3 | -0.93 | +49 | 0 / -1 | 0.44x | -39.8 | -0.72 / -0.38 | -4.3 | -2.0 | **-4.5** | -4.1 (T10) | -2.1 | -4.7 | -5.5 | -4.5 | -4.5 | -3.0 to -1.2: worse | 1 of 5 | HURTS |
| S_p10_T20 | 10% stop, else sell after 20 days | 18.8 | -2.54 | -1.8 | 0.47 | -6.1 | -0.74 | +45 | -1 / +2 | 0.56x | -21.1 | -0.36 / -0.19 | -2.9 | -1.4 | **-3.0** | -3.5 (T20) | -2.2 | -2.8 | -3.6 | -3.0 | -3.2 | -2.1 to -0.7: worse | 5 of 5 | ONLY FEELS SAFE |
| S_p10_T60 | 10% stop, else sell after 60 days | 49.8 | -0.96 | -0.9 | 0.18 | -6.4 | -0.38 | +45 | +1 / +2 | 0.93x | -3.6 | -0.12 / -0.11 | -1.8 | -1.5 | **-2.3** | -2.3 (T60) | -2.2 | -2.1 | -2.4 | -2.3 | -2.2 | -2.4 to -1.2: same | 5 of 5 | ONLY FEELS SAFE |
| S_p15_T3 | 15% stop, else sell after 3 days | 3.0 | -3.23 | -5.6 | 2.97 | -12.0 | -1.05 | +50 | 0 / -1 | 0.18x | -42.8 | -1.00 / -0.78 | -4.3 | -3.1 | **-5.2** | -0.0 (T3) | -2.7 | -5.3 | -7.2 | -5.2 | -5.8 | -3.6 to -1.7: worse | 1 of 5 | HURTS |
| S_p15_T5 | 15% stop, else sell after 5 days | 5.0 | -3.18 | -4.4 | 1.79 | -10.8 | -1.01 | +50 | 0 / -1 | 0.26x | -41.9 | -0.93 / -0.51 | -4.5 | -2.3 | **-4.8** | -0.6 (T5) | -2.4 | -5.2 | -6.3 | -4.8 | -5.2 | -3.4 to -1.3: worse | 0 of 5 | HURTS |
| S_p15_T10 | 15% stop, else sell after 10 days | 9.9 | -2.98 | -2.9 | 0.90 | -8.0 | -0.90 | +49 | 0 / -1 | 0.43x | -36.4 | -0.63 / -0.33 | -3.8 | -1.8 | **-4.0** | -3.4 (T10) | -2.1 | -4.1 | -5.0 | -4.0 | -4.2 | -3.1 to -1.2: worse | 1 of 5 | HURTS |
| S_p15_T20 | 15% stop, else sell after 20 days | 19.6 | -2.43 | -1.3 | 0.46 | -5.1 | -0.68 | +45 | -1 / +2 | 0.53x | -16.0 | -0.24 / -0.17 | -2.2 | -1.4 | **-2.5** | -3.0 (T20) | -2.2 | -2.2 | -3.1 | -2.5 | -2.8 | -1.8 to -0.7: worse | 5 of 5 | ONLY FEELS SAFE |
| S_p15_T60 | 15% stop, else sell after 60 days | 55.1 | -0.51 | -0.5 | 0.16 | -2.0 | -0.24 | +29 | 0 / +2 | 1.01x | -3.0 | -0.08 / -0.05 | -1.9 | -0.9 | **-2.0** | -2.0 (T60) | -1.7 | -1.6 | -2.1 | -2.0 | -1.9 | -2.0 to -1.2: worse | 5 of 5 | ONLY FEELS SAFE |
| S_a1_T3 | 1-ATR stop, else sell after 3 days | 2.6 | -3.29 | -7.8 | 3.40 | -16.1 | -1.11 | +50 | +1 / +2 | 0.25x | -82.2 | -1.33 / -0.98 | -5.4 | -3.5 | **-6.3** | -3.4 (T3) | -3.2 | -6.4 | -8.5 | -6.3 | -8.0 | -3.6 to -2.1: worse | 4 of 5 | HURTS |
| S_a1_T5 | 1-ATR stop, else sell after 5 days | 3.9 | -3.27 | -6.5 | 2.31 | -19.7 | -1.08 | +50 | +2 / +1 | 0.27x | -61.2 | -1.25 / -0.77 | -5.5 | -3.0 | **-6.0** | -1.1 (T3) | -2.8 | -6.4 | -7.7 | -6.0 | -7.3 | -4.6 to -1.7: worse | 3 of 5 | HURTS |
| S_a1_T10 | 1-ATR stop, else sell after 10 days | 6.2 | -3.24 | -5.5 | 1.44 | -26.2 | -1.05 | +50 | +3 / +8 | 0.32x | -45.6 | -1.15 / -0.62 | -5.6 | -2.5 | **-5.8** | -1.6 (T5) | -2.8 | -6.2 | -7.0 | -5.8 | -6.2 | -4.0 to -1.2: worse | 3 of 5 | HURTS |
| S_a1_T20 | 1-ATR stop, else sell after 20 days | 9.7 | -3.01 | -3.2 | 0.92 | -33.0 | -0.91 | +50 | +4 / +11 | 0.35x | -27.1 | -0.76 / -0.28 | -4.5 | -1.4 | **-4.2** | -1.2 (T10) | -2.3 | -4.2 | -5.1 | -4.2 | -4.8 | -3.3 to -1.2: worse | 3 of 5 | HURTS |
| S_a1_T60 | 1-ATR stop, else sell after 60 days | 18.9 | -2.59 | -2.0 | 0.47 | -43.4 | -0.70 | +50 | +9 / +18 | 0.53x | -13.1 | -0.41 / -0.28 | -3.6 | -2.0 | **-4.0** | -2.5 (T20) | -2.3 | -4.0 | -4.5 | -4.0 | -4.2 | -3.4 to -1.4: same | 1 of 5 | HURTS |
| S_a2_T3 | 2-ATR stop, else sell after 3 days | 2.9 | -3.26 | -6.3 | 3.03 | -12.2 | -1.08 | +50 | 0 / -1 | 0.21x | -53.3 | -1.10 / -0.86 | -4.6 | -3.3 | **-5.6** | -2.5 (T3) | -3.0 | -5.7 | -7.6 | -5.6 | -6.1 | -3.7 to -1.8: worse | 2 of 5 | HURTS |
| S_a2_T5 | 2-ATR stop, else sell after 5 days | 4.7 | -3.20 | -4.9 | 1.89 | -11.6 | -1.03 | +50 | 0 / -1 | 0.27x | -45.8 | -0.95 / -0.61 | -4.4 | -2.6 | **-4.9** | -1.5 (T5) | -2.6 | -5.3 | -6.4 | -4.9 | -5.7 | -4.2 to -1.3: worse | 2 of 5 | HURTS |
| S_a2_T10 | 2-ATR stop, else sell after 10 days | 8.5 | -3.11 | -4.0 | 1.05 | -12.2 | -0.97 | +50 | 0 / -1 | 0.39x | -38.6 | -0.79 / -0.49 | -4.2 | -2.3 | **-4.6** | -4.1 (T10) | -3.0 | -4.7 | -5.6 | -4.6 | -5.1 | -3.5 to -1.1: worse | 2 of 5 | HURTS |
| S_a2_T20 | 2-ATR stop, else sell after 20 days | 14.6 | -2.74 | -2.0 | 0.61 | -16.1 | -0.82 | +50 | 0 / +4 | 0.47x | -21.9 | -0.45 / -0.20 | -3.1 | -1.2 | **-3.0** | -3.2 (T20) | -3.0 | -2.7 | -3.7 | -3.0 | -3.4 | -2.5 to -0.9: worse | 3 of 5 | ONLY FEELS SAFE |
| S_a2_T60 | 2-ATR stop, else sell after 60 days | 31.4 | -1.89 | -1.2 | 0.29 | -28.8 | -0.58 | +50 | +3 / +8 | 0.68x | -4.3 | -0.21 / -0.25 | -2.3 | -2.2 | **-3.2** | -1.4 (T20) | -2.9 | -3.0 | -3.5 | -3.2 | -3.3 | -3.4 to -1.2: same | 4 of 5 | ONLY FEELS SAFE |
| S_a3_T3 | 3-ATR stop, else sell after 3 days | 3.0 | -3.24 | -5.7 | 2.98 | -12.0 | -1.06 | +43 | 0 / -1 | 0.18x | -42.5 | -1.01 / -0.78 | -4.3 | -3.1 | **-5.3** | -0.6 (T3) | -3.0 | -5.2 | -7.3 | -5.3 | -5.8 | -3.7 to -2.0: worse | 1 of 5 | HURTS |
| S_a3_T5 | 3-ATR stop, else sell after 5 days | 4.9 | -3.20 | -4.7 | 1.81 | -11.0 | -1.02 | +43 | 0 / -1 | 0.27x | -44.4 | -0.98 / -0.55 | -4.7 | -2.4 | **-5.0** | -1.9 (T5) | -2.7 | -5.3 | -6.5 | -5.0 | -5.3 | -3.9 to -1.4: worse | 1 of 5 | HURTS |
| S_a3_T10 | 3-ATR stop, else sell after 10 days | 9.4 | -3.05 | -3.5 | 0.95 | -8.9 | -0.94 | +43 | 0 / -1 | 0.40x | -34.8 | -0.73 / -0.43 | -4.3 | -2.2 | **-4.6** | -4.6 (T10) | -2.5 | -4.8 | -5.6 | -4.6 | -4.5 | -3.2 to -1.3: worse | 1 of 5 | HURTS |
| S_a3_T20 | 3-ATR stop, else sell after 20 days | 17.1 | -2.59 | -1.7 | 0.52 | -8.7 | -0.76 | +43 | -1 / +4 | 0.49x | -17.7 | -0.35 / -0.19 | -2.8 | -1.2 | **-2.8** | -3.3 (T20) | -2.5 | -2.5 | -3.5 | -2.8 | -2.9 | -2.6 to -0.8: worse | 5 of 5 | ONLY FEELS SAFE |
| S_a3_T60 | 3-ATR stop, else sell after 60 days | 39.9 | -1.51 | -1.1 | 0.23 | -18.3 | -0.54 | +29 | +2 / +1 | 0.86x | -4.8 | -0.20 / -0.24 | -2.8 | -2.4 | **-3.7** | -3.7 (T60) | -3.4 | -3.3 | -3.8 | -3.7 | -3.3 | -3.0 to -1.2: same | 0 of 5 | HURTS |
| S_a4_T3 | 4-ATR stop, else sell after 3 days | 3.0 | -3.23 | -5.5 | 2.97 | -12.0 | -1.05 | +37 | 0 / -1 | 0.18x | -42.4 | -1.00 / -0.77 | -4.2 | -3.1 | **-5.2** | -0.1 (T3) | -2.8 | -5.2 | -7.2 | -5.2 | -5.8 | -3.5 to -1.8: worse | 1 of 5 | HURTS |
| S_a4_T5 | 4-ATR stop, else sell after 5 days | 5.0 | -3.19 | -4.5 | 1.79 | -10.9 | -1.01 | +33 | 0 / -1 | 0.28x | -45.1 | -0.94 / -0.53 | -4.5 | -2.4 | **-4.9** | -1.7 (T5) | -2.5 | -5.2 | -6.3 | -4.9 | -5.2 | -3.6 to -1.4: worse | 0 of 5 | HURTS |
| S_a4_T10 | 4-ATR stop, else sell after 10 days | 9.8 | -3.01 | -3.1 | 0.91 | -8.1 | -0.91 | +33 | 0 / -1 | 0.42x | -35.4 | -0.68 / -0.35 | -4.1 | -1.8 | **-4.2** | -3.9 (T10) | -2.3 | -4.4 | -5.2 | -4.2 | -4.3 | -3.1 to -1.2: worse | 1 of 5 | HURTS |
| S_a4_T20 | 4-ATR stop, else sell after 20 days | 18.5 | -2.48 | -1.4 | 0.48 | -5.9 | -0.71 | +33 | -1 / +2 | 0.49x | -14.5 | -0.29 / -0.16 | -2.5 | -1.2 | **-2.6** | -2.9 (T20) | -2.3 | -2.3 | -3.2 | -2.6 | -3.0 | -2.1 to -0.8: worse | 5 of 5 | ONLY FEELS SAFE |
| S_a4_T60 | 4-ATR stop, else sell after 60 days | 46.2 | -1.08 | -0.8 | 0.19 | -10.5 | -0.44 | +29 | +1 / 0 | 0.96x | -4.4 | -0.16 / -0.16 | -2.7 | -1.9 | **-3.2** | -3.2 (T60) | -2.8 | -2.9 | -3.4 | -3.2 | -3.0 | -2.5 to -1.0: same | 5 of 5 | ONLY FEELS SAFE |
| G1R_TN | target at 1R (R = 2 ATR), no stop, else sell after N days | 26.2 | -1.95 | -0.5 | 0.34 | +17.6 | -0.40 | 0 | -2 / -5 | 0.57x | -10.8 | -0.04 / +0.01 | -0.4 | +0.1 | **-0.2** | +1.1 (T20) | +0.0 | -0.3 | -0.7 | -0.2 | -0.4 | -0.3 to +0.5: worse | 5 of 5 | ONLY FEELS SAFE |
| G2R_TN | target at 2R (R = 2 ATR), no stop, else sell after N days | 42.0 | -1.14 | -0.4 | 0.21 | +5.8 | -0.30 | 0 | -1 / -3 | 0.84x | -7.9 | -0.02 / +0.01 | -0.2 | +0.1 | **-0.1** | -0.1 (T60) | +1.2 | -0.5 | -0.4 | -0.1 | +0.1 | -0.1 to +1.0: worse | 4 of 5 | ONLY FEELS SAFE |
| G3R_TN | target at 3R (R = 2 ATR), no stop, else sell after N days | 50.7 | -0.60 | -0.2 | 0.18 | +1.6 | -0.18 | 0 | 0 / 0 | 0.92x | -4.1 | +0.01 / +0.02 | +0.1 | +0.7 | **+0.5** | +0.5 (T60) | +1.8 | -0.0 | +0.4 | +0.5 | +0.6 | +0.0 to +1.2: worse | 5 of 5 | NO REAL DIFFERENCE |
| S_a1_G1R_TN | 1-ATR stop, target at 1R, else sell after N days | 3.3 | -3.30 | -7.7 | 2.73 | -10.8 | -1.11 | +50 | 0 / +1 | 0.33x | -123.8 | -1.63 / -0.86 | -6.3 | -3.2 | **-6.8** | -2.6 (T3) | -3.4 | -6.8 | -9.0 | -6.4 | -7.4 | -5.5 to -3.6: same | 5 of 5 | HURTS |
| S_a1_G1R_T250 | 1-ATR stop, target at 1R, no time exit | 3.3 | -3.30 | -7.7 | 2.73 | -10.8 | -1.11 | +50 | 0 / +1 | 0.33x | -123.8 | -1.63 / -0.86 | -6.3 | -3.2 | **-6.8** | -2.6 (T3) | -3.4 | -6.8 | -9.0 | -6.4 | -7.4 | -5.5 to -3.6: same | 5 of 5 | HURTS |
| S_a1_G2R_TN | 1-ATR stop, target at 2R, else sell after N days | 5.8 | -3.19 | -4.7 | 1.54 | -25.5 | -1.02 | +50 | +3 / +8 | 0.28x | -50.1 | -1.06 / -0.45 | -4.9 | -1.9 | **-4.8** | -0.4 (T5) | -2.6 | -4.9 | -6.3 | -4.7 | -5.7 | -4.5 to -1.5: same | 3 of 5 | HURTS |
| S_a1_G2R_T250 | 1-ATR stop, target at 2R, no time exit | 5.8 | -3.19 | -4.7 | 1.54 | -25.5 | -1.02 | +50 | +3 / +8 | 0.28x | -50.1 | -1.06 / -0.45 | -4.9 | -1.9 | **-4.8** | -0.4 (T5) | -2.6 | -5.0 | -6.3 | -4.8 | -5.7 | -4.5 to -1.5: same | 3 of 5 | HURTS |
| S_a1_G3R_TN | 1-ATR stop, target at 3R, else sell after N days | 8.2 | -3.11 | -3.9 | 1.08 | -33.3 | -0.97 | +50 | +4 / +8 | 0.32x | -37.8 | -0.83 / -0.39 | -4.3 | -1.9 | **-4.4** | -2.0 (T10) | -2.2 | -4.6 | -5.5 | -4.4 | -4.9 | -4.5 to -1.1: same | 3 of 5 | HURTS |
| S_a1_G3R_T250 | 1-ATR stop, target at 3R, no time exit | 8.3 | -3.11 | -4.0 | 1.08 | -33.4 | -0.98 | +50 | +4 / +8 | 0.32x | -38.0 | -0.84 / -0.40 | -4.4 | -1.9 | **-4.4** | -2.1 (T10) | -2.2 | -4.6 | -5.6 | -4.4 | -4.9 | -4.5 to -1.1: same | 3 of 5 | HURTS |
| S_a2_G1R_TN | 2-ATR stop, target at 1R, else sell after N days | 10.2 | -2.94 | -2.6 | 0.87 | -7.5 | -0.90 | +50 | 0 / 0 | 0.42x | -40.6 | -0.52 / -0.25 | -2.8 | -1.3 | **-2.9** | +0.2 (T10) | -2.8 | -2.6 | -3.9 | -2.9 | -3.5 | -3.9 to -0.8: same | 2 of 5 | ONLY FEELS SAFE |
| S_a2_G1R_T250 | 2-ATR stop, target at 1R, no time exit | 10.2 | -2.94 | -2.6 | 0.87 | -7.5 | -0.90 | +50 | 0 / 0 | 0.42x | -40.7 | -0.51 / -0.25 | -2.8 | -1.3 | **-2.9** | +0.2 (T10) | -2.8 | -2.6 | -3.9 | -2.9 | -3.5 | -3.9 to -0.8: same | 2 of 5 | ONLY FEELS SAFE |
| S_a2_G2R_TN | 2-ATR stop, target at 2R, else sell after N days | 18.7 | -2.63 | -2.2 | 0.48 | -22.0 | -0.82 | +50 | +3 / +3 | 0.59x | -25.4 | -0.42 / -0.23 | -2.9 | -1.6 | **-3.2** | -2.5 (T20) | -2.2 | -3.0 | -3.8 | -3.2 | -3.3 | -3.5 to -0.5: worse | 4 of 5 | ONLY FEELS SAFE |
| S_a2_G2R_T250 | 2-ATR stop, target at 2R, no time exit | 19.6 | -2.60 | -2.2 | 0.46 | -22.7 | -0.81 | +50 | +3 / +6 | 0.69x | -31.1 | -0.44 / -0.19 | -3.2 | -1.3 | **-3.1** | -2.3 (T20) | -2.2 | -2.9 | -3.7 | -3.1 | -3.1 | -3.4 to -0.4: worse | 3 of 5 | ONLY FEELS SAFE |
| S_a2_G3R_TN | 2-ATR stop, target at 3R, else sell after N days | 24.5 | -2.31 | -1.7 | 0.36 | -26.7 | -0.72 | +50 | +3 / +3 | 0.63x | -14.7 | -0.28 / -0.23 | -2.3 | -1.7 | **-2.9** | -1.8 (T20) | -1.7 | -2.9 | -3.3 | -2.9 | -3.2 | -3.1 to -0.8: same | 5 of 5 | ONLY FEELS SAFE |
| S_a2_G3R_T250 | 2-ATR stop, target at 3R, no time exit | 28.2 | -2.15 | -1.6 | 0.32 | -29.6 | -0.68 | +47 | +4 / +9 | 0.78x | -18.4 | -0.32 / -0.13 | -2.9 | -1.1 | **-2.8** | -1.3 (T20) | -1.6 | -2.7 | -3.2 | -2.8 | -3.1 | -3.0 to -0.6: same | 4 of 5 | ONLY FEELS SAFE |
| S_a3_G1R_TN | 3-ATR stop, target at 1R, else sell after N days | 19.9 | -2.61 | -2.3 | 0.45 | -6.5 | -0.83 | +31 | 0 / -3 | 0.68x | -30.2 | -0.42 / -0.26 | -3.1 | -1.8 | **-3.5** | -2.6 (T20) | -2.6 | -3.2 | -4.1 | -3.5 | -3.0 | -2.8 to -0.9: worse | 4 of 5 | ONLY FEELS SAFE |
| S_a3_G1R_T250 | 3-ATR stop, target at 1R, no time exit | 20.8 | -2.55 | -2.2 | 0.43 | -6.1 | -0.81 | +31 | 0 / -3 | 0.73x | -31.8 | -0.41 / -0.21 | -3.1 | -1.5 | **-3.2** | -2.2 (T20) | -2.6 | -2.8 | -3.8 | -3.2 | -2.9 | -2.5 to -0.8: worse | 5 of 5 | ONLY FEELS SAFE |
| S_a3_G2R_TN | 3-ATR stop, target at 2R, else sell after N days | 32.1 | -1.99 | -1.6 | 0.28 | -16.3 | -0.67 | +29 | +1 / +1 | 0.80x | -13.7 | -0.27 / -0.21 | -2.6 | -1.9 | **-3.2** | -1.6 (T20) | -2.0 | -3.1 | -3.5 | -3.2 | -2.8 | -2.5 to -0.4: worse | 5 of 5 | ONLY FEELS SAFE |
| S_a3_G2R_T250 | 3-ATR stop, target at 2R, no time exit | 39.9 | -1.66 | -1.5 | 0.22 | -19.6 | -0.63 | +29 | +3 / +9 | 1.18x | -21.7 | -0.31 / -0.11 | -3.1 | -1.0 | **-2.9** | -2.9 (T60) | -1.9 | -2.7 | -3.1 | -2.9 | -2.4 | -1.8 to -0.6: worse | 5 of 5 | ONLY FEELS SAFE |
| S_a3_G3R_TN | 3-ATR stop, target at 3R, else sell after N days | 37.2 | -1.70 | -1.3 | 0.24 | -17.9 | -0.59 | +29 | +1 / +1 | 0.83x | -8.2 | -0.21 / -0.21 | -2.5 | -2.1 | **-3.2** | -3.2 (T60) | -2.5 | -3.0 | -3.4 | -3.2 | -2.9 | -2.7 to -0.0: worse | 5 of 5 | ONLY FEELS SAFE |
| S_a3_G3R_T250 | 3-ATR stop, target at 3R, no time exit | 57.5 | -0.73 | -1.1 | 0.16 | -25.5 | -0.44 | +29 | +5 / +17 | 1.39x | -12.4 | -0.19 / -0.09 | -2.2 | -0.9 | **-2.2** | -2.2 (T60) | -1.7 | -1.9 | -2.2 | -2.2 | -2.1 | -2.4 to +0.3: worse | 5 of 5 | ONLY FEELS SAFE |
| S_p5_G1R_TN | 5% stop, target at 1R, else sell after N days | 19.0 | -2.75 | -2.9 | 0.47 | -6.1 | -0.83 | +50 | 0 / 0 | 0.38x | -19.1 | -0.38 / -0.26 | -2.1 | -1.7 | **-2.7** | -1.7 (T20) | -1.0 | -2.8 | -3.4 | -2.6 | -2.8 | -4.1 to -1.0: same | 5 of 5 | ONLY FEELS SAFE |
| S_p5_G1R_T250 | 5% stop, target at 1R, no time exit | 23.6 | -2.68 | -3.1 | 0.38 | -6.0 | -0.81 | +50 | 0 / 0 | 0.39x | -17.0 | -0.39 / -0.23 | -2.1 | -1.4 | **-2.5** | -1.5 (T20) | -1.0 | -2.7 | -3.1 | -2.4 | -2.6 | -4.1 to -1.0: same | 5 of 5 | ONLY FEELS SAFE |
| S_p5_G2R_TN | 5% stop, target at 2R, else sell after N days | 28.8 | -2.38 | -2.5 | 0.31 | -16.6 | -0.73 | +50 | +2 / +3 | 0.54x | -12.5 | -0.32 / -0.24 | -2.1 | -1.8 | **-2.7** | -1.6 (T20) | -1.0 | -2.7 | -3.1 | -2.7 | -2.8 | -3.7 to -0.5: same | 4 of 5 | ONLY FEELS SAFE |
| S_p5_G2R_T250 | 5% stop, target at 2R, no time exit | 42.1 | -2.06 | -2.6 | 0.21 | -19.5 | -0.66 | +50 | +3 / +8 | 0.59x | -7.7 | -0.29 / -0.17 | -1.8 | -1.1 | **-2.0** | -2.0 (T60) | -0.3 | -2.3 | -2.3 | -2.0 | -2.1 | -3.6 to -0.6: same | 4 of 5 | ONLY FEELS SAFE |
| S_p5_G3R_TN | 5% stop, target at 3R, else sell after N days | 33.1 | -2.14 | -2.1 | 0.27 | -19.3 | -0.66 | +50 | +2 / +6 | 0.61x | -8.8 | -0.24 / -0.24 | -1.7 | -1.9 | **-2.6** | -1.2 (T20) | -1.3 | -2.6 | -2.9 | -2.6 | -2.9 | -3.0 to -0.3: same | 4 of 5 | ONLY FEELS SAFE |
| S_p5_G3R_T250 | 5% stop, target at 3R, no time exit | 57.1 | -1.37 | -2.2 | 0.16 | -25.1 | -0.48 | +47 | +5 / +14 | 0.68x | -0.7 | -0.14 / -0.15 | -1.0 | -1.0 | **-1.4** | -1.4 (T60) | -0.3 | -1.4 | -1.5 | -1.4 | -1.6 | -3.0 to -0.2: same | 4 of 5 | ONLY FEELS SAFE |
| S_p10_G1R_TN | 10% stop, target at 1R, else sell after N days | 39.1 | -1.78 | -1.7 | 0.23 | -2.1 | -0.58 | +45 | 0 / +1 | 0.82x | -14.6 | -0.20 / -0.09 | -1.6 | -0.9 | **-1.8** | -1.8 (T60) | -0.7 | -1.7 | -2.1 | -1.8 | -1.5 | -2.1 to -0.6: same | 4 of 5 | ONLY FEELS SAFE |
| S_p10_G1R_T250 | 10% stop, target at 1R, no time exit | 65.4 | -0.93 | -1.9 | 0.14 | +0.1 | -0.43 | +40 | 0 / +1 | 1.00x | -8.5 | -0.17 / -0.02 | -1.2 | -0.2 | **-1.0** | -1.0 (T60) | +0.1 | -0.8 | -1.1 | -1.0 | -0.7 | -1.8 to +0.4: same | 2 of 5 | ONLY FEELS SAFE |
| S_p10_G2R_TN | 10% stop, target at 2R, else sell after N days | 47.1 | -1.30 | -1.3 | 0.19 | -5.8 | -0.47 | +45 | +1 / +1 | 0.89x | -7.2 | -0.17 / -0.10 | -1.7 | -1.2 | **-2.1** | -2.1 (T60) | -1.1 | -2.1 | -2.2 | -2.1 | -1.9 | -1.6 to -0.6: worse | 4 of 5 | ONLY FEELS SAFE |
| S_p10_G2R_T250 | 10% stop, target at 2R, no time exit | 105.6 | +1.21 | -1.2 | 0.09 | -8.7 | -0.07 | +40 | +3 / +6 | 1.35x | +0.2 | +0.00 / -0.03 | +0.0 | -0.2 | **-0.1** | -0.6 (T120) | -0.1 | +0.2 | -0.1 | -0.1 | -0.2 | -1.3 to -0.0: same | 0 of 5 | ONLY FEELS SAFE |
| S_p10_G3R_TN | 10% stop, target at 3R, else sell after N days | 48.8 | -1.14 | -1.1 | 0.18 | -6.2 | -0.43 | +45 | +1 / +1 | 0.86x | -3.7 | -0.15 / -0.11 | -1.8 | -1.3 | **-2.2** | -2.2 (T60) | -1.6 | -2.0 | -2.3 | -2.2 | -2.2 | -2.1 to -0.3: same | 5 of 5 | ONLY FEELS SAFE |
| S_p10_G3R_T250 | 10% stop, target at 3R, no time exit | 127.9 | +2.78 | -0.7 | 0.07 | -11.4 | +0.20 | +40 | +4 / +8 | 1.63x | +2.5 | +0.05 / -0.03 | +0.4 | -0.2 | **+0.1** | -0.3 (T120) | -0.0 | +0.5 | +0.3 | +0.1 | -0.1 | -1.4 to +0.4: same | 5 of 5 | NO REAL DIFFERENCE |
| S_a2_BE_TN | 2-ATR stop, moved to entry after +1R, else sell after N days | 24.6 | -2.31 | -1.7 | 0.36 | -41.5 | -0.60 | +50 | +8 / +14 | 0.65x | -10.8 | -0.32 / -0.28 | -2.8 | -2.0 | **-3.3** | -2.3 (T20) | -3.0 | -3.1 | -3.7 | -3.3 | -4.0 | -3.2 to -1.4: same | 4 of 5 | ONLY FEELS SAFE |
| S_a2_BE_G2R_TN | 2-ATR stop, moved to entry after +1R, target 2R, else sell after N days | 15.2 | -2.81 | -2.6 | 0.59 | -31.8 | -0.84 | +50 | +5 / +10 | 0.56x | -32.4 | -0.51 / -0.29 | -3.0 | -1.5 | **-3.2** | -3.0 (T20) | -2.8 | -2.9 | -3.8 | -3.2 | -4.0 | -3.7 to -0.6: same | 3 of 5 | ONLY FEELS SAFE |
| S_p5_BE_TN | 5% stop, moved to entry after +1R, else sell after N days | 32.4 | -2.26 | -2.4 | 0.28 | -31.3 | -0.62 | +50 | +7 / +21 | 0.63x | -7.9 | -0.36 / -0.31 | -3.0 | -2.4 | **-3.8** | -2.4 (T20) | -2.5 | -3.6 | -4.1 | -3.8 | -3.5 | -3.2 to -0.6: same | 0 of 5 | HURTS |
| S_p5_BE_G2R_TN | 5% stop, moved to entry after +1R, target 2R, else sell after N days | 25.9 | -2.56 | -2.8 | 0.34 | -25.3 | -0.75 | +50 | +4 / +11 | 0.54x | -17.1 | -0.41 / -0.27 | -2.4 | -1.9 | **-3.0** | -2.1 (T20) | -1.6 | -2.8 | -3.5 | -3.0 | -3.2 | -3.5 to -0.5: same | 4 of 5 | ONLY FEELS SAFE |
| S_a2_H1R_TN | 2-ATR stop, sell half at +1R, rest after N days | 31.4 | -2.42 | -2.8 | 0.29 | -25.8 | -0.65 | +50 | +3 / +4 | 0.52x | -11.3 | -0.25 / -0.24 | -2.6 | -2.0 | **-3.2** | -1.8 (T20) | -3.1 | -3.0 | -3.8 | -3.2 | -3.6 | -3.7 to -1.2: same | 4 of 5 | ONLY FEELS SAFE |
| S_a2_H1R_BE_TN | 2-ATR stop, sell half at +1R then stop to entry, rest after N days | 24.6 | -2.63 | -3.0 | 0.36 | -7.8 | -0.74 | +50 | 0 / 0 | 0.51x | -17.4 | -0.35 / -0.26 | -2.9 | -1.8 | **-3.3** | -2.5 (T20) | -3.1 | -3.0 | -3.9 | -3.3 | -4.0 | -3.5 to -1.5: same | 3 of 5 | ONLY FEELS SAFE |
| S_a2_H1R_G3R_TN | 2-ATR stop, sell half at +1R, rest at 3R, else after N days | 24.5 | -2.63 | -3.0 | 0.36 | -24.2 | -0.75 | +50 | +3 / +3 | 0.50x | -20.5 | -0.33 / -0.22 | -2.5 | -1.6 | **-2.9** | -2.1 (T20) | -2.2 | -2.8 | -3.6 | -2.9 | -3.4 | -3.4 to -0.9: same | 3 of 5 | ONLY FEELS SAFE |
| S_p5_H1R_TN | 5% stop, sell half at +1R, rest after N days | 37.2 | -2.30 | -2.9 | 0.24 | -17.8 | -0.62 | +50 | +2 / +9 | 0.52x | -8.4 | -0.24 / -0.25 | -2.2 | -2.1 | **-3.0** | -3.0 (T60) | -1.6 | -3.1 | -3.5 | -3.0 | -3.2 | -3.7 to -0.7: same | 5 of 5 | ONLY FEELS SAFE |
| S_p5_H1R_BE_TN | 5% stop, sell half at +1R then stop to entry, rest after N days | 32.4 | -2.50 | -3.2 | 0.28 | -6.2 | -0.71 | +50 | 0 / 0 | 0.48x | -10.6 | -0.35 / -0.29 | -2.7 | -2.2 | **-3.4** | -2.2 (T20) | -1.9 | -3.4 | -4.0 | -3.4 | -3.4 | -3.5 to -0.6: same | 5 of 5 | ONLY FEELS SAFE |
| S_p5_H1R_G3R_TN | 5% stop, sell half at +1R, rest at 3R, else after N days | 33.1 | -2.44 | -3.0 | 0.27 | -16.5 | -0.69 | +50 | +2 / +4 | 0.49x | -12.4 | -0.27 / -0.24 | -1.8 | -1.8 | **-2.6** | -1.4 (T20) | -1.1 | -2.7 | -3.1 | -2.6 | -2.9 | -3.6 to -0.5: same | 4 of 5 | ONLY FEELS SAFE |
| TR_p5_TN | 5% trailing stop, else sell after N days | 21.4 | -2.94 | -4.1 | 0.42 | -21.3 | -0.89 | +50 | +2 / +7 | 0.45x | -17.2 | -0.83 / -0.44 | -4.4 | -2.4 | **-4.8** | -4.5 (T20) | -2.7 | -4.8 | -5.4 | -4.8 | -5.1 | -4.2 to -1.1: worse | 0 of 5 | HURTS |
| TR_p5_T250 | 5% trailing stop, no time exit | 28.8 | -2.91 | -4.3 | 0.31 | -22.2 | -0.88 | +50 | +3 / +7 | 0.46x | -12.1 | -0.83 / -0.49 | -4.3 | -2.5 | **-4.8** | -4.3 (T20) | -2.4 | -5.0 | -5.2 | -4.8 | -5.0 | -4.3 to -1.1: worse | 0 of 5 | HURTS |
| TR_p10_TN | 10% trailing stop, else sell after N days | 41.5 | -1.98 | -2.4 | 0.22 | -11.8 | -0.62 | +45 | +1 / +5 | 0.98x | -16.1 | -0.48 / -0.22 | -3.4 | -1.9 | **-3.8** | -3.8 (T60) | -1.9 | -3.8 | -3.9 | -3.8 | -3.6 | -2.8 to -0.4: worse | 0 of 5 | HURTS |
| TR_p10_T250 | 10% trailing stop, no time exit | 83.8 | -0.68 | -2.4 | 0.11 | -16.5 | -0.27 | +45 | +4 / +9 | 1.20x | -1.3 | -0.40 / -0.23 | -2.2 | -1.4 | **-2.6** | -2.6 (T60) | -1.4 | -2.5 | -2.5 | -2.6 | -2.5 | -2.3 to -0.6: worse | 5 of 5 | ONLY FEELS SAFE |
| TR_p15_TN | 15% trailing stop, else sell after N days | 51.4 | -1.04 | -1.2 | 0.18 | -5.0 | -0.37 | +39 | 0 / +2 | 1.10x | -9.5 | -0.19 / -0.09 | -2.1 | -1.1 | **-2.3** | -2.3 (T60) | -1.8 | -2.2 | -2.4 | -2.3 | -2.4 | -1.9 to -0.9: worse | 5 of 5 | ONLY FEELS SAFE |
| TR_p15_T250 | 15% trailing stop, no time exit | 136.2 | +2.65 | -1.1 | 0.07 | -9.7 | +0.36 | +39 | +4 / +7 | 2.21x | -1.0 | -0.10 / -0.14 | -0.7 | -0.9 | **-1.1** | -1.6 (T120) | -0.8 | -0.9 | -1.0 | -1.1 | -1.2 | -2.6 to -0.5: same | 3 of 5 | ONLY FEELS SAFE |
| TR_a2_TN | 2-ATR trailing stop, else sell after N days | 13.7 | -3.11 | -4.6 | 0.65 | -23.4 | -0.98 | +50 | +1 / +4 | 0.61x | -39.8 | -0.89 / -0.56 | -4.8 | -2.7 | **-5.3** | -3.3 (T10) | -4.1 | -5.0 | -5.9 | -5.3 | -5.2 | -3.4 to -1.4: worse | 4 of 5 | HURTS |
| TR_a2_T250 | 2-ATR trailing stop, no time exit | 13.8 | -3.12 | -4.6 | 0.65 | -23.4 | -0.98 | +50 | +1 / +4 | 0.62x | -40.5 | -0.89 / -0.56 | -4.8 | -2.7 | **-5.3** | -3.3 (T10) | -4.1 | -5.1 | -5.9 | -5.3 | -5.2 | -3.4 to -1.4: worse | 4 of 5 | HURTS |
| TR_a3_TN | 3-ATR trailing stop, else sell after N days | 25.1 | -2.52 | -2.6 | 0.36 | -21.4 | -0.75 | +31 | +2 / +8 | 0.77x | -18.2 | -0.52 / -0.35 | -3.7 | -2.1 | **-4.1** | -3.9 (T20) | -3.7 | -3.8 | -4.4 | -4.1 | -4.2 | -3.5 to -1.6: worse | 1 of 5 | HURTS |
| TR_a3_T250 | 3-ATR trailing stop, no time exit | 26.5 | -2.53 | -2.8 | 0.34 | -21.5 | -0.76 | +31 | +2 / +8 | 0.83x | -18.4 | -0.55 / -0.38 | -4.0 | -2.3 | **-4.4** | -4.1 (T20) | -3.9 | -4.1 | -4.7 | -4.4 | -4.5 | -3.7 to -1.5: worse | 2 of 5 | HURTS |
| TR_a4_TN | 4-ATR trailing stop, else sell after N days | 35.3 | -1.95 | -1.8 | 0.25 | -18.6 | -0.61 | +31 | +2 / +5 | 0.95x | -12.5 | -0.33 / -0.30 | -3.0 | -2.4 | **-3.8** | -3.8 (T60) | -3.3 | -3.5 | -4.0 | -3.8 | -3.9 | -2.3 to -0.8: worse | 0 of 5 | HURTS |
| TR_a4_T250 | 4-ATR trailing stop, no time exit | 42.8 | -1.91 | -2.3 | 0.21 | -19.9 | -0.61 | +31 | +2 / +6 | 1.17x | -10.9 | -0.44 / -0.41 | -3.6 | -3.1 | **-4.7** | -4.7 (T60) | -3.2 | -4.6 | -4.7 | -4.7 | -4.8 | -2.8 to -0.4: worse | 0 of 5 | HURTS |
| TR_c2_TN | chandelier 2 ATR, else sell after N days | 10.1 | -3.28 | -5.9 | 0.88 | -23.8 | -1.08 | +50 | +2 / +7 | 0.62x | -65.6 | -1.13 / -0.74 | -5.6 | -3.2 | **-6.3** | -5.1 (T10) | -4.2 | -6.2 | -7.0 | -6.3 | -6.3 | -3.9 to -1.3: worse | 5 of 5 | HURTS |
| TR_c2_T250 | chandelier 2 ATR, no time exit | 10.1 | -3.28 | -5.9 | 0.88 | -23.8 | -1.08 | +50 | +2 / +7 | 0.62x | -65.8 | -1.13 / -0.74 | -5.6 | -3.2 | **-6.3** | -5.2 (T10) | -4.2 | -6.2 | -7.1 | -6.3 | -6.3 | -3.9 to -1.3: worse | 5 of 5 | HURTS |
| TR_c3_TN | chandelier 3 ATR, else sell after N days | 20.2 | -2.84 | -3.5 | 0.44 | -21.1 | -0.87 | +48 | +2 / +6 | 0.75x | -28.8 | -0.77 / -0.37 | -4.8 | -2.0 | **-4.8** | -5.1 (T20) | -3.5 | -4.5 | -5.2 | -4.8 | -4.7 | -3.8 to -1.1: worse | 1 of 5 | HURTS |
| TR_c3_T250 | chandelier 3 ATR, no time exit | 20.6 | -2.87 | -3.7 | 0.43 | -21.1 | -0.88 | +48 | +2 / +6 | 0.76x | -28.4 | -0.80 / -0.40 | -5.0 | -2.1 | **-5.0** | -5.3 (T20) | -3.6 | -4.7 | -5.4 | -5.0 | -5.0 | -3.9 to -1.2: worse | 2 of 5 | HURTS |
| TR_c4_TN | chandelier 4 ATR, else sell after N days | 30.7 | -2.25 | -2.2 | 0.29 | -19.9 | -0.69 | +31 | +2 / +8 | 0.85x | -14.7 | -0.41 / -0.34 | -3.3 | -2.4 | **-4.0** | -3.3 (T20) | -3.3 | -3.7 | -4.2 | -4.0 | -4.1 | -2.7 to -1.0: worse | 1 of 5 | HURTS |
| TR_c4_T250 | chandelier 4 ATR, no time exit | 34.6 | -2.26 | -2.6 | 0.26 | -20.4 | -0.69 | +31 | +2 / +8 | 0.98x | -14.1 | -0.50 / -0.40 | -3.9 | -2.6 | **-4.6** | -4.6 (T60) | -3.1 | -4.4 | -4.7 | -4.6 | -4.6 | -2.8 to -1.2: worse | 2 of 5 | HURTS |
| MA5_below | sell after a close below the 5-day average (once price has closed above it) | 4.6 | -3.26 | -6.1 | 1.95 | -22.3 | -1.08 | +45 | +2 / +2 | 0.31x | -54.0 | -1.21 / -0.70 | -5.5 | -2.7 | **-5.9** | -2.3 (T5) | -3.1 | -6.0 | -7.2 | -5.9 | -6.3 | -3.6 to -0.5: worse | 1 of 5 | HURTS |
| MA10_below | sell after a close below the 10-day average (once price has closed above it) | 8.4 | -3.21 | -5.1 | 1.06 | -22.9 | -1.03 | +32 | +2 / +6 | 0.41x | -37.9 | -1.07 / -0.60 | -5.6 | -2.7 | **-5.9** | -4.5 (T10) | -3.1 | -6.1 | -6.7 | -5.9 | -6.1 | -3.4 to -0.9: worse | 1 of 5 | HURTS |
| MA20_below | sell after a close below the 20-day average (once price has closed above it) | 15.6 | -2.87 | -3.1 | 0.57 | -23.2 | -0.86 | +27 | +2 / +6 | 0.59x | -22.6 | -0.65 / -0.43 | -4.1 | -2.2 | **-4.5** | -4.6 (T20) | -3.7 | -4.1 | -4.9 | -4.5 | -4.6 | -2.7 to -1.1: worse | 0 of 5 | HURTS |
| MA50_below | sell after a close below the 50-day average (once price has closed above it) | 36.1 | -1.79 | -1.4 | 0.25 | -22.6 | -0.51 | +18 | +2 / +9 | 0.95x | -5.3 | -0.30 / -0.40 | -2.3 | -2.8 | **-3.7** | -3.7 (T60) | -3.7 | -3.2 | -3.7 | -3.7 | -3.7 | -2.0 to -0.7: worse | 0 of 5 | HURTS |
| MA5_above | sell after the first close above the 5-day average, at most 20 days | 1.4 | -3.25 | -7.2 | 6.47 | -12.6 | -1.09 | +27 | 0 / +4 | 0.15x | -68.7 | -1.17 / -0.87 | -4.1 | -3.2 | **-5.2** | -0.8 (T3) | -4.0 | -4.8 | -8.4 | -5.2 | -6.0 | -4.6 to -2.7: same | 0 of 5 | HURTS |

