# What the copies in this folder change

These are copies of `scripts/Yech_v3.pine`, `scripts/Yech_NQ.pine` and `scripts/Yech_Gann.pine` with the fixes from `../AUDIT.md`.
The originals are untouched. **None of the copies has been compiled**: TradingView cannot be run from the research
environment. Every change is marked `Audit fix` in the code, and `../checks/diff_summary.sh` prints the exact differences.

## Yech_v3.pine

| Fix | Where | What changed | Changes a trade? |
|---|---|---|---|
| C1 | `strategy()` | `commission_value` 0.02 becomes 0.05 (% per side). For ETFs set 0.03 in Properties. | Costs only |
| C6 | `strategy()` | Adds `backtest_fill_limits_assumption = 1`. | Scalp targets only |
| C3 | swing exits and the entry | Adds `alert()` on the signal candle, next to each `strategy.entry` and `strategy.close_all`. | No |
| C7 | dashboard | "Could it be luck?" now measures each trade against what holding made over the same number of bars. Three new running sums (`sB`, `sRB`, `sB2`). | No |
| audit | new input, 7 `plot` lines at the end | "Audit: show check values in the Data Window", off by default. | No |

## Yech_NQ.pine

| Fix | Where | What changed | Changes a trade? |
|---|---|---|---|
| C6 | `strategy()` | Adds `backtest_fill_limits_assumption = 1`. | Targets need one more tick |
| C10 | day-trade exit | The day trade also closes on the first candle outside the session, if the session's last candle never printed. | Only on such a day |
| C4 | box statistics | The declared fees and slippage are taken off each day trade before the win rate, "won per $1 lost" and luck score. New constants `FEE` and `SLIP`: keep them equal to the `strategy()` line. | No |
| C3 | holding order, day-trade order | Adds `alert()` on the signal candle. | No |
| C5 | box | The typed-in "15-year test: +27% a year" row is removed. | No |
| C2 | box | New row "Largest position", the largest position held as a multiple of the account. | No |
| audit | new input, 10 `plot` lines at the end | "Audit: show check values in the Data Window", off by default. | No |

## Yech_Gann.pine

| Fix | Where | What changed | Changes a trade? |
|---|---|---|---|
| C1 | `strategy()` | `commission_value` 0.02 becomes 0.05 (% per side). For ETFs set 0.03 in Properties. | Costs only |
| C3 | buy, short and exit signals | Adds `alert()` on the signal candle. | No |

## Not changed, on purpose

- Nothing was changed for a SUSPECTED finding. The audit values are there so each one can be confirmed or cleared first.
- Margin stays at 5%. At the default sizes it cannot trigger, so changing it would change nothing.
- The rules themselves (signals, stops, exits, sizes) are untouched.

## How to check the copies

Check K15 in `../AUDIT.md`: compile each copy, set the commission back to 0.02 and the limit-order setting back to
"fill at a touch", and compare the List of trades with the original. They should be identical.
