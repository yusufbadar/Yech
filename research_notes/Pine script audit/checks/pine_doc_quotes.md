# Pine Script documentation: the sentences this audit relies on

Produced by `checks/doc_quotes.js`, which downloads each page and checks the sentence is there word for word.
Source: https://www.tradingview.com/pine-script-docs/<page>/

| Id | What it settles | Page | Sentence | Found on the page today |
|---|---|---|---|---|
| D1 | Order alerts fire when the order fills, not when the script decides | `concepts/alerts` | "Then came order fill alerts for strategies, which trigger when the broker emulator creates order fill events." | yes |
| D2 | With default settings an order created at a bar's close fills at the next bar's open | `concepts/strategies` | "If a strategy uses the default calculation behavior, it updates its calculations only after a bar closes, meaning the next tick on which an order can fill is at the open of the following bar." | yes |
| D3 | A strategy can call alert(), and it fires at the bar close | `concepts/alerts` | "Unless calc_on_every_tick = true is used in the strategy() declaration statement, all alert() calls will use the alert.freq_once_per_bar_close frequency, regardless of the argument used for freq." | yes |
| D4 | Limit orders fill at a touch unless told otherwise | `concepts/strategies` | "The default argument is 0, meaning that the broker emulator fills any limit order immediately if the price reaches the order's level." | yes |
| D5 | A stop that price gaps through fills at the open after the gap | `concepts/strategies` | "Rather than filling the order at the specified price in that case, the emulator fills the order at the opening price of the bar following the gap." | yes |
| D6 | The path the emulator assumes inside a historical bar | `concepts/strategies` | "If the opening price of a bar is closer to the high than it is to the low, the emulator assumes that the market price moved in this order: open → high → low → close." | yes |
| D7 | lookahead_on without an offset reads the future on historical bars | `concepts/repainting` | "When request.security() is used with lookahead = barmerge.lookahead_on to fetch prices without offsetting the series by [1], it will return data from the future on historical bars, which is dangerously misleading." | yes |
| D8 | lookahead_on is acceptable when the expression is offset | `concepts/other-timeframes-and-data` | "The expression argument in a request.security() call includes a historical offset (e.g., close[1]), which prevents the function from requesting future values that it would not have access to on a realtime basis." | yes |
| D9 | lookahead_on is acceptable when the request is for the chart's own timeframe | `concepts/other-timeframes-and-data` | "The timeframe argument of the call represents the same timeframe as that of the chart on which the script executes, i.e., timeframe.period." | yes |
| D10 | With lookahead_on a new higher-timeframe value appears at the start of its period | `concepts/other-timeframes-and-data` | "both series requested using barmerge.lookahead_on have new historical data at the start of each period." | yes |
| D11 | The last-bar flags can fail to fire | `concepts/sessions` | "The session.islastbar and session.islastbar_regular variables might not be true for any bar in a session if no price or volume updates occur during the time period of the last bar." | yes |
| D12 | Pyramiding limits strategy.entry() only | `concepts/strategies` | "Pyramiding specifies the maximum number of open trades, from the orders created by strategy.entry() calls, that a strategy allows for a single position." | yes |
| D13 | Limit orders never fill at a worse price, so slippage does not move them | `concepts/strategies` | "limit orders execute at the specified price or a better value. They cannot execute at a worse price." | yes |

Not settled by these pages, so the findings that depend on them are marked SUSPECTED in `AUDIT.md`:

- How `request.security` lines up daily bars of a symbol whose session or time zone differs from the chart's.
- What `time_close("1D")` and `session.islastbar_regular` return on a shortened (13:00 close) session.
- At what price `strategy.close_all(immediately = true)` fills on a historical bar.
- Whether `slippage` is added to stop orders as well as market orders (`checks/nq_cost_points.js` assumes it is).
