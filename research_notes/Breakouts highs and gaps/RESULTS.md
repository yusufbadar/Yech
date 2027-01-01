Price source: Yahoo daily bars through the shared `fetch.js` were reachable (after the session was moved to an environment that allows `query1.finance.yahoo.com`); fetched with `YQ_END=20161231`; `check.js` sanity matches (SPY 2003-2016: 8.95% a year, Sharpe 0.487). Nothing after 2016-12-31 was downloaded to disk, printed or tested.

# Breakouts, new highs and gaps: results

## Verdict

1. **Breakouts and new highs are not a buy signal:** of 600 tested combinations on stocks and ETFs (20/55/100/250-day breakouts, nearness to the 52-week high, first high after a drought, seven quality filters, failed breakouts) not one cleared the bar, a stock that has just broken out does no better than its own normal and if anything slightly worse for the next 3 to 10 days, and the good-looking raw returns after breakouts are the bull market and the survivor list.
2. **Gaps show two real patterns in stocks and only one is usable:** small down-gaps bounce from the open to the close (+0.1% to +0.2%) but only at the opening print, less each year and not at all after double cost, whereas a stock that opens 3 or more of its own daily volatilities below the previous close loses about a further 0.45% by the next close in both periods and all four sub-periods, which makes a one-day STAY OUT signal (rule R1), the only rule that passes.
3. **How sure:** quite sure about the "nothing" (the luck check gave zero winners in eight reruns and Part A gave zero in the real run), only moderately sure about R1, which clears the bar by a hair (t of -4.004 against 4.00 with about a thousand tests), has 43% of its effect in ten days, and is worth only about a third of a percent a year to someone who holds stocks anyway.

What a long-only trader can take from this topic: **when to buy**: nothing here; a breakout day is as good or bad as any other day. **When to sell**: a failed breakout is not a sell signal. **When to stay out**: the day after a big down-gap in a single stock (rule R1), and do not expect breakouts to work while the market is under its 200-day average (a pattern in the supporting tables, not a passed rule).

## What was tested and how (short)

- Markets: the shared `stock` list (77 names with enough history before 2017) and the `etf` + `sector` lists (43 funds), as two groups. **Survivors:** the stock list is companies that are big today, so raw returns on it are flattered. No raw return is used as evidence anywhere below.
- Every trade is cut into daily pieces and each piece is compared with the same kind of piece: an entry day bought at the open is compared with normal open-to-close days, later days with normal close-to-close days.
- Two yardsticks, both must agree. **N**: the same market's own average piece in the same period. **B**: the equal-weight basket of the whole group on the same days (this takes out "it was a bull market").
- One number per day: all markets signalling on a day are averaged into one number. The t-value is worked out per calendar day, so overlapping holds and clusters of breakout days do not inflate it.
- Part A: discovery 1994-2006, confirmation 2007-2016. Buy at the open after the signal day.
  Part B (needs opening prices): discovery 2000-2007, confirmation 2008-2016. A gap is known only at the open, so "buy the gap" buys at that open; "after the gap" buys at that day's close.
- Bad opening prices: symbol-years with obvious placeholder opens are dropped, and any day whose open equals the previous close to the cent is treated as "open not observed" (10-17% of days for NYSE names in 2001-2006, about 2% for everyone from 2008). Usable opens: 61% of stock-days in 1994-1996, 82% in 1997-2000, 89% in 2001-2006, 97% in 2007-2016. A closes-only rerun (S1) covers the dropped years.
- Costs per side: stocks 0.05%, ETFs 0.03%; everything is also shown at double cost.
- Pass marks were fixed in `PLAN.md` before any test: same sign on N and B in both periods, |t| of 2 or more in each period, pooled |t| of 4 or more, clearly more winners than the luck check, alive at double cost, alive one bar late, neighbours agree, peek test clean.

**Tests counted: 1,048** (524 per group: 300 breakout cells and 224 gap cells), exactly the list in `PLAN.md`. On top of that, 644 supporting measurements (filters off, market regime, closes-only rerun, sub-periods, neighbours, one bar late) that can explain or kill a result but cannot create a winner.

## Luck check

The whole search was rerun 8 times with every signal slid forward in time by 251 to 3,001 trading days (file `out/luck.md`).

| | real search | each of the 8 slid searches |
|---|---|---|
| winners (all marks on t) | 7 | 0, 0, 0, 0, 0, 0, 0, 0 |
| soft winners (pooled t of 3) | 20 | 0, 0, 0, 1, 0, 0, 0, 0 |
| cells with pooled t of 3.5 or more on both yardsticks | 11 | none in any run |

Slid t-values have a spread of 0.90 (1.00 is textbook) and their 99.9th percentile is 3.22, so the bar of 4 is not too low. All 7 real winners are gap cells; they fall into three clusters (K1, K2, K3 below). Part A: 0 winners, 1 soft winner out of 600.

Part A is not pure noise, though: 33 of its cells sit at t of -2 or beyond on both yardsticks (luck gives about 2), against 6 on the positive side. The lean is that breakouts are followed by slightly *worse* than normal returns. It never reaches the bar and it is weak after 2007, so it is reported as a lean, not a rule.

## Scoreboard

One row per idea, showing the **strongest** of its cells (so these are best cases). Every single one of the 1,048 cells is in `out/scoreboard_full.md`. Effects are % per trade against the yardstick. "disc / conf" = discovery / confirmation. "Soft (winner)" = how many of the idea's cells reached the soft mark (and the full mark). "Luck" = the most soft cells that idea produced in any slid run. "Net" = size of the pooled N effect minus one round trip of costs (double cost in brackets): for a positive effect it is what a buyer keeps, for a negative effect it is what a seller saves.

| group | idea | cells | strongest cell | N % disc / conf | N t disc / conf | B t disc / conf | soft (winner) cells | luck | net % (2x) | result |
|---|---|---|---|---|---|---|---|---|---|---|
| stock | A1 close above the highest close of 20/55/100/250 days | 24 | C55, 10d | -0.55 / -0.28 | -2.6 / -1.4 | -2.9 / -1.4 | 0 (0) | 0 | 0.33 (0.23) | FAIL: nothing |
| stock | A1 close above the highest high of 20/55/100/250 days | 24 | H55, 10d | -0.48 / -0.31 | -2.1 / -1.5 | -2.6 / -1.3 | 0 (0) | 1 | 0.30 (0.20) | FAIL: nothing |
| stock | A2 within 2% of the 52-week high | 6 | near.within2, 3d | -0.18 / -0.08 | -2.9 / -1.6 | -3.2 / -0.7 | 0 (0) | 0 | 0.04 (-0.06) | FAIL: nothing |
| stock | A2 2-10% below the 52-week high | 6 | near.2to10, 5d | -0.02 / -0.15 | -0.2 / -1.4 | -0.8 / -1.6 | 0 (0) | 0 | -0.03 (-0.13) | FAIL: nothing |
| stock | A2 10-25% below the 52-week high | 6 | near.10to25, 1d | -0.02 / -0.01 | -1.2 / -0.4 | -2.9 / -1.0 | 0 (0) | 0 | -0.08 (-0.18) | FAIL: nothing |
| stock | A2 more than 25% below the 52-week high | 6 | near.over25, 1d | -0.03 / 0.00 | -1.0 / 0.1 | -2.1 / -1.9 | 0 (0) | 0 | -0.08 (-0.18) | FAIL: nothing |
| stock | A3 first 52-week closing high after 3 or 6 months without one | 12 | drought63, 1d | 0.13 / 0.07 | 1.3 / 1.1 | 2.0 / 2.2 | 0 (0) | 0 | 0.00 (-0.10) | FAIL: nothing |
| stock | A4 breakout + volume 1.5x its 50-day average | 24 | C55.VOL.on, 1d | 0.22 / 0.14 | 3.3 / 2.3 | 3.3 / 2.5 | 1 (0) | 0 | 0.08 (-0.02) | FAIL: no cell clears the bar (near miss) |
| stock | A4 breakout + narrowest range of 4 days the day before | 24 | C55.NR4.on, 10d | -0.47 / -0.23 | -1.9 / -1.1 | -2.2 / -0.8 | 0 (0) | 0 | 0.26 (0.16) | FAIL: nothing |
| stock | A4 breakout + narrowest range of 7 days the day before | 24 | C20.NR7.on, 5d | -0.44 / -0.04 | -3.1 / -0.3 | -3.1 / -0.0 | 0 (0) | 0 | 0.16 (0.06) | FAIL: nothing |
| stock | A4 breakout + tight 10-day range against 60-day range | 24 | C55.TIGHT.on, 1d | 0.08 / 0.02 | 1.8 / 0.6 | 2.4 / 1.2 | 0 (0) | 0 | -0.05 (-0.15) | FAIL: nothing |
| stock | A4 breakout + market above its 200-day average | 24 | C55.MKT.on, 1d | 0.06 / 0.05 | 1.6 / 1.9 | 2.9 / 3.1 | 0 (0) | 0 | -0.05 (-0.15) | FAIL: nothing |
| stock | A4 breakout + stronger than the market over 3 months | 24 | C55.RS3.on, 10d | -0.55 / -0.23 | -2.5 / -1.1 | -2.7 / -0.6 | 0 (0) | 0 | 0.31 (0.21) | FAIL: nothing |
| stock | A4 breakout + stronger than the market over 6 months | 24 | C55.RS6.on, 10d | -0.49 / -0.27 | -2.2 / -1.2 | -2.3 / -0.9 | 0 (0) | 0 | 0.29 (0.19) | FAIL: nothing |
| stock | A5 failed breakout (back below the level within 3 days) | 24 | C250.FAIL, 1d | -0.05 / -0.05 | -1.1 / -1.6 | -1.2 / -1.3 | 0 (0) | 0 | -0.05 (-0.15) | FAIL: nothing |
| stock | A5 breakout that held for 3 days | 24 | C55.HELD, 5d | -0.30 / -0.18 | -2.3 / -1.6 | -2.2 / -1.9 | 0 (0) | 0 | 0.15 (0.05) | FAIL: nothing |
| stock | B1 gap up 0.5-2 volatilities, open to close | 6 | up.0.5-1.all, open to close | -0.10 / -0.07 | -2.9 / -1.9 | -3.7 / -2.7 | 2 (0) | 0 | -0.02 (-0.12) | FAIL: no cell clears the bar (near miss) |
| stock | B1 gap up 2+ volatilities, open to close | 6 | up.2-3.against, open to close | -0.09 / -0.73 | -0.6 / -2.9 | -0.3 / -3.1 | 0 (0) | 0 | 0.30 (0.20) | FAIL: nothing |
| stock | B1 gap down 0.5-2 volatilities, open to close | 6 | dn.0.5-1.against, open to close | 0.20 / 0.13 | 5.1 / 2.9 | 6.1 / 4.8 | 4 (4) | 0 | 0.06 (-0.04) | FAIL as a trade: clears the t bar, but sign flips one bar late and nothing is left at double cost in 2008-2016 |
| stock | B1 gap down 2+ volatilities, open to close | 6 | dn.2-3.against, open to close | 0.39 / 0.03 | 1.9 / 0.2 | 2.1 / 0.8 | 0 (0) | 0 | 0.08 (-0.02) | FAIL: nothing |
| stock | B3 gap up 0.5-1 volatilities, next 1-10 days from the close | 25 | up.0.5-1.with, 10d | -0.31 / -0.29 | -1.2 / -1.2 | -0.9 / -1.8 | 0 (0) | 0 | 0.20 (0.10) | FAIL: nothing |
| stock | B3 gap up 1-2 volatilities, next 1-10 days from the close | 25 | up.1-2.against, 3d | 0.44 / 0.35 | 3.1 / 1.9 | 3.3 / 2.7 | 4 (0) | 0 | 0.30 (0.20) | FAIL: no cell clears the bar (near miss) |
| stock | B3 gap up 2-3 volatilities, next 1-10 days from the close | 25 | up.2-3.normvol, 2d | 0.08 / -0.51 | 0.4 / -1.5 | -0.0 / -2.0 | 0 (0) | 0 | 0.10 (0.00) | FAIL: nothing |
| stock | B3 gap up 3+ volatilities, next 1-10 days from the close | 25 | up.3+.all, 5d | 1.09 / 0.32 | 2.7 / 1.1 | 3.3 / 1.6 | 0 (0) | 0 | 0.53 (0.43) | FAIL: nothing |
| stock | B3 gap down 0.5-1 volatilities, next 1-10 days from the close | 25 | dn.0.5-1.against, 2d | -0.11 / -0.07 | -1.6 / -1.0 | -2.6 / -1.5 | 0 (0) | 0 | -0.01 (-0.11) | FAIL: nothing |
| stock | B3 gap down 1-2 volatilities, next 1-10 days from the close | 25 | dn.1-2.against, 1d | -0.25 / -0.04 | -4.0 / -0.7 | -3.6 / -0.1 | 0 (0) | 0 | 0.05 (-0.05) | FAIL: nothing |
| stock | B3 gap down 2-3 volatilities, next 1-10 days from the close | 25 | dn.2-3.against, 5d | -1.21 / -0.26 | -2.6 / -1.1 | -2.7 / -2.0 | 0 (0) | 0 | 0.57 (0.47) | FAIL: nothing |
| stock | B3 gap down 3+ volatilities, next 1-10 days from the close | 25 | dn.3+.hivol, 1d | -0.57 / -0.45 | -3.4 / -2.8 | -3.2 / -3.7 | 7 (2) | 0 | 0.40 (0.30) | PASS as STAY OUT (1 day), narrowly |
| etf | A1 close above the highest close of 20/55/100/250 days | 24 | C250, 1d | -0.05 / -0.03 | -1.3 / -1.7 | -0.2 / -1.4 | 0 (0) | 0 | -0.02 (-0.08) | FAIL: nothing |
| etf | A1 close above the highest high of 20/55/100/250 days | 24 | H55, 3d | -0.25 / -0.08 | -2.9 / -1.5 | -2.2 / -1.1 | 0 (0) | 0 | 0.07 (0.01) | FAIL: nothing |
| etf | A2 within 2% of the 52-week high | 6 | near.within2, 5d | -0.22 / -0.01 | -2.4 / -0.2 | -1.4 / -0.1 | 0 (0) | 0 | 0.02 (-0.04) | FAIL: nothing |
| etf | A2 2-10% below the 52-week high | 6 | near.2to10, 1d | -0.03 / -0.01 | -1.7 / -1.0 | -0.5 / -0.8 | 0 (0) | 0 | -0.04 (-0.10) | FAIL: nothing |
| etf | A2 10-25% below the 52-week high | 6 | near.10to25, 60d | -0.65 / -1.15 | -0.4 / -0.9 | -0.1 / -1.9 | 0 (0) | 0 | 0.89 (0.83) | FAIL: nothing |
| etf | A2 more than 25% below the 52-week high | 6 | near.over25, 1d | 0.07 / 0.00 | 1.0 / 0.1 | 0.6 / -1.1 | 0 (0) | 0 | -0.04 (-0.10) | FAIL: nothing |
| etf | A3 first 52-week closing high after 3 or 6 months without one | 12 | drought126, 1d | -0.04 / -0.10 | -0.3 / -1.5 | 0.1 / -2.0 | 0 (0) | 0 | 0.02 (-0.04) | FAIL: nothing |
| etf | A4 breakout + volume 1.5x its 50-day average | 24 | C250.VOL.on, 1d | -0.12 / -0.08 | -1.8 / -1.8 | -0.7 / -1.4 | 0 (0) | 0 | 0.03 (-0.03) | FAIL: nothing |
| etf | A4 breakout + narrowest range of 4 days the day before | 24 | C20.NR4.on, 5d | -0.17 / -0.12 | -1.2 / -1.2 | -0.1 / -1.7 | 0 (0) | 0 | 0.08 (0.02) | FAIL: nothing |
| etf | A4 breakout + narrowest range of 7 days the day before | 24 | C20.NR7.on, 5d | -0.19 / -0.25 | -1.1 / -2.4 | -0.5 / -2.1 | 0 (0) | 0 | 0.17 (0.11) | FAIL: nothing |
| etf | A4 breakout + tight 10-day range against 60-day range | 24 | C20.TIGHT.on, 5d | -0.02 / -0.20 | -0.1 / -2.1 | 0.5 / -2.1 | 0 (0) | 0 | 0.08 (0.02) | FAIL: nothing |
| etf | A4 breakout + market above its 200-day average | 24 | C20.MKT.on, 1d | 0.05 / 0.00 | 1.6 / 0.1 | 3.9 / 0.7 | 0 (0) | 0 | -0.04 (-0.10) | FAIL: nothing |
| etf | A4 breakout + stronger than the market over 3 months | 24 | C250.RS3.on, 1d | -0.05 / -0.05 | -1.2 / -2.3 | -0.4 / -1.7 | 0 (0) | 0 | -0.01 (-0.07) | FAIL: nothing |
| etf | A4 breakout + stronger than the market over 6 months | 24 | C250.RS6.on, 1d | -0.05 / -0.05 | -1.2 / -2.0 | -0.7 / -1.5 | 0 (0) | 0 | -0.01 (-0.07) | FAIL: nothing |
| etf | A5 failed breakout (back below the level within 3 days) | 24 | C250.FAIL, 1d | -0.14 / -0.02 | -2.6 / -0.6 | -1.9 / -0.6 | 0 (0) | 0 | -0.01 (-0.07) | FAIL: nothing |
| etf | A5 breakout that held for 3 days | 24 | C20.HELD, 3d | -0.22 / -0.10 | -2.4 / -1.7 | -2.6 / -1.9 | 0 (0) | 0 | 0.07 (0.01) | FAIL: nothing |
| etf | B1 gap up 0.5-2 volatilities, open to close | 6 | up.1-2.with, open to close | -0.17 / 0.03 | -4.9 / 1.0 | -6.6 / 1.1 | 0 (0) | 0 | -0.01 (-0.07) | FAIL: nothing |
| etf | B1 gap up 2+ volatilities, open to close | 6 | up.3+.all, open to close | -1.21 / -0.46 | -3.4 / -2.7 | -3.9 / -2.5 | 2 (1) | 0 | 0.71 (0.65) | FAIL: clears the t bar, but sign flips one bar late and the effect is zero in 2013-2016 |
| etf | B1 gap down 0.5-2 volatilities, open to close | 6 | dn.0.5-1.all, open to close | 0.12 / -0.01 | 4.4 / -0.7 | 7.5 / -0.7 | 0 (0) | 0 | -0.02 (-0.08) | FAIL: nothing |
| etf | B1 gap down 2+ volatilities, open to close | 6 | dn.3+.all, open to close | 1.30 / 0.14 | 3.3 / 0.8 | 3.9 / -0.1 | 0 (0) | 0 | 0.47 (0.41) | FAIL: nothing |
| etf | B3 gap up 0.5-1 volatilities, next 1-10 days from the close | 25 | up.0.5-1.all, 1d | -0.02 / -0.04 | -0.6 / -1.7 | 0.1 / -2.1 | 0 (0) | 0 | -0.03 (-0.09) | FAIL: nothing |
| etf | B3 gap up 1-2 volatilities, next 1-10 days from the close | 25 | up.1-2.hivol, 1d | -0.11 / -0.09 | -1.6 / -1.5 | -0.6 / -1.5 | 0 (0) | 0 | 0.04 (-0.02) | FAIL: nothing |
| etf | B3 gap up 2-3 volatilities, next 1-10 days from the close | 25 | up.2-3.hivol, 5d | -0.62 / -0.18 | -1.3 / -0.6 | -1.5 / -1.0 | 0 (0) | 0 | 0.25 (0.19) | FAIL: nothing |
| etf | B3 gap up 3+ volatilities, next 1-10 days from the close | 25 | up.3+.with, 5d | -0.49 / -0.77 | -1.1 / -1.8 | 0.0 / -2.1 | 0 (0) | 0 | 0.59 (0.53) | FAIL: nothing |
| etf | B3 gap down 0.5-1 volatilities, next 1-10 days from the close | 25 | dn.0.5-1.hivol, 2d | 0.08 / 0.09 | 0.8 / 1.0 | 1.3 / 1.0 | 0 (0) | 0 | 0.03 (-0.03) | FAIL: nothing |
| etf | B3 gap down 1-2 volatilities, next 1-10 days from the close | 25 | dn.1-2.normvol, 2d | 0.02 / -0.10 | 0.3 / -1.8 | -0.3 / -3.1 | 0 (0) | 0 | -0.00 (-0.06) | FAIL: nothing |
| etf | B3 gap down 2-3 volatilities, next 1-10 days from the close | 25 | dn.2-3.all, 1d | -0.38 / -0.10 | -2.3 / -0.9 | -2.3 / -0.9 | 0 (0) | 0 | 0.13 (0.07) | FAIL: nothing |
| etf | B3 gap down 3+ volatilities, next 1-10 days from the close | 25 | dn.3+.hivol, 10d | 2.00 / 0.66 | 1.9 / 0.8 | 2.9 / 0.8 | 0 (0) | 0 | 0.94 (0.88) | FAIL: nothing |

## Part A in plain words: breakouts and highs

All figures from `out/scoreboard_full.md` and `out/details.md`.

- **Base breakouts.** Stocks, close above the 20-day high, bought next open: against own normal -0.23% / -0.11% over 5 days (discovery / confirmation), -0.41% / -0.21% over 10 days, t about -2. The 250-day version: -0.20% / -0.12% over 5 days. ETFs the same picture, smaller. Of the 80 base cells with a hold longer than one day, not one is positive in both periods against its own normal. The first day after the breakout is between -0.07% and +0.05%, less than costs.
- **The survivor and bull-market trap, shown.** Stocks breaking a 20-day high while the market is above its 200-day average made +1.64% / +1.13% raw over the next 20 days. Measured against the basket on the same days that is -0.12% / 0.00%. The whole "edge" is the market and the list.
- **Inside and outside the market uptrend.** In the uptrend, breakouts are simply normal (5 days, against the basket: -0.09% / +0.03%). Outside it they are worse than normal (-0.48% / -0.33%, pooled t -3.0; negative in both periods for all eight breakout types, in stocks and in ETFs). So the market filter does not make breakouts good, it only avoids the bad ones. This table was a supporting check, so it is a lean, not a passed rule.
- **Quality filters.** Volume, tight range (NR4, NR7, 10-day against 60-day), market trend, 3- and 6-month relative strength: none turns a breakout into a winner. One near miss: a breakout on volume 1.5x normal did +0.22% / +0.14% the next day from open to close (55-day version, pooled t 3.97 against 4.00 needed), but one bar late it is 0.00% and after double cost it is negative. Fail.
- **Nearness to the 52-week high, first high after a drought.** Nothing. Within 2% of the high: -0.18% / -0.08% over 3 days (t -2.9 / -1.6), the wrong sign for a buyer. First high after 3 months without one: +0.13% / +0.07% the next day (t 1.3 / 1.1).
- **Failed breakouts.** A close back under the breakout level within 3 days is followed by normal returns (strongest cell -0.05% / -0.05% next day, t -1.1 / -1.6). It is not a sell signal. Breakouts that held for 3 days are not better either (-0.30% / -0.18% over 5 days).
- **Closes-only rerun (S1), 1994-2016 with no opening prices at all.** Buying the close the day after a 20-day breakout: -0.30% / -0.18% over 5 days against own normal (t -2.9 / -1.5), against the basket pooled t -4.8. Same lean as above: strong before 2007, weak after.

## Part B in plain words: gaps

All figures from `out/scoreboard_full.md`, `out/details.md` and `out/candidates.md`.

**Do gaps fill the same day?** Mostly not once they are big, and less often than they used to.

| stocks | filled same day 2000-2007 | 2008-2016 |
|---|---|---|
| gap 0.5-1 volatilities (about 1.2%) | up 52%, down 56% | up 47%, down 49% |
| gap 1-2 (about 2.1%) | up 34%, down 38% | up 26%, down 30% |
| gap 2-3 (about 3.8%) | up 21%, down 25% | up 18%, down 18% |
| gap 3+ (about 7%) | up 6%, down 8% | up 6%, down 8% |

ETFs: 38% for the smallest gaps and 6-16% for the rest in 2008-2016.

**K1. Stocks, small down-gap, buy the open, sell the close.** Statistically real, not tradeable.
- Down 0.5-1: +0.15% / +0.11% against own normal (pooled t 4.6; against the basket 6.7). Down 1-2: +0.25% / +0.18% (pooled t 5.0). Up-gaps mirror it weakly (-0.10% / -0.07%).
- Fading: down 0.5-1 was +0.24% in 2004-2007 and +0.05% (t 1.1) in 2013-2016.
- One bar late: the only later entry daily bars allow is that day's close, and from there the sign flips (-0.12% / -0.07% the next day for 1-2 gaps). So the whole effect sits in the opening print, and daily bars cannot show that it survives even a few minutes' delay.
- Costs: traded at the printed open, gaps of 1-2 made 10.0% a year in 2008-2016 against 14.1% for simply holding the group; at double cost -2.3% a year; with entries 0.05% worse than the print 3.7% a year. Fails the cost mark and the one-bar-late mark.
- ETFs: the same pattern was strong in 2000-2007 (t 4 to 7) and is about zero in 2008-2016 (-0.01%, t -0.7), which is what an artefact of old opening prints looks like.

**K2. Stocks, down-gap of 3+ volatilities, then the next day.** Passes, narrowly. This is rule R1.
- From the gap day's close to the next close: -0.48% / -0.44% against own normal (t -2.9 / -2.8, pooled -4.004 against a bar of 4.00), -0.46% / -0.46% against the basket (pooled -4.8). Raw return -0.42% / -0.38%: it really goes down, not just "less up". 894 trades on 604 days in 17 years, about 0.7 per stock per year.
- Sub-periods: -0.29% (2000-2003), -0.61% (2004-2007), -0.44% (2008-2012), -0.45% (2013-2016). Not fading up to 2016. 14 of 17 calendar years negative.
- Neighbours all agree: threshold 2.5: -0.38% (t -4.1); 3.5: -0.57% (t -3.9); 4: -0.68% (t -4.2); volatility measured over 60 days: -0.50%; gaps of 2-3: -0.37% (t -2.7). Bigger gap, bigger drop. Two days out instead of one adds nothing (-0.50%).
- 830 of the 894 gaps came on high volume; the 64 on normal volume show nothing. It does not matter whether the gap was with or against the 20-day trend.
- One bar late (act at the next open, out until that close): -0.38% pooled (-0.59% / -0.23%), t -3.5. Sign kept, more than half the size kept, but clearly weaker in 2008-2016.
- Buying the open of the big down-gap itself is not shown to help (+0.29% / +0.09%, t 1.2) and not shown to hurt.
- ETFs: no such effect (+0.54% / +0.03% the next day, t 1.6).

**K3. ETFs, up-gap of 3+ volatilities, open to close.** Fails.
- -1.21% / -0.46% (pooled t -4.3) on only 52 / 125 trades. By sub-period: +0.41% (10 trades), -1.60%, -0.91%, then -0.07% (t -0.4) in 2013-2016. Ten days supply 52% of it; seven of the twelve worst are the single day 2008-09-19, with opening prints such as KRE +29% that then lost 22%. One bar late the sign flips (+0.08%). An effect made of a few crisis-day opening prints is not a rule.

**Near miss.** Stocks after an up-gap of 1-2 volatilities: +0.25% / +0.31% over the next 3 days from the close (pooled t 3.2 on N, 4.0 on B). Below the bar; 0.08% left at double cost. Not frozen.

## R1 against holding

From `out/candidates.md`: every stock held equally all the time, except out from the close of a 3+ down-gap day to the next close. Costs and T-bill interest included. The simulator was checked against the shared engine `yq.run` on a next-open version (zero difference on AAPL, XOM, JPM, INTC).

| 2000-2016 | return %/yr | volatility | Sharpe | worst drop | time invested | alpha %/yr | alpha t | return at holding's risk %/yr |
|---|---|---|---|---|---|---|---|---|
| hold the whole group equally | 13.50 | 20.79 | 0.635 | -49.5% | 100% | | | 14.82 |
| R1, normal cost | 13.85 | 20.70 | 0.652 | -49.3% | 99.7% | 0.35 | 2.27 | 15.17 |
| R1, double cost | 13.76 | 20.70 | 0.649 | -49.3% | 99.7% | 0.28 | 1.81 | 15.11 |
| R1, no cost (a buyer who simply waits a day) | 13.93 | 20.70 | 0.656 | -49.2% | 99.7% | 0.43 | 2.72 | 15.25 |
| R1 one bar late (sell next open, back the open after) | 13.58 | 20.69 | 0.641 | -50.9% | 99.7% | 0.14 | 0.43 | 14.94 |

("Return at holding's risk" is the average yearly return, not compounded, scaled to the volatility of holding; that is why holding shows 14.82 there and 13.50 compounded.)

By period the alpha is 0.34% a year (t 2.36) in 2000-2007 and 0.37% (t 1.40) in 2008-2016. Per stock, the rule beat holding that stock in 55 of 73 names, by 0.32% a year on average. It does not reduce the worst drop. Honest size: about a third of a percent a year. It is a reason to wait a day before buying, not a strategy.

## Frozen rules

`run_locked.js` runs exactly these three on any date range:

    node run_locked.js 20080101 20161231                                           # researchers: dev data only
    YQ_SET=lock YQ_DATA=<folder with full-history bars> node run_locked.js 20170101 20261231   # coordinator, once

Its output for the two dev periods is in `out/run_locked_2000_2007.md` and `out/run_locked_2008_2016.md`.

Shared definitions (chart symbol only, daily bars, dividend-adjusted prices recommended):

    ret     = close / close[1] - 1
    vol     = ta.stdev(ret, 20)[1]            // the 20 daily returns ending yesterday (population st. dev., Pine's default)
    gapSize = (open / close[1] - 1) / vol     // known at today's open

**R1. STAY OUT. Single stocks only. Passed.**
- Signal: `gapSize <= -3` (today opened at least 3 daily volatilities below yesterday's close).
- Action: do not buy this stock today. If it is held, sell at today's close. Buy (or buy back) no earlier than tomorrow's close.
- Pine: `strategy(..., process_orders_on_close = true)`; on the signal bar close the position; block entries on the signal bar and allow them again from the next bar's close.
- Needs no other symbol. Do not apply it to ETFs (no effect found there).
- Expected on unseen years if it is real: next-day return about -0.45% against the stock's normal; about -0.2% to -0.4% if acted on at the next open instead.

**R2. BUY, single stocks. Did NOT pass. Frozen only so the unseen years can show whether the opening-print bounce is still there. Do not code it as a trade.**
- Signal: `gapSize <= -1 and gapSize > -2`. Action: buy at today's open, sell at today's close.
- Failed: one bar late (sign flips) and double cost in 2008-2016. Expected on unseen years: small plus at the printed open, nothing after double cost.

**R3. STAY OUT, ETFs. Did NOT pass. Frozen only for the record.**
- Signal: `gapSize >= 3`. Action: do not buy at today's open; a holder would sell at the open and buy back at the close.
- Failed: one bar late (sign flips), zero in 2013-2016, built on a few 2007-2008 days. Expected on unseen years: about zero.

## How it could be wrong

The three weakest points of the best result (R1):

1. **It only just clears the bar, and a few days carry it.** Pooled t is -4.004 on the own-normal yardstick against a bar of 4.00 set for about a thousand tests (-4.8 against the basket). The 10 best of 604 signal days supply 43% of the effect; without them it is -0.26% instead of -0.46%. A handful of different days and this is a near miss.
2. **It is small and needs the close.** About 0.35% a year on a basket, alpha t only 1.4 in 2008-2016 taken alone. It has to be acted on at the gap day's close. At the next open the event-study effect is -0.23% in 2008-2016 (t -1.6), and traded the way the shared engine trades (sell next open, back the open after) almost nothing is left (alpha 0.14% a year, t 0.4).
3. **Survivors, and no earnings data.** The 77 stocks are today's big companies; a stock that gapped down and never recovered is less likely to be on the list, so the true size on a full list is unknown (probably larger, but I cannot show it). The likely cause is the slow reaction to bad earnings news, a published effect, and published effects tend to shrink once widely traded; I have no earnings dates to confirm the cause. The gap uses the printed open: a bad print can fake a signal (that costs one harmless day out).

Other limits worth knowing:
- Opening prices before 2007 are imperfect even after cleaning. K1 and K3 are exactly the kind of result that bad opens create, which is one more reason they are failed.
- Yardstick N uses each market's average over the whole test period, so it is a fair comparison, not something knowable on the day.
- The slid (luck) runs at short slides lean slightly negative (mean t about -0.3), because a signal slid by a year still lands in a related part of the market cycle. It does not change any count.
- Adjusted prices come from today's download, so dividend adjustments are as of the download date; ratios inside the tested years are unaffected.

## Peek test

Every signal series (118 per group) and the three frozen rules were rebuilt on data cut off at 8 dates and compared with the full build over the last 300 bars before each cut: 30,850,039 values checked, **0 mismatches** (`out/candidates.md`). An earlier version showed 122 mismatches on the last 3 bars of cut-off data from a loop in the failed-breakout signal that skipped unfinished windows; it was fixed and the search rerun (trade counts in eight failed-breakout cells changed by 1; no verdict changed).

## Files, and how to rerun

    ./run_all.sh        # downloads to 2016-12-31 if needed, then reruns everything into out/ (about 5 minutes)

- `PLAN.md`: the plan written before any test, with two dated additions.
- `lib.js` (yardsticks, one-number-per-day measurement, luck slide), `signals.js` (every signal), `search.js` (the 1,048 cells and the luck check), `report.js` (scoreboard), `details.js` (supporting tables), `candidates.js` (stress checks, traded versions, peek test), `sim.js` (simulator and the frozen rules), `run_locked.js`, `quality.js` (bad-open counts).
- `out/`: `scoreboard.md`, `scoreboard_full.md`, `luck.md`, `details.md`, `candidates.md`, `run_locked_*.md`, `quality.txt`, `search.json`.
- No price files are in git (`data/` is ignored).
