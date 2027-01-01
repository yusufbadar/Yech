# Machine learning test: results

Price source: Yahoo through the shared `fetch.js`, fetched with `YQ_END=20161231`. It was reachable (after the session was moved to
the existing "Yech" environment); `check.js` prints SPY held 2003-2016 = 8.95% a year, Sharpe 0.487, as it should.
No bar after 2016-12-31 was downloaded. The stock list is today's big companies (SURVIVORS).

## Verdict

**No.** On the miner's own measurements, a learning model did not predict the next days' returns better than the simple washout
rule after costs: all eight model rules chosen on 2002-2008 had an after-cost alpha t between -0.6 and +0.8 on 2009-2016 (run
once), every one was at or below zero at double costs, and their results sit inside the range that the same pipeline produces from
scrambled inputs. What was real is narrower: in 2002-2008 the stock models did beat luck (19 of 72 settings with t of 2 or more,
against at most 1 in eight scrambled reruns), almost all of it at a 3-day hold and inside washout windows, and it was gone in
2009-2016, where the washout rule itself also shows no alpha (t 0.2). I am confident in the "no" for this kind of rule (top 10%,
1 to 10 day holds, yearly refit); one small tree copied from the ETF model reached t 2.7 on 2009-2016, which is below the pass mark
and has only one test period, so it is a hypothesis for the locked years, not a finding.

## Scoreboard

Everything is after costs (ETFs 0.03%, stocks 0.05% per side). "Alpha t" is the t-value of the rule's alpha against the same
panel held equally, one number per day. Discovery = 2002-2008 predictions (where all choices were made). Confirmation = 2009-2016,
one run, made after `results/frozen.json` was committed. "Luck" = the same rule chosen by the same pipeline in 8 reruns with the
inputs slid in time (5) or shuffled across days (3); the column gives the largest 2009-2016 alpha t those reruns produced.

### The eight chosen rules

| Panel | Family | Chosen setting | Hold | Discovery alpha t | Confirmation alpha t | Luck: largest of 8 | Confirmation alpha %/yr (at 2x cost) | Sharpe, rule / panel held | Result |
|---|---|---|---|---|---|---|---|---|---|
| 26 ETFs | ridge | c = 10 | 3 d | 1.15 | -0.60 | 1.30 | -2.53 (t -1.21) | 0.49 / 0.74 | FAIL |
| 26 ETFs | logistic | c = 1 | 3 d | 1.46 | -0.12 | 0.06 | -0.41 (t -0.96) | 0.61 / 0.74 | FAIL |
| 26 ETFs | boosted trees (panel winner) | sign, depth 3, 300 trees | 3 d | 2.27 | 0.76 | 1.06 (panel winners: 1.30) | +2.30 (t -0.14) | 0.76 / 0.74 | FAIL |
| 26 ETFs | random forest | regression, depth 4 | 5 d | 1.63 | -0.15 | 1.22 | -0.50 (t -0.47) | 0.51 / 0.74 | FAIL |
| 77 stocks | ridge | c = 10 | 3 d | 2.17 | -0.34 | 0.68 | -1.45 (t -1.12) | 0.79 / 1.15 | FAIL |
| 77 stocks | logistic | c = 10 | 3 d | 2.58 | 0.23 | 0.94 | +0.95 (t -0.26) | 0.81 / 1.15 | FAIL |
| 77 stocks | boosted trees (panel winner) | sign, depth 2, 300 trees | 3 d | 2.98 | 0.58 | 0.89 (panel winners: 0.89) | +1.99 (t -0.10) | 0.95 / 1.15 | FAIL |
| 77 stocks | random forest | sign, depth 6 | 3 d | 2.81 | 0.01 | 0.01 | +0.04 (t -0.55) | 0.70 / 1.15 | FAIL |

Pass marks were: confirmation alpha t of 3 or more, 2 or more at double costs and one bar late, above every luck rerun, more than
the washout rule, Sharpe above holding the panel, zero peek mismatches. No rule meets the first one. The full pass-mark table is in
`results/tables.md`.

### The search behind them (144 settings, 2002-2008 only)

| Panel | Settings with alpha t >= 2 (of 72) | Best | Same counts in the 8 luck reruns | Reading |
|---|---|---|---|---|
| 26 ETFs | 1 | 2.27 | 0, 4, 0, 0, 0, 0, 0, 0; best 2.66 | not above luck even where it was chosen |
| 77 stocks | 19 (14 of them at the 3-day hold) | 2.98 | 0, 1, 0, 0, 0, 0, 0, 0; best 2.32 | above luck in 2002-2008; did not carry into 2009-2016 |

Neighbours: on stocks the 3-day hold averages t 2.17 over all 18 settings and the four families agree, 5 days averages 1.39,
1 day 0.11 and 10 days 0.50. So the 2002-2008 stock effect was not one lucky setting. It still failed to repeat.

### The simple rule it had to beat (washout: 7 of 9 SPDR sectors close in the bottom 20% of their range, hold 3 days)

| Washout rule traded in | Discovery alpha t (2002-2008) | Confirmation alpha t (2009-2016) | Confirmation return / Sharpe | In the market |
|---|---|---|---|---|
| SPY (alpha against SPY) | 2.54 (+9.97%/yr) | 0.20 (+0.59%/yr) | 6.43%/yr / 0.61 (SPY held: 14.27% / 0.855) | 27% of days |
| the 26 ETFs equally | 2.39 | 0.49 | 6.73%/yr / 0.60 | 27% |
| the 77 stocks equally | 2.04 | -0.12 | 8.02%/yr / 0.71 | 27% |

The two panel-winner models against it in 2009-2016: alpha t 0.76 and 0.58 against washout's 0.49 and -0.12; with the washout rule
added to the regression the models keep t 0.66 and 0.63. Neither the models nor the simple rule has a measurable edge over holding
in those years, and the difference between them is far inside the noise.

### One small tree in place of the model (6 tests, 2009-2016 only, trees fitted on data up to 2008)

| Panel | Depth | Alpha t | Alpha %/yr | Return / Sharpe | In the market | Luck (48 trees from the 8 reruns, 33 of which trade) | Result |
|---|---|---|---|---|---|---|---|
| ETFs | 1 | 0.56 | 1.60 | 7.89% / 0.68 | 52% of days | | nothing |
| ETFs | 2 | 1.13 | 2.18 | 4.92% / 0.75 | 40% | | nothing |
| ETFs | 3 | 2.70 (2.50 at 2x cost, 2.12 one bar late) | 4.88 | 6.80% / 1.18 | 19% | largest luck tree 1.96; none reaches 2.70 | suggestive, not passed |
| stocks | 1 | -0.27 | -0.76 | 8.88% / 0.78 | 49% | | nothing |
| stocks | 2 | -0.64 | -1.82 | 8.23% / 0.71 | 50% | | nothing |
| stocks | 3 | 0.39 | 0.82 | 5.71% / 0.78 | 27% | | nothing |

Tests counted: 144 settings searched on 2002-2008; 8 rules confirmed once on 2009-2016; 6 trees; 6 robustness variants on each of
the two panel winners (double cost, one bar late, top 5%, top 20%, inside and outside washout windows); 8 luck reruns of the whole
pipeline plus 48 luck trees. Peek test: 0 mismatches in 165 million input cells and 104,749 predictions (three cut dates).
Python port against the miner's JavaScript: 0 of 31.8 million cells differ.

## What the model learned, and whether it is just washout

For the two panel winners (gradient-boosted trees on the sign of the 3-day excess return), 2009-2016:

- It is mostly a market-timing model built from slow market-wide inputs. Top inputs by the model's own importance, ETFs: yield
  curve 6.8%, small-caps against large 6.1%, sectors above their 200-day average 5.9%, 20-day change in the 10-year yield 5.6%,
  sector spread 5.6%, SPY against its 200-day average 5.5%, VIX minus realised volatility 5.4%, SPY 5-day return 5.3%. Stocks: 20-day yield change 8.8%, SPY 5-day
  return 7.4%, VIX minus realised volatility 7.1%, yield curve 6.8%. The market's own measurements barely count
  (close-in-range 0.0% for ETFs, 2.3% for stocks).
- Shuffling one measurement across days hurts the predictions most for SPY 5-day return, yield curve, SPY against its 200-day
  average and VIX (ETFs), and yield curve, 20-day yield change, VIX minus realised volatility and VIX (stocks).
- The yes/no washout flag gets 0.0% importance in both models and the sector count behind it about 1%. But the model reaches a
  similar place by another road (buy after SPY has fallen for a week): washout windows are 27% of days and hold 31% (ETFs) and
  45% (stocks) of the rules' exposure.
- All of the small positive alpha is inside washout windows: ETFs +3.51%/yr (t 1.16) inside, -2.27%/yr (t -0.76) outside;
  stocks +2.43%/yr (t 0.82) inside, -1.34%/yr (t -0.47) outside. So yes: what the model has, washout already has, and outside
  those windows the model loses a little.
- Rank correlation between prediction and the 3-day target, per day: 0.028 (t 2.7) for ETFs and 0.016 (t 2.6) for stocks. There
  is a faint relation, but a top-10% rule with a 3-day hold turns the account over 91 and 47 times a year, and one extra unit of
  costs removes 2.7 and 2.3 points of alpha a year, which is all of it.
- Against holding, in money: the ETF rule made 10.81%/yr (Sharpe 0.76, worst drop -21%) against 12.99% (0.74, -26%) for the 26
  ETFs held; the stock rule 12.87%/yr (0.95, -15%) against 21.59% (1.15, -27%) for the 77 survivors held. Scaled to the panel's
  volatility: 14.4% against 13.0% (ETFs), 17.6% against 21.6% (stocks).

## Can the model's rule be written as a TradingView script?

The model itself: **no.** It is 300 small trees over 117 inputs, refitted every year on 100,000 to 380,000 rows; Pine cannot fit
it, and pasting each year's 300 trees by hand is not a workable script. It must also rank every market of the panel each day
(26 or 77 symbols) and read 11 more symbols for the market-wide inputs, while a script is limited to 40 `request.security` calls,
so the stock version is impossible and the ETF version would use 37 of the 40. And the rule is not worth coding: it failed.

The simplest tree that keeps the model's effect, by the plan's definition (at least half the model's alpha, t of 2 or more):
the depth-3 ETF tree below; depths 1 and 2 do not. It needs 12 other symbols and can be written in Pine v6. Keep in mind what it
"keeps": the model's own effect is not distinguishable from zero (t 0.76), and the tree does better than its parent, which is what
a lucky draw looks like as much as what a simplification looks like.

## Frozen rules

No rule passed, so there is nothing to trade. Three rules are frozen so the coordinator can check them on the locked years with
`./run_locked.sh 20170101 20261231` (after fetching the full history and setting `YQ_SET=lock`); the list is
`results/final_rules.json` and the script runs exactly these.

**Rule 1 (FAILED; signal would be BUY). ETF model.** Each day after the close, a gradient-boosted model (LightGBM, sign target,
depth 3, 300 trees, learning rate 0.03, refitted every January on 1994 up to 10 trading days before the year) scores each of the 26
stock ETFs from the 117 inputs. Buy at the next open the 3 highest scores that are above 50%, each with one ninth of the account
(the account is in three parts, one part per day, three slots per part); sell each at the open 3 trading days later; unused slots
stay in cash. Symbols: the 26 ETFs, plus ^VIX ^VXN ^TNX ^IRX DX-Y.NYB ^RUT ^GSPC ^N225 ^GDAXI VWEHX VFITX. Not codable in Pine.

**Rule 2 (FAILED; signal would be BUY). Stock model.** The same with depth 2 on the stock list, 10% of the stocks that have a
score that day as slots (8 of 77). Not codable in Pine.

**Rule 3 (suggestive, NOT passed; BUY signal, otherwise STAY OUT). Depth-3 tree, stock ETFs.** Computed at the close, same for
every ETF, so on a chart it times the chart symbol:

- A = rank of SPY's 5-day return within its previous 250 days (the share of those 250 days with a strictly lower value). The
  5-day return is divided by SPY's 60-day standard deviation of daily returns before ranking.
- B = today's standard deviation of the daily returns of the 9 SPDR sectors (XLF XLK XLE XLV XLI XLP XLY XLU XLB).
- C = 10-year yield (^TNX, in percent) today minus 20 trading days ago.
- D = rank, within its previous 250 days, of the number of those 9 sectors closing above their own 200-day average.
- E = rank, within its previous 250 days, of the yield curve (^TNX minus ^IRX).

BUY at the next open when any of these holds, and hold 3 trading days (sell at the open of the day after the third):

1. A <= 0.366 and B > 0.00607 and C <= -0.3705
2. A <= 0.366 and B <= 0.00607 and D > 0.342
3. A > 0.366 and E > 0.114 and C <= -0.3885

Each signal day commits one third of the account (so three signal days in a row are fully invested). Otherwise cash.
Pine notes: SPY, the 9 sectors, the 10-year and the 3-month yield through `request.security` (12 calls); the rank must count
strictly lower values over the previous 250 bars with a loop (`ta.percentrank` counts ties differently, which matters for D);
check that the yield symbol is quoted in percent (4.25, not 42.5).
2009-2016: 6.80%/yr, volatility 5.6%, Sharpe 1.18, worst drop -8.8%, in the market 19% of days, alpha against the 26 ETFs held
4.88%/yr (t 2.70). In money it made about half of what holding made (12.99%/yr); its case is the small drop, and a long-only
account cannot lever it up to holding's risk.

## How it could be wrong

The weakest points of the main result (the "no"):

1. **One confirmation window, and an unusual one.** 2009-2016 is a single long rise with no deep crisis. Every rule that sits in
   cash part of the time is compared with holding at its best, and the models lean on slow inputs (yield curve, 20-day yield
   change) whose behaviour in the falling-rate years may not repeat. The stock effect in 2002-2008 was above luck; "it faded" and
   "it only shows in rough markets" cannot be told apart with this split.
2. **The rule shape was fixed in advance and is expensive.** Top 10% with a 3-day hold trades 47 to 91 times the account a year.
   The predictions do carry a faint rank relation with the target in 2009-2016 (t about 2.6). A slower use of the same predictions
   (act only on extreme scores, or use them only to decide when to be in) was not in the plan and was not tested, so this result
   says nothing about it.
3. **Thin and flattering data.** Before 1999 the ETF panel is three funds, and the sector-based inputs (including washout) only
   exist from 2000, so the first ETF models learned from very few years. The stocks are survivors: the equal-weight benchmark made
   21.6% a year in 2009-2016, and each stock's "normal" comes from its own winning past. Both sides of each comparison share this,
   but the size of any stock number here is not to be trusted. The shared loader also drops 24 bars of ^IRX as bad ticks by
   looking one bar ahead (it feeds the yield-curve input); no other symbol is affected.

The weakest points of the best-looking number (the depth-3 ETF tree, t 2.70):

1. It is the best of 14 looks at 2009-2016 (8 rules, 6 trees) and is below the t 3 bar.
2. It has no second period: the tree was fitted on data up to 2008, so only 2009-2016 tests it. Its luck check was added to the
   plan after I had seen the 2.70 (the addition is dated in `PLAN.md` and was committed before it ran).
3. Two of its three branches need the 10-year yield to have fallen about 0.4 points in 20 days. That was common in 2009-2016
   and is a regime, not a law.

## How to rerun

- `./run_all.sh` : everything from the raw bars (fetch up to 2016, port check, validation, confirmation, 8 luck reruns, tree luck
  check, peek test, tables). About 3 hours on 4 cores. The confirmation refuses to run twice in the same results folder; to
  recheck it from scratch use `ML_RESULTS=/some/empty/folder ./run_all.sh`.
- `./run_locked.sh <from> <to>` : the three frozen rules on any dates. `results/run_locked_2009_2016.txt` is its output on the
  confirmation years and matches the tables.
- Every number above is in `results/tables.md`, built by `report.py` from `results/*.json`.
- Order of work is in the git history: plan, code (dry-run on made-up prices only), validation and frozen settings, the one
  confirmation run, the dated plan addition, luck checks.

Differences from `START_HERE.md`, from the session brief: discovery is 2002-2008 predictions of models trained from 1994, and
confirmation is 2009-2016. `universe.js` lists 83 stocks, not 85; 77 have bars before 2017.
