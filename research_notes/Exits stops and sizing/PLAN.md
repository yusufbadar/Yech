# Exits, stops and sizing: plan

Written 2026-12-31, before any price was loaded. (At the time of writing the price source was not even reachable from this
session, so nothing below can have been shaped by a result.)

## Question

The owner wants a clean take-profit and stop-loss on every trade. Which exit and sizing designs really improve results, and
which only feel safe? The answer has to end in plain `strategy.exit` settings for one TradingView strategy.

## Data

Daily bars from Yahoo through the shared `fetch.js`, with `YQ_END=20161231`, adjusted for dividends and splits. Nothing after
2016-12-31 is downloaded or looked at.

- ETF panel: the `etf` and `sector` lists in `universe.js`, without BIL and SHY (cash substitutes: a stop on them tests nothing).
- Stock panel: the `stock` list. These are today's big companies: SURVIVORS. Companies that went to zero are missing, and those
  are exactly the trades a stop is supposed to save. So the stock panel is biased AGAINST stops and FOR holding on; the ETF panel
  is the cleaner one. Both are always shown.
- Not used: mutual funds (one price a day, so a stop cannot be simulated), indexes, futures, forex, crypto.
- A market can be entered once it has 260 bars of history.
- Bad prints, rule fixed now: a low more than 25% under both the open and the close of its bar, or a high more than 25% over
  both, is treated as a bad tick and clamped to the open/close. The number of clamped bars is reported.

Periods: discovery 1994-2006, confirmation 2007-2016. The dip entry needs the nine sector SPDRs, which start in December 1998,
so its discovery period is 1999-2006. A trade belongs to the period of its entry day; account figures are split by calendar day.

## Entries (fixed; the entries are not what is being tested)

Signal at the close of day t, buy at the open of day t+1.

- (a) RANDOM, the placebo: every market, every day, enters with probability 1/20, from a seeded generator. Ten seeds; tables show
  the average of the ten and the spread between them, never a single chosen seed.
- (b) DIP: washout day. For each of XLF XLK XLE XLV XLI XLP XLY XLU XLB, position in the day's range = (close - low)/(high - low).
  A washout is a day on which at least 7 of the 9 are below 0.20. Every market in the panel is bought at the next open.
- (c) TREND: the close is the highest close of the last 55 days and is above the 200-day average, and the same market gave no
  such signal in the previous 20 days.

Every signal becomes its own trade and every exit design sees exactly the same entries, so designs are compared trade for trade.
Stake per trade is 1/M of the account, M = number of markets tradable that day (so the account is a diversified basket).

## Exits: 118 designs per entry (exact list in `designs.js`)

Base exit for the comparison, "same entry, sell after N days, no stop": N = 20 (random), 5 (dip), 60 (trend).

| Group | Designs | Count |
|---|---|---|
| Time exit alone | 3, 5, 10, 20, 60 days (plus 120 and 250 only as yardsticks) | 7 |
| Hard stop + time | stops 2, 5, 8, 10, 15% and 1, 2, 3, 4 ATR, each with time exits 3, 5, 10, 20, 60 | 45 |
| Target alone | 1R, 2R, 3R with R = 2 ATR, no stop, base time exit | 3 |
| Stop + target | stops 1, 2, 3 ATR, 5%, 10% x targets 1R, 2R, 3R; once with the base time exit, once as a bare bracket | 30 |
| Break-even | 2-ATR and 5% stop moved to entry after +1R; with and without a 2R target | 4 |
| Scale out | 2-ATR and 5% stop, half sold at +1R; rest by time, or with stop to entry, or at 3R | 6 |
| Trailing stop | 5, 10, 15% off the highest high; 2, 3, 4 ATR off the close; chandelier 2, 3, 4 ATR(22) off the highest high; each with the base time exit and alone | 18 |
| Averages | sell after a close below the 5, 10, 20, 50-day average; sell after first close above the 5-day average | 5 |

ATR is Wilder's 14-day average true range at the close before entry (22-day for the chandelier). R is the distance from entry to
the initial stop. "Alone" for a hard stop or a target means with the base time exit, because a fixed stop by itself never ends
a winning trade. Trailing stops and averages "alone" get a 250-day safety cap.

### How a bar is filled (the traps)

1. Time and average exits are decided at the close and sold at the next open.
2. A stop is a resting order. If the bar opens at or below it, the fill is the OPEN, not the stop price. Otherwise, if the low
   touches it, the fill is the stop price. (Real fast markets fill worse than that; so stops are flattered a little.)
3. A target is a resting limit order: filled at the target, or at the open if the bar opens above it.
4. If a stop and a target are both inside the same bar the order is unknowable on daily bars. MAIN result: the stop came first
   (pessimistic). The other assumption (target first) is reported as the optimistic bound. A design counts as "improves" only
   under the pessimistic rule, and as "hurts" only if it also hurts under the optimistic one.
5. Stops only move at the close: trailing levels and the break-even move use bars up to the previous close.
6. Costs per side: ETFs 0.03%, stocks 0.05% of the amount traded, on the entry and on every exit. Everything is re-run at double cost.
7. Idle money and money in a trade are both measured over T-bills (the trade pays the T-bill rate for the days it is held).

## Sizing: 7 designs per entry

Compared with a fixed amount per trade on the same exit.

- Equal risk: stake x min(3, 4% / stop distance), with the 2-ATR stop + base time exit. (Against: fixed amount, same stop.)
- Volatility scaled: stake x min(3, 1.5% / 20-day daily volatility), base time exit.
- Kelly: (i) leverage = mean/variance of the base strategy's daily account return measured on the discovery period, then full,
  half and quarter of it applied to the confirmation period: growth and worst drop are reported (description, not a test);
  (ii) rolling half-Kelly: leverage each day = 0.5 x mean/variance of the last 750 days, clipped to 0..2, used the next day (a test).
- Adding to winners: one more unit at +1R (and a variant with a second at +2R), R = 2 ATR, base time exit, no stop.
- Adding to losers: one more unit at -1R (and a variant with a second at -2R), same exit.

## What is measured

Per design, per period, after costs: trades, average trade, average trade per day held, win rate, won per $1 lost, worst single
trade, worst losing run (longest run of losing trades on one chart, in entry order: median market and worst market), days held,
account Sharpe, worst drop of the account (with the fixed stake, and again with every design scaled to 10% yearly volatility).
Each is shown as a difference from the base exit.

A stop cuts the time in the market, and on a rising market less time means less profit whatever the stop does. So raw
"average trade" is not a fair comparison. The test statistic is therefore made at EQUAL RISK and with ONE NUMBER PER DAY:

    d[t] = P_design[t] / sd(P_design) - P_base[t] / sd(P_base)       (P = daily account profit over T-bills, sd within the period)
    t = mean(d) / standard error (Newey-West, 10 lags)

That is the Sharpe difference with a proper error bar. It is computed for discovery, for confirmation, and pooled as
(t_disc + t_conf) / sqrt(2). A second, like-with-like check compares each design with the plain time exit whose average
holding time is nearest to its own.

## Pass marks

Tests: 117 exits x 3 entries = 351, plus 7 sizing x 3 = 21: about 370. Bar for that count: |t| 3.5 (results at 4 are also noted).

- IMPROVES: positive in both periods, pooled t >= 3.5, still positive at double cost, same sign on ETFs alone and on stocks alone,
  all under the pessimistic bar rule.
- HURTS: negative in both periods, pooled t <= -3.5, also negative under the optimistic bar rule.
- Anything else: NO REAL DIFFERENCE. Inside that group a design is tagged ONLY FEELS SAFE if it raises the win rate by 5 points
  or more, or makes the worst single trade smaller, while its equal-risk t is zero or negative.

## Luck and engine checks

- Shuffled bars (the true "nothing can work" world): each market's daily bars are put in random order, which keeps every bar's
  shape and the market's drift but destroys any link between one day and the next. No exit can have a real effect there. The
  whole grid is run on 5 shuffles with random entries; the count of IMPROVES/HURTS there, next to the real count, is the luck
  count. It also exposes any bias built into the fill rules.
- Slid signals: dip and trend signals are slid by 250, 500, 1000, 1500 and 2500 days and the grid re-run. If an exit "helps"
  the slid entries as much as the real ones, the effect belongs to the exit in general, not to that entry.
- Random entries: ten seeds.
- One bar late: buy at the open of day t+2.
- Neighbours: the grid is its own neighbourhood (2/5/8/10/15%, 1/2/3/4 ATR, 3/5/10/20/60 days); a setting only counts if the
  settings next to it agree.
- Peek test: every signal and every trade is rebuilt on data cut short at 8 points; all trades closed before the cut must be
  identical. Mismatches must be zero.
- Against holding (for the frozen rules only): return, volatility, Sharpe, worst drop, time invested, alpha against holding the
  same panel equally and against SPY.

## What I expect (written down so it can be checked against)

1. Random entries: no exit creates an edge. Tight stops lose a little to costs and gaps; targets raise the win rate without
   raising the Sharpe.
2. Dip entries: stops hurt, because the worst days come just before the bounce. A short time exit is the best exit.
3. Trend entries: tight stops hurt; wide trailing stops are roughly neutral against a long time exit.
4. Sizing: equal-risk and volatility sizing lower the drops a little at the same return; adding to losers raises the win rate
   and the worst drop together.

If the data disagrees with these, the data wins and the disagreement is reported.

## Hand-in

`run_all.sh` reruns everything. `run_locked.js <from> <to>` runs the frozen rules on any date range without edits.
No price files are committed.

## Appended 2027-01-01, after the first full run and before running what follows

What the first run showed that makes these worth adding: no design reached IMPROVES; many stops reached HURTS or leaned that way;
and the shuffled-day worlds (where no exit can have a real effect) showed almost the same damage as the real data. So the
damage looks built into the mechanics of a stop rather than into the market. Three follow-ups, fixed here before they run.

- A1. CLOSE-ONLY STOPS (27 more tests: 9 stops x 3 entries). The same nine hard stops (2, 5, 8, 10, 15%; 1, 2, 3, 4 ATR) with the
  base time exit, but the stop is only checked at the close and the sale is at the next open. Purpose: separate the idea of a stop
  from the intraday fill (long lower wicks, bad prints in the data). Same base, same pass marks. Ids `SC_<stop>_TN`.
  Also compared directly with the intraday version of the same stop.
- A2. AFTER THE STOP (a measurement, no pass mark). For every intraday stop-out of the nine hard stops (base time exit, random
  entries): price at that day's close, and 1, 5 and 20 days later, against the stop fill, next to what the same market normally
  does over the same span (like with like: close-to-close normals, one number per day). If price is reliably higher after the
  stop than normal, the stop sells into a bounce; if lower, the stop is saving money.
- A3. READING THE SHUFFLED WORLDS. A verdict of HURTS in a shuffled world is not luck; it is the built-in price of that exit
  (cost per day held, uneven exposure, gaps). So each design's real t is also placed against its five shuffled t values:
  "worse than its built-in price" only if the real t is below all five, "better" only if above all five. This reading was chosen
  after seeing the first run and is labelled as such in the results.

Total tests now about 400; the bar stays |t| 3.5.

### Appended 2027-01-01 (second note), before running it

- A4. THE CANDIDATE DEFAULT (3 more tests). Built from what the runs above showed (wide beats tight, a stop checked at the close
  beats the same stop resting intraday, a far target does no harm): a 10% stop checked at the close and sold at the next open, a
  limit target 30% above entry (3R), no trailing stop, no time exit. Id `DEF_c10_G3R`. It is tested on the three entries against
  the base exit, against the same bracket with an intraday stop, and against the textbook bracket (2-ATR stop, 2R target).
  Because it was picked after looking, its open-year numbers are flattered by the picking; only the locked years can judge it.
