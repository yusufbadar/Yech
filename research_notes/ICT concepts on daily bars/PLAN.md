# ICT concepts on daily and weekly bars: plan

Written 2026-12-31, before any price file was on disk and before any test was run.

## Question

The owner's own model is a liquidity sweep followed by an inverse fair value gap. On Nasdaq futures 5-minute bars it lost
money after costs in the earlier test. Two questions here:

1. Do the "smart money" (ICT) concepts carry a measurable edge on DAILY and WEEKLY bars?
2. If they do, is it more than the plain dip effect we already know about?

## How the owner defines the ideas (read from `scripts/`, not changed)

- `Yech_NQ.pine` (30-minute bins): price breaks yesterday's or the overnight high or low; within 4 bins a bin closes through a
  fair value gap that is at most 10 bins old; trade in the direction of the BREAK (a continuation). Gap: bin low above the high
  two bins back (or the mirror). Smallest gap 5% of a normal day.
- `Yech_v3.pine` scalp engine: a key level (previous day, premarket, 1h, 4h) is pierced (no need to close back the same bar);
  then a close through an opposite gap is the trigger, trading AGAINST the pierce (a reversal). Smallest gap 0.1 ATR.
  Pivots are `ta.pivothigh(6, 6)`.
- `Yech_v3.pine` swing engine is a plain dip score (new 10-bar low, 2-bar RSI under 10, close in the bottom quarter, uptrend).
  That is the "plain dip effect" this study must beat.

## Data

Daily bars from `../Quant ideas backtest/fetch.js` with `YQ_END=20161231`. Nothing after 2016-12-31 reaches the disk.
Weekly bars are built from the daily bars (Monday to Friday; open of the first day, close of the last day). The last week in
the file is always dropped because it may be incomplete.

Six panels:

| Panel | Markets | Use |
|---|---|---|
| stock | the 85 stocks in `universe.js` | tradable; SURVIVORS (today's big names) |
| eqETF | SPY QQQ IWM DIA MDY EFA EEM EWJ VGK FXI EWZ and the 15 sector ETFs | tradable |
| otherETF | TLT IEF LQD HYG TIP AGG GLD SLV DBC USO UNG VNQ UUP FXE FXY | tradable |
| index | ^GSPC ^NDX ^DJI ^RUT ^FTSE ^GDAXI ^N225 ^HSI | signal only (not tradable, old opens unreliable) |
| future | the 15 futures | signal only (Yahoo continuous contracts are not roll-adjusted) |
| forex | the 7 pairs and DX-Y.NYB | signal only (no carry, patchy bars) |

Left out, with the reason: the 15 mutual funds (one price a day, so no bar shapes); VIX-type and yield indexes (not asset prices);
SHY and BIL (cash-like); crypto (too little history before the lock).

Periods: A = discovery, B = confirmation. Stock, eqETF, otherETF, index: A = 1994-01-03 to 2006-12-31, B = 2007-01-01 to
2016-12-31. Future and forex start late on Yahoo, so for each of those two panels the split is the midpoint between the
panel's median first bar and 2016-12-31, rounded to 1 January and printed by `data_check.js` before any return is measured.

## Definitions (fixed now)

Bar t has open o, high h, low l, close c. All values use bars up to and including t only.
AR = average of (h - l) over the 20 bars BEFORE t. Close position = (c - l) / (h - l).
Every signal is known at the close of bar t. Entry is the open of bar t+1. Bearish = exact mirror.

Pivots. Bar p is a pivot low with strength K = 3 when its low is strictly below the lows of the 3 bars before and the 3 bars
after. It EXISTS ONLY FROM THE CLOSE OF BAR p + 3. No rule may use it earlier. Same for pivot highs.

| Id | Concept | Bullish rule at bar t |
|---|---|---|
| SW5 SW10 SW20 SW50 | sweep of the N-bar low | l < lowest low of the prior N bars (the level) and c > level |
| SWEQ | sweep of equal lows | the two latest confirmed pivot lows are within 0.1 AR of each other and at most 60 bars apart, no bar since has traded below the lower one (the level); l < level and c > level |
| SWPV | sweep of the last swing low | level = latest confirmed pivot low not yet traded through; l < level and c > level |
| SWPW | sweep of last week's low (daily only; the owner's "key level" one timeframe up) | first bar this week with l < last week's low, and c > that low |
| FVG | fair value gap made | l[t] > h[t-2] and (l[t] - h[t-2]) >= 0.1 AR. Zone = h[t-2] (bottom) to l[t] (top) |
| FVGTAP | return into a gap | first bar within 20 bars after a bullish gap whose low is at or below the zone top, and it closes at or above the zone bottom |
| IFVG | inverse gap | a BEARISH gap at most 20 bars old, not yet inverted; c > zone top. Bullish signal |
| BOS | break of structure | c > latest confirmed pivot high not yet closed through, and the previous break was also up |
| CHOCH | change of character | same break, but the previous break was down |
| OB | order block made | a bullish BOS or CHOCH at t; b = the latest down bar (c < o) before t, at most 5 bars back; c[t] - l[b] >= 2 AR. Zone = l[b] to h[b] |
| OBRET | return into an order block | first bar within 20 bars after the block was made whose low is at or below the zone top, and it closes at or above the zone bottom |
| DISC | discount (a state, not an event) | latest confirmed pivot high H above latest confirmed pivot low L; (c - L) / (H - L) is between 0 and 0.5. Bearish mirror PREM: between 0.5 and 1 |
| DISP | displacement | (h - l) > 2 AR and close position >= 0.75 |

Combinations (the second event at bar t, the first at bar t-4 to t):

| Id | Rule |
|---|---|
| SWn>DISP | SWn in the last 4 bars or today, then DISP today (n = 5, 10, 20, 50) |
| SWn>IFVG | SWn in the last 4 bars or today, then IFVG today (n = 5, 10, 20, 50). THE HEADLINE IS SW20>IFVG, DAILY, HOLD 5 |
| PWP>IFVG | daily only, owner's v3 form: last week's low pierced for the first time this week (any close) in the last 4 bars or today, then bullish IFVG today |
| PWB>IFVG | daily only, owner's NQ form (continuation): last week's HIGH broken for the first time this week in the last 4 bars or today, then bullish IFVG today |
| ZONE | bullish OBRET or FVGTAP today, DISC true today, and close above its 200-bar average (40-bar on weekly) |
| ZONEW | daily only: same, but "trend up" = the latest structure break on WEEKLY bars, using only weeks that ended before this week, was up |

Every row has a bearish mirror. Signals: 56 on daily bars, 48 on weekly bars.

## Plain twins (no ICT content)

| ICT signal | Plain twin |
|---|---|
| SWn | LOWn: any new n-bar low. LOWTOPn: new n-bar low and close in the top half of the bar |
| SWPW | LOWPW: first bar this week below last week's low |
| SWEQ, SWPV | LOW20, LOWTOP20 |
| FVG | THRUST: c > h[t-2] |
| FVGTAP, OBRET | PB20: first bar within 20 bars after a close above the prior 20-bar high that has c < c[t-1] and l < l[t-1] |
| IFVG | UP3: c > highest high of the prior 3 bars |
| BOS, CHOCH, OB | BRK20: c > highest high of the prior 20 bars |
| DISC | POS20: c below the midpoint of the 20-bar high-low range |
| DISP | BIGUP: one-bar return >= 2 times its 60-bar standard deviation |
| SWn>DISP, SWn>IFVG, PWP>IFVG | REVn: a new n-bar low in the last 4 bars or today, and c > highest high of the prior 3 bars (n = 5 for the PW rows) |
| ZONE, ZONEW | DIPUP: 2-bar RSI below 10 and close above its 200-bar average |

The comparison is always the ICT signal against "twin fired but the ICT signal did not".

Washout days (known result): at least 7 of the 9 SPDR sectors close in the bottom 20% of their day's range.

## Measurement

- Hold k = 1, 3, 5, 10, 20 bars. In from the open of t+1 to the close of t+k. A new signal while in a position restarts the count.
- Excess return E0: the position's return each day minus that market's own average for the same kind of day in the same
  period (open-to-close for the entry day against average open-to-close; close-to-close for later days against average close-to-close).
- One number per day: the average E0 over every market of the panel that is in a position that day. t = mean / sd x sqrt(days).
- E1, "beyond the plain dip": E0 minus the average E0, at the same age, of ALL bars in that panel and period that were in the
  same plain state. State = 5-bar return in units of its own volatility (5 buckets, cut at -1.5, -0.5, 0.5, 1.5) x close
  position (3 buckets) x new 20-bar low, new 20-bar high or neither x above or below the 200-bar average. A state with fewer
  than 200 bars falls back to the first two only.
- Twin test: per day, average E0 of ICT positions minus average E0 of twin-only positions, on days that have both (paired).
  Also the unpaired version (Welch) over all days, shown next to it.
- Washout test (stock and eqETF, holds 3 and 5, bullish sweep signals): the signal on washout days against other days; and on
  washout days, markets that fired against markets that did not.
- Costs per side: ETFs 0.03%, stocks 0.05%. "Net per trade" = average E0 per position day x average days per trade, minus two
  sides of cost. Shown at double cost too. Future, forex and index rows show no net figure (signal only).

## Pass marks

Count of tests in the main grid: (56 daily + 48 weekly signals) x 5 holds x 6 panels = 3,120. So the bar is |t| of 4.

1. EDGE. Strict: |t| >= 4 in A with at least 100 days in a position, and the same sign with |t| >= 2.5 in B with at least 60 days.
   Soft: |t| >= 3 in A and |t| >= 2 in B, same sign. The whole grid is rerun with every signal slid in time by 311, 733, 1217,
   1999 and 2741 bars (weekly: 61, 147, 243, 400, 548). Real strict count must be above the largest of the five luck counts and
   real soft count at least 3 times the average luck soft count, or nothing was found.
2. BEYOND PLAIN. E1 has the sign of E0 with |t| >= 2.5 in A and >= 2 in B, and the paired twin difference has the same sign in
   both periods with |t| >= 2 in each.
3. TRADABLE (stock, eqETF, otherETF only). Net per trade positive at double cost in both periods; entering one bar later keeps
   the sign and at least half of E0; the neighbour settings keep the sign in both periods; peek test shows zero mismatches; and
   a portfolio backtest with `yq.run` (costs, T-bill on idle cash) has alpha against holding the same panel with t >= 2 in
   each period.

A frozen rule needs all three. A bearish signal that passes 1 and 2 can be frozen as STAY OUT without 3.
If nothing passes, the result is "nothing here", and `run_locked` still runs the headline rule so the coordinator can check
that nothing stays nothing.

Whatever the grid shows, the headline SW20>IFVG rule gets the full treatment (twins, costs, one bar late, neighbours, peek
test, backtest against holding on the stock panel, the eqETF panel, SPY alone and QQQ alone), because the owner asked for a
direct answer on it.

## Neighbours (run only for the headline and for anything that passes the soft EDGE mark)

Pivot strength 2 and 5. Sweep window 2 and 6 bars. Gap age 10 and 40. Smallest gap 0, 0.25, 0.5 AR. Equal-low tolerance
0.05 and 0.2 AR. Order block move 1.5 and 3 AR. Displacement 1.5 and 2.5 AR. Zone life 10 and 40 bars.

## Peek test

`peek.js` rebuilds every signal of every market on data cut short at 6 points and compares the last 300 bars before each cut
with the full build. Mismatches must be zero. To prove the test bites, it also runs one deliberately cheating signal (a pivot
low used on its own bar, three bars before it can be known) and must report mismatches for it. The cheat's fake "edge" is
printed, labelled as fake, to show the size of the trap.

## What is not allowed to happen

No look at any bar after 2016-12-31. No new idea without a dated line appended below, before it runs. No number in
`RESULTS.md` that `run_all.sh` does not print.

## Appended later

2026-12-31, after the code was written and before any price file existed on disk (the price host was still blocked):

- The stock list in `universe.js` has 83 names, not 85. Nothing else changes.
- Combinations are also compared with each of their own parts (the part fired on a bar, the combination did not). These
  rows are shown but only the plain twins count for pass mark 2. `PWB>IFVG` gets `UP3` as its plain twin (missing above).
- A signal that fires while its position is still open extends the position; that day is counted as an ordinary
  close-to-close day, not as a new entry. This matters for DISC and PREM, which are states and are true for days in a row.
- The code was checked two ways that need no market data: `selftest.js` (hand-made bars where each definition must fire on
  a known bar) and `null_check.sh` (the whole grid and the peek test on made-up random-walk bars, where a sound pipeline
  must find about nothing). Neither is a result about markets.
- "Net per trade" pass mark 3 uses the grid cell itself; the neighbour, peek and backtest parts of mark 3 are checked by
  hand for any cell that gets that far.

2027-01-01, after the first full run (zero cells passed, real or slid). These are checks of the engine and of the data, not
new trading ideas; they are added to `run_all.sh` as `extra_checks.js`, written down here before running:

- Engine check: the known washout result (SPY bought at the next open after a washout day, 3 days, 1999-2016) must come out
  close to the figure in `START_HERE.md` (+0.45% over 3 days, t about 3) when measured with this engine.
- Data check for the forex panel: the grid showed very large one-day t-values there in period B only, with the "wrong" sign.
  Check whether the next bar's open-to-close return depends on where the close sits inside the bar (top fifth against
  bottom fifth), per panel and period, at the next bar and one bar later. A liquid market should show almost nothing.
- A softer descriptive count, decided after seeing that nothing passed and so NOT a pass mark: cells with |t| >= 2 in both
  periods and the same sign, real against slid.
