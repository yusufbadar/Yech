# Pine script audit: plan

Written 2026-12-31, before any finding was written down.

## Question

Is there anything in `scripts/Yech_v3.pine`, `scripts/Yech_NQ.pine` or `scripts/Yech_Gann.pine` that makes their
TradingView backtests look better than live trading would be?

## What kind of work this is

A reading audit. TradingView cannot be run from here, so nothing in this folder is a backtest and no price data is used.
The data and luck-check sections of `START_HERE.md` do not apply. These rules still do:

- Stay in this folder. The three scripts and `HOW_TO_USE.md` are read, never edited. Corrected copies go in `fixed/`.
- Never invent a number. Every figure in `AUDIT.md` is either quoted from the repository with file and line,
  or produced by a script in `checks/` that `run_all.sh` reruns.
- Locked years. No price after 2016-12-31 is downloaded or looked at. `HOW_TO_USE.md` holds published totals that include
  later years; the brief says to use it for the claimed results. Those totals are used for one thing only: arithmetic on
  how much a different cost setting would change them. No rule is chosen or changed from them.

## Method

1. Read every line of the three scripts and of `HOW_TO_USE.md`.
2. Go through this checklist for each script:
   - Peeking ahead: `request.security` with `lookahead_on`, higher-timeframe values without a `[1]` offset, pivots used
     before their right-side bars exist, same-bar fills, `barstate`, `calc_on_every_tick`, `calc_on_order_fills`, `timenow`,
     drawings or alerts that change after the bar closes.
   - Fill realism: commission, slippage, `process_orders_on_close`, limit fills at a touch, stop and target in one bar,
     bar magnifier, gaps through stops, sizing on equity not yet earned, pyramiding, margin.
   - Session and clock: time zones, daylight saving, half days, futures roll and back-adjustment, session strings, overnight bars.
   - Robustness: other symbols and timeframes, `max_bars_back`, loop and drawing limits, division by zero, `na` at the start
     of history, defaults that differ from the guide.
   - Whether the on-chart box computes statistics differently from the Strategy Tester.
3. Where a conclusion depends on how TradingView's engine behaves, read the official Pine Script documentation and quote it
   (`checks/pine_doc_quotes.md`). If the documentation does not settle it, the finding is SUSPECTED, not CERTAIN.
4. Mark each finding:
   - CERTAIN: provable from the code alone, or from the code plus a quoted documentation sentence.
   - SUSPECTED: needs a chart check on TradingView. The exact check is written out.
5. A point where the scripts are clean is written down as clean. A claimed bug that is not real counts as a failure.

## Checks that will be scripted (4 in total)

1. `checks/verify_quotes.js`: every snippet quoted in `AUDIT.md` is on the stated line of the stated file.
2. `checks/cost_sensitivity.js`: what the published v3 and Gann totals in `HOW_TO_USE.md` become at 0.03%, 0.05% and 0.10%
   per side instead of 0.02%, by arithmetic only.
3. `checks/nq_cost_points.js`: what the declared NQ commission and slippage cost per round trip in index points,
   using the contract facts already in `research_notes/NQ futures in and out trading/contract_costs_pine.md`.
4. `checks/diff_summary.sh`: the line-by-line difference between each original script and its copy in `fixed/`.

## Hand-in

`AUDIT.md` (findings ranked by how much each could inflate the backtest, then the chart checks), `fixed/` (corrected copies
and a diff summary), `checks/` and `run_all.sh`.

## Known limit, stated up front

The copies in `fixed/` cannot be compiled here. Each change is kept small so it can be read and checked by eye.
