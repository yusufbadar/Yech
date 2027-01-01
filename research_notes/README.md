# Research notes: index

Each folder is one topic. `START_HERE.md` is the rulebook every research session follows.

| Folder | Question | Answer so far |
|---|---|---|
| `NQ futures in and out trading/` | Can in-and-out rules on Nasdaq futures beat holding? | One rule did over 15 years, not since 2024 |
| `Gann angles backtest/` | Do Gann angles add anything? | Missed the pass mark on unseen years |
| `Quant ideas backtest/` | 125 hand-written ideas and 76,000 machine-made ones on daily data to 2016 | Two families beat luck: the "washout" bounce, and "lagging stock pops, then sags". Locked years opened once (2026-12-31): the washout bounce held up, the mined buy signals did not. See `PLAN.md` and `LOCKED_book1.txt` |
| `Intraday signal search/` | Same machine search on 5-minute bars, 44 markets, 2016-2022 | Nothing survived: 40,416 ideas, 0 winners (luck also gave 0). Closest miss was far below costs. Its locked years (2023-2026) were never opened |
| `Night and day/` | Does it matter whether you buy at the close or the open? | Yes for one signal. "3 lower closes in a row above the 200-day average": the first night was +16 bp on SPY before 2017 and **held on 2017-2026** (+16.1 bp, t 3.4; QQQ +20.8 bp, t 3.0). Small as a stand-alone trade (SPY about 6% a year, alpha t 1.0). Overnight-only and daytime-only lose after costs |
| `Breakouts highs and gaps/` | Do breakouts, new highs or gaps work? | Breakouts: no (600 tests, none passed). One stay-out rule (stock opens 3+ volatilities down) passed on old years and came back **weak on 2017-2026** (-0.17%, t -1.4): not confirmed |
| `Published edges replication/` | Are 30 famous published effects still alive? | No. All 18 index-level effects faded or died after publication. The one survivor (one-week reversal in stocks) **failed on 2017-2026** (-1.7% a year, t -0.4) |
| `ICT concepts on daily bars/` | Sweeps, fair value gaps, order blocks and the sweep + inverse gap combo on daily and weekly bars | Nothing passed in 3,120 tests. On 2017-2026 the combo on stocks was slightly positive (t 1.9) but negative against holding; on funds it was zero |
| `Related pairs/` | Buy the laggard of two related markets? | No. The partner adds nothing beyond a plain dip; 2017-2026 confirmed that (all t under 2.3, nothing after costs) |
| `Macro data timing/` | Do jobs, rates and other economic data time stocks? | 0 of 104 rules pass. The group effect rests on two bear markets |
| `Leveraged funds/` | Are 2x and 3x funds a better bet with a timing gate? | No. A leveraged fund is the plain fund held bigger, minus costs and decay. The 200-day gate is a seat belt, not extra return. Locked-years run not done here (needs extra price files) |
| `Option selling overlays/` | Covered calls, cash-secured puts, collars | No edge after costs; they trade away the best months for somewhat smaller drops |
| `Crypto signal search/` | Long-or-cash rules on 19 coins | Nothing beats holding after retail costs. Trend rules halve the worst drop; two frozen as "not proven" |
| `Order flow from public trades/` | Delta, absorption, volume profile, VWAP on Binance futures trades | A real fade after one-sided bursts, 0.003% to 0.014% per trade against a 0.10% round-trip cost: real and useless to a retail trader |
| `Hedge fund filings/` | Copy the famous funds? What does Renaissance do? | Copy tests not run (holdings archive blocked). Filings arrive about 45 days late. Renaissance's own sworn statements: right "only slightly more often than not", tens of millions of trades a year, 12 to 20 times borrowed money: not copyable by a small account |
| `Tools review/` | StockSharp and superpowers | StockSharp: skip (not open source, Windows, no TradingView link). superpowers: borrow five habits, do not install as is. 128 further research questions listed |
| `Candlestick patterns/` | Do 40 textbook candle patterns work on daily bars? | No. 0 of 9,440 tests passed |
| `Volume and value area/` | Does volume add anything to price on daily bars? | No. 0 of 540 tests; value area and anchored VWAP behave like the same levels drawn without volume |
| `Exits stops and sizing/` | Do stops, targets, trailing stops or sizing rules improve results? | No. 1 of 351 exit tests passed. Stops raise the win rate and make the account's worst drop bigger at equal risk; tight trailing stops on trend entries were among the worst |
| `Earnings days/` | Trade around earnings reports? | Hold through earnings. One rule looks real on data to 2016: after a big-up earnings reaction, buy the next open and hold 3 days (+0.36% above normal per trade). **On 2017-2026 it split:** the main list held (+0.48% per trade, t 2.9, 802 trades) but the second list did not repeat it (-0.10%, t -0.6), pooled +0.17% (t 1.5). The plan required the second list to agree, so: not confirmed |
| `Prop firm challenge/` | Which prop firm is best, and is a challenge a good bet? | Not a good bet without a proven edge: about 1 pass in 4 before costs, 1 in 10 after, and a loss on average at all 21 plans. No single best firm; comparison table and rules in `FIRMS.md`. Rule facts came from search summaries, not the firms' pages read directly |
| `AI trading agents audit/` | Do TradingAgents and Vibe-Trading show that AI agents trade profitably? | No evidence in either. Useful as plumbing and ideas only. Do not connect either to a broker |
| `Prediction markets/` | Kalshi and similar | Still running when merged (data was blocked for hours). Read its RESULTS.md for the current state |
| `Machine learning test/` | Does a learned model beat the hand rules? | Still running when merged: no results yet |
| `Freqtrade lab/` | Crypto rules in the freqtrade backtester | Plan only so far |
| `Stock miner v2/` | Bigger machine search on stocks | Plan and code only; never got price data |
| `Fear gauges and stay out/` | Does VIX or any other fear gauge say when to stay out, or when to buy? | No. 80 alarms and 480 pairs, none beat luck. Only the washout bounce and the 200-day rule (as crash insurance) showed up again. 2017-2026: same answer (VIX alarm t 0.1) |
| `Pine script audit/` | Do the three older scripts cheat? | No look-ahead found by reading. Costs in v3 and Gann are set too low, and Yech NQ's headline compares up to 2x exposure with 1x holding. One item (K1) still needs a chart check |

Shared tools live in `Quant ideas backtest/`: `yq.js` (test engine), `fetch.js` (price download), `universe.js` (market list), `miner.js` (signal search with a luck check).

## The one-time test on 2017-2026

Each study froze its rules on data to 2016. The coordinator then ran each `run_locked` script **once** on 2017-2026 (2026-12-31); the printouts are the `LOCKED_2017_2026.txt` files.
Held up: the washout bounce (`Quant ideas backtest/`) and the "buy the close after 3 down days in an uptrend" night effect (`Night and day/`). Everything else came back weak or failed.
Those years are now used up for these rules.
