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
