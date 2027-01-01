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

{{T1}}

The other scoreboards: every single design with its discovery t, confirmation t, luck columns, double-cost result and verdict
is in tables T5 (random), T6 (dip) and T7 (trend) at the end. Sizing is T4. The tests added later are T3.

{{T2}}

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

{{FILE:frozen_R1_disc.md}}

Confirmation (2007-2016):

{{FILE:frozen_R1_conf.md}}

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

{{FILE:frozen_R23_disc.md}}

{{FILE:frozen_R23_conf.md}}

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

{{FILE:rerun_check.md}}

So a rerun will match this file to about 0.1 in any t and in every verdict, not to the last digit. The sentences in this file
were checked against the first run, which is the one in `out/`.

{{T0}}

{{T3}}

{{T4}}

{{T5}}

{{T6}}

{{T7}}
