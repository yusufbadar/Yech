Frozen before any result was seen.
Dev: entries 1995-01-01..2016-12-31, daily bars. Locked: entries 2017-01-01.. , plus all other timeframes.
Signals on close, fill next open. Costs per side: etf/stock/index/future .02%, forex .01%, crypto .1%.
Fan: anchor = confirmed swing (L bars each side). 1x1 = s * ATR50 per bar, frozen at the anchor.
Families: T trend state, B bounce, X down-fan break, U up-cross of any angle, O overshoot (price ahead of time), each long; shorts mirrored.
Score: mean trade excess over symbol drift, t clustered by month; needs >=3 and plateau (neighbours positive).
Placebos: same rule with fan re-anchored to random bars / random slopes; plain dip rule without any fan.

FROZEN before opening 2017+ :
1x1 = 0.10 x ATR(50) per bar, frozen at anchor. Trend anchor: last confirmed 30-bar swing low. Drop anchor: last confirmed 5-bar swing high.
BUY: close above the up 1x1 AND close below the down 4x1 (Normal) or down 8x1 (Strict). Fill next open.
EXIT: close above 5-bar average, or 10 bars, or stop 4 x ATR(14). Shorts mirrored, optional.
PRIMARY = long, Normal, daily, stock+etf+index. PASS = excess>0 with t>=2 and PF>=1.2.
Everything else (futures, forex, crypto, shorts, Strict, 1W 4h 1h 15m 5m) is reported whatever it shows.
