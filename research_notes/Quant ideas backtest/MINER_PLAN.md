# Signal mining: protocol, written before the first run (2026-12-31)

Idea: stop hand-picking. Build about 50 measurements for every market every day, turn each into "unusually low" and "unusually high"
(bottom or top 20% of its own last 250 days), and test every single condition and every PAIR of conditions, at holds of 1, 3, 5 and 10 days.
That is tens of thousands of ideas per panel.

Panels: (1) 26 stock ETFs (US indexes, countries, sectors), (2) the 85-stock list, (3) 10 other assets (bonds, gold, commodities, property).
Entry at the next open. Result = the position's daily return minus that market's own normal daily return in the same period.
All markets holding a signal on a day are averaged into one number for that day, so one day counts once.

Three stages, in order:
 A  DISCOVER on 1994-2006: keep ideas with |t| of 4 or more and at least 100 days in a position.
 B  CONFIRM on 2007-2016: same sign, |t| of 2.5 or more.
 C  LOCKED 2017-2026: one look, later, only for what is frozen after B.
Luck check: rerun the whole A+B pipeline with the signals slid in time by a random 300 to 3000 days (keeps every pattern inside the signals
and inside the returns, breaks only the link between them). If the real data does not produce clearly more survivors than the slid data, nothing was found.

## Results (2026-12-31, dev data only)
First run looked great (35 "confirmed" on ETFs) and was a BUG: entry-day returns (open to close) were compared with a normal close-to-close day, so every one-day signal looked like a sell. Fixed by comparing open-to-close with normal open-to-close. All 35 vanished.
25,556 ideas per panel. "Luck" = the same pipeline with signals slid in time.
- ETFs: 0 at the strict bar (luck: 0 to 3). At the soft bar (|t| 2.5 in A, 2 in B): 17 real against 0 to 2 by luck. All 17 are the washout family (SPY closes near its low, few sectors above their 10-day average).
- Bonds, gold, commodities: 3 against 0. Nothing.
- 85 stocks: 13 at the strict bar against 0 by luck; 85 at the soft bar against 0 to 1. Two families:
  BUY  a stock on a losing streak / oversold / wide range on a day SPY closes near its low: +10 to 14 bp a day above normal for 3 days (t 3.6 to 4.3 in A, 2.0 to 2.6 in B).
  AVOID a stock that has lagged the market for 20 days (or sits below its 50-day average) and then pops for a day or turns jumpy: 9 to 16 bp a day BELOW normal for 1 to 5 days (t -3 to -4.5 in A, -2.5 to -4.3 in B).
Caveats: the stock list is today's survivors; the one-day effects are smaller than a round trip of costs, so they are timing advice, not a trade.
