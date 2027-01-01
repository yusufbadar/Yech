# Volume and value area: plan, written before any test (2026-12-31)

Question: does volume, used the way chart traders use it, tell a long-only trader anything that price alone does not?

Status when this was written: no price bar had been downloaded or looked at. The price source was blocked in the session's
network at that moment, so nothing below was tuned on data.

## Data

- Daily bars from the shared fetcher (`Quant ideas backtest/fetch.js`, `YQ_END=20161231`), read with `yq.js` `load()`.
  Locked years (after 2016-12-31) never reach the disk.
- Two panels, tested separately:
  - ETF panel, 36 funds: SPY QQQ IWM DIA MDY EFA EEM EWJ VGK FXI EWZ XLF XLK XLE XLV XLI XLP XLY XLU XLB SMH IBB XBI KRE XHB GDX
    TLT IEF LQD HYG TIP GLD SLV DBC USO VNQ.
  - Stock panel: the `universe.js` stock list (today's big companies: SURVIVORS, raw returns are flattered).
- Not used: index symbols (no real volume), old mutual funds (no volume, one price a day), futures, forex, crypto.
- Each market is worked on its own bars. A bar with volume 0 or missing has "no volume" and cannot fire a volume rule.
  A market needs 260 bars of history before its first signal.
- Periods: discovery 1994-01-01 to 2006-12-31, confirmation 2007-01-01 to 2016-12-31.

## Traps and how they are handled

- Raw volume levels are never compared across time. Every measure is a ratio inside a window of at most 250 bars.
- Splits: `fetch_splits.js` stores Yahoo's split events up to 2016-12-31. `check_splits.js` compares median volume 20 bars after
  with 20 bars before every split and with the same figure on non-split dates. Whatever it shows, the whole scoreboard is rerun
  with every stock's volume blanked for 250 bars after each split ("split guard") and both versions are reported.
- Third Friday (option expiry, quarterly index rebalance): the whole scoreboard is rerun with volume blanked on the third Friday of
  each month (the day before if that Friday is a holiday) and no entry signalled on that day, for the rule and for its twin.
- Value area approximation: a real volume profile needs intraday data. Here each day's volume is spread EVENLY over that day's
  low-to-high range, in 100 equal price bins between the window's lowest low and highest high. Point of control (POC) = centre of
  the fullest bin. Value area = start at the POC bin, keep adding the fuller of the two neighbouring bins until 70% of the volume
  is inside; VAL and VAH are its bottom and top edges. The profile for day t uses bars t-L to t-1.
- Anchored VWAP approximation: sum(typical price x volume) / sum(volume) from the anchor bar to today, typical price = (H+L+C)/3.
- Prices are adjusted for dividends and splits, so levels differ slightly from an unadjusted chart.

## What is measured

Signal decided at the close of day t. Buy at the open of t+1, hold H bars (sell at the close of bar t+H), H = 3, 10, 20.
A new signal while holding just extends the hold.

Excess return of a position-day = that day's return minus the same market's own average over the same period (discovery or
confirmation) for the same kind of day: the entry day is open-to-close and is compared with normal open-to-close days, later days
are close-to-close against normal close-to-close days.

One number per day: all markets in a position that day are averaged. t = mean / sd x sqrt(days).

Three figures for every rule, every hold, both panels, both periods:

1. OWN: the volume rule against the market's normal. (What the rule does.)
2. TWIN: the price-only twin against normal. The twin is the same code with every day's volume set to 1 (so OBV becomes a count of
   up and down days, the volume profile becomes time-at-price, VWAP becomes a plain average). Where that leaves nothing
   (volume ratio, dry-up, climax, high-volume premium), the twin is the rule's price condition alone, or "any day" if there is none.
3. ADDS: what volume adds. Mean daily excess while the volume rule has you in and the twin alone would not, MINUS mean daily excess
   while the twin has you in and the volume rule does not. For rules that are "price condition AND volume condition" the first
   group is all rule positions and the second is twin positions that are not rule positions. Standard error clustered by day
   (each day's contribution to the difference is one observation).

For the pure-volume conditions (ratio to average, dry-up, high-volume premium) a second comparison, LOOK-ALIKE: the same rule
with the bar's true range in place of its volume. High volume and wide bars go together, so volume must beat this too.

Each rule has an expected direction from chart lore or the published paper (BUY or SELL). Tests are two-sided; a rule that
"works backwards" is reported as such.

## The ideas: 90 rules

r = close/previous close - 1. "avg_n" = average of the previous n bars, today excluded. TR = true range.

### 1. Volume measures (44 rules)

A. Volume against its average, n = 20, 50 (8 rules). Twin: the day's direction alone. Look-alike: TR in place of volume.
- A_hi_up_n: r > 0 and volume >= 2 x avg_n. BUY.
- A_hi_dn_n: r < 0 and volume >= 2 x avg_n. SELL.
- A_lo_up_n: r > 0 and volume <= 0.5 x avg_n. SELL.
- A_lo_dn_n: r < 0 and volume <= 0.5 x avg_n. BUY.

B. Up-volume against down-volume, N = 10, 20, 50 (6 rules). UD = volume on up days / all volume over N bars. Twin: share of up days.
- B_acc_N: UD >= 0.60. BUY.   B_dis_N: UD <= 0.40. SELL.

C. On-balance volume, N = 20, 50 (8 rules). OBV = running sum of volume signed by r.
- C_obv_up_N: OBV above its N-bar average. BUY.   C_obv_dn_N: OBV below it. SELL.   Twin: the same line built with volume = 1.
- C_div_bear_N: close is the highest close of N bars but OBV is not at its N-bar high. SELL. Twin: close at N-bar high.
- C_div_bull_N: close is the lowest close of N bars but OBV is not at its N-bar low. BUY. Twin: close at N-bar low.

D. Accumulation/distribution and money flow (10 rules). CLV = ((C-L)-(H-C))/(H-L). Twin: volume = 1.
- D_cmf_pos_N / D_cmf_neg_N, N = 20, 50: Chaikin money flow (sum CLV x volume / sum volume over N) >= +0.10 BUY / <= -0.10 SELL.
- D_adl_up_N / D_adl_dn_N, N = 20, 50: accumulation/distribution line above / below its N-bar average. BUY / SELL.
- D_mfi_lo / D_mfi_hi: 14-bar money flow index <= 20 BUY / >= 80 SELL.

E. Volume dry-up, N = 10, 20 (4 rules). Look-alike: TR lowest of N bars.
- E_dry_N: volume is the lowest of the last N bars. BUY. Twin: any day.
- E_drypb_N: close above its 50-bar average, r < 0, volume lowest of N bars. BUY. Twin: close above 50-bar average and r < 0.

F. Volume climax, n = 20, 50 (4 rules). Wide bar = TR >= 2 x average TR of the previous 20 bars. Twin: the wide bar alone.
- F_sellclimax_n: r < 0, wide bar, volume >= 3 x avg_n. BUY.   F_buyclimax_n: r > 0, wide bar, volume >= 3 x avg_n. SELL.

G. Price move per unit of volume (2 rules). ILL = |r| / (close x volume). Ratio = 20-bar mean of ILL / 250-bar mean of ILL.
- G_illiq_hi: ratio >= 1.5. BUY.   G_illiq_lo: ratio <= 0.667. SELL.   Twin: the same ratio of |r| alone.

H. High-volume return premium (Gervais, Kaniel, Mingelgrin 2001) (2 rules). Look-alike: TR.
- H_hvp_hi: today's volume is among the 5 highest of the last 50 bars. BUY.   H_hvp_lo: among the 5 lowest. SELL. Twin: any day.

### 2. Value area (30 rules): L = 20, 60, 250. Twin: the same profile with every day's volume = 1 (time at price).

Levels for day t come from bars t-L..t-1. C1 = previous close.
- V_val_bounce_L: C1 > VAL, low <= VAL, close > VAL. BUY.
- V_val_break_L: C1 >= VAL, close < VAL. SELL.
- V_vah_reject_L: C1 < VAH, high >= VAH, close < VAH. SELL.
- V_vah_break_L: C1 <= VAH, close > VAH. BUY.
- V_poc_support_L: C1 > POC, low <= POC, close > POC. BUY.
- V_poc_resist_L: C1 < POC, high >= POC, close < POC. SELL.
- V_reenter_low_L: C1 < VAL, close >= VAL. BUY.
- V_reenter_high_L: C1 > VAH, close <= VAH. SELL.
- V_thin_up_L / V_thin_dn_L: a "thin" bin holds less than half the average bin's volume AND has a bin at or above the average
  somewhere above it and somewhere below it. Close is in a thin bin, previous close was not, and close > C1: BUY (thin zones are
  crossed quickly, so the move continues). Close < C1: SELL.

### 3. Anchored VWAP (16 rules): four anchors x four conditions. Twin: plain average of typical price from the same kind of anchor.

Anchors: YS = first bar of the calendar year. LL = bar of the lowest low of the last 250 bars. HH = bar of the highest high of the
last 250 bars. BV = bar with the largest volume of the last 250 bars (twin: bar with the largest TR / previous close).
- W_above_X: close > AVWAP. BUY.   W_below_X: close < AVWAP. SELL.
- W_touch_hold_X: the previous 5 closes were each above that day's AVWAP, today's low <= yesterday's AVWAP, close >= it. BUY.
- W_touch_break_X: the previous 5 closes were each above that day's AVWAP, today's close < yesterday's AVWAP. SELL.

## Number of tests

90 rules x 3 holds x 2 panels = 540 primary "ADDS" tests (plus the OWN and TWIN figures of the same 540, reported, not searched
further). Pass marks are set for several hundred tests.

## Pass marks

PASS = "volume adds something", all of:
1. ADDS in discovery: |t| >= 3.5, at least 100 days on each side of the difference.
2. ADDS in confirmation: same sign, |t| >= 2.5, at least 60 days on each side.
3. Look-alike (where defined): same sign in both periods.
4. Luck check: the real number of rules meeting 1+2 is above the largest number in any slid run (see below).
5. Still the same sign in both periods with third Fridays removed, with the split guard, and one bar late.
6. Neighbouring settings: same sign in both periods.
7. Peek test: zero mismatches on a shortened-data rebuild.
8. For a BUY: average excess per trade still positive after double costs. For a SELL / STAY OUT: the raw (not excess) return
   in the window is below the cash rate, otherwise staying out does not pay.

SOFT = marks 1 and 2 loosened to |t| >= 3.0 and |t| >= 2.0. Reported as "suggestive", never as a pass.

Anything else is FAIL. A scoreboard of 540 fails is an acceptable result.

## Luck checks (whole search rerun, nothing can be promoted from them)

- Signal slide (rulebook): every market's rule and twin signals slid together, circularly on the market's own bars, by
  300, 700, 1100, 1600, 2300 and 2900 bars. Count PASS and SOFT.
- Volume slide (specific to this topic): every market's volume series slid by 300, 700, 1100, 1600 and 2300 bars while prices stay
  in place, all rules rebuilt. This is "volume with its usual habits but no link to that day's price". Count PASS and SOFT.

## Robustness runs (whole scoreboard, nothing can be promoted from them)

Third Fridays removed; split guard; one bar late (enter at the open of t+2); double costs.

## Neighbours (only for rules that reach SOFT)

Window lengths one step either side (10/20/50 -> the next value in 5, 10, 15, 20, 30, 50, 75; 250 -> 200 and 300; profile
L 20 -> 15, 30; 60 -> 40, 90), thresholds one step either side (2x -> 1.5x, 2.5x; 0.5x -> 0.4x, 0.67x; 3x -> 2.5x, 4x;
0.60/0.40 -> 0.55/0.45 and 0.65/0.35; CMF 0.10 -> 0.05, 0.15; MFI 20/80 -> 15/85, 25/75; value area 70% -> 60%, 80%;
bins 100 -> 50, 200; top/bottom 5 of 50 -> 3 and 8), holds 5 and 15.

## Against holding (only for rules frozen at the end, at most 3)

`yq.js` `run()`: each market gets 1/N of the account while its signal is on, the rest earns T-bills. Compared with the same panel
held equally: return a year, volatility, Sharpe, worst drop, share of time invested, alpha and its t, at normal and double costs,
and one bar late. Discovery and confirmation separately.

## Hand-in

`run_all.sh` reruns everything. `run_locked.sh FROM TO` runs the frozen rules (and the full scoreboard) on a date range without edits.
If nothing passes, no rule is frozen as a recommendation; the nearest misses are listed and `run_locked.sh` still runs them so the
locked years can be used to confirm the "nothing" verdict.

## Additions of 2026-12-31, written after the code was built and before any real price bar was downloaded

The code was debugged on made-up random-walk bars only (the generator lives outside the repository; none of its output is a result).
On those bars the 540 ADDS t-values had mean about 0 and spread 1.0, with no pass, as they should.

1. Split guard, exact form: no entry is signalled (rule, twin or look-alike) for 250 bars after a split date, so no window
   used for a signal contains bars from both sides of a split. (Stronger than blanking the volume, which the first text said.)
2. Neighbour settings not listed above: G short window 20 -> 15, 30; G long window 250 -> 200, 300; G ratio 1.5 -> 1.25, 2;
   climax wide-bar multiple 2x -> 1.5x, 2.5x; MFI length 14 -> 10, 20; AVWAP look-back 250 -> 200, 300 and "previous closes
   above" 5 -> 3, 8.
3. If nothing reaches SOFT, neighbours are still shown for the 3 nearest misses, ranked by (t discovery + t confirmation)/sqrt(2)
   among tests with the same sign in both periods. They cannot become passes.
4. "Luck" column per idea: share of the pass bar reached = min(|t discovery|/3.5, |t confirmation|/2.5), zero if the signs
   differ, best over holds and panels. The column counts in how many of the 11 slid runs the same idea reached at least that share.
5. Against-holding backtest (`trade.js`) sells at the next open after the last hold bar, as a TradingView strategy would
   (the event study counts to that bar's close). SELL rules are run as "hold the market except for H bars after the signal".
6. The twin is only allowed to signal on bars where the volume rule could be computed (volume present), so the two are compared
   on the same days.

## Additions of 2027-01-01, written AFTER the planned run was seen (descriptive only, no new rule tested)

The planned run gave 0 PASS and 0 SOFT. These lines add reporting, not tests:
1. `report.js` now also lists every test with |ADDS t| >= 3 in discovery, counts tests beyond 2 per panel in real and slid runs,
   and shows, per family, how often the sign matched chart lore in the slid runs.
2. `check_splits.js` also prints its summary for splits before and after 2001.
3. `frozen.txt` (read by `run_locked.sh`): nothing passed, so nothing is frozen as a recommendation. The three most distinct
   nearest misses, ranked by share of the pass bar reached, are listed there only so the locked years can check the "nothing" verdict:
   F_sellclimax_50 (stock, hold 3, run as AVOID), C_obv_up_50 (stock, hold 3, BUY), A_lo_dn_50 (stock, hold 20, BUY).
