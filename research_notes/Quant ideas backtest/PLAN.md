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
