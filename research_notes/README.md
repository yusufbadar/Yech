# Research notes: index

Each folder is one topic. `START_HERE.md` is the rulebook every research session follows.

| Folder | Question | Answer so far |
|---|---|---|
| `NQ futures in and out trading/` | Can in-and-out rules on Nasdaq futures beat holding? | One rule did over 15 years, not since 2024 |
| `Gann angles backtest/` | Do Gann angles add anything? | Missed the pass mark on unseen years |
| `Quant ideas backtest/` | 125 hand-written ideas and 76,000 machine-made ones on daily data to 2016 | Two families beat luck: the "washout" bounce, and "lagging stock pops, then sags". Locked years not opened yet |
| `Intraday signal search/` | Same machine search on 5-minute bars | In progress |

Shared tools live in `Quant ideas backtest/`: `yq.js` (test engine), `fetch.js` (price download), `universe.js` (market list), `miner.js` (signal search with a luck check).
