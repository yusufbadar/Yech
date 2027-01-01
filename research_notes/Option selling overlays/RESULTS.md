**Data status: the price source worked (Yahoo, plus Cboe's own history files), the `check.js` sanity figures match (SPY held 2003-2016: 8.95% a year, Sharpe 0.487), and nothing after 2016-12-31 was downloaded to disk, printed or tested. BUT three of the five benchmark indexes have short histories in the free files: BXM starts 2002-03, PUT 1996-08, the collar 2008-08. No VXO. Nothing was filled from memory.**

# Option selling overlays: did covered calls, cash-secured puts and collars beat holding the S&P 500?

## Verdict

1. **No.** After a trading haircut of 0.10% a month, none of the five published strategy indexes made more money than holding the S&P 500 in both halves of its own history, and none had an alpha with a t above 1.1 (the bar was 3).
2. **What is real is a trade, not an edge:** selling options gave up 21 to 43% of the gains in the market's best months and in return lost somewhat less in bad ones (worst drops of 37 to 47% against 55% for holding). Before costs that produced a higher Sharpe for the 30-delta buy-write and the put-write, but after costs their alpha was positive only in the first half of each history; in the second half it was zero or negative.
3. **No timing rule works.** VIX high, VIX far above realised volatility, after washout days, stepping aside when VIX is very low: best |t| was 2.63 against a bar of 3.5, and 1 "winner" in 24 main tests against 0 to 4 for signals slid in time. Fairly sure about all three "no"s for 1988-2016; less sure for the at-the-money buy-write before 2002 and the collar before 2008, which the free data do not cover.

## Scoreboard

186 tests were planned and 186 run. Bar for "real": |t| of 3.5 on the whole sample (3 for the ten index tests), same sign in both halves, luck check beaten.
Halves are the first and second half of each test's own history (see `PLAN.md`, amendment 1).

**A. The five indexes against holding (SPTR = S&P 500 with dividends). t of alpha after the 0.10%-a-month haircut.**

| Idea | History | 1st half t | 2nd half t | Whole t | After cost, per year, against holding | Same risk as holding, after cost (1st / 2nd half) | Result |
|---|---|---|---|---|---|---|---|
| BXMD: hold, sell a ~30-delta call monthly | 1988-02..2016-12 | +1.6 | -0.3 | +0.83 | 9.62% against 10.21% (-0.59) | +1.25 / -0.71 | FAIL |
| PUT: T-bills, sell an at-the-money put monthly | 1996-09..2016-12 | +1.5 | 0.0 | +1.09 | 7.37% against 8.27% (-0.90) | +2.61 / -1.15 | FAIL |
| BXM: hold, sell an at-the-money call monthly | 2002-04..2016-12 | +0.1 | -0.9 | -0.85 | 3.83% against 6.79% (-2.96) | +0.06 / -5.36 | FAIL |
| CLL: collar (file repaired, see below) | 2008-09..2016-12 | -0.8 | -3.4 | -1.36 | 2.90% against 9.27% (-6.37) | -5.72 / -5.72 | FAIL |
| PPUT: hold, buy a 5% out-of-the-money put monthly | 1988-02..2016-12 | -3.7 | -1.4 | -3.38 | 5.29% against 10.21% (-4.91) | -5.79 / -3.77 | FAIL (reliably worse) |

The second test per index (plain monthly return minus holding, after cost): t = -0.93, -0.74, -1.81, -2.29, -4.47 in the same order. None positive.
Luck check does not apply to these (there is no signal to slide).

**B. Timing: 24 main tests.** "on - off" = average of the target in cycles where the signal is on, minus cycles where it is off, times 12.
Luck check for the whole block: **1 winner of 24** real, against 1, 0, 0, 3, 2, 4 for the six slid runs. Every row FAILS.

| Signal (read the day before the roll day) | Target | on - off, %/yr | t whole | t 1st half | t 2nd half | t one bar late | Neighbours same sign | After-cost tradable version |
|---|---|---|---|---|---|---|---|---|
| B1 VIX high (top third of its last 1260 days) | BXM - holding | +4.93 | 0.90 | 1.16 | -0.27 | 0.88 | 6/6 | call only when on: 7.40% against holding 7.03% (2002-16); 1st half 3.19, 2nd 11.79 against holding 0.72, 13.73 |
| | BXMD - holding | +0.75 | 0.32 | -0.69 | 0.92 | 0.40 | 5/6 | 9.19% against holding 9.19% (1992-16) |
| | PUT - holding | -3.56 | -0.77 | -1.91 | 0.80 | -0.64 | 5/6 | put when on, else hold: 7.07% against 8.21% |
| | PUT - T-bills | +14.35 | **2.63** | 3.34 | 0.74 | 2.46 | 6/6 | put when on, else T-bills: 7.70% against holding 8.21% and always-put 7.33%; 1st half 11.96, 2nd half 3.61 (holding 9.09, 7.33) |
| | hedged BXM | +5.07 | 1.42 | 1.02 | 0.86 | 1.39 | 6/6 | not tradable by itself |
| | hedged PUT | +5.03 | 1.77 | 0.98 | 1.32 | 1.74 | 6/6 | not tradable by itself |
| B2 premium rich (VIX minus 21-day realised vol, top third) | BXM - holding | -3.06 | -0.64 | -0.24 | -0.42 | -1.05 | 6/6 | 5.56% against 7.03% |
| | BXMD - holding | +1.47 | 0.68 | 0.23 | 0.61 | 0.56 | 3/6 | 9.28% against 9.19% |
| | PUT - holding | -2.82 | -0.64 | -0.54 | -0.36 | -0.67 | 4/6 | 7.11% against 8.21% |
| | PUT - T-bills | +6.93 | 1.22 | 0.24 | 1.56 | 1.35 | 5/6 | 5.25% against 8.21% |
| | hedged BXM | +1.67 | 0.54 | 0.93 | -0.06 | 0.47 | 4/6 | |
| | hedged PUT | +1.86 | 0.63 | -0.20 | 1.13 | 0.76 | 4/6 | |
| B3 washout day in the last 10 days (1999 on) | BXM - holding | +1.79 | 0.45 | 0.64 | -0.06 | -0.36 | 2/4 | 5.79% against 7.03% |
| | BXMD - holding | -3.78 | -1.69 | -1.63 | -0.62 | -2.20 | 4/4 | 4.25% against 5.37% |
| | PUT - holding | -4.43 | -1.06 | -1.36 | 0.09 | -1.59 | 4/4 | 4.32% against 5.37% |
| | PUT - T-bills | -3.86 | -0.70 | 0.32 | -1.28 | -0.25 | 2/4 | 2.69% against 5.37% |
| | hedged BXM | +0.08 | 0.03 | -0.04 | 0.10 | -0.54 | 1/4 | |
| | hedged PUT | -4.16 | -1.53 | -0.88 | -1.17 | -1.49 | 4/4 | |
| B4 VIX very low (bottom tenth): step aside | BXM - holding | +3.54 | 0.96 | 0.20 | 0.79 | 1.25 | 6/6 | skip the call when on: 4.26% against always-call 3.97% and holding 7.03% |
| | BXMD - holding | +2.63 | 1.61 | 1.19 | 1.26 | 1.43 | 6/6 | skip when on: 8.14% against always-call 8.43% (stepping aside made it worse) |
| | PUT - holding | +4.68 | 1.25 | 1.41 | 0.20 | 1.22 | 6/6 | 6.68% against 8.21% |
| | PUT - T-bills | -8.29 | -1.81 | -1.36 | -1.23 | -1.86 | 6/6 | skip the put when on: 7.57% against always-put 7.33% |
| | hedged BXM | -0.80 | -0.35 | -0.25 | -0.55 | 0.06 | 2/6 | |
| | hedged PUT | -1.54 | -0.70 | 0.01 | -1.12 | -0.81 | 5/6 | |

**C. The rest of the count.**

| Block | Tests | What came out | Result |
|---|---|---|---|
| Neighbour settings of B1-B4 (22 settings x 6 targets) | 132 | One reaches 3.5 (B2 at "top 25%" on PUT - T-bills, t 3.50); the other six settings of that same signal give between -0.30 and 1.94. All 156 tests: 16 winners real against 9, 1, 1, 18, 7, 27 for slid signals | FAIL (not above luck) |
| Slopes on the VIX level and on VIX minus realised vol | 12 | largest |t| 2.21 | FAIL |
| Same four signals on the model's option legs | 8 | largest |t| 2.67 (VIX high, model put on cash; halves 3.05 and 0.98) | FAIL |
| Peek test on all 31 signal series, 8 cut dates | | 1,169,382 values compared, 0 mismatches; a deliberately cheating signal is caught | clean |

## Which series were obtained

| Series | Source | Used from | Note |
|---|---|---|---|
| S&P 500 total return `^SP500TR` (= holding) | Yahoo | 1988-01-04 | does not reach 1987 |
| S&P 500 price `^GSPC`, T-bill yield `^IRX`, nine SPDR sector funds, `PBP` | Yahoo | 1985 / 1985 / 1998-12-22 / 2007-12-27 | price index has no dividends |
| VIX | Cboe file, 4 days filled from Yahoo | 1990-01-02 | the two agree within 0.2% on all but 8 of 6,801 days |
| BXMD (30-delta buy-write) | Cboe file | 1986-06-20, daily | |
| PPUT (protective put) | Cboe file | 1986-06-30, daily | |
| PUT (put-write) | Cboe file from 2007-01-03; Yahoo `^PUT` fills 1996-08-02 to 2006-12-29 | 1996-08-02 | sources disagree on 19 of 2,516 common days, mostly roll days; the publisher's value is used |
| BXM (at-the-money buy-write) | Cboe file | **2002-03-22** | Yahoo has nothing up to 2016 |
| CLL (collar) | Cboe file | **2008-08-26** | the file has a false 19.8% one-day drop on 2009-10-16 (S&P that day: -0.8%). Repaired by setting that day to zero; shown both ways; low confidence |
| VXO | not obtained | | Yahoo: no such symbol; Cboe: refused |

So 1987 is covered only by BXMD, PPUT and the price index. The 1990s are covered by BXMD, PPUT, PUT from late 1996, and a model.

## What the numbers say

### 1. Against holding, before any cost (each index over its own history, holding over the same months)

| Strategy | Months | %/yr | Holding %/yr | Vol | Holding vol | Sharpe | Holding Sharpe | Worst drop | Holding | Days to regain the peak | Holding | Beta | Alpha %/yr (t) | 10,000 became | Holding |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| BXMD 30-delta buy-write | 1988-02..2016-12 | 10.93 | 10.21 | 12.26 | 14.25 | 0.657 | 0.537 | -47.0% | -55.3% | 819 | 1129 | 0.82 | +1.80 (2.49) | 200,863 | 166,181 |
| PUT put-write | 1996-09..2016-12 | 8.66 | 8.27 | 10.81 | 15.29 | 0.628 | 0.458 | -37.1% | -55.3% | 622 | 1129 | 0.59 | +2.65 (1.99) | 54,100 | 50,274 |
| BXM buy-write | 2002-04..2016-12 | 5.08 | 6.79 | 10.79 | 14.45 | 0.403 | 0.445 | -40.1% | -55.3% | 1013 | 1129 | 0.66 | +0.09 (0.07) | 20,769 | 26,356 |
| CLL collar (repaired) | 2008-09..2016-12 | 4.14 | 9.27 | 10.90 | 15.82 | 0.417 | 0.635 | -22.7% | -46.4% | 301 | 550 | 0.60 | -1.44 (-0.74) | 14,025 | 20,938 |
| PPUT protective put | 1988-02..2016-12 | 6.56 | 10.21 | 11.75 | 14.25 | 0.334 | 0.537 | -42.0% | -55.3% | 1387 | 1129 | 0.75 | -1.84 (-2.04) | 62,793 | 166,181 |

(CLL as published, with the break: 1.42% a year.) Days are trading days from the old peak until it was regained.
These strategies are always fully invested; the beta is their effective share of market risk.

Before costs the two option SELLERS with long histories, BXMD and PUT, look good. The option BUYER (PPUT) paid 3.65% a year for
protection that still let it fall 42% in 2008 and took longer than holding to recover.

### 2. Period by period and decade by decade (no costs; % a year, strategy / holding over the same months)

| | BXMD | PUT | BXM | CLL (repaired) | PPUT |
|---|---|---|---|---|---|
| to 1999 | 19.18 / 18.88 | 22.69 / 29.63 (from 1996-09) | no data | no data | 12.59 / 18.88 |
| 2000-2007 | 4.72 / 1.66 | 6.52 / 1.66 | 6.76 / 6.30 (from 2002-04) | no data | 0.02 / 1.66 |
| 2008-2016 | 6.18 / 7.11 | 5.73 / 7.11 | 4.02 / 7.11 | 4.14 / 9.27 (from 2008-09) | 4.81 / 7.11 |
| 1988-1989 | 25.63 / 22.42 | | | | 14.87 / 22.42 |
| 1990s | 17.98 / 18.21 | 22.69 / 29.63 (from 1996-09) | | | 12.16 / 18.21 |
| 2000s | 2.77 / -0.95 | 4.79 / -0.95 | 3.53 / 1.61 (from 2002-04) | | -1.39 / -0.95 |
| 2010-2016 | 9.51 / 12.83 | 8.00 / 12.83 | 6.82 / 12.83 | 4.61 / 12.83 | 8.39 / 12.83 |

Almost the whole advantage of the option sellers sits in the 2000s, a decade in which the market went nowhere with two crashes. In the
1990s bull market BXMD only tied holding; in 2010-2016 every one of the five lost 3 to 8% a year to holding.
Alpha by period for BXMD: +2.99 (t 2.68) to 1999, +2.68 (t 2.39) in 2000-2007, +0.13 (t 0.08) in 2008-2016.

### 3. At the same volatility as holding (no costs)

Scaling each index up to holding's volatility by borrowing at T-bills + 0.5% (scale fixed from the whole history, which is hindsight):

| | Scale | Whole history | 1st half | 2nd half | 2008-2016 |
|---|---|---|---|---|---|
| BXMD | 1.16x | 11.98% against 10.21% (+1.78) | +2.83 | +0.78 | -0.22 |
| PUT | 1.41x | 10.82% against 8.27% (+2.55) | +4.51 | +0.66 | +0.25 |
| BXM | 1.34x | 5.95% against 6.79% (-0.84) | +1.68 | -3.62 | -2.31 |
| CLL (repaired) | 1.45x | 5.36% against 9.27% (-3.92) | -3.98 | -3.83 | -3.92 |
| PPUT | 1.21x | 6.99% against 10.21% (-3.22) | -4.23 | -2.25 | -1.61 |

With the 0.10% haircut the second-half figures turn negative for all five (scoreboard A). A small account cannot in practice
borrow 16 to 41% to lever a covered call anyway; the other way round (holding diluted with T-bills to the index's risk) gives the
same picture: BXMD +1.60 and PUT +1.95 a year before costs over the whole history, +0.75 and +0.67 in the second half.

### 4. The haircut (whole own history)

| Haircut per month | BXMD %/yr (holding 10.21) | PUT %/yr (holding 8.27) | BXM %/yr (holding 6.79) | CLL %/yr (holding 9.27) | PPUT %/yr (holding 10.21) |
|---|---|---|---|---|---|
| none | 10.93 | 8.66 | 5.08 | 4.14 | 6.56 |
| 0.05% | 10.27 | 8.01 | 4.45 | 3.52 | 5.93 |
| **0.10% (base)** | 9.62 | 7.37 | 3.83 | 2.90 | 5.29 |
| 0.20% (double) | 8.32 | 6.09 | 2.59 | 1.68 | 4.04 |

Alpha after the base haircut: BXMD +0.60 (t 0.83), PUT +1.45 (t 1.09), BXM -1.11 (t -0.85), CLL -2.64 (t -1.36), PPUT -3.04 (t -3.38).
Why 0.10%: half the bid-ask spread on a premium of about 2% of the index, commission, and slippage against the index's idealised
fill. One real check: the fund PBP, which tracks BXM, made 3.09% a year over 2008-01..2016-12 while the BXM index made 4.02%:
a gap of 0.93% a year, or 0.071% a month (its fee is inside that gap; t of the gap only 0.78). So 0.10% is the right order of size.
BXMD's whole before-cost lead over holding (0.72% a year) shrinks to 0.07% at 0.05% a month and is negative at 0.10%. Taxes are not modelled: option premium is
taxed every year while a held index is not, which pushes further against the overlays in a taxable account.

### 5. The simple model, and why it must not be trusted for levels

Selling a one-month option every roll day, priced by Black-Scholes with VIX as the volatility (1990-2016, 323 cycles):

| Model | Compared with | Cycles | Correlation | Model %/yr | Index %/yr | Model runs too high by |
|---|---|---|---|---|---|---|
| Buy-write, at-the-money call | BXM | 176 | 0.977 | 10.50 | 5.22 | 4.92%/yr (t 7.49) |
| Buy-write, call 2% out of the money | BXMD | 323 | 0.977 | 15.99 | 10.15 | 5.10%/yr (t 9.06) |
| Put-write, at-the-money put | PUT | 244 | 0.978 | 11.84 | 8.62 | 2.89%/yr (t 5.41) |
| Put-write, put 2% out of the money | PUT | 244 | 0.969 | 8.81 | 8.62 | -0.07%/yr |

The model gets the month-to-month shape right and the level badly wrong: **pricing options at VIX overstates the income by 3 to 5%
a year.** Anyone who backtests option income this way will "find" an edge that is not there. Known weaknesses: one volatility for
every strike (no skew), VIX is not the at-the-money one-month volatility and is usually above it, closing prices instead of the
real settlement and sale prices, European cash-settled index options while a small account trades SPY or XSP options (SPY: early
exercise around dividends, share delivery, 100-share lots), no costs.

Used as a labelled stand-in for the 1990s, after subtracting the measured overstatement every cycle: model at-the-money buy-write
15.46% a year against holding 18.47% (alpha +4.74, t 3.47); model at-the-money put-write 17.50% against 18.47% (alpha +6.65, t 4.98).
So in the 1990s the at-the-money sellers probably made LESS money than holding with much less risk. This is a model with a
rough correction, not evidence that passes anything. In the model, the average at-the-money call premium was 2.25% of the index
per cycle (3.10% when VIX was high, 1.53% when very low), and the index finished higher in 61% of cycles.

### 6. Timing in plain words

Average per year, by where VIX stood in its own last five years the day before the option sale:

| VIX rank | Cycles (PUT sample, 1996 on) | PUT minus T-bills | Stocks minus T-bills | BXMD minus holding | BXM minus holding |
|---|---|---|---|---|---|
| bottom tenth | 57 | +0.5 | -1.2 | +2.1 | 0.0 |
| bottom third | 96 | +4.6 | +6.4 | -0.6 | -3.8 |
| middle third | 51 | -5.2 | -6.3 | +1.0 | -4.2 |
| top third | 97 | +15.5 | +17.2 | +0.6 | +1.1 |
| top tenth | 43 | +16.6 | +24.5 | +0.6 | +0.1 |

- **VIX high.** Selling a put earned more over T-bills after a high VIX (+14.35% a year difference, t 2.63), but holding stocks earned
  more still. It is the market's own rebound, not a richer option: against holding, the put did slightly worse when VIX was high,
  and the hedged put (market direction removed) shows t 1.77. The effect is all in the first half (t 3.34) and faint in the second (0.74).
- **VIX far above realised volatility** ("premium is rich"). Nothing: t between -0.64 and 1.22, neighbours disagree in sign.
- **After washout days.** Nothing; four of the six targets are negative (selling did slightly worse after washouts). The known washout bounce lasts 3 days; it does not carry a one-month option.
- **Stepping aside when VIX is very low.** Did not help call sellers: the call cost LESS against holding after a very low VIX (+2.63% a year for BXMD, t 1.61,
  same sign in both halves and all six neighbours), because the market went nowhere after those readings. Skipping the call in those cycles lowered BXMD's
  return from 8.43% to 8.14% after costs. For put sellers it would have helped a little (7.57% against 7.33%), t -1.81, not a pass.

### 7. The traps

**1987** (SPTR, BXM, PUT, CLL and VIX do not reach it; the price index has no dividends):

| | S&P 500 price | BXMD | PPUT |
|---|---|---|---|
| October 1987 | -21.8% | -19.6% | -10.6% |
| 19 October 1987 alone | -20.5% | -20.1% | +1.8% |
| August to December 1987 | -22.5% | -19.4% | -10.3% |
| Worst drop, daily closes | -33.5% | -31.2% | -20.2% |
| Old peak regained | 1989-07-26 | 1989-01-19 | 1989-05-12 |

A covered call is no protection in a crash: it fell 20.1% on the day the market fell 20.5%.

**2008-2009, month by month (%):**

| Month | Holding | BXM | BXMD | PUT | CLL (repaired) | PPUT |
|---|---|---|---|---|---|---|
| 2008-09 | -8.9 | -5.8 | -7.2 | -2.6 | -10.7 | -7.5 |
| 2008-10 | -16.8 | -15.0 | -15.6 | **-17.7** | -4.0 | -0.3 |
| 2008-11 | -7.2 | **-10.7** | **-11.4** | **-9.8** | +1.4 | +1.2 |
| 2008-12 | +1.1 | +4.0 | +5.6 | +3.0 | -2.9 | -0.7 |
| 2009-01 | -8.4 | -3.8 | -6.4 | -1.3 | -5.5 | -9.8 |
| 2009-02 | -10.6 | -6.3 | -8.9 | -5.5 | -2.7 | -8.5 |
| 2009-03 | +8.8 | +8.2 | +9.5 | +8.4 | +0.4 | +3.8 |
| whole span | -36.7 | -27.5 | -31.6 | -24.7 | -22.1 | -20.6 |

In October the "smooth" put-write fell MORE than the market, and in November all three option sellers fell more than the market
(bold). Worst drop 2007-2009 on daily closes: holding -55.3%, BXMD -47.0%, BXM -40.1%, PUT -37.1%, PPUT -42.0%.
The single worst option cycle (2008-09-19 to 2008-10-17): holding -24.9%, BXM -21.7%, BXMD -23.5%, PUT -23.5%.
Worst month of each: BXM -15.0% and PUT -17.7% (October 2008), BXMD -19.6% (October 1987), PPUT -10.6% (October 1987), collar -10.7% (September 2008).
In 2000-2002: holding -47.4%, BXMD -39.5%, PUT -31.3%, PPUT -38.5%.

**A higher Sharpe is not more money.** Over 2010-2016 holding turned 10,000 into 23,285; BXMD 18,893, PUT 17,142, BXM 15,873, PPUT 17,579, the collar 13,706.

**What the rallies cost** (each index over its own history):

| | Share of holding's gain kept in the best tenth of months | in all up months | Share of holding's loss taken in down months | in the worst tenth of months |
|---|---|---|---|---|
| BXMD | 79% | 87% | 75% | 86% |
| BXM | 67% | 63% | 58% | 76% |
| PUT | 57% | 64% | 45% | 69% |

| Big years | Holding | BXMD | BXM | PUT |
|---|---|---|---|---|
| 1995 | +37.6 | +32.9 | n/a | n/a |
| 1997 | +33.4 | +33.7 | n/a | +27.7 |
| 2013 | +32.4 | +19.1 | +13.3 | +12.3 |
| 1991 | +30.5 | +23.5 | n/a | n/a |
| 2003 | +28.7 | +25.9 | +18.2 | +21.8 |
| 1998 | +28.6 | +22.4 | n/a | +18.5 |
| 2009 | +26.5 | +32.1 | +25.9 | +31.5 |
| 2008 | -37.0 | -31.3 | -28.7 | -26.8 |
| 2002 | -22.1 | -13.2 | n/a | -8.6 |
| 2000 | -9.1 | +0.1 | n/a | +13.1 |

Largest shortfall against holding over any 36 months: BXM 48.7 percentage points, PUT 45.4, BXMD 34.6 (all ending late 2014).
Over any 12 months: BXM 19.6, PUT 20.1, BXMD 14.3 (all in 2013).

## Plain guide

- **Selling a call or a put helped** when the market went sideways or down slowly: 1990, 1994, 2000-2002 (2000: BXMD +0.1%, PUT +13.1%, holding -9.1%), 2007, 2011, 2015,
  and the slow part of a crash after volatility had already jumped (December 2008 to February 2009). It also helped straight after a panic, when both premium and the rebound were large (2009).
- **It hurt** in steady rallies: 2010-2016 cost 3 to 6% a year against holding, and 2013 alone cost 13 to 20 points. It also hurt in the fast part of a crash:
  October 1987 and October-November 2008, where the seller took nearly the whole fall, then sold the next option at a low strike and missed part of the bounce.
- **What it cost in the big rallies:** an at-the-money seller kept 57 to 67% of the best months; a 30-delta (further out) seller kept 79%. The further out
  the call, the less it costs and the less it pays. BXMD is the only one of the five that roughly tied holding over 29 years before costs.
- **Buying protection every month (PPUT) or a collar cost far more than it saved**: 3.65% a year for the protective put over 29 years, and both still fell 20 to 42% in 2008.
- **There is no season for it.** None of the four timing ideas beat luck. "Premium is thin, so do not sell" is the most popular one and it was the wrong way round for calls.
- **For a small account:** this is a way to hold less risk than the index, not a way to make more than the index. If less risk is the aim, holding less stock
  and more T-bills got most of the same result (BXMD's lead over that mix was 0.75% a year in the second half of its history, before a haircut of 1.2% a year).

## Frozen rules

Nothing passed, so nothing here is a rule to trade. What is frozen is one decision and two labels, each with a prediction the locked years can contradict.

1. **STAY OUT of the overlays: just hold.** Prediction: after a haircut of 0.10% a month, none of BXM, BXMD, PUT, CLL, PPUT makes more per year than the S&P 500
   total return, and none shows an alpha with t of 3 or more. Symbols: `SP:SPX` (or SPY) only. Pine: no code; the strategy simply stays long.
2. **Label PREMIUM RICH (not a trade).** On a daily chart, `vix = request.security("CBOE:VIX", "D", close)`; RICH when the share of the previous 1260 daily
   closes of VIX that are below today's close is 2/3 or more (at least 504 closes needed). Read at the close of the trading day before the third Friday.
   What it showed to 2016: a cash-secured put sold in RICH cycles made 15.5% a year over T-bills against about 1% in other cycles (t 2.63, first half 3.34,
   second half 0.74: did not pass), and holding stocks made even more in the same cycles. Prediction: no reliable difference. If the owner sells a put anyway,
   this is the only condition with any support: it is a BUY-side label (a sold put is a promise to buy).
3. **Label PREMIUM THIN (not a trade).** Same reading, 10% or less. What it showed: it is NOT a reason to stop selling calls (skipping them made BXMD
   worse), and put sellers earned about nothing over T-bills after it (+0.5% a year against +8.8% in other cycles, t -1.81, not a pass). Prediction: no reliable difference.

Open the locked years with one command and no edits (only the coordinator runs this past 2016):

    cd "research_notes/Option selling overlays" && ./run_locked.sh 20170101 20261231

It downloads the needed series up to the second date into its own folder and prints: rule 1 for all five indexes (with the haircut, the
scale factors 1.34 / 1.16 / 1.41 / 1.45 / 1.21 and the betas 0.67 / 0.52 frozen from 2016), the ON-against-OFF table for the labels, and
the tradable versions. A dry run on 2010-2016 is in `out/locked_20100101_20161231.txt`.

### These are not Pine strategies: what a TradingView indicator can still show

TradingView cannot backtest option sales, and the strategy tester would price them wrongly (section 5). An indicator on an SPX or SPY
daily chart can show, truthfully:

- the VIX rank label: `rank = 100 - ta.percentrank(-vix, 1260)` is close to the rule above (exactly: count how many of `vix[1]..vix[1260]` are below `vix`);
  "RICH" at 66.7 or more, "THIN" at 10 or less, and a note that neither passed its test;
- realised volatility `ta.stdev(math.log(close / close[1]), 21) * math.sqrt(252) * 100` next to VIX, as information only (VIX minus realised predicted nothing here);
- a rough one-month at-the-money premium, `0.4 * vix / 100 * math.sqrt(30 / 365)` of the price, with the warning that real premiums came in lower
  (the VIX-priced model ran 3 to 5% a year above the real indexes);
- the third Friday of each month as the roll day, and on it the strike a 2% or 30-delta call would have.

It must not show a profit line for the overlay.

## How it could be wrong

1. **Missing history, and it is the favourable part.** BXM before 2002, PUT before late 1996 and the collar before 2008 are not in the free files.
   The 1990s evidence for at-the-money selling is one decade of BXMD plus a model that had to be corrected by 3 to 5% a year. With the real
   1988-2001 BXM and PUT, the before-cost alpha t-values (2.49 for BXMD, 1.99 for PUT now) could rise; the corrected model suggests a 1990s
   alpha around +5% a year with less money than holding. The verdict "did not beat holding" would probably stand on money, and be less clear on risk-adjusted terms.
2. **The haircut decides the close calls and it is an assumption.** At zero cost BXMD beat holding by 0.72% a year and PUT by 0.39%; at 0.05% a month
   BXMD still ties. One fund's gap to its index (0.93% a year, t 0.78, fee included) is thin support for 0.10% a month. The published indexes also assume
   fills at a half-hour average price that a small account will not get, and SPY options are not the European index options the indexes use.
   Taxes are left out entirely.
3. **The timing tests are weak instruments, and one data source is noisy.** 176 to 299 monthly cycles with 50 to 100 "on" cycles cannot see an effect
   smaller than roughly 10% a year; "VIX high pays put sellers" at t 2.63 may be real but small, or may be the ordinary rebound in stocks. Yahoo's PUT
   values for 1996-2006 are wrong on some roll days (19 disagreements with the publisher in 2007-2016), which adds noise exactly where cycles start and end;
   the one-bar-late column (2.46) suggests it does not change the answer. The collar file had one certain break; there may be smaller ones that were not seen.

## Method notes

- Two periods: every test split at the midpoint of its own history; discover/confirm dates are in the tables. Fixed 1994-2006 / 2007-2016 halves were not possible with these histories.
- Luck check: all signals slid by 7, 19, 37, 61, 97 and 139 cycles; counts above.
- Like with like: every index is compared with holding over the same months; every signal-on cycle with signal-off cycles of the same target. One number per option cycle.
- Survivors: does not apply (indexes, not a stock list).
- Costs: base haircut 0.10% a month, shown at 0.05% and 0.20% (double); 0.03% per side when a rule moves between stock and T-bills, 0.06% at double.
- One bar late: shown for the 24 main tests and for every tradable version (every switch one trading day after the roll day).
- Changes made after seeing data are listed and dated in `PLAN.md` (amendment 1 before any test, amendment 2 after the first run: a data repair and table layout, no test changed).
- Rerun everything: `cd "research_notes/Option selling overlays" && ./run_all.sh` (downloads to `data/`, which git ignores; tables land in `out/`).
  Part A = indexes against holding, B = timing, C = model, D = crashes and rallies.
