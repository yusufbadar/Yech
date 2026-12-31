# NQ and MNQ contract facts, costs and Pine v6 setup

Read on 2026-12-21, evening ET. Tags used below:
- **[calc]** = my arithmetic. **[inference]** = my reasoning, not stated by a source.
- **[summary only]** = seen in a search-result summary; I did not open the page.
- **[earlier notes]** = carried over from research.json entries 0 and 1, not re-checked today.
- No Pine code here has been compiled or run.
- cmegroup.com did not answer three page requests, so CME facts come from secondary pages unless stated. Interactive Brokers' fee page returned 403 and was not pursued.

Reference price for all calculations: **28,100**. Notional is then $562,000 for NQ and $56,200 for MNQ [calc].

## 1. What are the NQ and MNQ contract specs, hours, roll dates and margins?

### Takeaway
NQ is $20 a point and MNQ is $2 a point, both in 0.25-point ticks. The active contract is March 2027 (NQH2027). Overnight margin is roughly 7.5% to 8.3% of notional; broker intraday margin is far lower and is not a sizing guide.

### Cited Findings

| Item | NQ | MNQ |
|---|---|---|
| Point value | $20 | $2 |
| Tick | 0.25 pt = $5.00 | 0.25 pt = $0.50 |
| Notional at 28,100 [calc] | $562,000 | $56,200 |
| Maintenance margin, 2026-08-31 (NinjaTrader) | $42,248.33 | $4,224.83 |
| Initial (overnight) margin, 2026-08-31 (NinjaTrader) | $46,473.17 | $4,647.32 |
| Intraday margin, 2026-08-31 (NinjaTrader) | $1,000 | $100 |

- Multiplier, tick values, quarterly months (Mar/Jun/Sep/Dec), cash settlement to the Special Opening Quotation on the third Friday — [futuresspecs.com](https://futuresspecs.com/nq/) (third party)
- Margin rows; NinjaTrader says intraday margins can change with volatility, sometimes without notice — [NinjaTrader margins](https://ninjatrader.com/pricing/margins/)
- Maintenance for NQH27 as of 2026-09-30: $43,466 long, $41,460 short; initial typically 110% of that for "heightened risk" accounts — [futuresspecs.com](https://futuresspecs.com/nq/)
- Webull's undated table is lower: NQ about $36,957 maintenance and $40,653 initial; day margin about $2,033 — [Webull](https://www.webull.com/futures-margin-rates) [summary only]
- StoneX day-trade margin for MNQ: $185, table updated 2026-01-15 — [StoneX](https://futures.stonex.com/day-trading-margins) [summary only]
- Hours: Sunday to Friday, 6:00 p.m. to 5:00 p.m. ET, with a daily break 5:00 to 6:00 p.m. ET Monday to Thursday — [futuresspecs.com](https://futuresspecs.com/nq/)
- December 2026 cycle: CME roll date Monday 2026-12-14; last trade Friday 2026-12-18 at 8:30 a.m. CT — [CrossTrade](https://crosstrade.io/blog/futures-rollover-tradingview-alerts)
- Next cycle: roll Monday 2027-03-15, last trading day Friday 2027-03-19 — [futuresspecs.com](https://futuresspecs.com/nq/); expiry also shown by [TradingView NQH2027](https://www.tradingview.com/symbols/CME_MINI-NQH2027/)
- Price: TradingView showed NQH2027 at 28,196.50 and NQ1! at 28,099.00. Neither page gave a quote time — [NQH2027](https://www.tradingview.com/symbols/CME_MINI-NQH2027/), [NQ1!](https://www.tradingview.com/symbols/CME_MINI-NQ1!/)
- Cross-check: Reuters, relayed by a third party, had Nasdaq 100 E-minis up 183 points, or 0.65%, premarket on 2026-12-21 — [shattered.io](https://shattered.io/wall-st-futures-nasdaq-100-up-0-65-nvidia-3-1-percent-chip-rally-dec-21). That implies a prior level near 28,150 [calc], which fits the TradingView prices.
- Daily settlement: a CME FAQ describes the lead month settling to the VWAP of trades from 14:59:30 to 15:00:00 CT (4:00 p.m. ET) — [CME FAQ](https://www.cmegroup.com/trading/equity-index/fairvaluefaq.html) [summary only]. The same FAQ reportedly still lists E-mini Nasdaq-100 under a 3:15 p.m. CT settlement, so the window is not fully confirmed.

### Inferences
- Overnight initial margin is about 8.3% of notional and maintenance about 7.5% [calc]. `margin_long = 5` in a backtest is looser than real overnight margin; 10 is a safer round figure.
- A strategy that is flat before 5:00 p.m. ET can use intraday margin. One that holds overnight needs the full overnight amount per contract.

### Gaps
- No CME page confirmed specs, hours or margins directly, and no margin figure is dated December 2026.
- Holiday early closes (including 2026-12-24) were not confirmed. Check CME's holiday calendar.
- One search summary gave a Nasdaq-100 cash close of 25,728 for 2026-12-15, far below the futures price. I could not reconcile it and did not use it.

## 2. What does a round trip really cost in 2026?

### Takeaway
In regular hours, model about **0.75 points on NQ ($15, 0.27 bps)** and **1.25 points on MNQ ($2.50, 0.45 bps)** per round trip. Commission data is reasonable. Slippage data is weak: I found no measured NQ spread or slippage study.

### Cited Findings

Fees per side:

| Broker | NQ all-in | MNQ all-in | Date of figure |
|---|---|---|---|
| Discount Trading | $1.88 (1.38 exchange + 0.01 NFA + 0.49), excludes clearing | $0.56 (0.35 + 0.01 + 0.20), excludes clearing | "10/09/2026" |
| AMP (as reported by MetroTrade, a competitor) | $1.99 flat, $2.24 lowest volume tier | $0.59 flat, $0.61 lowest tier | undated [summary only] |
| MetroTrade | $2.48 (1.09 + 1.38 + 0.01) | $0.65 | undated [summary only] |
| NinjaTrader, free plan | $0.99 commission + fees not listed | $0.39 commission + fees; $0.95 all-in reported | page read 2026-12-21; $0.95 is from 2025-11-13 |
| Interactive Brokers | not found | $0.25 commission + exchange and regulatory fees | 2026-06, third party |
| Tradovate, free plan | not found | $0.39 commission + fees | 2026-06, third party |

- Sources: [Discount Trading](https://www.discounttrading.com/commission-rates.html), [MetroTrade on AMP](https://www.metrotrade.com/amp-futures-vs-metrotrade-compared/), [NinjaTrader pricing](https://ninjatrader.com/pricing/), [microfutures.app](https://microfutures.app/learn/micro-futures-broker-commissions)
- Regular-hours spread: "typical" 1 to 2 ticks (0.25 to 0.50 pt), from a general guide with no data shown — [tradealgo.com](https://www.tradealgo.com/trading-guides/futures/nq-futures-trading-guide) [summary only]
- Slippage claims: 0 to 1 tick in normal conditions, 2 to 5 ticks or more outside regular hours — [damnpropfirms.com](https://damnpropfirms.com/prop-firms/slippage-impacts-execution-accuracy/) [summary only, unmeasured claim]

Round-trip cost table [calc]. Commission per side assumed: NQ $2.48, MNQ $0.75. "Slippage" means ticks lost per fill, including half the spread.

| Scenario (my assumption) | Ticks per side | NQ | MNQ |
|---|---|---|---|
| Regular hours, normal | 1 | $14.96 = 0.75 pt = 0.27 bps | $2.50 = 1.25 pt = 0.45 bps |
| Overnight, or regular-hours stress | 2 | $24.96 = 1.25 pt = 0.44 bps | $3.50 = 1.75 pt = 0.62 bps |
| Overnight stress | 4 | $44.96 = 2.25 pt = 0.80 bps | $5.50 = 2.75 pt = 0.98 bps |
| News (CPI, FOMC, payrolls) placeholder | 8 | $84.96 = 4.25 pt = 1.51 bps | $9.50 = 4.75 pt = 1.69 bps |

### Inferences
- **The current Yech v3 cost setting is far too high for NQ.** It charges `commission.percent` at 0.02% per side with slippage 0. At 28,100 that is 11.24 points a round trip: $224.80 on NQ or $22.48 on MNQ [calc]. That is about 15 times the normal NQ estimate and 9 times the MNQ one. It penalises frequent trading heavily.
- Per dollar of exposure, MNQ commission costs about 3 times NQ commission [calc].
- MNQ commission alone is about 0.75 points a round trip, so very short scalps suffer most.

### Gaps
- No measured spread, depth or slippage for NQ by time of day or around news. The 4- and 8-tick rows are stress placeholders. Report results at 1, 2 and 4 ticks.
- No Schwab rate found. NinjaTrader's NQ all-in total and official 2026 CME/NFA fee schedules were not confirmed.

## 3. Which TradingView symbol, adjustment and session settings matter?

### Takeaway
Raw NQ1! has a price jump at every contract switch, which a backtest can book as profit or loss. Use back-adjusted data for signals and point P&L, but do not trust percentage returns on old back-adjusted bars. On NQ, `"regular"` means the nearly 24-hour session; use `"us_regular"` for the day session.

### Cited Findings

**Continuous contracts**
- 1! is the nearest-expiry series — [TradingView, 1! and 2!](https://www.tradingview.com/support/solutions/43000483493-what-are-1-and-2-continuous-futures-contracts/) [summary only]
- The switch follows a per-symbol rule based on when the next contract's daily volume historically overtakes the current one. The rule is applied across all history, so the chart can switch before volume actually flips — [TradingView, switching date](https://www.tradingview.com/support/solutions/43000691027-how-is-the-switching-date-of-contracts-determined-in-continuous-futures/) [summary only]
- The switch day is not necessarily CME's roll date or your broker's. "Contract Switch" markers on the chart show the actual day — [CrossTrade](https://crosstrade.io/blog/futures-rollover-tradingview-alerts)
- An alert on a dated symbol keeps pointing at that contract until edited, and fails after expiry — [CrossTrade](https://crosstrade.io/blog/futures-rollover-tradingview-alerts)

**Back-adjustment**
- Off by default; enabled with the B-ADJ button or "Adjust for contracts change". At each switch, all earlier contracts are shifted by (new contract close minus old contract close), taken from the daily bar nearest the switch, usually the day before — [TradingView blog, 2022-11-16](https://www.tradingview.com/blog/en/improvements-for-cme-group-futures-34739)
- `ticker.new()` and `ticker.modify()` gained `backadjustment` and `settlement_as_close` parameters in August 2024 — [Pine release notes](https://www.tradingview.com/pine-script-docs/release-notes/)

**Settlement as close**
- On by default for futures. It affects daily and higher bars only; intraday data is the same either way. Off means the daily bar closes at the last trade — [TradingView support](https://www.tradingview.com/support/solutions/43000685268-can-i-switch-settlement-and-last-prices-as-close-for-futures/)

**Sessions in Pine**
- Most US futures symbols use the session names `"regular"` (electronic, the default) and `"us_regular"` (day session). The manual's example requests the day session for futures with `ticker.new(syminfo.prefix, syminfo.ticker, "us_regular")`. `syminfo.session` holds the active session name — [Pine manual, Sessions](https://www.tradingview.com/pine-script-docs/concepts/sessions/)
- In the electronic session, `session.ispremarket` and `session.ispostmarket` stay false, and `session.extended` gives the same result as `session.regular`. `session.ismarket` is always true on 1D and above — [Pine manual, Sessions](https://www.tradingview.com/pine-script-docs/concepts/sessions/)

**Other symbol variables**
- `syminfo.expiration_date` (March 2024), `syminfo.mincontract` (November 2024), `syminfo.current_contract` (July 2025) — [Pine release notes](https://www.tradingview.com/pine-script-docs/release-notes/)

**Data delay**
- CME data is free on TradingView with a 10-minute delay; real time is listed at $7.00 a month for non-professionals — [TradingView CME page](https://www.tradingview.com/cme/) [summary only]
- From 2027-03-01, CME will reportedly stop treating traders who share profits with a firm as non-professional — [Finance Magnates via TradingView](https://www.tradingview.com/news/financemagnates:4e6c89db3094b:0-futures-prop-firms-could-face-professional-data-fees-under-cme-group-rule/) [summary only]

### Inferences
- The adjustment is a fixed point shift, not a ratio. Point P&L and ATR in points stay right. Old price levels are shifted, so percentage returns, percent-based stops, percent commissions and equity-multiple sizing on old bars are distorted, more so further back.
- Holding raw NQ1! through a switch books the gap between contracts as P&L that no trader received. This affects long holds and any buy-and-hold benchmark. A strategy that is flat at each switch avoids it.
- Practical choice: signals and P&L on back-adjusted NQ1!, then confirm on dated contracts for recent quarters. Do not use NQ2! for backtesting trades; it tracks the next, less active contract.
- Settlement is set near 4:00 p.m. ET, while the last trade is near 5:00 p.m. ET. With the default setting, a daily close can differ from the price where trading actually stopped, and an order from that close fills at the next open (6:00 p.m. ET). For daily-bar tests, compare settlement on and off.
- For a day-session window that does not depend on chart settings, use `time(timeframe.period, "0930-1600", "America/New_York")`.
- On 10-minute delayed data, live signals arrive about 10 minutes late, so historical results are not achievable live. Real-time CME data is effectively required for intraday use.

### Gaps
- The exact NQ1! switch day in December 2026 was not found. Read it from the chart marker.
- The end time of TradingView's `"us_regular"` session for NQ (4:00 or 4:15 p.m. ET) was not confirmed. Print the bar times to check.
- The v6 reference manual did not render, so the constants `backadjustment.on/off/inherit` and `settlement_as_close.on/off/inherit` come from my own knowledge. The compiler will confirm them.

## 4. Which Pine v6 strategy settings are right, and how do you size to a multiple of equity?

### Takeaway
Use per-contract commission, slippage in ticks and an explicit whole-contract `qty`. At 28,100, 1.0x exposure needs $562,000 per NQ contract or $56,200 per MNQ contract, so a $100,000 account should trade MNQ.

### Cited Findings
- Capital needed for one contract = chart price x point value. If the account cannot cover it at the chosen margin, the order is not placed; the fix is more initial capital or lower margin values — [TradingView support](https://www.tradingview.com/support/solutions/43000478450-i-ve-successfully-added-a-strategy-to-my-chart-but-it-doesn-t-generate-orders/)
- Commission can be a percentage, per order or per contract, and is charged on both entry and exit. Slippage is a number of ticks added to market and stop fills — [Strategy properties](https://www.tradingview.com/support/solutions/43000628599-strategy-properties/)
- `margin_long` and `margin_short` default to 100, meaning 1:1. When funds fall short, the emulator liquidates four times the amount needed to cover the loss — [Pine manual, Strategies](https://www.tradingview.com/pine-script-docs/concepts/strategies/)
- Since July 2026 the settings window shows leverage inputs instead of margin inputs; the `strategy()` margin parameters still work — [Pine release notes](https://www.tradingview.com/pine-script-docs/release-notes/)
- A `qty` argument overrides `default_qty_type` and `default_qty_value` — [Pine manual, Strategies](https://www.tradingview.com/pine-script-docs/concepts/strategies/)
- Percent-of-equity sizes are "subject to constraints due to the minimum tradable quantities" — [Strategy properties](https://www.tradingview.com/support/solutions/43000628599-strategy-properties/). The exact rounding rule is not documented on the pages I read.
- The report keeps the latest 9,000 trades. Deep Backtesting keeps every trade, but changes only the strategy report, not the chart — [Pine manual, Strategies](https://www.tradingview.com/pine-script-docs/concepts/strategies/)
- Premium: 20,000 chart bars; Deep Backtesting up to 2M bars and 1M trades — [pricing page](https://www.tradingview.com/pricing/) [earlier notes]

Suggested header and sizing (not compiled):

```pine
//@version=6
// NQ values. For MNQ use commission_value = 0.75 (0.95 to be conservative).
strategy("NQ in and out", overlay = true, initial_capital = 1000000, pyramiding = 0,
     default_qty_type = strategy.fixed, default_qty_value = 1,
     commission_type = strategy.commission.cash_per_contract, commission_value = 2.50,
     slippage = 1, backtest_fill_limits_assumption = 1,
     margin_long = 10, margin_short = 10,
     process_orders_on_close = false, calc_on_order_fills = false, calc_on_every_tick = false,
     use_bar_magnifier = true)

float lev  = input.float(1.0, "Exposure (x equity)", minval = 0.1, step = 0.1)
float unit = close * syminfo.pointvalue              // dollars controlled by one contract
int   qty  = int(math.floor(lev * strategy.equity / unit))
// Enter only if qty >= 1. Do not force a minimum of 1.
```

Whole contracts available at 28,100, with the exposure actually achieved [calc]:

| Account | Target | NQ | MNQ |
|---|---|---|---|
| $25,000 | 1.0x or 1.5x | 0 | 0 |
| $50,000 | 1.0x / 1.5x | 0 / 0 | 0 / 1 (1.12x) |
| $100,000 | 1.0x / 1.5x | 0 / 0 | 1 (0.56x) / 2 (1.12x) |
| $500,000 | 1.0x / 1.5x | 0 / 1 (1.12x) | 8 (0.90x) / 13 (1.46x) |
| $1,000,000 | 1.0x / 1.5x | 1 (0.56x) / 2 (1.12x) | 17 (0.96x) / 26 (1.46x) |

Approximate history on 20,000 Premium chart bars, 23-hour days [calc]: 1m about 14 sessions; 5m about 72; 15m about 217; 1h about 870.

### Inferences
- **Yech v3 always trades at least one futures contract** (`math.max(s, q)` in `f_qty`). With its $100,000 default, one NQ contract is 5.6x the account, so its return is not comparable with unlevered buy and hold. Compare at equal exposure, or compare return against drawdown.
- `margin_long` must be at or below 100 / leverage or entries will be refused: 66 or less for 1.5x.
- Testing MNQ with $1,000,000 keeps whole-contract rounding small. Then rerun with the real account size.
- `strategy()` settings are fixed constants [earlier notes], so one script cannot switch costs between stocks and futures by itself. Ship a separate NQ version, or have the user change Properties.
- Build the buy-and-hold benchmark in the script, using the same exposure, costs and dates.

### Gaps
- Whether TradingView's built-in buy-and-hold figure accounts for point value, rolls or leverage on futures was not confirmed.
- Slippage and commission are single values, so night and news fills cannot have their own cost natively. Test those trades separately at higher slippage.

## 5. Which fill settings give honest intraday results?

### Takeaway
Leave `process_orders_on_close` and `calc_on_order_fills` off, turn the bar magnifier on, and require limit orders to be passed by at least one tick.

### Cited Findings
- By default, orders created at a bar's close fill at the next bar's open. "On bar close" fills them on the same close, which TradingView says can mislead because real trading could not do this — [Strategy properties](https://www.tradingview.com/support/solutions/43000628599-strategy-properties/)
- `calc_on_order_fills` "may produce misleading backtest results, as the logic relies on data that would not be available in live trading" — [Pine manual, Strategies](https://www.tradingview.com/pine-script-docs/concepts/strategies/)
- The bar magnifier uses lower-timeframe prices for fills, needs Premium or Ultimate, and is capped at 200,000 lower-timeframe bars — [Pine manual, Strategies](https://www.tradingview.com/pine-script-docs/concepts/strategies/)
- By default a limit order fills as soon as price touches it. A non-zero setting requires price to pass it by that many ticks — [Strategy properties](https://www.tradingview.com/support/solutions/43000628599-strategy-properties/)
- `calc_on_every_history_tick` (July 2026) should stay off: confirmed-bar checks can pass mid-bar [earlier notes] — [Pine release notes](https://www.tradingview.com/pine-script-docs/release-notes/)

Approximate magnifier reach on NQ within 200,000 bars [calc, using the timeframe mapping from earlier notes]:

| Chart | Detail used | Sessions covered |
|---|---|---|
| 5m | 30 seconds | about 72 |
| 15m | 2 minutes | about 290 |
| 60m | 10 minutes | about 1,450 |
| 1D | 60 minutes | about 8,700 |

### Inferences
- Beyond that reach, stop-versus-target order inside a bar is guessed from the bar's shape. In long tests, count trades where one bar touches both levels and also report a stop-first version.
- A next-open fill works well inside the session. After the last bar before 5:00 p.m. ET, the next open is 6:00 p.m. ET, so close day trades a bar or more early.

### Gaps
- Whether slippage is added on top of magnifier prices in every order type was not tested.

## 6. What order flow data can Pine read for NQ on Premium?

### Takeaway
Pine can read estimated buy and sell volume and one footprint per script. Both are inferred from small candles, not exchange buyer/seller records, and useful history is short. Treat them as optional filters.

### Cited Findings
- `request.footprint()` (January 2026) needs Premium or Ultimate; lower plans cannot run a script that calls it. Only one footprint request is allowed per script — [Pine manual, Other timeframes and data](https://www.tradingview.com/pine-script-docs/concepts/other-timeframes-and-data/)
- Its buy/sell split is inferred from intrabar candle direction, with coarser candles further back, and it can repaint [earlier notes] — [Footprint guide](https://www.tradingview.com/support/solutions/43000726164-volume-footprint-charts-a-complete-guide/)
- Up to 200,000 intrabars can be requested, depending on plan, with 40 unique `request.*()` calls (64 on Ultimate) — [Pine manual, Other timeframes and data](https://www.tradingview.com/pine-script-docs/concepts/other-timeframes-and-data/). Premium's intrabar limit is 100,000 [earlier notes].
- End-of-day volume can include block trades that intraday feeds leave out, so daily and summed intraday volume may not match — [Pine manual, Other timeframes and data](https://www.tradingview.com/pine-script-docs/concepts/other-timeframes-and-data/)
- `bid` and `ask` arrived in February 2025 and `aggressor_side` in November 2026 — [Pine release notes](https://www.tradingview.com/pine-script-docs/release-notes/). They exist only on the 1T timeframe, which needs Ultimate [earlier notes].

`requestUpAndDownVolume()` and `requestVolumeDelta()` belong to TradingView's published `ta` library, not the built-in `ta` namespace [earlier notes]. Import with a different alias:

```pine
import TradingView/ta/14 as tvta
[cvdO, cvdH, cvdL, cvdC] = tvta.requestVolumeDelta("1", "1D")
float barDelta = cvdC - cvdO
```

Premium history for NQ with 100,000 intrabars [calc]: 1-minute data covers about 72 full sessions; 1-second data about 1.2.

### Inferences
- About 72 sessions is too short to prove an order-flow edge, and it covers one market phase. Compare filtered and unfiltered results over the same covered window only.
- On NQ, a `"1D"` delta resets at the 6:00 p.m. ET open. Day-session delta needs its own running total from 9:30 a.m. ET.
- MNQ and NQ volumes are separate. If trading MNQ, read order flow from NQ.

### Gaps
- History depth of `request.footprint()` and its behaviour in Deep Backtesting are not documented. Have the script report the first bar with data.
