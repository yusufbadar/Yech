# Research notes: index

Each folder is one topic. `START_HERE.md` is the rulebook every research session follows.

| Folder | Question | Answer so far |
|---|---|---|
| `NQ futures in and out trading/` | Can in-and-out rules on Nasdaq futures beat holding? | One rule did over 15 years, not since 2024 |
| `Gann angles backtest/` | Do Gann angles add anything? | Missed the pass mark on unseen years |
| `Quant ideas backtest/` | 125 hand-written ideas and 76,000 machine-made ones on daily data to 2016 | Two families beat luck: the "washout" bounce, and "lagging stock pops, then sags". Locked years opened once (2026-12-31): the washout bounce held up, the mined buy signals did not. See `PLAN.md` and `LOCKED_book1.txt` |
| `Intraday signal search/` | Same machine search on 5-minute bars | In progress |
| `Fear gauges and stay out/` | Does VIX or any other fear gauge say when to stay out, or when to buy? | No. 80 alarms and 480 pairs, none beat luck. Only the washout bounce and the 200-day rule (as crash insurance) showed up again |
| `Pine script audit/` | Do the three older scripts cheat? | No look-ahead found by reading. Costs in v3 and Gann are set too low, and Yech NQ's headline compares up to 2x exposure with 1x holding. One item (K1) still needs a chart check |

Shared tools live in `Quant ideas backtest/`: `yq.js` (test engine), `fetch.js` (price download), `universe.js` (market list), `miner.js` (signal search with a luck check).
