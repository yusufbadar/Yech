# Volume and value area: results

Data: Yahoo daily bars through the shared `fetch.js` with `YQ_END=20161231` (no bar after 2016-12-31 was downloaded to disk, printed or tested).
The price source was blocked when this session started and became reachable after the session was moved onto the existing "Yech" network
environment; no second source was needed. Sanity check matched the rulebook: SPY held 2003-2016 prints 8.95% a year, Sharpe 0.487
(`results/data_check.txt`). Every number below is copied from `results/TABLES.md` or another file in `results/`, all made by `./run_all.sh`.

## Verdict

1. **Not real:** on daily bars from 1994 to 2016, none of the 90 volume rules (volume ratios, up/down volume, on-balance volume, money flow,
   dry-up, climax, move per unit of volume, the published high-volume premium, value area, point of control, anchored VWAP) beat its own
   price-only twin at the marks written beforehand: 0 of 540 tests passed and 0 reached even the soft marks; value-area and anchored-VWAP
   levels behaved the same as the same levels drawn without volume.
2. **Nearest thing to real, and it is a STAY OUT that contradicts chart lore:** a stock that falls on a wide bar with 3 times its usual
   volume did about 0.2% a day worse over the next 3 days than a wide down bar on ordinary volume, in both periods (t -2.95 and -2.39).
   It misses the marks, halves if you act one bar late, and as an overlay it added nothing after 2006 (alpha 0.15% a year, t 0.4).
3. **How sure:** fairly sure that volume adds nothing tradable on daily bars for ETFs and for the profile and VWAP tools (2007-2016 looks
   like chance or thinner: 12 of 538 tests beyond t 2, chance about 25). Less sure for big single stocks: there the signs leaned the way
   lore says more often than in any of 11 luck runs, but at about 2.5 hundredths of a percent a day, too small to confirm or to trade here.

Plain advice for the TradingView strategy: leave volume out. Nothing here earns a place as a BUY or a SELL.

## How to read the numbers

- **Rule**: the volume idea. **Twin**: the same code with every day's volume set to 1 (OBV becomes a count of up and down days, the volume
  profile becomes time-at-price, VWAP becomes a plain average); for "volume is high/low today" rules the twin is the price condition alone.
- **OWN**: the rule against that market's normal return (same kind of day: the entry day is open-to-close against normal open-to-close days).
- **ADDS**: average daily result while the volume rule has you in and the twin would not, minus the average while the twin has you in and
  the volume rule does not. This is the only figure volume gets credit for.
- One number per day (all markets in a position are averaged first). t is the mean divided by its standard error; for ADDS the error is
  clustered by day. "disc" = 1994-2006, "conf" = 2007-2016. "bp" = hundredths of a percent.
- Signal at the close, buy at the next open, hold 3, 10 or 20 bars. Costs per side: ETFs 0.03%, stocks 0.05%.
- Panels: 36 ETFs; 77 stocks. **The stocks are today's big companies (SURVIVORS)**: holding them equally made 23.02% a year in 1994-2006,
  which no real investor could have known to do. That is why everything is measured against each stock's own normal return or its twin.
- Pass marks (from `PLAN.md`, written first): ADDS |t| >= 3.5 in discovery and the same sign with |t| >= 2.5 in confirmation, then the luck
  check, third-Friday, split, one-bar-late, neighbour, peek and cost marks. "Soft" = 3.0 and 2.0, reported as suggestive only.
- Tests run: 540 planned (90 rules x 3 holds x 2 panels). On top, the same 540 were rerun 3 times for robustness and 11 times for luck
  checks; neighbours were run for 3 rules and a holding comparison for 3 rules. Nothing was added to the list after results were seen.

## What volume adds over price

Each cell is over all rules and holds of the family. "bp" = hundredths of a percent a day. "As lore says" = the sign of ADDS matches the chart-lore direction in both periods.

| Family | Panel | Tests | Same sign both periods | As lore says | As lore says in the 11 slid runs (lowest to highest) | Median ADDS bp/day disc / conf | Median |t| disc / conf | Best test: t disc / conf | Soft-or-better | Pass |
|---|---|---|---|---|---|---|---|---|---|---|
| A. Volume against its average | etf | 24 | 15 | 4 | 4 to 9 | -0.80 / -0.06 | 0.70 / 0.48 | A_lo_up_20 H10: -1.15 / -0.82 | 0 | 0 |
| A. Volume against its average | stock | 24 | 21 | 17 | 2 to 10 | +2.42 / +2.61 | 1.54 / 0.84 | A_lo_dn_50 H20: +2.70 / +1.65 | 0 | 0 |
| B. Up-volume against down-volume | etf | 18 | 6 | 3 | 3 to 9 | -0.80 / +0.40 | 0.41 / 0.52 | B_acc_20 H20: +1.02 / +0.59 | 0 | 0 |
| B. Up-volume against down-volume | stock | 18 | 10 | 9 | 2 to 8 | +4.86 / +1.64 | 1.17 / 0.90 | B_dis_20 H10: -1.86 / -1.76 | 0 | 0 |
| C. On-balance volume | etf | 24 | 12 | 3 | 1 to 9 | -1.63 / -0.01 | 0.57 / 0.75 | C_obv_dn_50 H20: +1.72 / +1.23 | 0 | 0 |
| C. On-balance volume | stock | 24 | 16 | 8 | 3 to 7 | +0.11 / +1.84 | 0.73 / 0.77 | C_obv_up_50 H3: +4.06 / +1.66 | 0 | 0 |
| D. Accumulation / money flow | etf | 30 (4 too few events) | 14 | 6 | 0 to 9 | -1.12 / +0.98 | 0.47 / 0.46 | D_mfi_hi H20: -1.32 / -1.76 | 0 | 0 |
| D. Accumulation / money flow | stock | 30 | 12 | 11 | 4 to 14 | +2.32 / +3.48 | 0.66 / 0.87 | D_adl_dn_20 H20: -1.60 / -1.31 | 0 | 0 |
| E. Volume dry-up | etf | 12 | 9 | 0 | 0 to 6 | -1.02 / -0.87 | 0.60 / 0.66 | E_dry_20 H20: -2.56 / -1.01 | 0 | 0 |
| E. Volume dry-up | stock | 12 | 9 | 4 | 1 to 8 | +0.98 / -0.34 | 0.91 / 0.78 | E_drypb_10 H3: +1.81 / +1.30 | 0 | 0 |
| F. Volume climax | etf | 12 | 6 | 5 | 0 to 5 | +4.79 / +1.58 | 0.79 / 0.61 | F_buyclimax_50 H10: -1.47 / -1.03 | 0 | 0 |
| F. Volume climax | stock | 12 | 8 | 1 | 2 to 11 | -6.15 / -3.21 | 2.03 / 1.11 | F_sellclimax_50 H3: -2.95 / -2.39 | 0 | 0 |
| G. Move per unit of volume | etf | 6 | 1 | 1 | 0 to 5 | -1.78 / +3.59 | 0.75 / 0.56 | G_illiq_lo H20: -0.12 / -0.40 | 0 | 0 |
| G. Move per unit of volume | stock | 6 | 3 | 0 | 0 to 3 | -4.50 / +0.41 | 1.24 / 0.76 | G_illiq_lo H20: +1.24 / +1.19 | 0 | 0 |
| H. High-volume return premium | etf | 6 | 5 | 5 | 0 to 4 | +3.57 / +0.64 | 1.65 / 0.38 | H_hvp_lo H20: -1.19 / -0.47 | 0 | 0 |
| H. High-volume return premium | stock | 6 | 2 | 2 | 0 to 2 | +1.14 / +0.43 | 0.55 / 0.48 | H_hvp_lo H3: -2.32 / -0.48 | 0 | 0 |
| V. Value area (volume profile) | etf | 90 | 38 | 20 | 14 to 33 | +0.05 / +0.09 | 0.75 / 0.66 | V_vah_break_20 H10: +1.42 / +0.99 | 0 | 0 |
| V. Value area (volume profile) | stock | 90 | 46 | 22 | 15 to 28 | -0.33 / +0.51 | 0.61 / 0.68 | V_vah_break_20 H3: -1.47 / -0.95 | 0 | 0 |
| W. Anchored VWAP | etf | 48 | 26 | 8 | 9 to 18 | -4.85 / -0.22 | 0.97 / 0.78 | W_touch_hold_BV H20: -1.80 / -1.15 | 0 | 0 |
| W. Anchored VWAP | stock | 48 | 29 | 14 | 9 to 21 | -0.23 / +0.70 | 0.86 / 0.61 | W_above_YS H20: +1.66 / +2.42 | 0 | 0 |

(Median ADDS bp/day is signed so that a positive number means "volume helps in the direction chart lore says".)

What this says:

- **Value area, point of control, thin zones (180 tests):** largest |t| 2.44 in discovery and 2.39 in confirmation, 6 tests beyond 2 in each
  period where chance gives about 8, and 84 of 180 with the same sign in both periods (chance 90). The volume profile and the time-at-price
  profile are the same tool on daily bars. Neither version beat the market's normal return either: no value-area rule had OWN |t| of 2 in
  both periods.
- **Anchored VWAP (96 tests):** largest |t| 2.06 and 2.74, 2 tests beyond 2 in each period (chance about 4). Volume-weighting the average
  adds nothing to a plain average from the same anchor, and no VWAP rule had OWN |t| of 2 in both periods.
- **ETFs, all families:** signs match lore less often than a coin (for example volume ratio 4 of 24, dry-up 0 of 12). Nothing.
- **Stocks, volume against its average:** the one family that leans: 17 of 24 tests in lore's direction in both periods (luck runs: 2 to
  10), median +2.4 and +2.6 bp a day. Up days on heavy volume and down days on light volume were followed by slightly better returns than
  other up and down days. No single test reached the soft marks and after costs the per-trade excess is around zero (scoreboard).
  Up/down volume in stocks leans the same way, barely (9 of 18, luck runs 2 to 8).
- **High-volume return premium (the published one):** absent in this stock list at its own 20-day horizon (ADDS t +0.26 and -0.59).
  The paper used thousands of stocks including small ones; a list of 77 large survivors is not a fair home for it.
- **Volume climax in stocks:** works backwards (1 of 12 as lore says, median -6.2 and -3.2 bp a day). See "nearest misses".

## Luck check

"ADDS" = the volume rule minus its price-only twin. PASS marks 1+2: |t| >= 3.5 in discovery and same sign with |t| >= 2.5 in confirmation. SOFT-or-better: 3.0 and 2.0.
"OWN" = the rule against the market's normal return, same marks.

| Run | ADDS pass | ADDS soft-or-better | OWN pass | OWN soft-or-better | tests with |ADDS t| >= 3 in discovery (enough days only) | largest |ADDS t| in discovery (enough days only) |
|---|---|---|---|---|---|---|
| **Real data** | 0 | 0 | 1 | 2 | 9 | 4.06 |
| signals slid 300 bars | 0 | 0 | 0 | 0 | 2 | 3.15 |
| signals slid 700 bars | 0 | 0 | 0 | 0 | 0 | 2.90 |
| signals slid 1100 bars | 0 | 0 | 0 | 0 | 1 | 3.09 |
| signals slid 1600 bars | 0 | 0 | 0 | 0 | 2 | 3.21 |
| signals slid 2300 bars | 0 | 0 | 0 | 0 | 0 | 2.91 |
| signals slid 2900 bars | 0 | 0 | 0 | 0 | 0 | 2.53 |
| volume slid 300 bars | 0 | 0 | 0 | 0 | 1 | 3.26 |
| volume slid 700 bars | 0 | 0 | 0 | 0 | 1 | 3.30 |
| volume slid 1100 bars | 0 | 0 | 0 | 0 | 1 | 3.52 |
| volume slid 1600 bars | 0 | 0 | 0 | 0 | 1 | 3.49 |
| volume slid 2300 bars | 0 | 0 | 0 | 0 | 0 | 2.86 |

Spread of the 538 real ADDS t-values: discovery 8.2% beyond 2 and 1.7% beyond 3; confirmation 2.2% beyond 2 and 0.0% beyond 3. Pure chance gives about 4.6% and 0.3%.
Same sign in both periods: 291 of 540 (chance: half).

In discovery the real table has more large values than any slid run (9 tests beyond 3 against 0 to 2; 44 beyond 2 against 10 to 33 when the
two panels are added up), almost all 3-day holds in stocks. None of it repeated at size in 2007-2016 (12 beyond 2 against 13 to 30 in the
slid runs). Read together: something about volume in large stocks mattered a little before 2007 and did not afterwards, and either way
it never reached the size of the marks.

**Every test with |ADDS t| of 3 or more in discovery, and what confirmation said**

| Test | Lore | ADDS t disc / conf | ADDS bp/day disc / conf | OWN t disc / conf | TWIN t disc / conf |
|---|---|---|---|---|---|
| C_obv_up_50 stock H3 | BUY | +4.06 / +1.66 | 12.57 / 6.26 | -0.67 / -0.29 | -1.54 / -0.79 |
| B_dis_10 stock H3 | SELL | -3.95 / -0.57 | -20.43 / -3.1 | +1.69 / +0.80 | +2.10 / +0.63 |
| C_obv_up_20 stock H3 | BUY | +3.43 / +0.98 | 11.87 / 3.67 | -1.01 / -0.74 | -1.56 / -0.78 |
| A_hi_up_20 stock H3 | BUY | +3.40 / +0.84 | 11.01 / 3.42 | +2.20 / +0.34 | -1.37 / -0.56 |
| A_lo_dn_50 etf H3 | BUY | -3.27 / +0.56 | -6.94 / 1.35 | -1.75 / +0.68 | +0.97 / +0.18 |
| D_adl_up_20 stock H3 | BUY | +3.27 / +1.10 | 13.9 / 5.9 | -0.79 / -0.77 | -1.44 / -0.90 |
| F_sellclimax_20 stock H3 | BUY | -3.14 / -1.87 | -24.63 / -15.93 | -4.03 / -2.06 | -2.30 / -1.32 |
| E_dry_10 etf H3 | BUY | -3.06 / -0.71 | -6.17 / -1.17 | -1.56 / -0.20 | +0.45 / +0.02 |
| F_sellclimax_50 stock H20 | BUY | -3.01 / -1.11 | -8.81 / -3.71 | -2.29 / -0.87 | -0.05 / -0.41 |

etf panel: 18 of 269 tests beyond 2 in discovery, 4 of 269 in confirmation (chance: about 12). Slid runs, discovery: 13, 12, 4, 6, 15, 10, 12, 15, 11, 6, 8; confirmation: 5, 5, 11, 6, 14, 8, 13, 7, 15, 8, 7.
stock panel: 26 of 269 tests beyond 2 in discovery, 8 of 270 in confirmation (chance: about 12). Slid runs, discovery: 6, 13, 6, 9, 8, 2, 9, 15, 22, 15, 15; confirmation: 8, 9, 9, 11, 9, 22, 13, 7, 15, 11, 15.

## Scoreboard

Rule names: `A` volume against its 20- or 50-day average on up (`up`) or down (`dn`) days, `hi` = at least 2x, `lo` = at most 0.5x.
`B` up-volume share over N days (`acc` >= 60%, `dis` <= 40%). `C` on-balance volume above/below its N-day average, and price/OBV divergence
at N-day highs (`bear`) and lows (`bull`). `D` Chaikin money flow (`cmf`), accumulation/distribution line (`adl`), money flow index (`mfi`).
`E` volume lowest of N days (`dry`), also on a pullback in an uptrend (`drypb`). `F` 3x volume on a wide down bar (`sellclimax`) or up bar
(`buyclimax`). `G` price move per dollar traded, 20 days against 250. `H` today's volume in the top or bottom 5 of 50 days.
`V` value area over 20, 60, 250 days: bounce/break at its low (`val`) and high (`vah`), point of control as support/resistance (`poc`),
closing back inside (`reenter`), entering a thin zone (`thin`). `W` anchored VWAP from the year's start (`YS`), the 250-day low (`LL`),
high (`HH`) and largest-volume day (`BV`): above, below, first touch that holds, first touch that breaks. Exact definitions: `PLAN.md`.

For each panel the hold with the largest discovery |t| of ADDS is shown as `hold: t discovery / t confirmation`. OWN is the rule itself against the market's normal at that hold. After-cost = average excess return per trade over both periods minus a round trip of costs (and minus two round trips), for the hold shown, in percent. Luck = in how many of the 11 slid runs the same idea got at least as close to the pass bar as it did on real data.

| Idea | Lore | ETF ADDS | ETF OWN | ETF after-cost (1x / 2x) | Stock ADDS | Stock OWN | Stock after-cost (1x / 2x) | Luck | Result |
|---|---|---|---|---|---|---|---|---|---|
| A_hi_up_20 | BUY | 3: -0.55 / -0.45 | -0.76 / -0.76 | -0.08 / -0.14 | 3: +3.40 / +0.84 | +2.20 / +0.34 | -0.01 / -0.11 | 4 of 11 | FAIL |
| A_hi_dn_20 | SELL | 20: +2.11 / -0.37 | +1.11 / -0.40 | +0.13 / +0.07 | 20: -2.34 / +0.08 | -1.00 / -0.09 | -0.16 / -0.26 | 9 of 11 | FAIL |
| A_lo_up_20 | SELL | 3: -2.07 / +0.94 | -1.73 / +0.58 | -0.12 / -0.18 | 10: -1.01 / -1.34 | -0.49 / -1.07 | -0.45 / -0.55 | 4 of 11 | FAIL |
| A_lo_dn_20 | BUY | 3: -1.58 / +0.35 | -0.58 / +0.46 | +0.01 / -0.05 | 10: +2.76 / +1.52 | +1.82 / +1.04 | +0.11 / +0.01 | 0 of 11 | FAIL |
| A_hi_up_50 | BUY | 20: -0.76 / -0.05 | -0.26 / -0.05 | -0.24 / -0.30 | 20: +1.80 / +1.99 | +0.94 / +0.88 | +0.41 / +0.31 | 0 of 11 | FAIL |
| A_hi_dn_50 | SELL | 3: +1.48 / -0.19 | +1.67 / -0.11 | +0.10 / +0.04 | 20: -1.74 / -0.17 | -0.85 / -0.20 | +0.07 / -0.03 | 8 of 11 | FAIL |
| A_lo_up_50 | SELL | 3: -2.22 / +0.22 | -1.86 / -0.07 | -0.11 / -0.17 | 3: -1.87 / +0.90 | -2.24 / +0.58 | -0.28 / -0.38 | 4 of 11 | FAIL |
| A_lo_dn_50 | BUY | 3: -3.27 / +0.56 | -1.75 / +0.68 | -0.05 / -0.11 | 20: +2.70 / +1.65 | +1.30 / +0.84 | -0.11 / -0.21 | 0 of 11 | FAIL |
| B_acc_10 | BUY | 20: +1.52 / -0.01 | +0.00 / -0.28 | -0.48 / -0.54 | 3: +2.71 / -0.70 | -0.85 / -1.03 | -0.34 / -0.44 | 3 of 11 | FAIL |
| B_dis_10 | SELL | 10: +1.40 / -0.34 | +0.74 / -0.44 | +0.16 / +0.10 | 3: -3.95 / -0.57 | +1.69 / +0.80 | +0.27 / +0.17 | 6 of 11 | FAIL |
| B_acc_20 | BUY | 20: +1.02 / +0.59 | -0.42 / -0.32 | -0.35 / -0.41 | 3: +2.06 / +0.40 | -1.05 / -1.09 | -0.36 / -0.46 | 5 of 11 | FAIL |
| B_dis_20 | SELL | 10: +0.75 / +0.06 | +0.62 / -0.35 | +0.09 / +0.03 | 10: -1.86 / -1.76 | +0.54 / +0.06 | +0.20 / +0.10 | 0 of 11 | FAIL |
| B_acc_50 | BUY | 3: +1.17 / -0.54 | +0.29 / -0.99 | -0.33 / -0.39 | 3: +1.17 / -1.10 | -0.59 / -0.85 | -0.65 / -0.75 | 8 of 11 | FAIL |
| B_dis_50 | SELL | 20: +0.32 / +0.04 | +0.58 / -0.49 | +1.10 / +1.04 | 3: -1.56 / +1.01 | +1.65 / +1.18 | +0.95 / +0.85 | 11 of 11 | FAIL |
| C_obv_up_20 | BUY | 3: -0.93 / +1.02 | -0.92 / -0.43 | -0.35 / -0.41 | 3: +3.43 / +0.98 | -1.01 / -0.74 | -0.49 / -0.59 | 1 of 11 | FAIL |
| C_obv_dn_20 | SELL | 10: +0.56 / +0.75 | +0.85 / -0.09 | +0.08 / +0.02 | 3: -2.89 / -0.76 | +1.32 / +0.44 | +0.27 / +0.17 | 3 of 11 | FAIL |
| C_div_bear_20 | SELL | 3: +1.34 / +0.04 | -0.11 / -0.63 | -0.08 / -0.14 | 20: +0.28 / -1.27 | -0.44 / -0.46 | -0.42 / -0.52 | 11 of 11 | FAIL |
| C_div_bull_20 | BUY | 3: -1.24 / -0.22 | +0.30 / -0.41 | +0.07 / +0.01 | 20: -0.60 / -0.12 | -0.46 / +0.18 | +0.48 / +0.38 | 11 of 11 | FAIL |
| C_obv_up_50 | BUY | 20: -1.12 / +1.02 | -0.10 / -0.09 | -0.55 / -0.61 | 3: +4.06 / +1.66 | -0.67 / -0.29 | -0.51 / -0.61 | 0 of 11 | FAIL |
| C_obv_dn_50 | SELL | 20: +1.72 / +1.23 | +0.72 / +0.21 | +0.68 / +0.62 | 10: -1.90 / +0.15 | +0.13 / -0.04 | +0.25 / +0.15 | 0 of 11 | FAIL |
| C_div_bear_50 | SELL | 3: +1.23 / -0.15 | -1.13 / -0.16 | -0.14 / -0.20 | 3: +1.40 / +0.62 | -1.25 / -1.36 | -0.30 / -0.40 | 1 of 11 | FAIL |
| C_div_bull_50 | BUY | 3: -1.05 / +0.48 | +0.16 / -0.82 | +0.08 / +0.02 | 20: -1.94 / -0.49 | -0.57 / -0.43 | +0.64 / +0.54 | 5 of 11 | FAIL |
| D_cmf_pos_20 | BUY | 20: -1.52 / +0.24 | +0.16 / -0.07 | -0.28 / -0.34 | 20: -1.10 / +1.41 | -0.27 / -0.12 | -0.39 / -0.49 | 4 of 11 | FAIL |
| D_cmf_neg_20 | SELL | 10: +1.02 / +0.07 | +0.09 / +0.18 | +0.40 / +0.34 | 3: -1.29 / -1.58 | +0.79 / +0.85 | +0.36 / +0.26 | 1 of 11 | FAIL |
| D_cmf_pos_50 | BUY | 20: -1.04 / -1.33 | -0.11 / -0.46 | -0.51 / -0.57 | 3: +0.63 / -0.16 | -0.04 / -0.40 | -0.56 / -0.66 | 3 of 11 | FAIL |
| D_cmf_neg_50 | SELL | 3: +0.47 / +0.06 | -0.17 / -0.58 | +0.51 / +0.45 | 20: +1.99 / -0.45 | +0.63 / +0.01 | +1.05 / +0.95 | 9 of 11 | FAIL |
| D_adl_up_20 | BUY | 3: +0.62 / -0.34 | -0.23 / -0.98 | -0.51 / -0.57 | 3: +3.27 / +1.10 | -0.79 / -0.77 | -0.64 / -0.74 | 0 of 11 | FAIL |
| D_adl_dn_20 | SELL | 20: +0.49 / -0.31 | +0.53 / +0.02 | +0.37 / +0.31 | 3: -2.41 / -0.68 | +1.64 / +0.65 | +0.42 / +0.32 | 1 of 11 | FAIL |
| D_adl_up_50 | BUY | 3: +1.47 / +0.94 | +0.15 / -0.40 | -0.49 / -0.55 | 3: +0.96 / -0.99 | -0.42 / -0.17 | -0.64 / -0.74 | 0 of 11 | FAIL |
| D_adl_dn_50 | SELL | 3: -0.78 / +0.04 | +0.15 / +0.58 | +0.29 / +0.23 | 10: +1.77 / -0.06 | +0.36 / +0.27 | +0.34 / +0.24 | 5 of 11 | FAIL |
| D_mfi_lo | BUY | too few | - | - | 3: +2.11 / -1.10 | +3.23 / +0.29 | +0.84 / +0.74 | 10 of 11 | FAIL |
| D_mfi_hi | SELL | 20: -1.32 / -1.76 | -0.05 / -0.35 | -0.11 / -0.17 | 3: -1.00 / +0.61 | -1.93 / +0.31 | -0.35 / -0.45 | 0 of 11 | FAIL |
| E_dry_10 | BUY | 3: -3.06 / -0.71 | -1.56 / -0.20 | -0.11 / -0.17 | 3: -1.06 / -1.08 | -0.04 / -0.28 | -0.14 / -0.24 | 3 of 11 | FAIL |
| E_drypb_10 | BUY | 3: -0.60 / -0.40 | -0.34 / +0.19 | -0.02 / -0.08 | 3: +1.81 / +1.30 | +1.81 / +0.79 | +0.01 / -0.09 | 0 of 11 | FAIL |
| E_dry_20 | BUY | 10: -2.67 / -0.81 | -1.08 / -0.41 | -0.13 / -0.19 | 3: -1.96 / -0.90 | -1.32 / -0.50 | -0.17 / -0.27 | 1 of 11 | FAIL |
| E_drypb_20 | BUY | 20: -0.54 / +0.21 | -0.60 / +0.42 | +0.04 / -0.02 | 10: +2.08 / +0.57 | +1.09 / +0.16 | -0.03 / -0.13 | 5 of 11 | FAIL |
| F_sellclimax_20 | BUY | 20: +0.96 / -0.61 | +1.39 / -0.48 | +0.60 / +0.54 | 3: -3.14 / -1.87 | -4.03 / -2.06 | -0.72 / -0.82 | 0 of 11 | FAIL |
| F_buyclimax_20 | SELL | 10: -1.72 / -0.23 | -1.14 / -0.53 | -0.61 / -0.67 | 20: +1.56 / +0.61 | +1.57 / +0.71 | +0.76 / +0.66 | 6 of 11 | FAIL |
| F_sellclimax_50 | BUY | 20: +0.30 / -0.23 | +0.91 / -0.24 | +0.78 / +0.72 | 20: -3.01 / -1.11 | -2.29 / -0.87 | -0.66 / -0.76 | 0 of 11 | FAIL |
| F_buyclimax_50 | SELL | 10: -1.47 / -1.03 | -0.99 / -1.35 | -0.92 / -0.98 | 20: +1.07 / -0.53 | +1.12 / -0.12 | +0.68 / +0.58 | 0 of 11 | FAIL |
| G_illiq_hi | BUY | 10: -1.23 / +0.68 | +0.06 / +0.13 | +1.01 / +0.95 | 20: -0.96 / +0.32 | -0.46 / -0.27 | +1.16 / +1.06 | n/a (signs differ) | FAIL |
| G_illiq_lo | SELL | 10: -0.44 / +0.13 | +0.06 / +0.19 | +0.02 / -0.04 | 3: +1.68 / +0.56 | +0.65 / +0.92 | +0.17 / +0.07 | 3 of 11 | FAIL |
| H_hvp_hi | BUY | 20: +1.65 / +0.34 | +0.69 / +0.16 | +0.15 / +0.09 | 3: +0.95 / -0.30 | +0.54 / -0.37 | -0.09 / -0.19 | 6 of 11 | FAIL |
| H_hvp_lo | SELL | 3: -2.97 / -0.11 | -1.55 / +0.09 | -0.04 / -0.10 | 3: -2.32 / -0.48 | -1.11 / -0.21 | -0.18 / -0.28 | 6 of 11 | FAIL |
| V_val_bounce_20 | BUY | 10: +1.46 / +0.66 | -0.08 / +0.32 | -0.05 / -0.11 | 3: -1.32 / +0.41 | -0.39 / -0.60 | -0.16 / -0.26 | 2 of 11 | FAIL |
| V_val_break_20 | SELL | 3: +2.39 / -0.31 | +0.94 / -0.56 | +0.01 / -0.05 | 3: +1.77 / +0.47 | +1.00 / +0.23 | +0.03 / -0.07 | 10 of 11 | FAIL |
| V_vah_reject_20 | SELL | 3: +1.01 / -0.52 | +0.08 / -0.76 | -0.08 / -0.14 | 20: +0.87 / -0.64 | +0.16 / -0.05 | -0.19 / -0.29 | 7 of 11 | FAIL |
| V_vah_break_20 | BUY | 3: -1.57 / +1.01 | -0.19 / -0.34 | -0.11 / -0.17 | 3: -1.47 / -0.95 | -1.15 / -0.99 | -0.20 / -0.30 | 1 of 11 | FAIL |
| V_poc_support_20 | BUY | 10: -2.44 / +1.36 | -0.88 / -0.46 | -0.18 / -0.24 | 20: +0.82 / -0.41 | -0.17 / -0.02 | -0.34 / -0.44 | 6 of 11 | FAIL |
| V_poc_resist_20 | SELL | 10: -1.27 / -0.71 | +1.05 / -0.13 | -0.01 / -0.07 | 20: +0.68 / +0.38 | +0.46 / +0.18 | +0.08 / -0.02 | 2 of 11 | FAIL |
| V_reenter_low_20 | BUY | 3: +1.07 / +0.69 | +0.26 / -0.12 | -0.08 / -0.14 | 3: -0.48 / -2.30 | -1.40 / +0.26 | -0.18 / -0.28 | 2 of 11 | FAIL |
| V_reenter_high_20 | SELL | 3: -1.23 / +0.12 | +0.01 / -0.64 | -0.07 / -0.13 | 10: -0.97 / -0.03 | -0.16 / -0.11 | -0.23 / -0.33 | 8 of 11 | FAIL |
| V_thin_up_20 | BUY | 3: -2.22 / +1.02 | -2.40 / +0.06 | -0.27 / -0.33 | 3: -1.26 / +0.04 | -2.58 / -1.09 | -0.39 / -0.49 | 5 of 11 | FAIL |
| V_thin_dn_20 | SELL | 3: +0.88 / +0.37 | +1.96 / +1.91 | +0.12 / +0.06 | 3: -0.51 / -0.50 | +2.24 / -0.11 | +0.19 / +0.09 | 9 of 11 | FAIL |
| V_val_bounce_60 | BUY | 20: +0.37 / +0.08 | -0.23 / +0.54 | -0.06 / -0.12 | 20: -1.43 / +0.21 | -0.10 / +0.30 | +0.11 / +0.01 | 10 of 11 | FAIL |
| V_val_break_60 | SELL | 10: +1.38 / -0.48 | +0.54 / +0.48 | -0.20 / -0.26 | 3: +2.05 / +0.23 | +0.77 / +0.02 | -0.01 / -0.11 | 0 of 11 | FAIL |
| V_vah_reject_60 | SELL | 10: +0.74 / +0.06 | +0.16 / +0.20 | -0.03 / -0.09 | 3: -1.35 / -0.40 | +0.19 / -1.00 | -0.10 / -0.20 | 6 of 11 | FAIL |
| V_vah_break_60 | BUY | 10: +0.64 / +1.77 | -0.17 / +0.78 | -0.01 / -0.07 | 3: -1.94 / +0.93 | -1.02 / +0.01 | -0.15 / -0.25 | 7 of 11 | FAIL |
| V_poc_support_60 | BUY | 10: -1.22 / +0.54 | -0.82 / -0.78 | -0.12 / -0.18 | 3: -0.83 / +0.25 | -0.41 / -0.24 | -0.17 / -0.27 | 11 of 11 | FAIL |
| V_poc_resist_60 | SELL | 3: -0.74 / +0.81 | -0.29 / -0.75 | -0.05 / -0.11 | 3: -0.61 / +0.66 | +0.25 / +0.47 | -0.03 / -0.13 | 9 of 11 | FAIL |
| V_reenter_low_60 | BUY | 20: -1.43 / -0.55 | +0.34 / +0.22 | -0.28 / -0.34 | 3: +1.31 / -0.67 | -1.98 / -0.71 | -0.25 / -0.35 | 2 of 11 | FAIL |
| V_reenter_high_60 | SELL | 3: +1.06 / -1.16 | +0.28 / -0.11 | +0.03 / -0.03 | 10: +0.77 / -2.19 | -0.26 / -1.10 | -0.08 / -0.18 | 10 of 11 | FAIL |
| V_thin_up_60 | BUY | 10: -2.41 / -0.42 | -2.22 / -0.80 | -0.27 / -0.33 | 20: -1.02 / +0.21 | -1.51 / -0.06 | -0.51 / -0.61 | 8 of 11 | FAIL |
| V_thin_dn_60 | SELL | 3: +0.63 / -0.35 | +1.77 / +0.55 | +0.15 / +0.09 | 10: +1.03 / -1.22 | +0.41 / -1.30 | +0.37 / +0.27 | n/a (signs differ) | FAIL |
| V_val_bounce_250 | BUY | 10: -0.85 / -0.21 | -1.08 / -0.37 | -0.52 / -0.58 | 10: +1.87 / -0.46 | +0.56 / -0.03 | -0.01 / -0.11 | 7 of 11 | FAIL |
| V_val_break_250 | SELL | 20: +1.65 / -0.02 | +0.07 / -0.45 | -0.23 / -0.29 | 10: +0.70 / -0.15 | +0.73 / -0.41 | +0.06 / -0.04 | 3 of 11 | FAIL |
| V_vah_reject_250 | SELL | 10: -1.76 / +0.98 | -0.29 / +0.46 | -0.07 / -0.13 | 20: -1.00 / +2.33 | -1.41 / -0.40 | -0.45 / -0.55 | 9 of 11 | FAIL |
| V_vah_break_250 | BUY | 20: -0.73 / +0.95 | -0.33 / +0.23 | +0.15 / +0.09 | 20: +1.39 / +0.55 | -0.92 / -1.06 | -0.53 / -0.63 | 4 of 11 | FAIL |
| V_poc_support_250 | BUY | 3: -1.61 / +0.87 | -0.95 / +0.37 | -0.03 / -0.09 | 3: +0.34 / -0.24 | -0.76 / -0.22 | -0.18 / -0.28 | 8 of 11 | FAIL |
| V_poc_resist_250 | SELL | 20: +1.00 / +0.46 | +0.78 / +0.42 | +0.18 / +0.12 | 10: +0.77 / -0.78 | +0.27 / -0.29 | -0.28 / -0.38 | 2 of 11 | FAIL |
| V_reenter_low_250 | BUY | 10: +1.72 / -0.02 | +0.14 / -0.66 | -0.94 / -1.00 | 10: +1.42 / +0.21 | +0.06 / -0.40 | -0.45 / -0.55 | 7 of 11 | FAIL |
| V_reenter_high_250 | SELL | 20: -1.16 / +1.01 | +0.36 / +0.52 | +0.50 / +0.44 | 3: +1.90 / -0.83 | +2.32 / -1.02 | +0.02 / -0.08 | 7 of 11 | FAIL |
| V_thin_up_250 | BUY | 20: -2.24 / -0.47 | -0.31 / -0.08 | +0.24 / +0.18 | 3: -0.94 / -1.41 | -1.02 / -0.35 | -0.27 / -0.37 | 6 of 11 | FAIL |
| V_thin_dn_250 | SELL | 20: -1.40 / +1.16 | +0.11 / -0.73 | +0.71 / +0.65 | 10: -1.29 / -1.33 | +0.18 / -0.72 | +0.26 / +0.16 | 0 of 11 | FAIL |
| W_above_YS | BUY | 10: -0.97 / -0.44 | -0.72 / -0.16 | -0.36 / -0.42 | 20: +1.66 / +2.42 | -0.38 / -0.08 | -0.93 / -1.03 | 1 of 11 | FAIL |
| W_below_YS | SELL | 20: +2.06 / -0.44 | +0.01 / +0.39 | -0.19 / -0.25 | 3: +1.58 / +1.27 | +0.88 / +0.07 | +0.29 / +0.19 | 0 of 11 | FAIL |
| W_touch_hold_YS | BUY | 20: -1.67 / -0.84 | -1.55 / +0.56 | -0.49 / -0.55 | 20: +0.97 / -0.51 | -0.83 / -0.92 | -0.42 / -0.52 | 1 of 11 | FAIL |
| W_touch_break_YS | SELL | 10: +1.69 / -0.17 | -0.65 / +0.41 | +0.02 / -0.04 | 3: -1.38 / +0.16 | -0.32 / -0.48 | -0.03 / -0.13 | 3 of 11 | FAIL |
| W_above_LL | BUY | 10: -0.84 / +1.06 | +0.62 / +0.10 | +0.62 / +0.56 | 3: -1.77 / -0.21 | -0.36 / -0.10 | -0.51 / -0.61 | 4 of 11 | FAIL |
| W_below_LL | SELL | 20: +1.28 / +0.81 | +0.08 / +0.40 | +0.20 / +0.14 | 20: -1.62 / -0.25 | -0.03 / +0.00 | +0.58 / +0.48 | 2 of 11 | FAIL |
| W_touch_hold_LL | BUY | 20: -1.25 / +0.62 | -0.68 / -0.08 | -0.17 / -0.23 | 10: -1.04 / +0.34 | +0.39 / -0.07 | +0.00 / -0.10 | 10 of 11 | FAIL |
| W_touch_break_LL | SELL | 20: +1.56 / +1.80 | +0.63 / +0.76 | +0.61 / +0.55 | 10: -1.35 / -1.84 | -0.05 / -1.00 | +0.04 / -0.06 | 1 of 11 | FAIL |
| W_above_HH | BUY | 3: -1.01 / +0.30 | -1.47 / -0.80 | -0.34 / -0.40 | 10: -1.27 / -0.65 | -1.26 / -0.56 | -0.95 / -1.05 | 4 of 11 | FAIL |
| W_below_HH | SELL | 20: -1.33 / +0.57 | +0.50 / +0.08 | -0.07 / -0.13 | 10: +1.47 / +0.85 | +0.28 / +0.07 | +0.30 / +0.20 | 3 of 11 | FAIL |
| W_touch_hold_HH | BUY | 10: -1.72 / -0.91 | +0.47 / +0.25 | -0.05 / -0.11 | 20: +1.86 / -0.02 | -0.13 / +0.24 | -0.22 / -0.32 | 1 of 11 | FAIL |
| W_touch_break_HH | SELL | 10: -0.53 / +1.33 | +0.54 / +0.43 | -0.04 / -0.10 | 10: +0.70 / +0.33 | +0.19 / -0.12 | -0.10 / -0.20 | 8 of 11 | FAIL |
| W_above_BV | BUY | 20: -2.02 / +0.89 | +0.24 / -0.03 | -0.44 / -0.50 | 20: +0.45 / +0.65 | -0.27 / -0.07 | -0.87 / -0.97 | 6 of 11 | FAIL |
| W_below_BV | SELL | 3: +1.21 / -0.86 | +0.19 / +0.13 | +0.21 / +0.15 | 3: -0.86 / -0.21 | +1.29 / +0.55 | +0.51 / +0.41 | 7 of 11 | FAIL |
| W_touch_hold_BV | BUY | 20: -1.80 / -1.15 | -1.11 / -0.46 | -0.66 / -0.72 | 3: -1.96 / -0.98 | -1.16 / -0.04 | -0.24 / -0.34 | 1 of 11 | FAIL |
| W_touch_break_BV | SELL | 20: -1.80 / -0.70 | -0.67 / +0.58 | +0.05 / -0.01 | 3: -0.37 / +0.16 | +1.48 / -0.66 | +0.05 / -0.05 | 2 of 11 | FAIL |

All 540 rows with every figure: `results/scoreboard_full.csv`.

## Nearest misses (none passed; shown so they can be attacked)

ADDS t discovery / confirmation. Look-alike = the same rule with true range in place of volume (only defined for pure-volume conditions).

| Test | Planned | third Fridays removed | one bar late | split guard | Against look-alike | OWN t | TWIN t | Share of pass bar |
|---|---|---|---|---|---|---|---|---|
| F_sellclimax_50 stock H3 | -2.95 / -2.39 | -3.28 / -1.82 | -2.36 / -1.01 | -3.03 / -2.01 | n/a | -3.80 / -2.54 | -2.30 / -1.32 | 84% |
| F_sellclimax_20 stock H3 | -3.14 / -1.87 | -2.98 / -1.76 | -3.22 / -1.20 | -3.18 / -1.49 | n/a | -4.03 / -2.06 | -2.30 / -1.32 | 75% |
| F_sellclimax_20 stock H10 | -2.84 / -1.84 | -1.99 / -1.74 | -2.43 / -0.25 | -2.70 / -1.71 | n/a | -3.63 / -1.32 | -1.87 / -0.22 | 74% |
| C_obv_up_50 stock H3 | +4.06 / +1.66 | +2.88 / +1.69 | +2.46 / +2.21 | +2.45 / +1.29 | n/a | -0.67 / -0.29 | -1.54 / -0.79 | 66% |
| A_lo_dn_50 stock H20 | +2.70 / +1.65 | +2.63 / +1.85 | +2.45 / +1.76 | +2.33 / +1.26 | +1.75 / +1.18 | +1.30 / +0.84 | +0.04 / +0.01 | 66% |
| A_lo_dn_20 stock H10 | +2.76 / +1.52 | +2.60 / +1.39 | +3.24 / +1.39 | +3.04 / +0.70 | +1.68 / +1.41 | +1.82 / +1.04 | +0.06 / +0.01 | 61% |
| F_sellclimax_50 stock H10 | -2.03 / -2.04 | -1.70 / -1.55 | -1.81 / -0.11 | -2.02 / -1.92 | n/a | -2.82 / -1.69 | -1.87 / -0.22 | 58% |
| A_lo_dn_20 stock H20 | +2.02 / +2.05 | +2.24 / +1.65 | +2.09 / +1.84 | +1.85 / +1.43 | +2.29 / +1.42 | +0.91 / +0.95 | +0.04 / +0.01 | 58% |
| F_sellclimax_20 stock H20 | -2.95 / -1.41 | -2.44 / -1.40 | -2.54 / -0.12 | -2.75 / -1.16 | n/a | -2.23 / -0.92 | -0.05 / -0.41 | 56% |
| B_dis_20 stock H10 | -1.86 / -1.76 | +2.25 / -0.95 | -1.91 / -1.66 | -1.16 / -2.02 | n/a | +0.54 / +0.06 | +0.44 / +0.40 | 53% |
| E_drypb_10 stock H3 | +1.81 / +1.30 | +1.97 / +1.55 | +1.17 / -0.09 | +2.04 / +0.96 | +1.47 / -0.11 | +1.81 / +0.79 | +0.37 / -0.59 | 52% |
| A_hi_up_50 stock H20 | +1.80 / +1.99 | +2.15 / +1.66 | +1.83 / +1.83 | +1.85 / +1.73 | +0.77 / -0.57 | +0.94 / +0.88 | +0.04 / +0.00 | 51% |

Whole scoreboard, third Fridays removed: ADDS pass 0, soft-or-better 0; OWN pass 0, soft-or-better 2.
Whole scoreboard, one bar late: ADDS pass 0, soft-or-better 0; OWN pass 0, soft-or-better 0.
Whole scoreboard, split guard: ADDS pass 0, soft-or-better 1; OWN pass 0, soft-or-better 1.

The sell-climax rule (first three rows and rows 7 and 9) is the only consistent thing in the table:

- It is the same size in both periods (ADDS -23 and -21 bp a day at the 50-day setting, 3-day hold; 690 and 624 trades).
- For each version, all 11 neighbour rows (the planned setting at 5 holds and 6 nearby settings) keep the sign in both periods (`results/neighbours.txt`). A 5-day hold would have reached the
  soft marks (-3.17 / -2.45) but 5 days was not a planned hold, so it does not count.
- Against it: discovery t is -2.95, below the soft mark of 3.0, with 540 tests tried. One bar late it drops to -2.36 / -1.01. It is absent
  in ETFs (+0.13 / -0.46). It is most likely the well-known drift after bad earnings news, seen through volume.
- Raw (not excess) return in the 3-day window: -21.8 bp a day in 1994-2006 and -7.5 in 2007-2016, against cash at +1.5 and +0.2. So not
  holding that stock for those 3 days avoided a loss in both periods, but see the holding comparison: at the account level it is tiny.

The on-balance-volume row (`C_obv_up_50`, +4.06 / +1.66) is the largest discovery value in the table and a warning, not a find: it exists
only at a 3-day hold, flips sign at 10 days and longer, is gone with a 75-day window (+0.30), and the rule itself does not beat the stock's
normal return (OWN -0.67 / -0.29). OBV beat its own twin only because the twin was slightly bad.

### Against holding (the three nearest misses, `results/trade_*.txt`)

Each stock gets 1/N of the account; decided at the close, traded at the next open; compared with the same 77 survivors held equally.

| Rule (stocks) | Period | Return/yr | Vol | Sharpe | Worst drop | Time invested | Alpha/yr (t) | Alpha at double cost (t) | Alpha one bar late (t) | At holding's volatility |
|---|---|---|---|---|---|---|---|---|---|---|
| Holding equally | 1994-2006 | 23.02% | 17.98 | 1.028 | -32.0% | 100% | | | | |
| Holding equally | 2007-2016 | 13.92% | 21.99 | 0.673 | -49.5% | 100% | | | | |
| Stay out 3 bars after a sell climax (`F_sellclimax_50`) | 1994-2006 | 23.59% | 17.71 | 1.067 | -31.9% | 99% | +0.71% (3.40) | +0.62% (2.98) | +0.31% (1.55) | 23.88%, drop -32.3% |
| same | 2007-2016 | 13.86% | 21.58 | 0.679 | -49.5% | 99% | +0.15% (0.39) | +0.06% (0.16) | -0.13% (-0.40) | 14.07%, drop -50.3% |
| In for 3 bars while OBV is above its 50-day average (`C_obv_up_50`) | 1994-2006 | 12.44% | 10.41 | 0.808 | -23.4% | 63% | -1.22% (-0.97) | -1.76% (-1.40) | -1.11% (-0.88) | 18.25%, drop -42.4% |
| same | 2007-2016 | 7.44% | 11.27 | 0.635 | -30.4% | 62% | +0.71% (0.38) | +0.17% (0.09) | +1.20% (0.65) | 12.97%, drop -53.1% |
| In for 20 bars after a down day on half volume (`A_lo_dn_50`) | 1994-2006 | 11.57% | 7.62 | 0.969 | -20.1% | 37% | +0.87% (0.74) | +0.58% (0.49) | +1.11% (0.95) | 21.71%, drop -45.1% |
| same | 2007-2016 | 4.24% | 6.85 | 0.547 | -18.2% | 23% | +0.32% (0.22) | +0.10% (0.07) | +0.66% (0.46) | 10.78%, drop -53.7% |

None beats holding at the same risk in the confirmation years. Smaller drops here only mean less time invested.

## The traps in the brief

- **Splits.** 179 splits from 1994 to 2016 in the two panels. Median volume in the 20 bars after a split divided by the 20 bars before:
  0.83 (middle half 0.70 to 1.01), against 1.01 at control dates in the same stocks. An unadjusted 2-for-1 split would show 2 or 0.5.
  Splits before 2001 (119) and after (60) look the same: 0.84 and 0.79. Examples: AAPL 7-for-1 in 2014: 0.60; MSFT 2-for-1 in 1999: 0.84;
  GE 3-for-1 in 2000: 0.64. So Yahoo's share volume is adjusted consistently; what is left is a real habit (trading in adjusted shares is
  heavier before a split than after). With no entry allowed for 250 bars after any split, the scoreboard is unchanged: 0 pass, 1 soft
  (`F_sellclimax_50`, -3.03 / -2.01). Full list: `results/splits_check.txt`.
- **Raw levels.** Never used: every measure is a ratio inside a window of at most 250 bars.
- **Index symbols.** Not tested (no real volume). Nor mutual funds, futures, forex, crypto.
- **Third Fridays.** With volume blanked and no entry on the third Friday of each month: 0 pass, 0 soft. The sell-climax rows are
  about the same (-3.28 / -1.82 and -2.98 / -1.76), so they are not an expiry-day artefact.
- **Peek test.** 90 rules, 52,372,628 signal values rebuilt on shortened data, 0 mismatches; a deliberately cheating rule was caught
  (`results/peek.txt`).
- **One bar late.** 0 pass, 0 soft.

## Frozen rules

**None.** Nothing passed, so nothing is recommended as a BUY, a SELL or a STAY OUT.

For the coordinator's locked-year check only, `frozen.txt` lists the three most distinct nearest misses, and
`./run_locked.sh 20170101 20261231` runs them, and the whole 540-test scoreboard, on that range with no edits (it sets `YQ_SET=lock`;
the data folder must then hold bars fetched without `YQ_END`). If the "nothing" verdict is right, these should show nothing there either.
In Pine v6 terms, on a daily chart of a stock, no other symbol needed:

1. `F_sellclimax_50`, hold 3, **STAY OUT** (candidate, not passed).
   `tr = ta.tr(true)`; `wide = tr >= 2 * ta.sma(tr, 20)[1]`; `bigVol = volume >= 3 * ta.sma(volume, 50)[1]`; `down = close < close[1]`.
   Signal when `down and wide and bigVol`. From the next open, do not hold or buy this stock for 3 bars (a new signal restarts the count).
2. `C_obv_up_50`, hold 3, **BUY** (expected to fail).
   `obv = ta.cum(math.sign(ta.change(close)) * volume)`; signal while `obv > ta.sma(obv, 50)`. In from the next open, out 3 bars after the
   last bar with the signal on.
3. `A_lo_dn_50`, hold 20, **BUY** (expected to fail).
   Signal when `close < close[1] and volume <= 0.5 * ta.sma(volume, 50)[1]`. In from the next open for 20 bars.

## How it could be wrong

1. **The daily approximation may be the whole reason the profile tools fail.** A real volume profile, point of control and VWAP are built
   from intraday prints. Spreading a day's volume evenly over its range throws away exactly what those tools claim to see (where inside the
   day the volume traded). This result says "value area and anchored VWAP built from daily bars add nothing"; it says nothing about the
   intraday versions.
2. **The test is weak for small effects, and the stock list is the wrong place to look for the published ones.** 77 large survivors and
   36 ETFs can only see effects of several bp a day. The high-volume premium and the illiquidity premium were found across thousands of
   stocks, small ones above all. The lean in the stock volume-ratio family (17 of 24 signs as lore says, luck 2 to 10) may be a real effect
   of about 2.5 bp a day that this sample cannot confirm. For many "weighted" rules the ADDS figure rests on the few days where rule and
   twin disagree, which makes it noisier still.
3. **The sell-climax "stay out" may be real and I have called it a fail.** It is the same size in both periods and robust to every
   neighbouring setting, and it misses the soft mark by 0.05 of a t-unit in discovery. I keep it a fail because the marks were written
   first, because it fades when acted on a bar late, and because as an overlay it was worth 0.15% a year after 2006. The locked years
   will settle it; it is in `frozen.txt` for that reason. If it holds there, the honest use is "do not buy the dip for 3 days after a
   high-volume wide down bar", not a trade.

## Rerun

    cd "research_notes/Volume and value area" && ./run_all.sh        # about 10 minutes, writes results/
    ./run_locked.sh 20170101 20261231                                # coordinator only
