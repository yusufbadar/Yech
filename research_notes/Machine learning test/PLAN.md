# Machine learning test: plan, written before the first fit (2026-12-31)

Question: on the same measurements the rule search (`../Quant ideas backtest/miner.js`) used, does a learning model predict the
next days' returns better than one simple rule (the washout rule), after costs, in a test it cannot cheat on?

Nothing below has been run on real prices at the time of writing. Code was only dry-run on made-up random prices
(`make_synth.py`) to check that it executes. Any later change is appended at the bottom with a date, before it is run.

## 1. Data

- Daily bars from the shared fetcher, `YQ_END=20161231`, so no bar after 2016-12-31 reaches the disk. Python reader `yqpy.py` is a
  line-by-line port of `yq.js` (same bad-tick filter, same calendar from ^GSPC, same forward fill, same costs, same trade timing).
  It hides bars after 2016-12-31 unless `YQ_SET=lock`, which only the coordinator sets.
- Port check before anything else: `port_check.js` (the miner's own code, copied) and `features.py` must give the same numbers
  for every measurement on every market (largest difference printed, must be below 1e-9). The Python engine must reproduce the
  `check.js` sanity figure (SPY held 2003-2016: about 8.95% a year, Sharpe 0.49).
- Two panels, tested separately: (a) the 26 stock ETFs in `miner.js`, (b) the 85 stocks in `universe.js`. The stocks are today's
  big companies (SURVIVORS): their raw returns are flattered, so everything is measured against the stock's own past normal and
  against the same list held equally.

## 2. Measurements (the inputs)

Exactly the miner's, same formulas, decided at the close of day t:

- 26 per market: ibs, r1, r3, r5, r10, r20, m60, m250, d10, d50, d200, rsi2, range, volume, gap, intraday, streak, pos20, pos250,
  rvol, volburst, upvolume, nightday, vs-market 5d, vs-market 20d, close-position vs group.
- 26 market-wide: vix, vix1, vix5, vixstretch, fearpremium, techfear, spy_r1, spy_r5, spy_r20, spy_d200, spy_ibs, spy_volume,
  yield5, yield20, curve, curve20, dollar5, dollar20, credit5, credit20, small20, japan1, europe1, sect_above10, sect_above200,
  sect_spread.
- 9 yes/no flags: washout, meltup, monday, friday, monthend, monthstart, midmonth, winter, expiryweek.
- One addition, so the model can see what is behind the two sector flags: sect_low and sect_high, the number of the 9 SPDR sectors
  closing in the bottom / top 20% of their day's range (washout is sect_low >= 7).

Every non-flag measurement enters twice: its raw value, and its rank within its own previous 250 days (share of those days with a
lower value, at least 200 valid days needed; this is the miner's `lohi` before the 20%/80% cut). 54 x 2 + 9 = 117 inputs.
No statistic from the whole sample is used anywhere: ranks look back 250 days; scaling, clipping and filling of gaps for the
linear models use the training window of that refit only.

## 3. Targets (what is predicted)

For horizon h in 1, 3, 5, 10 trading days: buy at the open of day t+1, value at the close of day t+h, minus that market's own
normal for exactly that kind of window, where the normal is the average of all such windows of that market that had already ended
by the close of day t (at least 250 of them). Regression models predict this number (clipped at the 1st and 99th percentile of the
training window). Classification models predict whether it is above zero.

## 4. Models (18 settings per panel and horizon; 144 in total)

| Family | Predicts | Settings tried |
|---|---|---|
| ridge regression | excess return | penalty = c x number of training rows, c in 0.1, 1, 10 (inputs standardised) |
| logistic regression | sign | penalty c in 0.1, 1, 10 on the same scale (C = 4/(c x rows)) |
| gradient-boosted trees (LightGBM) | excess return, and sign | depth 2 or 3; 100 or 300 trees; learning rate 0.03; each tree sees half the rows and half the inputs; a leaf needs 1% of the training rows; L2 penalty 10 |
| random forest (LightGBM rf mode) | excess return, and sign | 200 trees; depth 4 or 6; each tree sees 30% of rows, each split a third of the inputs; a leaf needs 1% of the training rows |

Nothing larger. Fixed random seeds. Missing inputs: trees handle them themselves; linear models get the training-window median.

## 5. Walk-forward protocol

- For each test year Y from 2002 to 2016: train on rows from the first trading day of 1994 up to the last row whose target window
  had ended at least 10 trading days before the first trading day of Y (row t is used only if t + h <= first day of Y - 10).
  Predict every day of Y with that model. Refit once a year, expanding window.
- VALIDATION = predictions for 2002-2008. All choices are made here and only here.
- CONFIRMATION = predictions for 2009-2016, run ONCE, after `results/frozen.json` (the chosen settings) is committed to git.
  Nothing is changed after that run. The code refuses to run the confirmation twice.

## 6. From predictions to a rule a person can follow

Fixed, no settings to choose:

- Each day, after the close, rank the panel's markets by prediction. Slots = 10% of the markets that have a prediction that day,
  rounded up (3 for 26 ETFs, 9 for 85 stocks). A slot is filled by the next-highest prediction only if that prediction is above
  zero (above 50% for sign models). Empty slots stay in cash (T-bills).
- Holding period = the model's horizon h. The account is split into h equal parts; each day one part buys that day's picks at
  the next open (equal money per slot) and sells them h days later at the open. With h = 1 this is in at one open, out at the next.
- Costs per side: ETFs 0.03%, stocks 0.05%; shown again at double.
- Benchmarks, same dates, same engine: (H) all markets of the panel held equally; (W1) washout rule on SPY as frozen in
  `fam/mine.js` (7 of 9 SPDR sectors close in the bottom 20% of their range: buy at next open, hold 3 days, else cash);
  (W2) the same washout rule holding the whole panel equally.

Score of a rule in a period = t-value of its after-cost alpha against (H): regression of the rule's daily return over T-bills on
(H)'s daily return over T-bills. One number per day; survivors and "markets go up" cancel because the yardstick is the same list.
Also reported: return per year, volatility, Sharpe, worst drop, share of time invested, turnover, return at the same volatility as
(H), and the miner-style number (average held-position return minus each market's own past normal, per day, with its t).

## 7. Choosing (2002-2008 only)

- For each panel, among the 72 (setting x horizon) combinations that hold a position on at least 5% of days, the one with the
  highest score is the PANEL WINNER. The best of each of the four families is a FAMILY WINNER (8 in total, 2 of them panel winners).
- The full 144-row table is printed, so the neighbours of every winner are visible.

## 8. Confirmation and pass marks (2009-2016, one run)

The 8 family winners are run on 2009-2016. A winner PASSES only if all of these hold in 2009-2016:

- P1 after-cost alpha against (H): t >= 3.0 (8 confirmation tests; 144 settings were searched before, so nothing softer).
- P2 at double costs: alpha t >= 2.0.
- P3 luck: its alpha t is above that of every luck run's winner of the same kind (section 9), and the real best validation
  score is above every luck run's best validation score for that panel.
- P4 more than washout: alpha t >= 2.0 when (W2) is added to the regression next to (H), and after-cost Sharpe above (W2)'s.
- P5 one bar late (everything traded one day later): alpha t >= 2.0.
- P6 after-cost Sharpe above (H)'s.
- P7 peek test (section 10): zero mismatches.

t between 2 and 3 on P1 is reported as "suggestive, not passed". Anything else is "nothing".
Robustness shown for the two panel winners only, not used to choose anything: top 5% and top 20% instead of 10%; years one by one.

## 9. Luck checks (the whole pipeline again: grid, choosing on 2002-2008, confirmation on 2009-2016)

- Slid inputs: all 117 inputs of every market moved later in time by 311, 733, 1249, 1877 and 2609 trading days (wrapping
  round inside 1994-2016, as the miner does). Targets and prices stay where they are. 5 runs.
- Shuffled days: the days of 1994-2016 put in random order for the inputs (all markets together), seeds 1, 2, 3. 3 runs.

Reported next to the real numbers: best validation score, number of settings with validation score >= 2, and the winners'
confirmation alpha t. If the real numbers are not clearly above all 8, nothing was found, whatever the t-value says.

## 10. Peek test

All prices after a cut date are replaced by garbage (for every symbol), everything is rebuilt, and (a) every input and target
normal up to the cut and (b) every prediction of the panel winners up to the cut must be identical. Cuts: mid-2005, mid-2010,
mid-2014. The calendar of trading days itself is kept (holidays are known in advance).

## 11. What the model learned

For the two panel winners: inputs ranked by the model's own importance (average over refits) and by how much the pooled rank
correlation between prediction and target falls when one measurement (raw and rank together) is shuffled across days;
share of the rule's invested time that falls in the 3 days after a washout day against the base rate; alpha inside and outside
those windows; and P4.

## 12. Can it be a TradingView script?

For each panel winner, a single decision tree of depth 1, 2 and 3 (a leaf needs 1% of rows) is fitted to the model's own
predictions on its last pre-2009 training set (the model that trades 2009). The tree is then frozen and traded 2009-2016, once:
buy markets that land in leaves whose value is above zero (above 50%) and within the best leaves covering about 10% of training
rows; hold h days; each pick gets min(1/slots, 1/picks) of that day's part. "Keeps most of the effect" = the shallowest tree whose
after-cost alpha in 2009-2016 is at least half the model's, with t >= 2. Reported whatever it shows (6 tree tests).

## 13. Test count

144 settings searched on 2002-2008; 8 confirmation runs; 6 tree runs; robustness variants on 2 winners; 8 luck reruns of all of it.

## 14. Hand-in

`RESULTS.md` (verdict, scoreboard, frozen rules, how it could be wrong), `run_all.sh` (everything from the raw bars),
`run_locked.sh <from> <to>` (the frozen rules on any date range, for the coordinator), `results/*.json` (every number in
`RESULTS.md`). No price data in git.

Differences from `START_HERE.md`, on purpose, from the session brief: discovery is 2002-2008 predictions (models trained from
1994) and confirmation is 2009-2016, instead of 1994-2006 / 2007-2016.

## Added 2027-01-01, after the confirmation run, before running what it describes

What the confirmation run showed (already committed): no model rule passes. One of the 6 tree tests of section 12 (ETF panel,
depth 3) shows an after-cost alpha t of 2.7, which is more than the model it was copied from (t 0.76).
Section 9 has no luck check for the tree step, so that 2.7 has nothing to be compared with. Added, with no setting changed:

- `pipeline.py lucktree <name>` for each of the 8 luck runs: the same tree step (depth 1, 2 and 3 trees fitted to that luck
  run's panel winner's pre-2009 predictions, frozen, traded 2009-2016) for both panels. That gives 48 luck trees.
  Reported: how many of them reach the real tree's alpha t, per panel and depth, and the largest.
- The tree's verdict is still set by section 8: below t 3.0 it is "suggestive, not passed" at best, and a tree has no 2002-2008
  test of its own (it was fitted on those years), so it cannot meet the two-period rule whatever this check shows.
