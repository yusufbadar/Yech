# Yech: how to use it

There are four scripts:

| Script | Use it on |
|---|---|
| `scripts/Yech_Quant.pine` | **Start here.** The "sell-off day" rule on SPY, QQQ or IWM, 1D chart. The only rule that held up on years it had never seen |
| `scripts/Yech_v3.pine` | Stocks and ETFs (NVDA, SPY, AAPL...), best on 1D |
| `scripts/Yech_NQ.pine` | Nasdaq futures: NQ1! or MNQ1!, on 5m, 15m or 30m |
| `scripts/Yech_Gann.pine` | Gann angles on any symbol, best on 1D |

This page covers Yech Quant first, then Yech v3, Yech NQ and Yech Gann.

# Yech Quant (the sell-off day rule)

## The rule in one breath

After the close, look at the 9 big US sector funds. If **7 or more closed near the bottom of their day's range**, that was a broad sell-off day.
**Buy at the next open. Hold 3 trading days. Sell at the open.** If another sell-off day comes while you hold, the 3 days start again. Otherwise stay in cash.

You are in the market about one day in five.

## Put it on your chart (2 minutes)

1. Open a chart of **SPY**, **QQQ** or **IWM** and set it to **1D**.
2. Open the Pine Editor, paste `scripts/Yech_Quant.pine`, press **Add to chart**. (It is already saved in your account as "Yech Quant".)
3. Look at the box in the top right.

## Read it in 5 seconds

| The box says | What it means | What to do |
|---|---|---|
| **BUY** | Today was a sell-off day | The rule buys at tomorrow's open |
| **IN TRADE** | Day 1, 2 or 3 of a hold | Nothing. The rule sells at the open after day 3 |
| **WAIT** | No sell-off day | Nothing |
| **USE 1D** | Weekly or monthly chart | Switch to 1D |

The row "Sectors near low today: 4 of 9, needs 7" shows how close today is. On the chart: a blue arrow is a buy, a pink arrow is a sell,
the thin green line is your entry price and the small tag at its end is what that trade made.
On single stocks a tiny grey **DON'T CHASE** tag marks a stock that lagged the market for a month and then jumped for a day. Those did a little worse than normal the next day.

Tip: the numbers under the arrows ("+647") are TradingView's share counts. To hide them: Settings (gear on the script) > Style > untick **Quantity**.

## Alerts

Right-click the chart > Add alert > Condition: **Yech Quant** > **alert() function calls only** > Once per bar close.
You get a message for BUY, HOLD (clock restarted), SELL and DON'T CHASE. The BUY message arrives at the close of the sell-off day, before the rule buys.

## Results

How it was tested: the rule was found using prices up to 2016 only. Then it was frozen and run **once** on 2017-2026, years it had never seen.

My own test engine, 2017-2026, cash earns T-bill interest while waiting, costs included:

| Market | Rule, per year | Holding, per year | Rule's worst drop | Holding's worst drop | Time in market |
|---|---|---|---|---|---|
| SPY | 11.6% | 14.2% | -14.5% | -34.0% | 19% |
| QQQ | 15.6% | 19.6% | -11.6% | -35.1% | 19% |
| IWM | 16.8% | 8.1% | -16.4% | -41.9% | 19% |

TradingView's Strategy Tester, same rule, 2017-2026, no interest on idle cash (checked trade by trade against my engine: 428 of 432 entries on the same day):

| Market | Trades | Won | Total | Per year |
|---|---|---|---|---|
| SPY | 139 | 67% | +137% | 9.0% |
| QQQ | 139 | 62% | +234% | 12.8% |
| IWM | 139 | 67% | +262% | 13.7% |

In plain words: **it made less than holding SPY and QQQ, but with less than half the worst drop and while sitting in cash four days out of five.**
On IWM it beat holding. The statistical test says the bounce is unlikely to be luck on QQQ and IWM (t 2.3 and 3.7) and borderline on SPY (t 1.95).

## Settings

Leave them alone. I tried 125 nearby settings on the old years (5 to 9 sectors, 10% to 30% of the range, 1 to 8 days):
113 of 125 made money in both halves on all three markets, and the tested setting sits in the middle of the pack (rank 42).
That is good news. It means the rule is not a lucky corner. Slightly looser settings (7 sectors, 25% to 30%) looked a little better on old years,
but the difference is small, and only 7 / 20% / 3 days has been checked on unseen years. That check can only be done once.

The test period inputs ("Start test on", "End test on") work as in the other scripts: tick the box, pick the date, the box and the Strategy Tester both follow.

## Paper test (fake money)

`paper/selloff_paper.js` runs this rule on your Alpaca **paper** account. It only talks to Alpaca's paper and data addresses and cannot touch real money.
By default it only prints what it would do. Read `paper/README.md`. Its sell-off days for 2026 match TradingView's trades one for one.

## Please read this part

- It lost in some years and will again. From 1999 to 2016 it made about 8% a year on SPY with a worst drop of 20%.
- 2017-2026 is now used up. Nobody can re-test this rule on fresh years until new years happen. The paper account is the fresh test.
- On 5-minute or hourly charts the script buys on the first bar of the next day, a few minutes after the open. The tested rule buys at the open. Use 1D for numbers.
- Futures: one NQ contract costs more than the test account, so NQ1! shows no trades. Use MNQ1! or raise the starting capital in Properties.
- Two bugs were found by testing on charts and fixed before you got this: a settings trap that made TradingView skip a fifth of the buys, and a look-ahead on small timeframes. A second, independent review then found no remaining look-ahead.
- I am not a licensed advisor and this is not advice. It is a tested rule with its test results.
- TradingView cannot send orders to Robinhood. TradingView connects to Alpaca, Tradier, Interactive Brokers and TradeStation. I do not place real orders for you.

## Everything else that was tested (and what happened)

More than twenty separate studies ran on this repo. Each wrote its plan first, searched old years, and froze at most a few rules.
I then ran each frozen rule **once** on 2017-2026. Full write-ups are in `research_notes/` (start with its `README.md`).

| Idea | Verdict |
|---|---|
| Sell-off day bounce (this script) | **Held up** on unseen years |
| After 3 lower closes in a row, in an uptrend (close above the 200-day average): buy at the close, not the next open | **Held up**: that first night made +0.16% on SPY and +0.21% on QQQ on unseen years. Too small to be a strategy by itself, useful as a habit: if you buy dips, buy at the close |
| Breakouts and new highs | No. 600 tests, none passed |
| Big down-gap in a stock: stay out a day | Passed on old years, weak on unseen years. Not confirmed |
| ICT: sweeps, fair value gaps, order blocks, sweep + inverse gap, on daily and weekly bars | No. 3,120 tests, none passed |
| 30 famous published effects (Monday effect, January, turn of month...) | All 18 that could be judged faded or died after they were published |
| VIX and other fear gauges, as "stay out" or "buy" signals | No. Nine alarms in ten were false alarms |
| Jobs, interest rates and other economic data | No rule passed (0 of 104) |
| 2x and 3x leveraged funds with a timing gate | No. Bigger bet, not a better one |
| Selling options (covered calls, cash-secured puts) | No edge after costs. You trade away the best months for smaller drops |
| Pairs of related markets | No. The partner adds nothing beyond a plain dip |
| Crypto, long or cash | Nothing beat holding after retail fees |
| Order flow from public trades (delta, absorption, volume profile) | A real effect, about 0.01% per trade against a 0.10% cost. Real and useless for a retail trader |
| Earnings: after a big-up earnings reaction, buy the next open, hold 3 days | Half. On unseen years the main list of 83 big stocks held (+0.48% per trade) but a second list of 98 others did not (-0.10%). Not confirmed. Also: holding through earnings beat stepping aside |
| Candlestick patterns (40 textbook patterns) | No. 0 of 9,440 tests |
| Volume, value area, anchored VWAP on daily bars | No. Volume adds nothing to price |
| Stops, profit targets, trailing stops, position sizing | No. They raise the win rate and make the account's worst drop bigger. That is why Yech Quant has no stop by default |
| Prop firm challenges | Not a good bet without a proven edge: about 1 pass in 10 after costs, a loss on average at every plan checked |
| AI trading agents (TradingAgents, Vibe-Trading) | No evidence they trade profitably. Do not connect them to a broker |
| Overnight only, daytime only | Both lose after costs |
| Day trading on 5-minute bars (opening range, gaps, VWAP, volume bursts, sector breadth; 40,416 ideas on 44 markets) | No. Zero winners. The closest miss made 0.09% per trade against 0.16% of costs |
| Copying hedge fund filings | Not tested (data blocked). Filings arrive about 45 days late |
| Renaissance | By its own sworn statements: right only slightly more often than not, tens of millions of trades a year, 12 to 20 times borrowed money. Not something a small account can copy |

The lesson from all of it: **almost everything dies once you count costs and test on years the rule has never seen.** Two things did not.

# Yech v3 (stocks and ETFs)

## Put it on your chart (2 minutes)

1. In TradingView, open **Pine Editor**, then choose **Create new > Strategy**.
2. Select everything in the editor, delete it, and paste in all of `scripts/Yech_v3.pine`.
3. Click **Save**, give it a name, then click **Add to chart**.
4. For a cleaner chart, double-click the name **Yech v3** at the top left of the chart, open **Style**, and untick **Quantity**.

Use normal candles, not Heikin Ashi or Renko.

## Read it in 5 seconds

Look at the big word in the box at the top right. If it covers your candles, change **Dashboard position** in the settings.

| Word | What it means |
|---|---|
| **BUY** (green) | The setup is complete. The strategy buys at the next bar. |
| **IN A TRADE** | It has already bought. The box shows entry, take profit and stop loss. |
| **WAIT** (orange) | Uptrend, but no sharp dip yet. Nothing to do. |
| **STAY OUT** (red) | The stock or SPY is below its long-term average. It will not buy. |

Hover over any row in the box for a plain explanation.

**The lines**

- **Diagonals:** trendlines, tagged Support (green) and Resistance (red). Each one runs through two exact candle highs or lows, like drawing with the magnet on.
- **Dashed lines:** the IV walls, tagged IV high and IV low. This is the range the options market expects.
- **Solid red and green lines:** Call wall and Put wall, the strikes with the heaviest option trading.
- **A tag with "+" and "~":** two levels so close together that they share one line, at about that price.
- **Bars on the right edge:** the order map. Longer bars mean more volume traded at that price. Green means more buying, red more selling.
- **Green and red boxes:** the take profit and stop loss zones of each trade.
- **Small arrows:** BUY is the entry, SELL is the exit, SL is a stop loss.
- **Result tag:** green "TP +1.2%" closed in profit, "SL -13.8%" hit the stop, and a plain red % closed at a loss before the stop.

## What it does

It buys a **sharp dip inside an uptrend** and sells the bounce, usually within 2 to 5 days.

- **Buy:** the stock and SPY are both above their 200-day average, and at least 4 of 7 dip checks are true. Two of the 7 are the IV walls, and two are your liquidity sweeps (the stock's low and SPY's low).
- **Take profit:** the first day it closes back above its 5-day average.
- **Stop loss:** 4 ATR below the entry.
- **Time limit:** 10 days.

## Best settings

**The defaults are the tested settings. Leave them alone.**

- **Best timeframes:** 1D, and 1W for ETFs. Charts from 15m to 2h also work: they trade the same daily setup but buy just before the close, which tested better than waiting for the next open.
- **1m and 5m charts:** fine for watching, but TradingView loads too little history there to judge results.
- **Best symbols:** SPY, QQQ, IWM, DIA and large US stocks.
- **Weekly:** use it on ETFs. On single stocks it can fail badly (Ford lost 75%).
- **Avoid:** forex. It lost money there.

## Backtest a different period

1. Double-click **Yech v3** on the chart and open **Inputs**.
2. Change **Test period**: last 30 days, 90 days, 6 months, 1 year, 3 years, 5 years, or your own dates.

The chart, the box and the report all change together.

**Do not use the date menu inside TradingView's report for short ranges.** That menu cuts off all the older candles. Yech needs about 200 days of history before it can trade, so a short range there shows "Trades are required to see strategy report". Set that menu to **Available chart range**, or to **Entire history** to test further back, and pick the period with Yech's own setting.

- **"No trades then" in the box is a real answer.** The rules said stay out for that whole period. NVDA has been below its 200-day average, so its last 30 days have no trades.
- **Small timeframes have less history.** On a 5m chart the box shows "since Dec 2025" if TradingView did not load the full period.
- **If you see "The report is outdated"**, click **Update report**.
- **If the report is empty but the box shows trades**, the panel is stuck. Switch to another timeframe and back.

## Results

**On TradingView, 1D chart, default settings, after costs of 0.02% per side**

| Symbol | Trades | Won | Won per $1 lost | Return | Worst drop | Just holding |
|---|---|---|---|---|---|---|
| SPY | 239 | 74% | $2.14 | +241% | -10% | +1,461% |
| QQQ | 162 | 71% | $1.87 | +135% | -19% | +674% |
| IWM | 131 | 73% | $1.79 | +89% | -21% | +555% |
| AAPL | 137 | 72% | $2.18 | +233% | -31% | far higher |
| NVDA | 119 | 61% | $1.72 | +239% | -37% | far higher |
| MSFT | 132 | 72% | $1.79 | +190% | -21% | far higher |
| META | 55 | 75% | $2.31 | +129% | -20% | +2,720% |
| JPM | 134 | 69% | $1.34 | +49% | -22% | +2,173% |
| TSLA | 46 | 67% | $1.26 | +48% | -41% | far higher |

**Same settings on 1W**

| Symbol | Trades | Won | Won per $1 lost | Return | Worst drop | Just holding |
|---|---|---|---|---|---|---|
| SPY | 70 | 86% | $2.49 | +146% | -20% | +1,460% |
| QQQ | 56 | 77% | $1.93 | +75% | -20% | +2,154% |

**On years it had never seen.** I set the rules on 2005 to 2016, then tested on 2017 to 2026. About 60 US stocks and ETFs, in my own separate backtest.

| Test | Trades | Won | Won per $1 lost |
|---|---|---|---|
| 1D, ETFs | 396 | 69% | $1.37 |
| 1D, stocks | 1,743 | 65% | $1.32 |
| 1W, ETFs | 169 | 80% | $2.70 |
| 1W, stocks | 924 | 72% | $1.66 |
| Buying at 3:55 pm, 2022 to mid-2024 | 201 | - | $0.96 (a small loss) |
| Buying at 3:55 pm, Jul 2024 to Mar 2026 | 221 | 74% | $1.80 |

## Please read this part

- **It makes less than just holding.** It is only in the market about 10 to 15% of the time. What you get in return is much smaller drops.
- **It has bad years.** 2018, 2022 and 2023 were weak.
- **The original scalp model (sweep plus IFVG on 1m and 5m) roughly broke even or lost a little after costs.** The full test is in the Yech NQ part below. It is still in the script under **Trading style > Scalp**, and it is off by default.
- **Option walls, order flow and the order map do not trigger trades.** TradingView gives scripts no history for option walls, so they cannot be backtested. They also use option volume, because open interest is not available to scripts. If you read walls on TradingView's options page, type them into **My own price levels**.
- **No real order book.** TradingView does not let any script read Level 2. The order map is built from traded volume.
- **The stock results are flattering.** The list only has companies that still exist today.
- **On 1D and higher charts, signals appear after the bar closes.** That keeps live signals the same as the backtest.

Try it on paper trading first. This is a research tool, not financial advice, and past results do not promise future ones.

## Alerts

Create an alert, pick **Yech v3** as the condition, and put this in the message box: `{{strategy.order.alert_message}}`

You will get the symbol, price and stop when it buys, and a message when it sells.

---

# Yech NQ (Nasdaq futures)

## Put it on your chart

1. Open **NQ1!** (or **MNQ1!**, the version ten times smaller) on a **5m, 15m or 30m** chart.
2. Pine Editor > **Create new > Strategy**, paste in all of `scripts/Yech_NQ.pine`, **Save**, **Add to chart**.
3. At the bottom right of the chart click **TRD** and turn on **Adjusted for contract changes**. It then says **B-ADJ**. Without this, the report counts fake price jumps every three months when the contract changes.
4. For a cleaner chart, double-click the name **Yech NQ**, open **Style**, and untick **Quantity**.

## Pick a style

Double-click **Yech NQ**, open **Inputs**, and choose **Style**:

- **Stay long + day trade** (default). Long most of the time. When yesterday's VIX closed above 20 it sits out the sessions that tend to be weak. On unusually strong or weak mornings it also takes one day trade.
- **In and out only.** At most one day trade a day, always closed by 16:00 New York. It never holds overnight.

**The two day trades**

- **10:00 push:** at 10:00 New York, price is already unusually far from yesterday's close and still moving away. Go with it until 16:00.
- **IV wall break** (In and out style only): a 30-minute candle closes beyond the day's expected range. Go with it until 16:00.

Both use a stop of 1 normal day's move and a target of 1.5.

## The big word

| Word | What it means |
|---|---|
| **HOLDING** | Long. Nothing to do. |
| **BUY / SHORT** | A day trade starts at the next candle. |
| **LONG / SHORT** with a price | In a day trade. The box shows entry, target and stop. |
| **WAIT** | No setup yet today. |
| **DONE TODAY / CLOSED** | No more trades until the next day. |

## Results

NQ1!, 5m, after $2.25 per contract and one tick of slippage per order. From TradingView's own report. "Holding" is buying once and doing nothing.

| December 2011 to December 2026 | Per year | Worst drop | Trades | Won |
|---|---|---|---|---|
| **Stay long + day trade** | **+27%** | -28% | 1,586 | 56% |
| In and out only, size 1 | +10% | **-13%** | 1,340 | 59% |
| In and out only, size 2 (borrowed) | +20% | -25% | 1,340 | 59% |
| Holding | +17% | -36% | 1 | |

| 2018 to December 2026 | Per year | Worst drop |
|---|---|---|
| **Stay long + day trade** | **+28%** | -27% |
| In and out only, size 1 | +13% | -12% |
| In and out only, size 2 | +29% | -25% |
| Holding | +15% | -36% |

| Shorter periods (on MNQ1!) | Since January 2024 | April to December 2026 |
|---|---|---|
| Stay long + day trade | +29% | +19% |
| In and out only, size 1 | +17% | +15% |
| In and out only, size 2 | +33% | +32% |
| **Holding** | **+48%** | +14% |

## Please read this part too

- **It has been behind holding since January 2024.** Over the long run it was ahead, but not in every year. It also trailed in 2013, 2019 and 2023.
- **In and out alone beats holding only with size 2.** Size 2 means borrowing: every loss doubles as well. At size 1 it makes less than holding, with about a third of the drop.
- **How it was tested:** rules were chosen on 2003 to 2017 only. **Stay long + day trade** was then checked once on 2018 to March 2026 and passed. The **IV wall break** did well on NQ in both periods but failed on the S&P 500, Russell and Dow, so call it promising, not proven.
- **Use it on NQ or MNQ.** ES came out ahead of holding too, YM about the same, and the Russell (RTY) lost to holding badly.
- **Account size matters.** One NQ contract controls about $563,000 and one MNQ about $56,000. If the box says **Too small**, switch to MNQ1! or change **Initial capital** in Properties. The test uses $1,000,000 so that contracts divide evenly.
- **Expect long bad stretches.** A drop of 25% to 30% happened in the test and can be larger in real life.

## Your sweep + IFVG model: the verdict

**It used to have a small edge. Since 2018 it has not made money after costs, so neither script trades it by default.**

I rebuilt it and had the rebuild checked against a second one, which gave the same trades. Then I tried about 11,800 versions on 2003 to 2017, picked the best one, and only after that tested it on 2018 to March 2026. These tests used the four index funds (QQQ, SPY, IWM, DIA).

| Best version (10m candles, all day), average trade after costs | 2003 to 2017 | 2018 to March 2026 |
|---|---|---|
| Nasdaq | +0.06% | **-0.02%** |
| S&P 500 | +0.01% | -0.03% |
| Russell 2000 | +0.02% | -0.02% |
| Dow | +0.02% | -0.04% |

**What was right about it:** in the old years, a sweep followed by an inversion beat a sweep alone and an inversion alone on all four markets. After 2018 that extra profit was gone on the Nasdaq even before costs.

**Your original version** (9:30 to 11:00, your own stops and targets), one contract on real NQ1!, after fees:

| Chart | Period | Trades | Won | Made per $1 lost | Result |
|---|---|---|---|---|---|
| 5m | Dec 2011 to Dec 2026 | 3,474 | 36% | $0.96 | -$53,220 |
| 5m, no break-even, winners held to 16:00 | Dec 2011 to Dec 2026 | 3,353 | 37% | $0.97 | -$46,720 |
| 1m | Dec 2023 to Dec 2026 | 1,583 | 31% | $0.96 | -$26,170 |
| 1m, no break-even, winners held to 16:00 | Dec 2023 to Dec 2026 | 1,347 | 30% | $1.11 | +$100,760 |

- **The last row looks good, but do not trust it yet.** TradingView only has three years of 1m history for NQ. In those same three years the same rule on 5m lost $95,150, and over 15 years on 5m it lost too. It also lost after costs from 2018 to March 2026 on all four index funds. And just holding one contract since December 2023 made about $161,000.
- **What did worst in the old years:** 1m and 2m candles, fixed 1R to 3R targets, moving the stop to break-even, and putting the stop behind the gap instead of beyond the swept high or low. Shorts were weaker than longs.

This tests the written rules. If you skip trades by eye, a backtest cannot see that. Your own trade log is the only way to check it.

## Backtest a different period

Same as Yech v3: use the script's own **Test period** setting, not the report's date menu. For the full 15 years, set the report's menu to **Entire history**.

This is a research tool, not financial advice, and past results do not promise future ones. Try it on paper trading first.

---

# Yech Gann (Gann angles)

## Put it on your chart

1. Open any symbol on a **1D** chart with normal candles.
2. Pine Editor > **Create new > Strategy**, paste in all of `scripts/Yech_Gann.pine`, **Save**, **Add to chart**.
3. For a cleaner chart, double-click the name **Yech Gann**, open **Style**, and untick **Quantity**.

It finds the swing, sets the angle scale and draws the fan by itself. There is nothing to set up.

## Read it

| Word | What it means |
|---|---|
| **BUY** | The setup is complete. It buys at the next candle. |
| **IN A TRADE** | It has bought. The box shows entry, stop and when to sell. |
| **WAIT** | Uptrend, but no fast drop yet. |
| **STAY OUT** | Price is below the 1x1. It will not buy. |

**The lines**

- **Green fan:** Gann angles from the exact low of the last major swing. The solid one is the **1x1**: above it is an uptrend.
- **Orange "Buy line":** the steep 4x1 angle down from the last swing high. Price below it has fallen faster than time allows.
- A new swing only counts after 30 more candles confirm it. After that the lines never move.

**The rule:** price is above the 1x1 and closes below the buy line. Buy the next open. Sell on the first close above the 5-day average, usually about 3 days later. Stop at 4 ATR, time limit 10 days.

## Does it work? The honest answer

**It made money on most markets, but it did not pass my own test for a proven edge.** I set the rule using 1995 to 2016, then ran it once on 2017 to December 2026. Over those unseen years stocks, ETFs and indexes together won 63% of trades and made $1.31 per $1 lost. Most of that came from the market going up anyway. What was left over was too small to rule out luck (t-score 1.2, and I had asked for 2).

**By market, 1D, 2017 to December 2026, after costs**

| Market | Trades | Won | Made per $1 lost | Strict setting |
|---|---|---|---|---|
| 15 stock indexes | 595 | 71% | $1.75 | $1.65 |
| 10 cryptos | 593 | 65% | $1.49 | $2.30 |
| 21 futures | 774 | 63% | $1.35 | $1.73 |
| 36 ETFs | 1,383 | 64% | $1.30 | $1.49 |
| 79 stocks | 2,865 | 61% | $1.28 | $1.87 |
| 12 forex pairs | 128 | 53% | **$0.97** | too few trades |

2018 and 2022 lost money.

**By timeframe, stocks, ETFs and indexes**

| Chart | Tested on | Won | Made per $1 lost |
|---|---|---|---|
| 1W | 2017 to 2026 | 68% | $1.60 |
| **1D** | 2017 to 2026 | 63% | **$1.31** |
| 4h | 2024 to 2026 | 61% | $1.18 |
| 1h | 2024 to 2026 | 59% | $1.03 |
| 15m | last 60 days | 52% | **$0.65** |
| 5m | last 60 days | 50% | **$0.61** |

1W looks best, but nearly all of its profit was the market rising. **Do not use it on 1h or below.**

**TradingView's own report, 1D, all history, default settings**

| Symbol | Trades | Won | Made per $1 lost | Return | Worst drop | Just holding |
|---|---|---|---|---|---|---|
| SPY | 108 | 74% | $2.14 | +63% | -10% | +1,163% |
| QQQ | 108 | 74% | $1.33 | +30% | -37% | +530% |
| IWM | 78 | 85% | $4.17 | +113% | -11% | +436% |
| DIA | 79 | 65% | $1.49 | +21% | -8% | +367% |
| NVDA | 152 | 53% | $1.85 | +382% | -44% | far higher |
| AAPL | 243 | 54% | $1.30 | +194% | -41% | far higher |
| MSFT | 151 | 65% | $1.00 | +1% | -38% | far higher |
| JPM | 230 | 63% | $1.15 | +42% | -25% | +3,093% |
| TSLA | 79 | 54% | **$0.80** | -38% | -66% | far higher |
| GLD | 122 | 64% | $1.38 | +32% | -17% | +555% |
| BTCUSD | 88 | 68% | $1.48 | +141% | -66% | far higher |
| EURUSD | 266 | 55% | **$0.85** | -13% | -24% | +75% |

These include the years used to set the rule, so they look better than the unseen-years table.

## What I learned about Gann angles

- **The textbook rules did not beat just being in the market.** I tested buying the bounce off the 1x1, buying the break of the down 1x1, riding above the 1x1, and "a break of one angle leads to the next".
- **Price does not respect the lines.** Buying dips that landed on a real angle did no better than dips that landed on a made-up one.
- **The angle itself is not magic.** In the tuning years, a plain "fell 4 ATRs from the recent high" rule did about as well as the buy line.
- **The one useful idea** is price getting ahead of time: a drop that is too fast, inside an uptrend.

## Please read this part too

- **Holding made far more.** It is in the market about 5% of the time. For stocks, **Yech v3 is still the better script**.
- **One symbol has about 4 trades a year.** Under 30 trades, a result on one chart is mostly luck. The box tells you.
- **Strict (8x1)** had better averages, but only about one trade every two years per symbol.
- **Shorts** roughly broke even on unseen years, so they are off.
- **Futures:** use the micro contracts (MNQ1!, MES1!). One full NQ contract is bigger than the $100,000 test account, so NQ1! shows no trades. Turn on **Adjusted for contract changes** as in the NQ part.
- **The stock results are flattering.** The list only has companies that still exist today.
- **2017 to 2026 is now used up.** If you change the settings, only new data from here on is a fair test.

The box compares with holding, and the **Test period** setting works the same as in Yech v3. This is a research tool, not financial advice, and past results do not promise future ones. Try it on paper trading first.
