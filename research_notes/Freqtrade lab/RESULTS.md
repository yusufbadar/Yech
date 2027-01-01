Install and data both worked: freqtrade 2026.12 installed from PyPI, and public candles were reached on OKX with freqtrade's own `download-data` (Binance, freqtrade's default exchange, refused this server with HTTP 451, so nothing here is Binance data).

# Freqtrade lab: results

Question: is freqtrade a sound tool for testing and later running crypto rules for the owner, and what do honest backtests in it show?

## Verdict

1. **The tool is sound as a calculator, with three traps.** Its trade lists for rules (a) and (b) were rebuilt trade for trade by independent code (215 of 215 and 616 of 616), its final balance was rebuilt to the cent in 202 of 202 backtests, and its cheat detector caught both cheats I planted. The traps: it trades any candle you feed it, including dead ones; its headline risk figures ignore losses on open trades; and it cannot talk to Robinhood, Interactive Brokers or any futures broker.
2. **No rule tested here beat simply holding the same coins.** The four rules all have a t-value under 1 against holding, where 3 was the pass mark. Freqtrade's own two shipped strategies lost 14% to 54% a year. Tuning the dip rule with hyperopt turned a loss of 5% into a gain of 36% on the tuning years and then lost 9% on the three years after.
3. **How sure:** very sure that nothing here is proven (same answer on two versions of the data and on a longer Bitcoin history); not sure the trend rule is useless, because three years of discovery data cannot detect an edge smaller than about 33% a year.

## Scoreboard

t is the t-value of the rule's alpha against holding the same 12 pairs, one observation per day. D = DISCOVER (2018 to 2020), C = CONFIRM (2021 to 2023). Pass mark, fixed in `PLAN.md` before testing: t of +3 in D and +2 in C, still positive at the 0.5% fee, luck check clean, neighbours and one-bar-late agree.

| Idea | Discovery t | Confirmation t | Luck check | After costs (D / C) | Verdict |
|---|---|---|---|---|---|
| a trend: hold while close is above the 200-day average | -0.18 | +0.54 | 3 of 5 slid runs at or above the real t; 0 reach 3 | alpha -2.0% / +11.0% a year at 0.1%; -3.8% / +7.4% at 0.5% | FAIL |
| b dip: close in bottom 20% of range and 2-day RSI under 20 | -0.63 | -0.57 | 4 of 5 slid runs at or above the real t; 0 reach 3 | alpha -8.8% / -8.7% a year at 0.1%; -17.5% / -23.0% at 0.5% | FAIL |
| c trend or dip | +0.17 | +0.58 | 2 of 5 slid runs at or above the real t; 0 reach 3 | alpha +1.5% / +10.0% a year at 0.1%; -3.3% / -0.0% at 0.5% | FAIL |
| d washout: 70% of pairs close in their bottom 20%, hold 3 days | +0.14 | -0.50 | 1 of 5 slid runs at or above the real t; 0 reach 3 | alpha +2.0% / -10.8% a year at 0.1%; -8.3% / -29.7% at 0.5% | FAIL |
| e1 freqtrade's `SampleStrategy`, as shipped, hourly | -4.77 | -2.28 | not run (nothing to protect) | loses 26% / 14% a year at 0.1%; 45% / 39% at 0.5% | FAIL |
| e2 freqtrade's generated "minimal" strategy, as shipped, hourly | -4.90 | -2.54 | not run (nothing to protect) | loses 32% / 19% a year at 0.1%; 54% / 49% at 0.5% | FAIL |
| b dip, entry tuned by hyperopt (300 trials) | +1.20 | -1.04 | 3 of 5 tunings of meaningless slid signals had a higher discovery t; 4 of 5 a higher Sharpe | total return +36% in D, -9% in C at 0.1%; +30% / -16% at 0.5% | FAIL |
| b dip, entry + stop-loss + profit table tuned (300 trials) | +1.19 | -0.62 | 3 of 5 meaningless tunings had a higher discovery t; 3 of 5 a higher Sharpe | total return +34% in D, -5% in C at 0.1%; +30% / -9% at 0.5% | FAIL |

"Slid" means the same rule with its buy and sell days moved forward by 97 to 499 days, so they can no longer mean anything. If meaningless versions score as well as the real one, the real one found nothing.

## Frozen rules

**None.** No rule earned a BUY or a SELL label. What can be said about each, for the chart:

| Rule | Exact settings | Symbols | Label |
|---|---|---|---|
| a trend | Daily candles, UTC. In: close > 200-day simple average of closes. Out: close below it. Trade at the next day's open. | the chart symbol only | STAY OUT as a way to beat holding. As a way to hold less: it was in the market about half the time and its worst drop in 2021-2023 was 70% against 85% for holding, with the same return. That is one market cycle and not proof. |
| b dip | Buy: (close - low) / (high - low) < 0.20 and RSI(2) < 20. Sell: first close above the prior day's high. Next day's open. | the chart symbol only | STAY OUT. Negative alpha in both periods, worse after fees, worse one bar late. |
| d washout | Washout day: at least 70% of the 12 pairs (`universe.json`) have (close - low) / (high - low) < 0.20. Buy next open, hold 3 days. | 12 pairs via `request.security` | STAY OUT. The stock-market washout result did not carry over to these coins. |

`run_locked.sh` runs exactly these rules (and c) on any date range without edits:

    ./run_locked.sh 20240101 20261231          # downloads OKX hourly candles for the range, builds daily ones, backtests, prints the table

It was tested two ways on unlocked dates only: `./run_locked.sh 20210101 20231230 --use-local` repeats the CONFIRM rows of the table below to the last digit, and a download test on 2023-03-01 to 2023-11-15 ran end to end. No date from 2024 on was ever passed to any command.

## How it could be wrong

1. **Too little history to see a modest edge.** Seven pairs have candles from 2018, five only from 2020, and all twelve are survivors. The alpha of rule (a) in discovery is measured to within about 11% a year (one standard error), so only an edge above roughly 33% a year could have reached t 3. "FAIL" here means "not shown", not "shown to be zero". The longer Bitcoin and Litecoin history from Bitfinex (2013 on) points the same way (t +1.5 in discovery, -0.3 in confirmation for the trend rule) but is two coins.
2. **The price data needed repair, and results move with the repair.** OKX's own daily candles start in 2020 for ten pairs, so the judged data set was rebuilt from hourly candles, and five pairs had dead stretches that I cut by a rule written after seeing the damage (`PLAN.md` amendment 3). The washout rule is the example: t +1.68 in discovery on OKX's own daily candles (13 entry days, mostly the March 2020 crash), t +0.14 on the longer rebuilt set (58 entry days). A different exchange could give a different picture, and Binance could not be reached.
3. **Fills are assumed perfect.** Every order fills at the day's opening price at 00:00 UTC with no slippage. For (b) and (d), buying one day later turns alpha from -9% to -17% and from +2% to -28% a year, so these rules live or die on the exact fill. At the 0.5% fee, which is closer to what a retail crypto broker's spread costs than 0.1%, every rule has negative or zero alpha in at least one period.

---

## Every backtest against holding

"Hold" is freqtrade's own backtest of `HoldAll` (buy every pair on its first tradable day, never sell) over the same days, at the same fee, with the same 1,000 USDT and 12 equal slots. All 202 backtests with these columns are in `results/backtests.csv`; the tables below and seven more are in `results/tables.md`.

Main table, judged data (set H: daily candles built from OKX hourly candles, dead stretches cut; e1 and e2 on hourly candles):

| Rule | Period | Fee per side | Days tested | Trades | Rule % a year | Hold % a year | Rule Sharpe | Hold Sharpe | Rule worst drop % | Hold worst drop % | Money invested % | Alpha % a year | Alpha t |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| a trend | DISCOVER | 0.1% | 2018-07-31 to 2020-12-31 | 91 | +10.9 | +18.7 | 0.47 | 0.61 | -36 | -41 | 36 | -2.0 | -0.18 |
| a trend | DISCOVER | 0.5% | 2018-07-31 to 2020-12-31 | 91 | +8.7 | +18.3 | 0.41 | 0.60 | -37 | -41 | 36 | -3.8 | -0.33 |
| a trend | CONFIRM | 0.1% | 2021-01-01 to 2023-12-30 | 215 | +39.2 | +37.9 | 0.84 | 0.81 | -70 | -85 | 52 | +11.0 | +0.54 |
| a trend | CONFIRM | 0.5% | 2021-01-01 to 2023-12-30 | 215 | +34.1 | +37.7 | 0.78 | 0.81 | -72 | -85 | 53 | +7.4 | +0.36 |
| b dip | DISCOVER | 0.1% | 2018-02-11 to 2020-12-31 | 371 | -1.8 | +14.7 | 0.15 | 0.55 | -51 | -64 | 16 | -8.8 | -0.63 |
| b dip | DISCOVER | 0.5% | 2018-02-11 to 2020-12-31 | 371 | -9.9 | +14.4 | -0.09 | 0.55 | -58 | -64 | 16 | -17.5 | -1.27 |
| b dip | CONFIRM | 0.1% | 2021-01-01 to 2023-12-30 | 616 | +4.1 | +37.9 | 0.30 | 0.81 | -41 | -85 | 24 | -8.7 | -0.57 |
| b dip | CONFIRM | 0.5% | 2021-01-01 to 2023-12-30 | 616 | -9.3 | +37.7 | -0.07 | 0.81 | -51 | -85 | 24 | -23.0 | -1.53 |
| c trend or dip | DISCOVER | 0.1% | 2018-07-31 to 2020-12-31 | 212 | +18.2 | +18.7 | 0.61 | 0.61 | -41 | -41 | 44 | +1.5 | +0.17 |
| c trend or dip | DISCOVER | 0.5% | 2018-07-31 to 2020-12-31 | 212 | +12.4 | +18.3 | 0.49 | 0.60 | -42 | -41 | 45 | -3.3 | -0.38 |
| c trend or dip | CONFIRM | 0.1% | 2021-01-01 to 2023-12-30 | 523 | +44.4 | +37.9 | 0.88 | 0.81 | -74 | -85 | 66 | +10.0 | +0.58 |
| c trend or dip | CONFIRM | 0.5% | 2021-01-01 to 2023-12-30 | 523 | +30.7 | +37.7 | 0.74 | 0.81 | -77 | -85 | 66 | -0.0 | -0.00 |
| d washout | DISCOVER | 0.1% | 2018-02-11 to 2020-12-31 | 438 | +5.4 | +14.7 | 0.33 | 0.55 | -46 | -64 | 12 | +2.0 | +0.14 |
| d washout | DISCOVER | 0.5% | 2018-02-11 to 2020-12-31 | 438 | -4.6 | +14.4 | -0.04 | 0.55 | -55 | -64 | 12 | -8.3 | -0.59 |
| d washout | CONFIRM | 0.1% | 2021-01-01 to 2023-12-30 | 816 | -3.3 | +37.9 | 0.14 | 0.81 | -57 | -85 | 22 | -10.8 | -0.50 |
| d washout | CONFIRM | 0.5% | 2021-01-01 to 2023-12-30 | 816 | -19.3 | +37.7 | -0.29 | 0.81 | -67 | -85 | 23 | -29.7 | -1.39 |
| e1 SampleStrategy (1h) | DISCOVER | 0.1% | 2018-01-20 to 2020-12-31 | 1209 | -26.3 | +25.8 | -2.12 | 0.71 | -60 | -63 | 7 | -34.5 | -4.77 |
| e1 SampleStrategy (1h) | DISCOVER | 0.5% | 2018-01-20 to 2020-12-31 | 1126 | -45.1 | +25.6 | -3.11 | 0.70 | -83 | -63 | 11 | -65.3 | -6.71 |
| e1 SampleStrategy (1h) | CONFIRM | 0.1% | 2021-01-01 to 2023-12-31 | 1731 | -13.8 | +39.7 | -0.83 | 0.82 | -47 | -85 | 12 | -19.3 | -2.28 |
| e1 SampleStrategy (1h) | CONFIRM | 0.5% | 2021-01-01 to 2023-12-31 | 1619 | -39.2 | +39.4 | -2.21 | 0.82 | -80 | -85 | 18 | -56.6 | -5.19 |
| e2 GeneratedMinimal (1h) | DISCOVER | 0.1% | 2018-01-13 to 2020-12-31 | 1771 | -31.8 | +25.8 | -2.11 | 0.71 | -69 | -63 | 9 | -43.5 | -4.90 |
| e2 GeneratedMinimal (1h) | DISCOVER | 0.5% | 2018-01-13 to 2020-12-31 | 1608 | -53.7 | +25.6 | -3.39 | 0.70 | -90 | -63 | 14 | -83.7 | -7.68 |
| e2 GeneratedMinimal (1h) | CONFIRM | 0.1% | 2021-01-01 to 2023-12-31 | 2610 | -19.0 | +39.7 | -0.86 | 0.82 | -56 | -85 | 15 | -27.7 | -2.54 |
| e2 GeneratedMinimal (1h) | CONFIRM | 0.5% | 2021-01-01 to 2023-12-31 | 2363 | -49.4 | +39.4 | -2.32 | 0.82 | -88 | -85 | 21 | -77.6 | -5.84 |

How to read it, with rule (a) in CONFIRM as the example: the rule made 39.2% a year, holding made 37.9%, and the rule was in the market about half the time with a worst drop of 70% against 85%. That looks good, but the t-value of 0.54 says a gap this size turns up by luck about six times in ten, and in DISCOVER the same rule made 10.9% where holding made 18.7%.

What "same risk as holding" looks like: Sharpe is return per unit of risk, so compare the two Sharpe columns. Only (a) and (c) in CONFIRM edge above holding (0.84 and 0.88 against 0.81), and both fall below it in DISCOVER.

Other tables in `results/tables.md`:

- **T2** the same daily rules on OKX's own daily candles (set N). CONFIRM rows are identical to set H to the first decimal, which is the cross-check that the two data sets agree where both exist. DISCOVER rows differ because ten pairs only exist from 2020 there.
- **T3** the benchmark itself.
- **T4, T5 neighbours and one bar late.** No setting changes any conclusion. Rule (a): averages of 100 and 150 days look better than 200 in CONFIRM (t +0.97, +0.81), 250 and 300 look worse (-0.48, -0.94), so the sign of the "edge" depends on the length chosen, which is what noise looks like.
- **T6 luck check.** 20 slid runs per data set, none reaches |t| 3. The real rules sit inside the spread of the slid ones.
- **T7 entry-day study** for (b) and (d), like with like: a dip trade earned 0.59% less than the same coin's normal return over the same number of days in discovery (t -0.65) and 1.27% less in confirmation (t -1.93). Washout: -0.71% (t -0.61) and -0.35% (t -0.33).
- **T8 longer history**, Bitfinex BTC/USD and LTC/USD from 2013: trend t +1.47 in discovery (rule +89.2% a year, holding +89.7%, worst drop 69% against 85%) and -0.31 in confirmation; dip -0.88 and +0.95; trend-or-dip +0.88 and +0.63. Nothing near 3, signs flip.

## Hyperopt honesty test: what tuning is worth

Hyperopt is freqtrade's automatic tuner. It was given rule (b), the discovery years only, and 300 tries. Then its winner was run once on the confirmation years.

| Settings | Fee | Trades D | Total return % D | Sharpe D | Alpha t D | Trades C | Total return % C | Sharpe C | Alpha t C |
|---|---|---|---|---|---|---|---|---|---|
| untuned (range 0.20, RSI 2 < 20) | 0.1% | 371 | -5.0 | 0.15 | -0.63 | 616 | +12.7 | 0.30 | -0.57 |
| H1 tuned entry (range 0.11, RSI 2 < 5) | 0.1% | 78 | +36.4 | 0.72 | +1.20 | 126 | -8.6 | -0.09 | -1.04 |
| H1 tuned entry | 0.5% | 78 | +29.6 | 0.61 | +0.92 | 126 | -15.9 | -0.26 | -1.43 |
| H2 tuned entry + stop-loss + profit table | 0.1% | 53 | +33.7 | 0.89 | +1.19 | 70 | -4.8 | -0.06 | -0.62 |
| H2 tuned entry + stop-loss + profit table | 0.5% | 53 | +29.7 | 0.81 | +1.07 | 70 | -9.1 | -0.18 | -0.88 |
| slid 97 days, tuned entry (meaningless) | 0.1% | 276 | +46.0 | 0.86 | +1.13 | 535 | +3.6 | 0.18 | -0.55 |
| slid 193 days, tuned entry (meaningless) | 0.1% | 511 | +85.8 | 0.94 | +1.31 | 889 | +72.8 | 0.68 | +0.42 |
| slid 293 days, tuned entry (meaningless) | 0.1% | 284 | +56.9 | 1.13 | +1.89 | 500 | +40.6 | 0.54 | +0.20 |
| slid 397 days, tuned entry (meaningless) | 0.1% | 21 | +12.3 | 0.96 | +2.07 | 8 | -0.8 | -0.17 | -0.55 |
| slid 499 days, tuned entry (meaningless) | 0.1% | 24 | +7.1 | 0.61 | +1.01 | 9 | -2.4 | -0.57 | -0.76 |

- **Shrinkage.** Tuning lifted the discovery result from -5% to +36% (Sharpe 0.15 to 0.72; freqtrade's own wallet Sharpe for H2 is 0.73 where mine says 0.89, see T10). On the next three years the tuned rule made -9% (Sharpe -0.09), worse than the untuned rule's +13%. All of the improvement, and more, was fitted to the past.
- **The yardstick.** The same tuner, pointed at signals that cannot mean anything, produced discovery Sharpes of 0.61 to 1.13. Four of those five beat the real tuned rule. So a tuned backtest with a Sharpe around 1 on three years is what the tuner hands out for free.
- Two of the meaningless tunings even made money in confirmation (+73%, +41%), because they hold coins often in a period when holding made +162%. Their alpha t is +0.42 and +0.20: nothing.
- Freqtrade's FAQ recommends 10,000 or more tries, 33 times what was run here. More tries on the same three years makes the fit tighter, not truer.

## What freqtrade's own checks flagged

`lookahead-analysis` reruns a strategy on shortened data and reports any signal that changes, which would mean it peeked at the future. `recursive-analysis` checks whether indicators give the same value on a short history (as in live trading) as on a long one. Outputs are in `results/checks/`.

| Strategy | lookahead-analysis (20 signals each) | recursive-analysis |
|---|---|---|
| a `TrendSma` | no bias | 200-day average needs 200 candles (shows `nan` with 30 or 100), exact from 199 on |
| b `DipTrade` | no bias | RSI 2 and 3 exact with 30 candles; RSI 6 off by 0.13% with 30, exact with 100 |
| c `TrendOrDip` | no bias | as (a) |
| d `Washout` | no bias | no indicator varies |
| e1 `SampleStrategy` | no bias | with its shipped 200-candle warm-up, all within 0.001% |
| e2 `GeneratedMinimal` | no bias | with its shipped 30-candle warm-up its RSI is 5.4% off; needs about 200 |
| control `PeekControl` (looks at tomorrow's close) | **bias found**, in the indicator columns; but 0 of 20 entry signals were counted as biased | lookahead found in `tomorrow`, `want` |
| control `WholeSampleControl` (uses the whole-file average) | **bias found**: 18 of 20 entries, 19 of 20 exits | lookahead found; indicator 25% to 155% off |

The two controls are cheats I wrote on purpose to see whether the check works. It does, and that makes it the most useful thing in the package: run it on any strategy downloaded from the internet before believing its backtest. Two caveats from freqtrade's own page: it only checks signals that actually fired, and a strategy that looks at other pairs in the wrong way gets a false alarm (the washout rule avoids that by reading a fixed pair list).

## Tool review in plain words

**What it is.** A free, open-source crypto trading bot in Python (version 2026.12 here). You write a strategy as a small Python class; the same class runs in backtest, in dry-run and live. Its documentation opens with: "This software is for educational purposes only. Do not risk money which you are afraid to lose."

**What a backtest assumes about fills** (documentation, "Assumptions made by backtesting"):

- A signal is computed on a finished candle and the order fills at the next candle's opening price.
- "All orders are filled at the requested price (no slippage) as long as the price is within the candle's high/low range."
- A stop-loss fills exactly at the stop price "even if low was lower". Inside one candle it assumes the low came before the high for stops. It cannot know the real order of prices inside a candle unless you also give it smaller candles (`--timeframe-detail`).
- Today's minimum order sizes and price steps are used for the whole past, because "Freqtrade has however no information about historic limits."
- Its own words: "backtesting will never replace running a strategy in dry-run mode."

**What it cannot model, from the documentation and from this session:**

- Slippage, the depth of the order book, partial fills, delays, exchange outages.
- Whether a candle was tradeable at all. It bought XTZ at prices printed on a handful of coins and through a three-month hole in OKX's archive; before I cut those candles the dip rule showed +579% in discovery (`results/first_pass_before_cleaning.csv`), afterwards -5%. Nothing in freqtrade warned about it.
- Token swaps, splits and delistings: "Freqtrade does not detect or handle splits, reverse splits, token swaps/redenominations" (FAQ).
- Coins that died. A backtest only knows pairs the exchange lists today.
- Automatic pair lists by volume: "not available during backtesting".
- One position per pair only; no shorting on spot.

**Three ways its report misleads a beginner** (all measured here, see `results/tables.md` T10):

- The headline "Max drawdown" and "Sharpe" lines count closed trades only. For plain holding in 2021-2023 the headline drawdown is 2.0%; the real one, shown further down under "Wallet based Metrics", is 85.3%. Read the wallet lines.
- In the exported file, `max_drawdown_account` is the drop that was largest in money, not the one largest in percent; `max_relative_drawdown` is the percent figure. They differ by more than a point in 4 of 202 backtests here (largest: 54.7% against 57.7%), and by far more on an account that has grown a lot.
- A strategy must have a profit-target table. My "no target" placeholder of +10,000% was actually hit by Bitcoin between 2013 and 2017 on the Bitfinex check, which sold and rebought the benchmark once. Found by the cross-check with the wallet figures, fixed (the placeholder is now +100,000,000%) and everything rerun: the three Bitfinex discovery rows moved (holding from +80.3% to +89.7% a year, trend t from +1.38 to +1.47), nothing else changed.

**Practical snags met:** hyperopt needs an extra install (`freqtrade[hyperopt]`); its worker processes cannot import a helper file next to the strategy unless `PYTHONPATH` is set; `download-data` does not stop at the end date you give and silently drops the last candle; `recursive-analysis` stops with "No data found" when the date range starts before the first candle; `list-pairs` fetches live prices. None of these is a wrong number, all cost time.

**Exchanges** (documentation start page). Supported spot: Binance, BingX, Bitget, Bybit, Bybit EU, Gate, Gate EU, HTX, Hyperliquid, Kraken, OKX, MyOKX (EEA). `list-exchanges` in 2026.12 also marks Binance US as supported. Futures (crypto perpetuals only): Binance, Bitget, Bybit, Gate, Hyperliquid, Kraken, OKX. "Community tested": Bitvavo, KuCoin. Everything else in its list of 82 comes with "We cannot guarantee they will work". From this server: Binance refused by location, Bybit refused, Kraken offers no candle history to freqtrade (trade-by-trade download only), OKX worked.

**Can it talk to the owner's broker?** What the documentation and the program say, nothing guessed:

- It is a crypto bot. Stocks, ETFs and CME futures such as NQ are outside what it does; "futures" in its documentation means crypto futures on the exchanges above. So it cannot run the NQ or stock rules in this repository.
- Robinhood (named in `Quant ideas backtest/MY_IDEAS.md`) appears nowhere: not in the documentation and not in the list of all 106 exchanges `freqtrade list-exchanges -a` prints (`results/list_exchanges_all.txt`).
- Interactive Brokers is in that full list and marked unusable, in freqtrade's words: "No proper API key support for retail traders, needs auth for every request and a side-car java application with login every 24h".
- Alpaca is listed as known with a missing optional function and is not marked supported. Coinbase Advanced is listed without a "Supported" mark. I did not test either, since that needs an account.
- NinjaTrader, Tradovate, Schwab and Webull are not in the list.
- I do not know which crypto account the owner has. If it is not one of the "Supported" names above, assume freqtrade cannot trade it.

**Dry-run mode** (documentation, "Using Dry-run mode"). The bot runs live on real-time prices but sends no orders: "It only runs a live simulation without creating trades on the exchange." It needs no API key. The wallet is pretend money (`dry_run_wallet`). Market orders are filled against the real order book at that moment "with a maximum slippage of 5%"; limit orders fill when the price reaches them or time out. That makes dry-run more honest than a backtest about fills, and the right next step for any rule, but it only produces one day of evidence per day. It was not started in this session (the brief forbids it).

**Risks of leaving a bot running unattended.** The first five are from the documentation, the rest are my own reading:

- It keeps trading whatever the strategy says, including during a crash. Its "Danger" box: "Do not risk money which you are afraid to lose."
- A stop-loss kept on the exchange can fail to be placed; the bot then falls back to a market order (`emergency_exit`). A stop kept only in the bot does nothing while the bot or its server is down.
- After a restart it assumes open orders "were not filled while being offline."
- If you trade by hand in the same account the bot's books go wrong (FAQ: "I sold the bot's capital and now there's errors in the log").
- Its remote control (web page, Telegram) can steer the bot: "We strongly recommend to not expose this API to the internet."
- The API key sits in a plain file on the machine. Use a key that can trade but cannot withdraw, and only on a machine you control (my advice; the documentation says this outright only for Hyperliquid).
- Exchanges change their interfaces; the project supports only its latest release, so an unattended bot also means unattended upgrades.
- A live strategy can behave differently from its backtest when indicators need more history than the exchange serves (what `recursive-analysis` checks) or when the backtest leaned on perfect fills.
- Every trade can be a taxable event. The dip rule made 616 trades in three years on a 1,000 USDT account.

**Bottom line on the tool.** Good for what it was used for here: an honest, checkable backtest of a written rule, with a cheat detector. Not a source of edge: its defaults lose, and its tuner manufactures winners from noise. For the owner it can only matter if the crypto account is on a supported exchange, and then only after a rule passes on its own merits, which none did.

## What happened along the way (disclosures)

All of this is in `PLAN.md`, written at the time, in order.

1. **Locked candles.** The very first connection test showed that `download-data` runs past the end date: one Bitfinex daily file (BTC/USDT) reached 2026-12-30 in a scratch folder. Only its first and last date were printed; it was deleted at once. After that every download went to memory and `trim_guard.py` wrote only pre-2024 candles to disk. For Bitfinex, whose pages cannot be stopped at a date, that guard dropped locked rows unseen (2,192 in the final two-pair download, 21,743 in an earlier bulk attempt). For OKX it dropped none. No locked price was ever printed, read, plotted or tested.
2. **Amendment 1**, before any backtest: OKX's daily archive starts in 2020 for most pairs, so the pair-list rule was rewritten (volume in 2020-Q1 instead of 2018-Q2).
3. **Amendment 2**, after seeing ONE result (rule a, discovery): OKX's hourly candles go back to 2018, so daily candles were rebuilt from them (set H) and made the judged set.
4. **Amendment 3**, after seeing the first full table: dead candles found and cut by a volume-only rule; everything on set H rerun. The first-pass table is kept in `results/first_pass_before_cleaning.csv`.
5. The confirmation period ends 2023-12-30, not 12-31: freqtrade drops the last candle of a download.
6. The machine restarted once mid-download; the in-memory files were lost and fetched again.
7. Branch: the brief named `research/freqtrade`; this session's environment only allows pushing to `claude/quirky-tesla-78plr2`, so the work is there.

## How many tests

- Backtests in the final set: 202 (121 on discovery dates, 81 on confirmation dates), of which 22 are benchmarks. By hand-set idea: 4 rules + 2 shipped strategies, 15 neighbour settings, one-bar-late, 5 slides, each on two versions of the daily data; 6 + 2 on Bitfinex; 18 for the tuned settings.
- Hyperopt: 7 runs of 300 trials = 2,100 trials, all on discovery dates (600 on the real rule, 1,500 on slid signals).
- Thrown away and rerun: 94 set-H and hourly backtests before the dead candles were cut (their table is kept), and one full rerun of all 202 plus the 2,100 hyperopt trials at the end through `run_all.sh`. That rerun reproduced every figure of the earlier run except the Bitfinex rows named above; hyperopt picked the same settings again.
- Confirmation data were used only with settings fixed beforehand. Nothing was chosen on them.

## Exact commands and how to rerun

    ./setup.sh               # freqtrade[hyperopt]==2026.12 from PyPI into .venv; freqtrade writes its two shipped strategies
    ./download.sh            # public candles via freqtrade download-data, through memory, trimmed before 2024
    ./run_all.sh             # every backtest, hyperopt, check and table (about 40 minutes); or ./run_all.sh --download for all three

`commands_download.log` holds the three download commands and `commands.log` every backtest, hyperopt and check command of the final rerun, one per line with its settings (225 freqtrade commands). The shapes are:

    freqtrade download-data -c config.json --userdir /dev/shm/ftlab/h --pairs BTC/USDT ETH/USDT ... -t 1h --timerange 20171223-20231231
    freqtrade backtesting -c config.json --userdir user_data -d user_data/data_h2d/okx -s TrendSma -i 1d --timerange 20170606-20201231 --fee 0.001 --cache none --export trades --backtest-directory user_data/backtest_results/H_main_a_D_f10 -p BTC/USDT ETH/USDT ...
    FTLAB_SLIDE=97 freqtrade backtesting ... -s DipTrade ...                       # luck check
    freqtrade hyperopt -c config.json --userdir user_data -d user_data/data_h2d/okx -i 1d --timerange 20170606-20201231 --fee 0.001 --hyperopt-loss SharpeHyperOptLossDaily -e 300 --random-state 42 -j 4 --min-trades 20 -s DipTradeH1 --spaces buy -p ...
    freqtrade lookahead-analysis -c config.json --userdir user_data -d user_data/data_h2d/okx --timerange 20170606-20201231 -s TrendSma -i 1d -p ...
    freqtrade recursive-analysis -c config.json --userdir user_data -d user_data/data_h2d/okx --timerange 20180112-20201231 -s TrendSma -i 1d -p BTC/USDT --startup-candle 30 100 199 400

Files:

| File | What it is |
|---|---|
| `PLAN.md` | the plan, written first, with three dated amendments and two notes |
| `user_data/strategies/trend_sma.py`, `dip_trade.py`, `trend_or_dip.py`, `washout.py` | rules a to d |
| `user_data/strategies/hold_all.py`, `lab_common.py`, `controls.py`, `dip_trade_*.py`, `dip_trade_*.json` | benchmark, shared code, the two planted cheats, the hyperopt copies and the settings hyperopt chose |
| `results/shipped_strategies.sha256` | fingerprints of freqtrade's two shipped strategy files (not copied into this repository; `setup.sh` lets freqtrade write them and checks the fingerprints) |
| `config.json`, `config_bitfinex.json`, `universe.json` | settings (no key, `dry_run` true) and the 12 pairs with the volume ranking that picked them |
| `trim_guard.py`, `pick_universe.py`, `build_daily.py` | data steps |
| `run_bt.py`, `run_hyperopt.sh`, `run_checks.sh`, `analyze.py`, `make_tables.py`, `verify_trades.py` | runs and analysis |
| `run_locked.sh`, `run_locked.py` | the four rules on any date range, for the coordinator |
| `results/` | `backtests.csv` (every backtest), `tables.md`, `first_pass_before_cleaning.csv`, `checks/`, `hyperopt/`, `build_daily.txt`, `verify_trades.txt`, exchange lists |
| `commands.log`, `commands_download.log` | the exact commands |

Not in git: the virtual environment, all candle files, freqtrade's raw result archives (they embed prices).
