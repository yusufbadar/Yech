Data: nothing was blocked in the end. Prices came from Yahoo through the shared `fetch.js` (sanity check reproduced: SPY 2003-2016 8.95% a year, Sharpe 0.487) and real report dates from SEC EDGAR, both only up to 2016-12-31. No price, result or report date after that day was downloaded, looked up or reasoned from.

# Earnings days: results

Development data only: 2003-04-01 to 2016-12-31 for everything that needs a real report date (DISCOVER 2003-2009, CONFIRM 2010-2016), and 1994-2016 for the index tests. Plan written first: `PLAN.md` (with three dated additions, each written before the thing it describes was run).

## Verdict

1. **One thing is probably real: after a big-up earnings reaction, the stock kept rising for one to three more days.** Bought at the next open and sold three closes later, it made 0.46% more than that stock's normal on the main list (t 2.6 and 2.9 in the two halves, 3.9 together, 864 trades) and 0.26% on a second list of 98 other stocks (t 2.9 together), against nothing at all on ten sets of ordinary big-up days. After a 0.10% round trip that leaves about 0.2% to 0.35% per trade, roughly one trade per stock per year.
2. **Nothing else is tradable.** Buying before the report, the 20- and 60-day drift, high volume, second-day confirmation and the index in earnings season all fail or are too weak to call; after a big-down reaction the stock kept falling a little, but that result is weak.
3. **How sure:** moderately for the big-up drift (it clears the bar for 65 tests on the main list, repeats with the same sign on the second list, survives one bar late and double costs), but both lists are survivors, the second list shows only about half the size, and a rough proxy for 1994-2002 did not show it.

## Hold through earnings or not?

**Hold through. Stepping aside for the report never helped in this data, and it cost money.**

- A rule that sold at the last close before each report and bought back at the open after the reaction day did worse than the same rule held through, in both halves, for all three swing rules tried (list A, after costs):

| rule | held through | stepping aside | difference per year |
|---|---|---|---|
| always hold | 16.56%/yr, vol 19.87, Sharpe 0.811, worst drop -50.4% | 15.25%/yr, vol 19.45, Sharpe 0.766, worst drop -51.0% | -1.21% (t -3.17) |
| hold above the 50-day average | 9.32%/yr, vol 9.53, Sharpe 0.858, worst drop -27.7% | 8.69%/yr, vol 9.27, Sharpe 0.817, worst drop -27.2% | -0.60% (t -2.11) |
| RSI(2) dip above the 200-day average | 4.46%/yr, vol 3.25, Sharpe 0.992, worst drop -6.0% | 4.19%/yr, vol 3.19, Sharpe 0.929, worst drop -6.0% | -0.27% (t -2.61) |

- Most of that loss is not about earnings. Skipping the same number of *random* days also lost money (always hold, before costs: -0.19% to -0.79% a year over ten slid-date runs; real report days: -0.84%). The honest reading: about 0.4% a year is trading cost, about 0.4% to 0.5% is simply being out of a rising market six days a year, and at most another 0.4% is a report-day premium that I cannot prove (see next point).
- The report day itself paid a little more than a normal day: +0.19% above normal on list A (t 2.39), +0.21% on list B (t 2.09), +0.20% pooled (t 2.58). Below the pass mark, and survivors flatter exactly this number (companies that are big today are the ones whose reports went well). Treat it as zero, not as a reason to buy before a report.
- What you are paid nothing extra for is the size of the day. A report day is 1.4% of a stock's days and carries 9.4% of its yearly variance (8.7% on list B). The average move is 2.3 normal days. On list A, 10.4% of reports were a drop of 5% or more and 2.9% a drop of 10% or more; 13.2% were a rise of 5% or more and 3.7% a rise of 10% or more. Stepping aside barely changed the risk of a spread-out account (volatility 19.87 to 19.45, worst drop unchanged).
- So: do not add an "exit before earnings" rule. If one position is big enough that a 10% overnight drop would hurt, hold fewer shares into the report; that is a sizing choice, and this data gives no return argument for or against it.

## Scoreboard

65 ideas tested in total (64 planned plus V1). Pass bar for that many: same sign in both halves with |t| of 2 or more in each, and 3.5 or more together, then costs, one bar late, neighbours, second list, peek test.

- "discover t", "confirm t", "both t": list A (75 of today's 83 listed tickers that have report dates), one number per day, measured against the stock's own normal and the list held equally.
- "slid runs passing": in how many of ten luck-check runs (every report date slid 221 to 1,201 trading days inside the stock's own history) the same row passed the softer mark (same sign, |t| of 2 or more in both halves).
- "per trade, after 0.10% cost": average return above the stock's own normal per trade, less one round trip, for rows a long-only trader could buy. "(no trade)" rows show the before-cost figure: they are things to avoid, not to buy.
- "list B both t": the same row on 98 other large stocks.

| id | idea | discover t | confirm t | both t | slid runs passing (of 10) | per trade, after 0.10% cost | list B both t | result |
|---|---|---|---|---|---|---|---|---|
| A1 | before: buy open R-1, sell close R-1 | +0.53 | +0.25 | +0.57 | 0 | -0.08% | +0.18 | fail |
| A2 | before: buy open R-3, sell close R-1 | +2.63 | +1.41 | +2.97 | 0 | +0.08% | +0.58 | weak, not proven |
| A3 | before: buy open R-5, sell close R-1 | +2.90 | +1.37 | +3.18 | 0 | +0.11% | +1.87 | weak, not proven |
| A4 | before: buy open R-10, sell close R-1 | +2.53 | +1.54 | +2.96 | 0 | +0.16% | +1.09 | weak, not proven |
| A5 | hold the report: close R-1 to close R | +0.99 | +2.44 | +2.39 | 0 | +0.09% | +2.09 | weak, not proven |
| B1 | after big up: hold 1d | +2.75 | +3.32 | +4.30 | 0 | +0.22% | +2.32 | PASS |
| B2 | after big up: hold 3d | +2.62 | +2.89 | +3.90 | 0 | +0.35% | +2.94 | PASS |
| B3 | after big up: hold 5d | +1.54 | +1.86 | +2.40 | 0 | +0.28% | +1.77 | weak, not proven |
| B4 | after big up: hold 20d | +1.73 | +1.06 | +2.02 | 0 | +0.45% | +0.05 | weak, not proven |
| B5 | after big up: hold 60d | +2.40 | +0.62 | +2.36 | 0 | +0.61% | -0.99 | weak, not proven |
| B6 | after up: hold 1d | +0.87 | -0.20 | +0.56 | 0 | +0.03% (no trade) | -0.32 | fail |
| B7 | after up: hold 3d | -0.30 | -1.04 | -0.87 | 0 | -0.09% (no trade) | -1.31 | fail |
| B8 | after up: hold 5d | +0.25 | -1.18 | -0.46 | 0 | -0.08% (no trade) | +0.21 | fail |
| B9 | after up: hold 20d | +1.90 | -1.64 | +0.61 | 0 | +0.05% (no trade) | -0.36 | fail |
| B10 | after up: hold 60d | -1.50 | -0.12 | -1.29 | 0 | -0.56% (no trade) | -0.44 | fail |
| B11 | after flat: hold 1d | -0.32 | +0.53 | +0.08 | 0 | -0.00% (no trade) | +0.53 | fail |
| B12 | after flat: hold 3d | -0.32 | +0.10 | -0.20 | 0 | -0.06% (no trade) | -0.21 | fail |
| B13 | after flat: hold 5d | -0.06 | +0.22 | +0.09 | 0 | -0.07% (no trade) | +0.76 | fail |
| B14 | after flat: hold 20d | +0.56 | -0.25 | +0.25 | 0 | +0.10% (no trade) | +0.19 | fail |
| B15 | after flat: hold 60d | -1.44 | +1.68 | -0.11 | 0 | -0.20% (no trade) | -1.27 | fail |
| B16 | after down: hold 1d | -2.73 | +0.87 | -1.73 | 0 | -0.11% (no trade) | -1.32 | fail |
| B17 | after down: hold 3d | -0.86 | -0.21 | -0.84 | 0 | -0.17% (no trade) | -1.40 | fail |
| B18 | after down: hold 5d | -1.19 | -0.36 | -1.21 | 0 | -0.26% (no trade) | -0.91 | fail |
| B19 | after down: hold 20d | -0.02 | -2.61 | -1.29 | 0 | -0.27% (no trade) | -0.99 | fail |
| B20 | after down: hold 60d | -0.79 | -0.83 | -1.13 | 0 | -0.50% (no trade) | -0.10 | fail |
| B21 | after big down: hold 1d | -3.30 | -2.50 | -4.12 | 0 | -0.26% (no trade) | -0.87 | weak: gone one bar late |
| B22 | after big down: hold 3d | -2.19 | -2.44 | -3.27 | 0 | -0.37% (no trade) | -2.60 | weak, not proven |
| B23 | after big down: hold 5d | -1.27 | -1.36 | -1.85 | 0 | -0.33% (no trade) | -2.76 | fail |
| B24 | after big down: hold 20d | -0.55 | -1.28 | -1.21 | 0 | -0.40% (no trade) | -2.17 | fail |
| B25 | after big down: hold 60d | -0.97 | -0.90 | -1.29 | 0 | -0.66% (no trade) | +0.48 | fail |
| B26 | big up minus big down: hold 1d | +3.40 | +2.62 | +4.04 | 0 | n/a | +1.73 | PASS (evidence, not a trade) |
| B27 | big up minus big down: hold 3d | +4.33 | +3.04 | +5.13 | 0 | n/a | +2.99 | PASS (evidence, not a trade) |
| B28 | big up minus big down: hold 5d | +2.78 | +2.40 | +3.67 | 0 | n/a | +2.46 | PASS (evidence, not a trade) |
| B29 | big up minus big down: hold 20d | +1.67 | +1.27 | +2.10 | 0 | n/a | +1.89 | weak, not proven |
| B30 | big up minus big down: hold 60d | +2.10 | +0.99 | +2.31 | 0 | n/a | -0.89 | weak, not proven |
| C1 | good, high volume: hold 5d | +1.09 | +1.10 | +1.54 | 0 | +0.19% | +1.21 | fail |
| C2 | good, high volume: hold 20d | +2.15 | +1.40 | +2.57 | 0 | +0.38% | +0.68 | weak, not proven |
| C3 | good, normal volume: hold 5d | +1.05 | +1.14 | +1.50 | 0 | +0.05% | +0.88 | fail |
| C4 | good, normal volume: hold 20d | +0.90 | -0.60 | +0.43 | 0 | +0.09% | +0.33 | fail |
| C5 | bad, high volume: hold 5d | -2.05 | -1.68 | -2.64 | 0 | -0.35% (no trade) | -1.82 | weak, not proven |
| C6 | bad, high volume: hold 20d | -0.69 | -1.54 | -1.29 | 0 | -0.50% (no trade) | -1.31 | fail |
| C7 | bad, normal volume: hold 5d | +0.48 | +0.03 | +0.42 | 0 | -0.13% (no trade) | -2.30 | fail |
| C8 | bad, normal volume: hold 20d | +2.07 | -0.47 | +1.48 | 0 | +0.30% (no trade) | -1.95 | fail |
| C9 | good: high minus normal volume, 5d | -0.47 | +0.28 | -0.22 | 0 | n/a | -0.08 | fail |
| C10 | good: high minus normal volume, 20d | +0.58 | +1.65 | +1.40 | 0 | n/a | +0.08 | fail |
| C11 | bad: high minus normal volume, 5d | -2.02 | -1.07 | -2.28 | 0 | n/a | -0.44 | weak, not proven |
| C12 | bad: high minus normal volume, 20d | -1.83 | -0.01 | -1.61 | 0 | n/a | +1.10 | fail |
| D1 | day after big up: close R to close R+1 | +2.13 | +0.96 | +2.15 | 0 | +0.08% | +1.21 | weak, not proven |
| D2 | day after big down: close R to close R+1 | -2.86 | -3.17 | -4.25 | 0 | -0.30% (no trade) | -0.35 | weak: gone one bar late |
| D3 | good, day 2 up: hold 5d from open R+2 | +1.60 | +0.62 | +1.60 | 0 | +0.01% | +0.89 | fail |
| D4 | good, day 2 up: hold 20d from open R+2 | +2.70 | -0.73 | +1.75 | 0 | +0.36% | +0.12 | fail |
| D5 | good, day 2 down: hold 5d from open R+2 | +0.51 | +0.07 | +0.41 | 0 | -0.02% | +1.13 | fail |
| D6 | good, day 2 down: hold 20d from open R+2 | +0.71 | +0.52 | +0.87 | 0 | -0.05% | +0.97 | fail |
| D7 | bad, day 2 up: hold 5d from open R+2 | -1.37 | -0.63 | -1.44 | 0 | -0.25% (no trade) | -1.48 | fail |
| D8 | bad, day 2 up: hold 20d from open R+2 | +0.57 | -0.39 | +0.28 | 0 | -0.04% (no trade) | -1.27 | fail |
| D9 | bad, day 2 down: hold 5d from open R+2 | +1.03 | -1.19 | +0.18 | 0 | -0.10% (no trade) | -1.15 | fail |
| D10 | bad, day 2 down: hold 20d from open R+2 | +0.54 | -0.53 | +0.12 | 0 | -0.26% (no trade) | -1.06 | fail |
| E1 | always hold: skip the report minus hold through | -1.56 | -3.03 | -3.17 | 6 | n/a | n/a | fail: stepping aside did worse, not better |
| E2 | above 50-day average: skip the report minus hold through | -0.53 | -2.48 | -2.11 | 5 | n/a | n/a | fail: stepping aside did worse, not better |
| E3 | RSI(2) dip above 200-day average: skip the report minus hold through | -1.52 | -2.16 | -2.61 | 1 | n/a | n/a | fail: stepping aside did worse, not better |
| F1 | SPY in peak weeks minus other days | +0.19 | +0.03 | +0.15 | 0 | n/a | n/a | fail |
| F2 | SPY in the two weeks before the season minus other days | +0.41 | +0.34 | +0.53 | 0 | n/a | n/a | fail |
| F3 | QQQ in peak weeks minus other days | -0.93 | -0.15 | -0.85 | 0 | n/a | n/a | fail |
| F4 | SPY on the busiest report days (>= 7 companies) minus other days | -0.09 | +0.81 | +0.44 | 0 | n/a | n/a | fail |
| V1 | two-bar big up (date only): buy open E+2, sell close E+4 | +2.21 | +3.09 | +3.79 | 0 | +0.25% | +2.61 | PASS |

Whole-search luck check: real dates gave 7 strict passes and 8 soft. The ten slid runs gave 0, 0, 0, 0, 0, 1, 1, 1, 2, 3 strict, and every one of those was a family E row (which "passes" on any dates because it is mostly cost). Outside family E, slid dates produced 0 passes in all ten runs against 7 on real dates.

What each family showed, in words:

- **A, before the report.** The five days before a report were slightly better than normal (+0.21% per trade on list A, t 3.18 together but only 1.37 in the second half; +0.09% on list B, t 1.87; the 1994-2002 proxy has the opposite sign). After costs about +0.1%. Not proven, not worth trading.
- **B, after the report.** Big up (reaction of +2 own daily volatilities or more, 24% of reports) drifted up for about four days and then gave a little back on days five and six; big down (22% of reports) drifted down, strongly on list A for one day, on list B over days two to four. Up, flat and down reactions in between showed nothing. At 20 and 60 days nothing is proven (list A t about 2, list B about 0).
- **C, volume.** No difference between high-volume and normal-volume reactions (all four comparisons fail).
- **D, second day.** Waiting to see whether day two confirms the reaction added nothing (all eight cells fail). The day after a big-down reaction was bad on list A (-0.30%, t -4.25) but not on list B (t -0.35) and not one bar later.
- **E, stepping aside.** Above.
- **F, index.** SPY and QQQ were no different in the peak weeks, in the two weeks before them, or on the busiest report days (all |t| below 1). SPY's daily moves were not reliably bigger in season either (t 1.1 and 0.9).
- **Ordinary big days compared with report days.** On slid dates (ordinary days of the same stocks) a +2 move was followed by nothing (next-day t between -0.5 and +1.6 across the five runs of the first slid set, against +4.3 on report days). The drift belongs to earnings news, not to big moves in general.
- **Proxy years 1994-2002** (report day guessed from the biggest move-and-volume day in the usual window; it matched the real day only 46% of the time on 2003-2016, 58% within one day): big-up drift not seen (one day t -0.2, three days t -1.5). A weak sample that did not confirm; counted against the result below.

## Frozen rules

Notation: `R` is the reaction day, the first daily bar whose close comes after the report was released (a report after the close moves the NEXT bar, so that bar is `R`). "Own volatility" is the standard deviation of the stock's daily close-to-close returns over the 60 bars before. Drift is measured from the **next open**, never from the reaction day itself. All rules need only the chart symbol.

### Rule 1: BUY after a big-up earnings reaction (passes)

- Signal: close-to-close return on `R` divided by own volatility is +2 or more.
- Entry: market order at the open of `R+1`. Exit: close of `R+3` (three bars held). Long only, no stop.
- Evidence (2003-2016, `out/frozen_*.txt`):

| sample | trades | above own normal per trade | t (first half / second half / both) | raw per trade after 0.10% | after 0.20% | one bar late, above normal |
|---|---|---|---|---|---|---|
| list A | 864 | +0.46% | 2.62 / 2.89 / 3.93 | +0.53% | +0.43% | +0.30% |
| list B | 1,141 | +0.26% | 0.98 / 3.80 / 2.95 | +0.34% | +0.24% | +0.22% |
| both pooled | 2,005 | +0.36% | 2.31 / 3.90 / 4.31 | +0.42% | +0.32% | +0.27% |

  57% of trades beat costs. With the two lists pooled it was above normal in every one of the 14 years (lowest: +0.03% in 2008, +0.06% in 2011). The frozen script measures each stock's normal over the whole range it is given and the scoreboard measures it per half, which is why this table says 3.93 where the scoreboard says 3.90. Neighbours on list A: thresholds 1.5, 2.5 and 3 give t 3.65 to 3.90; holding one day t 4.30, five days t 2.40.
- Against holding, as a small add-on portfolio on list A (each live signal gets a fifth of the account or less, idle money in T-bills, all costs): 7.61% a year, volatility 5.91, Sharpe 1.07, worst drop -8.2%, money invested 12% of the time, 63 trades a year; alpha against holding the list 4.83% a year (t 3.18), against SPY 5.43% (t 3.56). At double cost alpha 3.56% (t 2.35). One bar late alpha 2.45% (t 1.64). By half: alpha 5.50% (t 2.68) then 3.81% (t 1.72). For scale: holding list A made 16.56% a year at volatility 19.87 (Sharpe 0.81), SPY 9.40% at 18.68 (Sharpe 0.51). It is invested too rarely to replace holding; it is an extra.
- Peek test: 188,607 position-days rebuilt with all prices and volumes hidden after eight cut dates, 0 mismatches (a deliberately cheating version is caught).

**How to code it in Pine v6.** TradingView's manual documents `request.earnings(ticker, field, gaps, lookahead, ignore_invalid_symbol, currency)`, with `ticker` given as `syminfo.tickerid` and `field` one of `earnings.actual`, `earnings.estimate`, `earnings.standardized`; with `barmerge.gaps_on` it returns a value only on the bar where a new figure arrives and `na` otherwise. It also says upcoming reports are available through the `earnings.future_*` built-in variables, and that `strategy.close(..., immediately = true)` fills on the bar's own close. The manual does **not** say whether a report released after the close lands on the report day's bar or on the next one. So the version to code is the two-bar form, which is right either way and was tested here as its own idea (V1, written into the plan before it was run):

| V1, two-bar form | trades | above own normal per trade | t (first half / second half / both) | raw per trade after 0.10% |
|---|---|---|---|---|
| list A | 969 | +0.35% | 2.21 / 3.09 / 3.79 | +0.33% |
| list B | 1,312 | +0.14% | 1.23 / 2.59 / 2.61 | +0.19% |
| both pooled | 2,281 | +0.24% | 1.68 / 3.24 / 3.42 | +0.25% |

```pine
//@version=6
strategy("Earnings big-up drift (Rule 1, two-bar form)", overlay = true,
     default_qty_type = strategy.percent_of_equity, default_qty_value = 100,
     commission_type = strategy.commission.percent, commission_value = 0.05)
zBig = input.float(2.0, "Big reaction, in own daily volatilities")
hold = input.int(3, "Bars to hold")

// E = the daily bar on which a new earnings figure arrives
eps = request.earnings(syminfo.tickerid, earnings.actual, barmerge.gaps_on, barmerge.lookahead_off)
isE = not na(eps)

ret  = close / close[1] - 1
sd60 = ta.stdev(ret, 60)                    // own daily volatility (population form, as in the test)

var float sg = na
if isE
    sg := sd60[1]                           // volatility of the 60 bars BEFORE the report bar

// one bar after E: take whichever of the two bars moved more
if isE[1] and not na(sg)
    z0 = ret[1] / sg
    z1 = ret / sg
    z  = math.abs(z1) > math.abs(z0) ? z1 : z0
    if z >= zBig
        strategy.entry("drift", strategy.long)          // fills at the next open, E+2

// sell at the close of the third bar held
if strategy.position_size > 0 and bar_index - strategy.opentrades.entry_bar_index(0) >= hold - 1
    strategy.close("drift", immediately = true)
```

This code was written from the manual and has not been run in TradingView (no access from here). Two things to check on a chart before trusting it: (1) plot `isE` and confirm it sits on the same bars as the chart's own "E" markers; (2) if you find that `isE` always sits on the reaction bar itself, the strategy is simply one bar later than it needs to be, which is the "one bar late" column above (still positive).

The exact form of Rule 1 (entry at `R+1`) needs the release time. If `earnings.future_time` holds the scheduled time on historical bars, the reaction bar is `prev = earnings.future_time[1]`, `isR = not na(prev) and time_close > prev and time_close[1] <= prev`, and the signal is `ret / sd60[1] >= zBig` on that bar with entry at the next open. The manual confirms the variable exists but says nothing about its values on historical bars, so this is unverified and the two-bar form is the one to use.

### Rule 2: STAY OUT for three days after a big-down earnings reaction (weak, not proven)

- Signal: return on `R` divided by own volatility is -2 or less. For the next three bars, do not open a new long in that stock (for example, do not let a dip-buying rule fire).
- Evidence: from the next open to the third close the stock did 0.37% worse than its own normal on list A (t -2.19 / -2.44 / -3.29) and 0.37% worse on list B (t -3.03 / +0.39 / -2.64). Pooled -0.38% (t -2.78), but almost all of it in the first half (-0.62%, against -0.19% with t -0.52 in 2010-2016), and one bar late it is -0.23% (t -1.88). It misses the pass mark. It is a filter to test on the locked years, not a finding.
- Pine: same detection as Rule 1. `if z <= -zBig` then `blockUntil := bar_index + 3`, and every other entry rule adds the condition `bar_index > blockUntil`. (The two-bar mirror was weaker still: -0.13% on list A, -0.33% on list B.)

### Rule 3: STAY IN through the report (no exit rule for earnings)

- Rule: do not sell because a report is due. Evidence in the section above.
- Pine: nothing to code. To see the report bars, `plotshape(isE)`.

### Running the frozen rules on other dates

`./run_locked.sh <from> <to>` (for example `./run_locked.sh 20170101 20261231`) downloads prices and SEC filing lists up to the second date into `data/lock_<to>/`, rebuilds report dates with the same rule, and prints the same tables as `out/frozen_*.txt`: Rules 1 and 2 as event tests on lists A, B and pooled (with one bar late), the two-bar form, Rule 1 by year and as a portfolio, Rule 3's step-aside comparison, the size of the report day, and the peek test. It was dry-run on development data only (a copy of the 2016 downloads) and reproduced `out/frozen_2010_2016.txt` exactly. Note: with later data the shared downloader will also return list A tickers that were not listed before 2017, so the locked list A is slightly larger than the development one.

## How it could be wrong

The three weakest points of the best result (Rule 1):

1. **Survivors, and the second sample is only half as good.** Both lists are companies that are still large and listed. On list B the gain above normal is 0.26% per trade, not 0.46%; in its first half the t-value is 0.98; at double cost the part above normal is down to about 0.06%; and in the two-bar form that TradingView can actually run, list B makes 0.14% above normal, which is about one round trip of costs. The pooled figure (0.36%, or 0.24% in the two-bar form) is a fairer expectation than list A's, and the true figure on a list that includes the companies that later shrank or vanished could be lower still.
2. **A third sample did not confirm, and the effect is a published one.** The 1994-2002 proxy shows no drift after big-up days (three-day t -1.5). The proxy is poor (it finds the right day 46% of the time and mixes in ordinary big days), so this is weak evidence against, but it is against. Drift after earnings news is one of the best-known published effects, and known effects tend to shrink once they are widely traded. I have not looked at anything after 2016.
3. **It lives on the first open, and it is thin.** The entry is the official opening price on the morning after a big reaction, taken from Yahoo, at an assumed 0.05% a side. Entering one bar late cuts the gain by a third on list A (0.46% to 0.30%) and drops the portfolio's alpha to t 1.64. Each stock gives about one trade a year, so the portfolio numbers only exist for someone watching a long list through earnings season. The main-list result clears the 3.5 bar for 65 tests (3.93), but not by much.

Other limits worth knowing: real report dates exist only from 2003 (2003 itself is thin: 6% of quarters, mostly that year, have no tagged filing and were left out rather than guessed); a small share of reports is probably dated a day late (the day before `R` moves 0.87 normal days on average against about 0.80 on the days around it, while `R` itself moves 2.25 and is the biggest of its five-day window 54% of the time against 20% by chance); BRK-B, BABA and SHOP have few or no tagged filings; seven list B tickers are no longer served by Yahoo (EA, BK, JNPR, WBA, K, JWN, X) and six list A tickers were listed after 2016; all dropped out. `universe.js` holds 83 stock tickers, not the 85 in the brief.

## How to rerun

`./run_all.sh` (needs network access to Yahoo and the SEC; about 15 minutes the first time). It writes `out/analysis.txt` (every table behind this file: coverage, date quality, all 64 planned tests, both luck-check sets, list B, one bar late, neighbours, the day-by-day profile, the proxy), `out/frozen_*.txt` (the frozen rules and test 65), `out/scoreboard.md`, and `out/check_independent.txt` (a second implementation in Python that reproduces the headline row: 864 trades, +0.37% next day, +0.63% over three days, raw).

Files: `PLAN.md`, `fetch_dates.js` (SEC filing lists, list B prices), `build_events.js` (one report date per quarter), `lib.js` (returns, normals, event tests), `tests_ef.js` (families E and F), `proxy.js`, `analyze.js`, `frozen.js`, `scoreboard.js`, `check_independent.py`, `universe_extra.js` (list B), `run_all.sh`, `run_locked.sh`. No price files and no SEC files are in git.
