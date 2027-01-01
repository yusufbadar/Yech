# Quant ideas backtest: plan, written before any result was seen (2026-12-31)

Goal: find rules that real quant funds and published research use, that a TradingView Pine v6 strategy can run on a daily chart, and that beat buying and holding after costs.

## Data
Daily bars from Yahoo, adjusted for dividends and splits. 184 markets (universe.js).
- DEV: up to 2016-12-31. All choosing of ideas and settings happens here.
- LOCKED: 2017-01-01 to 2026-12-31. Opened ONCE, by the coordinator, for the final frozen book and its parts. Nothing is changed afterwards.
Honest limits: the idea families are published, and their rough fate after 2016 is public knowledge, so the lock is not perfectly blind. The stock list is today's survivors. Yahoo futures are not roll-adjusted (signals only).

## Method
Decide at the close, trade at the next open. Costs per side: ETFs 0.03%, stocks 0.05%, crypto 0.10%. Idle cash earns T-bills, borrowing costs T-bills + 0.5%.
Every family: sub-periods, 2x costs, one-day delay, neighbours of every setting, placebo, alpha against holding. Every variant tried is logged in trials.log.

## Pass marks for the final book (locked years, after costs)
P1. Sharpe above holding SPY and above a 60/40 SPY/IEF mix.
P2. Alpha against SPY positive with t of 2 or more.
P3. Scaled to SPY's volatility (at most 2x borrowed), it makes more per year than SPY.
P4. At that scale its worst drop is smaller than SPY's.
P5. P1 still holds at double costs.
All five = "beat holding". Otherwise say exactly which failed. Each part is reported whatever it shows.

## Book v1: what goes in, written 2026-12-31 after the eight skeptic reviews and before any combined test

Skeptic verdicts (all 8 families): nothing passes the strict test "more than holding at the same volatility, alpha t >= 2, in more than one
sub-period". What survived as REAL EFFECTS, not as stand-alone winners: (1) the dip bounce, strongest below the 200-day average and on washout
days; (2) the 200-day test as a loss-cutter, not a return source. Everything else (volatility switches, rotation, calendar, cross-section,
intermarket, mixes) is dropped.

Four combined variants will be compared on dev data 1999-2016, SPY and QQQ half each, and ONE is frozen. Selection among 4 is disclosed.
 V1  agents' frozen "trend or dip": long above the 200-day average; below it only two-check dip trades (IBS<0.2 and RSI(2)<20, out on first close above yesterday's high).
 V2  V1 with a 2% band on the 200-day test (the trend family's whipsaw fix).
 V3  V2, and a washout day (7 of 9 sectors in the bottom 20% of range) also opens a dip trade (same exit, but at least 3 days).
 V4  V3 without the own-symbol dip: below trend only washout trades.
Choice rule, fixed now: highest alpha t against holding SPY+QQQ over 1999-2016, unless a simpler variant is within 0.3 of it, then the simpler one.

### Dev result of the four variants (1999-2016, SPY+QQQ, after costs; holding made 5.77%/yr, Sharpe 0.28, worst drop -68.6%)
 V1 12.07%/yr Sharpe 0.63 drop -29.0% alpha t 2.96 | V2 12.85%/yr 0.67 -25.5% t 3.23 | V3 11.51%/yr 0.58 -29.1% t 2.75 | V4 11.60%/yr 0.61 -34.0% t 2.69
 Adding the washout trigger to the combined rule did NOT help (V3, V4 below V1, V2). V2 is best but V1 is simpler and within 0.3, so by the rule fixed above:

### FROZEN 2026-12-31: Book v1 = V1 ("trend or dip") on SPY and QQQ, half each
 Long while the close is above its 200-day simple average. Below it, long only during a dip trade: enter when (close-low)/(high-low) < 0.2
 and RSI(2) < 20, leave on the first close above yesterday's high. Decide at the close, trade at the next open. No leverage, no shorts.
 Honest expectation written before the look: 2011-2016 it made 12.4%/yr against 13.8% for holding (same Sharpe). In a long bull market it should
 roughly match holding or trail slightly, with a smaller worst drop. It will most likely FAIL P3 (more money than SPY at SPY's volatility).
 Reported alongside, each a one-time look, none can replace the book afterwards: V1 on SPY alone and QQQ alone; V2; the two-check dip alone;
 washout in-and-out on SPY, QQQ, IWM; the banded 200-day test alone; V1 on IWM DIA MDY, 9 sectors, EFA EEM, and on the 85 stocks (survivors);
 and these frozen miner signals (pass = same sign as dev and |t| >= 2 on locked years):
   stocks AVOID: own r1 HIGH + own vs-market 20d LOW (1, 3, 5 days); own volburst HIGH + own vs-market 20d LOW (1 day)
   stocks BUY:   own streak LOW + mkt spy_ibs LOW (3 days); own range HIGH + mkt spy_ibs LOW (3 days)
   ETFs BUY:     mkt spy_ibs LOW + mkt sect_above10 LOW (1 day); own vs-market 5d LOW + mkt spy_ibs LOW (3 days)
   both panels:  mkt washout (3 days)

## LOCKED YEARS OPENED ONCE, 2026-12-31 (2017-01-01 to 2026-12-31). Full printout: LOCKED_book1.txt. Nothing may be tuned on these years now.

Book v1 (trend or dip, SPY+QQQ): 14.54%/yr, vol 16.6, Sharpe 0.75, worst drop -25.9%.  SPY: 14.23%/yr, Sharpe 0.68, -34.0%.  60/40: 9.22%/yr, 0.63.  SPY+QQQ held: 17.0%/yr, 0.75.
 P1 PASS (Sharpe above SPY and 60/40)   P2 FAIL (alpha vs SPY t 1.02)   P3 PASS (15.56%/yr at SPY's volatility vs 14.23%)   P4 PASS   P5 PASS
 Verdict: 4 of 5. NOT "beat holding" by our own standard. It matched SPY with a smaller drop and trailed holding SPY+QQQ in return.
 And it does not generalise: on IWM, DIA, MDY and 7 of 9 sectors it made LESS than holding; on 83 stocks -2.0%/yr against holding. Do not sell it as an edge.

Washout (my idea N4, frozen long before): CONFIRMED on unseen years.
 Event test, next 3 days above normal: ETFs +18bp/day t 3.1; stocks +21bp/day t 3.2 (dev: t 2.1 to 3.0).
 In-and-out, in the market 19% of days: SPY 11.6%/yr Sharpe 0.90 drop -14.5% (alpha t 1.95); QQQ 15.6%/yr Sharpe 1.05 drop -11.6% (alpha t 2.34);
 IWM 16.8%/yr Sharpe 1.19 drop -16.4% against 8.1%/yr for holding (alpha t 3.71). Overlay on SPY (borrowed second unit for 3 days): 22.96%/yr, drop -44.5%.
 Caveat: about 48 trade-days a year, bunched in sell-offs (2018, 2020, 2022, 2025); the T-bill interest on idle cash is inside these returns.

Miner signals: AVOID "lagging stock pops" passes at 1 day (t -2.7, -9bp) and fades by 3 to 5 days (t -1.9, -1.7). "Jumpy laggard" 1 day t -2.0 (bare pass).
 All four mined BUY signals FAILED (t 0.5 to 0.8 at their frozen holds). The two-check dip alone: 8.5%/yr, alpha t 0.41: faded.

## After the lock: TradingView check and settings neighbourhood (2026-12-31)

`scripts/Yech_Quant.pine` was compared with this engine trade by trade on SPY 1D: 434 TradingView entries against 432 here, 428 on the same day.
2017-2026 on TradingView (no interest on idle cash): SPY 139 trades, 67% won, +137%; engine without interest: 140 trades, 67%, +142%.
Two script bugs were found by this comparison and fixed: (1) without `margin_long = 50` TradingView dropped every buy whose next open was above the
signal close (93 of 432 entries missing); (2) the day offset was chosen inside `request.security`, where the timeframe is always "D", so intraday charts read
the unfinished day. An independent review then asked for the day clock to follow the sector funds, a fair holding comparison and clearer alerts; all applied.

Settings neighbourhood, dev years only (`tune_washout.js`, output in `TUNE_washout.txt`): 125 settings, 113 positive in both halves on SPY, QQQ and IWM;
the frozen 7 / 20% / 3 days ranks 42 of 125. Not a lucky corner. Nothing was re-tuned: the locked years are used up, so a tuned version could not be checked.
