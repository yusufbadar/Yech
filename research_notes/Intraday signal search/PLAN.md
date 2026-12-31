# Intraday signal search: protocol, written before any result (2026-12-31)

Data: Alpaca market data (paper key, read only), 5-minute bars, all US exchanges, adjusted for splits and dividends, 2016-01 to 2026-12.
Regular session only (9:30 to 16:00 New York). Pre-market kept only as high / low / volume per day. Half days dropped.
Markets: 16 funds (SPY QQQ IWM DIA, 9 SPDR sectors, SMH, TLT, GLD) and 28 large stocks that traded through the whole period (survivors: said plainly).

Split (separate from the daily research, whose locked years stay closed):
  DISCOVER 2016-01-01 .. 2019-12-31
  CONFIRM  2020-01-01 .. 2022-12-31
  LOCKED   2023-01-01 .. 2026-12-31  opened once, only for rules frozen after CONFIRM. The loader hides it unless YI_SET=lock.
Nothing learned here is used to change the daily rules (washout and friends); those are frozen from pre-2017 data only.

Every trade is a day trade: decided at the close of a 5-minute bar, entered at the OPEN of the next bar, out by 16:00 at the latest. No overnight holds.
Result of a trade = its return minus the same market's normal return over the same clock window in the same period (like with like:
the daily miner once produced 35 fake winners by comparing different windows).
One number per day (all markets in a signal that day are averaged), so t-values are honest about crowded days.
Costs judged after the fact: funds 0.02% per side, stocks 0.04% per side (spread plus slip at the open of a 5-minute bar); a rule only counts if it clears double that.

Bars: discovery |t| >= 4 and at least 150 days; confirm same sign and |t| >= 2.5.
Luck check: the whole pipeline again with signals slid by 100 to 700 days, at least 5 times.
