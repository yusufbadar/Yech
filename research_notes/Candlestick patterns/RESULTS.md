# Candlestick and bar patterns on daily bars: results

Price source: reachable (Yahoo, through the shared `fetch.js` with `YQ_END=20161231`; the first attempt was blocked by the
session's network settings, which were then opened). Shared sanity check: SPY held 2003-2016 prints 8.95% a year, Sharpe 0.487.
No bar after 2016-12-31 was downloaded, printed or tested. Everything below can be rebuilt with `./run_all.sh` (about 10 minutes).

## Verdict

**Candlestick and bar patterns add nothing measurable on daily bars.** Of 9,440 tests (40 patterns x 10 contexts x 4 holds x 6
classes of market), none passed: no pattern, alone or in the context the textbooks demand, beat luck, and not one of the 40
textbook claims cleared the bar in any class. How sure: sure that nothing here is big enough to trade (anything of about 15 to 30
basis points per day in position, depending on the hold, would have been found, and the luck runs, the one-bar-late run and the peek test are all clean);
not sure that every pattern is exactly zero, because stocks show a faint excess of middling results that is mostly explained by the
size of the recent move rather than the shape of the candle.

There is nothing to code into the TradingView strategy from this topic: no BUY, no SELL, no STAY OUT.

## What was tested

- **Markets**: 160 of the 184. ETF 43 (28 asset + 15 sector), STOCK 77 (today's big names: **survivors**; 6 of the 83 have no
  bars before 2017), INDEX 9 price indexes, VOLRATE 9 volatility and yield indexes, FUTURE 15, FOREX 7. The last four are
  signal-only. Not testable: the 15 old mutual funds (one price a day, so no candle) and the 3 crypto markets (too short before the lock).
- **Patterns**: 40, each defined by exact arithmetic in `PLAN.md` before any download (body and wicks as fractions of the bar's
  range and of the 20-day average range). Hammer and hanging man are the same shape on opposite sides of a trend, likewise
  shooting star and inverted hammer, so they are one shape tested in both contexts.
- **Contexts**: alone; after a 5-day or 20-day decline or advance; at a 20-day low or high; above or below the 200-day average; on high volume.
- **Holds**: 1, 3, 5, 10 bars, entry at the next open.
- **Periods**: discovery (A) 1994-2006, confirmation (B) 2007-2016; futures 2000-2008 and 2009-2016; forex 1997-2006 and 2007-2016.
- **One number per day**: all markets of a class in a position on a date are averaged into one number before testing.
- **Three comparisons per test**:
  - **tN**: against the same market's normal days (entry day open-to-close against normal open-to-close, later days close-to-close against close-to-close);
  - **tC**: against other markets of the class that were in the SAME context on the same day and did NOT show the pattern
    (so "hammer after a decline" is compared with "decline, no hammer", which removes the known dip effect);
  - **tM**: as tC, but the other markets must also have made a move of similar size (is it the candle, or just how far price moved?).
- **Pass mark**: abs t of 4 in A, and the same sign with abs t of 2.5 in B ("strict"). A softer mark (3 and 2) is reported only to show the shape of the evidence.
- **Luck check**: the whole search run 20 more times with every signal slid in time by 311 to 2,999 bars.
- **Count**: 9,440 tests, of which 7,152 had enough days, each read three ways; plus about 300 follow-up cells (section "Follow-up") that change no verdict.

## Scoreboard

### By class: real against luck

| Class | Markets | Tests (enough data) | Strict passes on tN: real / slid average / slid highest | Strict passes on tC: real / slid average / slid highest | Soft passes on tN: real / average / highest | Soft passes on tC: real / average / highest | Strict passes one bar late (tN / tC) | Result |
|---|---|---|---|---|---|---|---|---|
| ETF | 43 | 1,600 (1,385) | 0 / 0.0 / 0 | 0 / 0.0 / 0 | 0 / 0.0 / 0 | 0 / 0.1 / 1 | 0 / 0 | nothing |
| STOCK (survivors) | 77 | 1,600 (1,531) | 0 / 0.0 / 0 | 0 / 0.0 / 0 | 3 / 0.1 / 1 | 3 / 0.0 / 0 | 0 / 0 | nothing at the bar; 3 soft passes, see near misses |
| INDEX (signal-only) | 9 | 1,600 (1,161) | 0 / 0.0 / 0 | 3 / 0.0 / 0 | 1 / 0.1 / 1 | 10 / 0.1 / 1 | 0 / 0 | 3 strict tC passes, all a time-zone effect, see below |
| VOLRATE (signal-only) | 9 | 1,600 (1,030) | 0 / 0.0 / 0 | 0 / 0.0 / 0 | 0 / 0.1 / 2 | 0 / 0.0 / 0 | 0 / 0 | nothing |
| FUTURE (signal-only) | 15 | 1,600 (1,296) | 0 / 0.0 / 0 | 0 / 0.0 / 0 | 0 / 0.0 / 0 | 0 / 0.0 / 0 | 0 / 0 | nothing |
| FOREX (signal-only) | 7 | 1,440 (749) | 0 / 0.0 / 0 | 0 / 0.0 / 0 | 0 / 0.0 / 0 | 0 / 0.0 / 0 | 0 / 0 | nothing (and half the bars unusable, see data notes) |

Tests that met all four of the plan's conditions for REAL: **0**.

### Every pattern

Numbers are t-values as "discovery / confirmation". The textbook test is the context the books demand, held 5 bars.
"Strongest of 40" is the pattern's biggest abs tC in discovery among its 40 tests in that class, which is the most flattering
pick possible; its confirmation value is the honest one. The after-cost column is the STOCK strongest test in the confirmation
years only, per trade, in the direction of the discovery sign, after a round trip of costs (0.05% a side) and at double cost.
The same table for all six classes, with tN and tM, is in `SCOREBOARD.md`; all 9,440 rows are in `scoreboard_full.csv`.

| # | Pattern | What the books say | Textbook test, tC in A / B: ETF | Textbook test, tC in A / B: STOCK | Strongest of 40 tests, tC in A / B: ETF | Strongest of 40 tests, tC in A / B: STOCK | Strict passes, all 6 classes (tN / tC) | Soft tC passes, all classes: real / slid average | STOCK strongest test in B, bp per trade after cost (2x cost) | Pass or fail |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | hammer_shape | hammer: BUY after a 5-day decline<br>hanging man: SELL after a 5-day advance | +2.6 / -0.2<br>+0.2 / -0.5 | +0.0 / +0.1<br>-0.2 / -0.0 | dec5, 10d, buy: +2.7 / -0.7 | below200, 1d, sell: -3.5 / -0.4 | 0 / 0 | 0 / 0.0 | +12 (+2) | FAIL |
| 2 | star_shape | shooting star: SELL after a 5-day advance<br>inverted hammer: BUY after a 5-day decline | -0.1 / -1.2<br>-0.5 / -0.1 | -0.1 / -0.8<br>+1.6 / -1.8 | high20, 3d, sell: -1.7 / -0.2 | below200, 1d, buy: +2.9 / -0.1 | 0 / 0 | 0 / 0.0 | +6 (-4) | FAIL |
| 3 | pin_bull | BUY after a 5-day decline | +0.4 / -0.1 | -1.8 / -0.9 | adv5, 1d, buy: +1.9 / -0.8 | dec5, 3d, sell: -2.9 / -0.4 | 0 / 0 | 0 / 0.0 | +2 (-8) | FAIL |
| 4 | pin_bear | SELL after a 5-day advance | +0.5 / +0.8 | +1.1 / +1.0 | dec5, 10d, buy: +2.5 / +0.2 | low20, 1d, buy: +3.3 / +0.5 | 0 / 0 | 0 / 0.0 | +26 (+16) | FAIL |
| 5 | doji | SELL after a 5-day advance<br>BUY after a 5-day decline | -0.5 / +1.0<br>+1.0 / -0.1 | +0.3 / +2.3<br>+0.2 / -2.0 | low20, 3d, buy: +2.2 / +1.0 | below200, 5d, buy: +2.8 / -0.6 | 0 / 0 | 0 / 0.0 | -11 (-21) | FAIL |
| 6 | doji_longleg | SELL after a 5-day advance<br>BUY after a 5-day decline | +0.2 / -0.7<br>-0.7 / +0.7 | +0.2 / +1.2<br>-1.1 / -0.2 | low20, 3d, buy: +1.7 / +1.1 | dec5, 10d, sell: -1.5 / +0.2 | 0 / 0 | 0 / 0.0 | -8 (-18) | FAIL |
| 7 | doji_dragonfly | BUY after a 5-day decline | +0.3 / -0.3 | -0.5 / +0.5 | adv20, 10d, sell: -2.3 / -0.9 | high20, 5d, sell: -1.9 / +1.7 | 0 / 0 | 0 / 0.0 | -45 (-55) | FAIL |
| 8 | doji_gravestone | SELL after a 5-day advance | -0.4 / +0.7 | -0.8 / +0.2 | low20, 5d, buy: +1.7 / +0.3 | dec20, 10d, buy: +2.1 / +0.7 | 0 / 0 | 0 / 0.0 | +124 (+114) | FAIL |
| 9 | spinning_top | SELL after a 5-day advance<br>BUY after a 5-day decline | -1.1 / +0.1<br>+0.0 / -0.4 | +2.1 / +1.4<br>+0.4 / -0.4 | below200, 1d, sell: -2.4 / +0.3 | low20, 10d, sell: -2.9 / -0.2 | 0 / 0 | 0 / 0.0 | -23 (-33) | FAIL |
| 10 | marubozu_white | BUY any time | +0.6 / +0.4 | -2.6 / -0.8 | above200, 10d, sell: -2.3 / +0.7 | none, 5d, sell: -2.6 / -0.8 | 0 / 0 | 0 / 0.1 | -14 (-24) | FAIL |
| 11 | marubozu_black | SELL any time | -0.2 / +1.4 | +0.6 / -0.2 | low20, 5d, sell: -2.0 / -0.3 | adv5, 10d, buy: +2.3 / -0.4 | 0 / 0 | 0 / 0.0 | -11 (-21) | FAIL |
| 12 | wide_up | BUY any time | +1.1 / +0.6 | -0.1 / +0.3 | above200, 5d, buy: +2.0 / +1.0 | high20, 10d, buy: +2.2 / +1.0 | 0 / 0 | 0 / 0.0 | -12 (-22) | FAIL |
| 13 | wide_down | SELL any time | +2.6 / +0.6 | -1.3 / -0.2 | none, 5d, buy: +2.6 / +0.6 | low20, 5d, sell: -3.2 / -2.0 | 0 / 0 | 0 / 0.0 | -24 (-34) | FAIL |
| 14 | nr4 | no direction claimed | -0.4 / -0.0 | -0.8 / +0.8 | below200, 10d, sell: -1.6 / -2.0 | dec20, 5d, sell: -1.9 / +0.5 | 0 / 0 | 0 / 0.1 | -6 (-16) | FAIL |
| 15 | nr7 | no direction claimed | -0.2 / -1.0 | -0.4 / +1.3 | dec20, 10d, sell: -1.7 / -0.9 | adv20, 10d, buy: +2.1 / -0.6 | 0 / 0 | 0 / 0.0 | +3 (-7) | FAIL |
| 16 | inside | no direction claimed | +0.7 / +0.5 | +2.2 / +0.1 | above200, 3d, sell: -2.0 / +0.9 | hivol, 1d, sell: -2.4 / -0.3 | 0 / 0 | 0 / 0.0 | -26 (-36) | FAIL |
| 17 | outside_up | BUY after a 5-day decline | +0.0 / -0.3 | -1.9 / -0.3 | none, 1d, buy: +1.8 / -1.1 | dec20, 5d, sell: -2.4 / -0.6 | 0 / 0 | 0 / 0.0 | -9 (-19) | FAIL |
| 18 | outside_down | SELL after a 5-day advance | +1.2 / +1.1 | +0.6 / -1.0 | adv5, 10d, buy: +2.1 / +1.2 | none, 1d, sell: -2.9 / -1.2 | 0 / 0 | 1 / 0.0 | -18 (-28) | FAIL |
| 19 | keyrev_up | BUY at a 20-day low | +1.2 / -1.1 | -1.5 / -0.5 | dec20, 5d, buy: +2.6 / -0.8 | dec5, 3d, sell: -3.2 / -1.2 | 0 / 0 | 0 / 0.0 | -7 (-17) | FAIL |
| 20 | keyrev_down | SELL at a 20-day high | -0.8 / -0.5 | +0.4 / +0.1 | hivol, 1d, sell: -2.3 / +2.3 | above200, 1d, sell: -2.5 / -1.0 | 0 / 1 | 3 / 0.0 | -13 (-23) | FAIL (INDEX strict tC pass is a time-zone effect, see below) |
| 21 | engulf_bull | BUY after a 5-day decline | -0.7 / -2.0 | -1.8 / -0.5 | adv20, 1d, buy: +2.3 / +0.5 | dec20, 10d, sell: -2.7 / +0.2 | 0 / 0 | 0 / 0.0 | +14 (+4) | FAIL |
| 22 | engulf_bear | SELL after a 5-day advance | -1.4 / -0.2 | +0.8 / -0.5 | high20, 1d, sell: -1.6 / -0.6 | below200, 1d, sell: -2.5 / -0.1 | 0 / 0 | 1 / 0.0 | -37 (-47) | FAIL |
| 23 | harami_bull | BUY after a 5-day decline | -0.9 / +1.4 | -0.2 / -0.3 | dec20, 1d, buy: +2.0 / +0.4 | high20, 3d, sell: -3.8 / -0.2 | 0 / 0 | 1 / 0.0 | +3 (-7) | FAIL |
| 24 | harami_bear | SELL after a 5-day advance | +0.4 / -1.0 | +1.5 / +0.8 | high20, 5d, buy: +2.2 / -0.7 | below200, 10d, sell: -2.8 / +1.2 | 0 / 0 | 0 / 0.0 | -20 (-30) | FAIL |
| 25 | piercing | BUY after a 5-day decline | -1.2 / -1.2 | -2.2 / -0.0 | below200, 5d, sell: -1.9 / -0.1 | low20, 1d, sell: -2.8 / -1.7 | 0 / 0 | 0 / 0.0 | +4 (-6) | FAIL |
| 26 | darkcloud | SELL after a 5-day advance | +0.5 / -0.2 | +0.7 / -0.9 | adv5, 10d, buy: +2.4 / +0.8 | above200, 3d, buy: +1.7 / -0.2 | 0 / 0 | 0 / 0.0 | -16 (-26) | FAIL |
| 27 | tweezer_bottom | BUY after a 5-day decline | +0.3 / +1.1 | -1.0 / +1.8 | dec20, 10d, sell: -2.1 / +0.8 | hivol, 10d, buy: +2.5 / -0.4 | 0 / 0 | 0 / 0.0 | -56 (-66) | FAIL |
| 28 | tweezer_top | SELL after a 5-day advance | -0.5 / -0.3 | +0.3 / +0.1 | dec5, 10d, buy: +1.6 / -1.7 | above200, 1d, sell: -2.0 / -2.3 | 0 / 0 | 0 / 0.0 | -6 (-16) | FAIL |
| 29 | tworev_up | BUY after a 5-day decline | +1.2 / +0.1 | -2.0 / +1.1 | hivol, 5d, buy: +2.5 / -1.4 | high20, 1d, buy: +2.2 / -1.5 | 0 / 0 | 0 / 0.0 | -22 (-32) | FAIL |
| 30 | tworev_down | SELL after a 5-day advance | -0.1 / +1.4 | +0.4 / -1.3 | adv5, 10d, sell: -1.2 / +0.7 | hivol, 10d, sell: -2.1 / +1.7 | 0 / 0 | 0 / 0.0 | -143 (-153) | FAIL |
| 31 | morning_star | BUY after a 5-day decline | -0.8 / -0.7 | +0.3 / +0.1 | low20, 5d, sell: -1.7 / +0.0 | hivol, 1d, buy: +1.4 / +0.2 | 0 / 0 | 0 / 0.0 | -17 (-27) | FAIL |
| 32 | evening_star | SELL after a 5-day advance | +0.7 / -0.5 | +1.5 / +0.0 | below200, 3d, sell: -2.1 / +1.1 | high20, 10d, buy: +2.8 / -0.2 | 0 / 0 | 0 / 0.0 | -43 (-53) | FAIL |
| 33 | morning_star_gap | BUY after a 5-day decline | +0.1 / +0.6 | +1.9 / -0.3 | dec20, 5d, sell: -1.7 / +1.4 | above200, 5d, buy: +2.4 / -0.3 | 0 / 0 | 0 / 0.0 | -11 (-21) | FAIL |
| 34 | evening_star_gap | SELL after a 5-day advance | -0.6 / -0.4 | +0.7 / -0.3 | adv5, 3d, sell: -1.8 / -0.3 | none, 1d, sell: -1.8 / -1.0 | 0 / 0 | 0 / 0.0 | +4 (-6) | FAIL |
| 35 | soldiers | BUY any time | +0.4 / -1.5 | -0.6 / +1.9 | adv5, 10d, sell: -0.6 / -1.0 | above200, 10d, sell: -0.9 / +1.9 | 0 / 0 | 0 / 0.0 | -144 (-154) | FAIL |
| 36 | crows | SELL any time | -0.6 / +0.5 | -0.2 / +0.6 | above200, 5d, sell: -1.0 / +0.2 | adv20, 10d, sell: -1.5 / -0.3 | 0 / 0 | 0 / 0.0 | +43 (+33) | FAIL |
| 37 | threerev_up | BUY after a 5-day decline | +0.3 / -0.3 | -2.9 / -1.1 | hivol, 10d, sell: -1.9 / +0.3 | none, 10d, sell: -3.8 / +0.2 | 0 / 2 | 5 / 0.1 | +9 (-1) | FAIL (INDEX strict tC pass is a time-zone effect, see below) |
| 38 | threerev_down | SELL after a 5-day advance | +2.0 / +0.4 | +1.6 / -0.8 | above200, 5d, buy: +3.0 / -0.4 | low20, 1d, sell: -3.5 / -0.1 | 0 / 0 | 1 / 0.0 | -25 (-35) | FAIL |
| 39 | gap_up | BUY any time | -1.0 / -1.4 | -1.3 / -2.4 | low20, 1d, sell: -2.9 / -1.6 | none, 10d, sell: -2.8 / -1.5 | 0 / 0 | 0 / 0.0 | -9 (-19) | FAIL |
| 40 | gap_down | SELL any time | -0.3 / +1.0 | -0.4 / +0.4 | dec20, 5d, buy: +1.4 / -0.6 | hivol, 1d, sell: -5.0 / -2.0 | 0 / 0 | 1 / 0.0 | +11 (+1) | FAIL |

### Do the books at least get the direction right?

The directional textbook tests with enough data, counted across the two periods. "Right" = the claimed sign in both periods,
"wrong" = the opposite sign in both; pure chance gives one in four each.

| Class | Textbook tests | Right / wrong against normal days (tN) | Right / wrong against the context alone (tC) | Right / wrong against the same move (tM) | Cleared the strict bar |
|---|---|---|---|---|---|
| ETF | 42 | 21 / 8 | 10 / 9 | 10 / 5 | 0 |
| STOCK | 42 | 15 / 14 | 5 / 18 | 6 / 16 | 0 |
| INDEX | 35 | 10 / 8 | 4 / 14 | 5 / 12 | 0 |
| VOLRATE | 32 | 19 / 5 | 4 / 7 | 8 / 5 | 0 |
| FUTURE | 37 | 8 / 13 | 5 / 17 | 9 / 8 | 0 |
| FOREX | 23 | 6 / 5 | 3 / 5 | 5 / 6 | 0 |
| All | 211 | 79 / 53 | 31 / 70 | 43 / 52 | 0 |

This is the trap from the brief, in numbers. Against normal days the books look right more often than chance on ETFs (21 of 42),
because a "bullish pattern after a decline" is mostly just "after a decline". Compared with the decline alone, ETFs fall to
10 right and 9 wrong: a coin toss. On stocks the books are more often wrong than right (5 against 18): a bullish candle is an
up move, and in big stocks a short up move tends to give a little back.

## Frozen rules

**None.** Nothing passed, so nothing is frozen and nothing should be coded.

`run_locked.js` is provided anyway so the locked years can confirm the nearest misses stay dead. It runs the six tests in
`frozen.json` (the three STOCK soft passes and the three INDEX strict tC passes, all labelled FAIL) on any date range as one period:

    YQ_SET=lock YQ_DATA=<folder with the full history> node run_locked.js 20170101 20261231

It was checked on 2007-2016, where it reproduces the confirmation figures; on a locked range without `YQ_SET=lock` it prints "no days in range".

## The near misses, and why they are not results

**INDEX: three strict passes on tC, all explained away.** `threerev_up` (alone, and after a 5-day decline) and `keyrev_down`
(alone), hold 1 day: tC of -4.1/-2.8, -5.0/-3.2 and +4.7/+3.2. The INDEX class mixes Asian, European and US indexes under one
calendar date. A US index that rallies on date d is compared next day with Asian and European indexes that closed before that
rally and catch up a day later, so the US index looks as if it "reverses". Inside the US and inside Europe the effect is gone, and it
is absent on the 43 ETFs; it lingers in one of the three only in the two-market Asia group, where Tokyo and Hong Kong still close
two hours apart (`FOLLOWUP.md`):

| Test (hold 1), tC in A / B | All 9 indexes, one date | US indexes only | Europe only | Asia only | 43 ETFs (one clock) |
|---|---|---|---|---|---|
| threerev_up, alone | -4.1 / -2.8 | -0.7 / -0.7 | +1.4 / +0.0 | -1.1 / -1.9 | -0.1 / -1.0 |
| threerev_up, after a 5-day decline | -5.0 / -3.2 | -1.3 / +0.6 | +0.7 / +0.0 | -3.9 / -2.3 | -1.1 / -0.7 |
| keyrev_down, alone | +4.7 / +3.2 | +0.4 / +0.1 | +1.0 / +0.0 | +1.0 / +2.2 | -0.4 / +1.5 |

All three also fail the plan's size-of-move condition (tM in B is -1.6, -1.8 and +1.8, short of 2), one bar late their tC
shrinks to -0.2/-1.7, +0.2/-1.0 and +0.6/+1.1, and index opens are not prices anyone can trade at.

**STOCK: three soft passes (luck gave at most 1 on tN and 0 on tC in 20 runs), none at the strict bar.**

| Test | tN in A / B | tC in A / B | tM in A / B | One bar late, tC in A / B | Excess per trade, bp, A / B | Why it is not a result |
|---|---|---|---|---|---|---|
| gap_down on high volume, hold 1 (stock does worse next day) | -4.4 / -1.5 | -5.0 / -2.0 | -0.8 / -1.4 | -3.6 / -1.8 | -30 / -21 | confirmation misses 2.5; tM says it is the size of the drop, not the gap; nothing on ETFs (-0.7 / -0.9) |
| threerev_down on high volume, hold 1 | -2.5 / -0.9 | -3.5 / -3.2 | -2.8 / -1.5 | +0.1 / -0.6 | -15 / +7 | discovery misses 4; gone one bar late; per trade it flips sign in B |
| harami_bull at a 20-day high, hold 5 | -3.7 / -2.1 | -3.3 / -2.2 | -2.7 / -2.3 | -1.7 / -1.7 | -47 / -32 | misses both marks; the 3-day hold next to it fails B (-3.8 / -0.2); nothing on ETFs (-0.8 / +1.2) |

Note the third one is a "bullish" pattern whose only hint is bearish.

**Is there a weak edge spread thinly over many patterns?** Count of tests with abs t of 2 or more and the same sign in both periods
(chance: about 0.1% of tests), real against the 20 slid runs (average / highest):

| Class | Against normal days (tN) | Against the context alone (tC) | Against the same move (tM) |
|---|---|---|---|
| ETF | 2 against 0.3 / 1 | 0 against 1.4 / 4 | 2 against 0.8 / 2 |
| STOCK | 13 against 0.4 / 2 | 10 against 1.1 / 4 | 5 against 1.6 / 4 |
| INDEX | 8 against 0.8 / 3 | 13 against 0.2 / 2 (time-zone effect) | 4 against 0.1 / 2 (time-zone effect) |
| VOLRATE | 4 against 1.0 / 4 | 0 against 0.4 / 3 | 0 against 0.2 / 2 |
| FUTURE | 1 against 0.8 / 4 | 3 against 0.8 / 3 | 1 against 0.8 / 4 |
| FOREX | 0 against 0.3 / 2 | 1 against 0.1 / 1 | 0 against 0.1 / 1 |

ETFs, futures, forex and the volatility indexes look like luck on every line. Stocks do not: 13 and 10 against a luck ceiling of
2 and 4. Once the comparison stocks must have moved by a similar amount, that shrinks to 5 against a ceiling of 4. So stocks
carry a faint short-term effect tied to how far price just moved (mostly the already-known "a stock that pops tends to sag"),
and the candle's shape adds little or nothing to it. The three soft passes on tN are `engulf_bull` after a 5-day advance (hold 5: -3.6/-2.2) and `harami_bull` at a 20-day high (hold 5: -3.7/-2.1, hold 10: -3.0/-2.6): two "bullish" patterns pointing down, neither at the strict mark.

## Checks

| Check | Result |
|---|---|
| Two periods | every test reported for A and B separately; pass needs the same sign in both |
| Luck check | 20 slid runs per class, 120 in all: 0 strict passes in every one, on tN and on tC |
| Like with like | entry day open-to-close against normal open-to-close; later days close-to-close against close-to-close |
| One number per day | yes, per class and date |
| Survivors | stocks measured against their own normal return and against each other on the same day; raw stock returns are never used |
| Costs | ETF 0.03%, stock 0.05% a side, and double; shown per pattern above. Nothing reached the stage where costs decide |
| Against holding | not applicable: there is no rule to trade |
| Neighbours | all four holds and all ten contexts are in the scoreboard; size thresholds x 0.8 and x 1.25 for the three stock near misses in `FOLLOWUP.md` |
| One bar late | the whole search rerun with a one-bar delay: 0 strict passes in every class |
| Peek test | all 40 patterns, 10 contexts, clean flags and move buckets rebuilt on shortened data for 160 markets: 15,460,632 values, 0 mismatches |
| Self-test | a fake +0.4% planted after one pattern was found (tC 22.1 / 26.8) and vanished when slid (1.1 / 0.8); a signal reading tomorrow's bar was caught by the peek test |
| Smallest effect this search could see | for t = 4 in discovery a typical stock test needs about 29 bp per day at hold 1 and 17 bp per day at hold 5 (about 85 bp per trade); ETFs 27 and 19 (`out/power.txt`) |

## Data notes (the traps in the brief)

- **Stale opens.** A market is skipped while more than 20% of its last 60 bars have an open equal to the previous close, or to the
  same day's close, or more than 5% have high = low. This removed 60% of ^GSPC's bars, 57% of ^RUT, 75% of ^FTSE, most of
  BIL, SI=F and ^VVIX, and almost nothing from stocks (99.0% of stock bars and 96.1% of ETF bars are kept). Without it the
  old index data is full of fake marubozus and has no gaps.
- **Forex is broken at the source after mid-2010.** Yahoo's forex open is almost the same as the same day's close: EURUSD shows
  3 to 6% dojis a year in 2003-2009, 40% in 2010 and 89 to 95% in 2011-2016. This was found by the audit before any return was
  read, a rule was added to `PLAN.md` (Addendum 1) before testing, and half the forex bars were dropped. The forex "nothing" is
  therefore weak evidence.
- **Session clocks.** Each market is tested on its own bars. Mixing time zones inside one class created the only strict passes of
  the whole study (INDEX, above). FUTURE also mixes clocks and shows nothing.
- **Futures** are not roll-adjusted, so roll days add noise to their returns. Signal-only.
- **Plan changes.** Addendum 1 (forex data rule) was written before any return was read. Addendum 2 (the extra counts, the
  textbook tally, the time-zone check, the neighbours) was written after the first full run and is marked as such; it changed
  no pass mark and no verdict. The search was run three times with identical results (the reruns only added counts).

## How it could be wrong

1. **Small effects are invisible.** The bar is high on purpose. An effect of, say, 30 bp per 5-day trade on one pattern would not
   reach t = 4 here, yet would cover stock costs three times over. The thin excess of middling results on stocks says the stock
   list is not pure noise. What the study can say is that nothing is large, and that what little there is on stocks follows the
   size of the move, not the candle.
2. **One fixed definition per pattern.** Each pattern is one piece of arithmetic chosen before seeing data, with simple contexts.
   A chart reader who also weighs support levels, "clear" trends or the look of the previous weeks is not what was tested, and
   thresholds were varied only for three near misses. A differently drawn hammer could behave differently, though 40 patterns x 10
   contexts all failing makes that unlikely to matter much.
3. **The data is free daily data.** Yahoo highs and lows can contain bad prints (fake wicks); the stock list is survivors, so
   patterns on stocks that later collapsed are missing; most ETFs start after 2000, so ETF discovery leans on few markets early
   on; forex is half unusable and index opens are not tradable. Clean exchange data could move individual t-values, but it is
   hard to see it turning zero passes out of 9,440 into a tradable rule.

## Files

`PLAN.md` (written first, two dated addenda) · `lib.js` (patterns, contexts, engine) · `audit.js` · `leak.js` · `selftest.js` ·
`search.js` · `report.js` · `power.js` · `followup.js` · `run_locked.js` + `frozen.json` · `run_all.sh` (one command) ·
`SCOREBOARD.md`, `FOLLOWUP.md`, `scoreboard_full.csv` and `out/` (generated).
