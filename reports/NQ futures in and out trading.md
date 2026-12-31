# Nothing proven beats holding NQ yet

No in-and-out rule found for Nasdaq futures has beaten simply holding them, after costs, on years the rule had never seen. The best candidate is a slow rule: hold while the Nasdaq is above its 200-day average (the mean of the last 200 daily closes), and below that line buy only sharp dips. From 2010 to 2026 it made **20.7% a year against 18.3% for holding**, and its worst drop was 26% against 35%. That result is fragile, because without 2022 it finishes slightly behind holding, and those years were not unseen. Yech's scalp idea, a liquidity sweep followed by an inversion fair value gap, has come out near zero or negative on NQ after costs over long samples. IV walls and order flow help describe the market but did not predict its next move. The realistic goal is a return close to holding with smaller falls, tested in a way that lets the answer be "no".

**Words used here.** NQ is the Nasdaq-100 futures contract, worth $20 per index point. MNQ is the micro version, worth $2. "Holding" means owning futures worth the same as the account (1x), with spare cash earning interest. "Worst drop" is the largest fall from a high to a later low. "Unseen years" are years nobody looked at while choosing the rule.

**Where the numbers come from.** **[Paper]** is a published or preprint study, sometimes read only as an abstract or summary. **[Site]** is a self-published blog, script or vendor page that nobody has audited. **[Calc]** is a quick, unreviewed calculation made for these notes. This is general research, not personal financial advice.

## One rule beat holding without borrowing, and two years did the work

| Rule | Years | Per year | Worst drop | Beat holding? | Source |
|---|---|---|---|---|---|
| **Hold at 1x** | 2010-26 | **18.3%** | -35% | | [Calc] ([notes](../research_notes/NQ%20futures%20in%20and%20out%20trading/swing_timing_vs_holding.md)) |
| **Hold above the 200-day, buy dips below** | 2010-26 | **20.7%** | -26% | Yes, but fragile | [Calc] (same) |
| Same, signal from NQ's own daily candle | 2010-26 | 18.0% | -29% | No, about level | [Calc] (same) |
| Volatility sizing, up to 2x | 2010-26 | 21.0% | -29% | Only by borrowing: holding 1.3x made 22.7%, worst drop -44% | [Calc] (same) |
| Volatility sizing, capped at 1x | 2010-26 | 16.7% | -27% | No, but smaller drop | [Calc] (same) |
| Dips only | 2010-26 | 16.4% | -15% | No, but far smaller drop | [Calc] (same) |
| 200-day average alone | 2010-26 | 12.5% | -24% | No | [Calc] (same) |
| "Noise area" day trading on SPY | **Unseen:** May 2024-Mar 2026 | 4.8% | -18.5% | No | [Site] ([replication](https://github.com/PazSheimy/spy-intraday-momentum-oos)) |
| 5-minute opening breakout on NQ | **Unseen:** 2015-19 | -4.0% | -31.7% | No | [Site] ([sealed test](https://www.quantconnect.com/forum/discussion/21814/opening-range-breakout-on-nasdaq-100-futures-pre-registered-replicated-with-real-orders-failed-out-of-sample/)) |

The [Calc] rows use QQQ (the Nasdaq-100 fund) with dividends as a stand-in for NQ plus cash interest. They charge 0.02% per side, more than NQ normally costs, and leave out tax and any extra futures financing cost. They also assume a fill at the same 16:00 close that gives the signal.

**The winning rule is narrow.** It finished ahead of holding in only 4 of 17 years (2016, 2020, 2022 and 2025), roughly tied in 5 and trailed in 8. Over the full period $1 grew to $24.20, against $17.10 for holding. Leave out 2022 and it is $24.50 against $25.40; leave out 2020 as well and it is $12.40 against $17.10 [Calc, added while writing this report]. It also fell 58% in 2000-09. Acting one day late cuts it to 14.9% a year, below holding ([notes](../research_notes/NQ%20futures%20in%20and%20out%20trading/swing_timing_vs_holding.md)).

**The nearest thing to an unseen test of the dip idea also falls short.** After the dip signal was published in 2013, dips alone made 17.4% a year in 2014-26 against 18.0% for holding, with a worst drop of 15% against 35% [Calc] ([notes](../research_notes/NQ%20futures%20in%20and%20out%20trading/swing_timing_vs_holding.md)).

**Day trading starts with a handicap.** Over about 30 years, $1 in the S&P 500 fund SPY grew to $20.77 when held all the time, but only $1.20 when held just during the day session [Site, an asset manager] ([Elm Wealth](https://elmwealth.com/night-shift/)). A rule that is flat every night gives up most of that growth.

## Build the slow rule first, then test one day-trading rule

These are the exact rules. The **weak-close score** is (close - low) / (high - low) for the day, so a score near 0 means the day closed at its low.

| # | Rule | Go in | Get out | Status |
|---|---|---|---|---|
| 1 | **Hold plus dips** | At 16:00 New York time, be long if QQQ's close is above its 200-day average. If it is below, be long only while a dip trade is open. A dip trade opens when the score is under 0.2. Track dip trades at all times, so one opened above the average carries over. | A dip trade ends when QQQ closes above the prior day's high, or the score is over 0.8. Go flat when price is below the average and no dip trade is open. | Build first |
| 2 | **Volatility sizing** (add to rule 1) | Exposure = the smaller of 1 and 20% / volatility. Volatility = square root of (average squared daily return over 20 days x 252). Contracts = account x exposure / (price x point value), rounded down. Raising the cap to 2 is borrowing, so compare that version with holding at the same average exposure. | Resize only when exposure is off target by 15% or more. | Build second |
| 3 | **Dips only** | Rule 1's dip trade, ignoring the 200-day average. | Same dip exit. No stop. | Option for true in-and-out trades |
| 4 | **Noise area** (day trade) | For each time of day, average the size of the move from the 09:30 open over the last 14 sessions. Upper band = higher of today's open and yesterday's 16:00 close, x (1 + that average). Lower band = lower of the two, x (1 - that average). Check every 30 minutes, 10:00-15:30. Long if the close is above the upper band and VWAP; short if below the lower band and VWAP. | At a 30-minute check, exit a long if the close is below the higher of upper band and VWAP. Mirror for shorts. Flat at 16:00. | Separate script, unproven |
| 5 | **Yech sweep + IFVG** | 09:30-11:00, on 15-minute candles. Price sweeps yesterday's, Asia's or London's high or low, or a swing point. A fair value gap formed at most 6 candles earlier is then closed through completely. | Stop at the swept extreme. Target the nearest opposite level that is at least as far away as the stop. | Keep, off by default |

*VWAP is the day's average price weighted by volume, restarted at 09:30. A sweep is a quick push past an obvious high or low. A fair value gap (FVG) is a price gap left by a fast three-candle move; it becomes an inversion (IFVG) when price closes back through it. All orders fill at the next candle's open.*

**Rule 1 should read QQQ's 16:00 close.** NQ's own daily candle covers nearly 24 hours, and the version using it only matched holding. NQ keeps trading after 16:00, so an order in the next few minutes is possible, but that exact fill has not been tested. Choosing 16:00 because it scored better is itself a form of curve fitting, so report both versions. The 15% resize band and rules 1 and 2 together are also untested.

**Rule 4 is the most interesting day trade and the least verified.** One anonymous script author reports +14,156 NQ points for 2010 to October 2026 after costs, with a worst drop of 1,540 points, using an extra trend filter. Remove each year's five best trades and every period loses [Site] ([script](https://kr.tradingview.com/script/jiwqijwC-INTRADAY-MOMENTUM-DIGGA-Noise-Area-Breakout/)). Holding one contract gained roughly 28,000 points over similar dates, with much bigger drops, on a chart that overstates the gain somewhat [Calc, added]. The same idea on SPY lost 4.9% in 2025 and 12.9% in 2026 to July [Site] ([second replication](https://raw.githubusercontent.com/giovannibrusco/zarattini-2024-momentum-spy/main/docs/CONCLUSIONS.md)). Code it without the trend filter, which failed the author's own test.

**Fix Yech v3's futures settings before any test.** It charges 0.02% per side, about 11.2 NQ points per round trip (one buy plus one sell). A normal daytime cost is nearer **0.75 points ($15) on NQ and 1.25 points ($2.50) on MNQ** [Calc] ([cost notes](../research_notes/NQ%20futures%20in%20and%20out%20trading/contract_costs_pine.md)). Use $2.50 per contract per side for NQ or $0.75 for MNQ, plus 1 tick (0.25 points) of slippage, the gap between the expected and actual fill. That tick is an assumption, since no measured NQ figure was found, so also test at 2 and 4. The script also forces at least one contract. On its default $100,000 account, one NQ at 28,100 is 5.6 times the account, so its results cannot be compared with holding. No code in this report has been compiled.

## Yech's walls and order flow belong on the chart, not in the trigger

| Part of Yech | What the tests show | What to do |
|---|---|---|
| Swing dip engine | v3 buys dips only above the 200-day average. In a similar dip rule, that filter cut the return from 16.4% to 8.9% a year [Calc] ([notes](../research_notes/NQ%20futures%20in%20and%20out%20trading/swing_timing_vs_holding.md)). | For NQ, flip it: hold above the line, buy dips below |
| Sweep + IFVG, 1-minute | -0.10R per trade over 1,540 NQ trades, 2010-26 [Site] ([test](https://tradingedgejournal.com/blog/ict-killzones-tested/)). R is the amount risked, so that is 10 cents lost per $1 risked. | Do not trade it |
| Sweep + IFVG, 15-minute | +0.195R, but on only 48 trades. Ten promising versions were re-run on 2018-21 and none held [Site] ([IDFX](https://idfxtrading.com/studies/ifvg/)). | Research only |
| IV walls (range implied by option prices) | QQQ closed inside the one-day range on 78% of days. Betting on a bounce off the edge did not pay [Calc] ([notes](../research_notes/NQ%20futures%20in%20and%20out%20trading/iv_gamma_orderflow.md)). | Show as a range; skip targets beyond it |
| Implied volatility as a filter: long only when VXN, the Nasdaq volatility index, is above the last 21 days' actual volatility | 17.4% a year against 18.8% for holding, worst drop 21% against 35%. Fragile: a 30-day window gives 13.4% [Calc] ([notes](../research_notes/NQ%20futures%20in%20and%20out%20trading/iv_gamma_orderflow.md)). | Optional later test, for smaller drops only |
| Call and put walls | No fair test on NQ was found, and they cannot be backtested in Pine from index data ([notes](../research_notes/NQ%20futures%20in%20and%20out%20trading/iv_gamma_orderflow.md)). | Display only |
| Order flow (buying minus selling volume) | On QQQ, explains about 40% of the current candle's move and almost none of the next [Calc] ([notes](../research_notes/NQ%20futures%20in%20and%20out%20trading/iv_gamma_orderflow.md)). In a study of 100 large US stocks, next-minute forecasts did worse than a simple average [Paper] ([Cont et al.](https://ar5iv.labs.arxiv.org/html/2112.13213)). | Display only |

**Avoid these as money-makers.** The popular 5-minute opening breakout made +0.002R per trade on a Nasdaq CFD, effectively zero, at a 2.5-point cost that is higher than futures pay [Site] ([replication](https://www.mql5.com/en/blogs/post/776235)). The 10:00 "silver bullet" and its sister windows lost in all 52 versions of one test [Site] ([test](https://traderssecondbrain.com/strategies/ict-silver-bullet-three-windows-first-gap)). Fading the opening gap lost 0.17R per trade in 2010-24 [Site] ([test](https://tradingedgejournal.com/blog/do-gaps-always-get-filled/)). Last-half-hour momentum was strong on NQ in 1996-2020 before costs [Paper] ([Baltussen et al.](https://academicweb.nd.edu/~zda/intramom.pdf)), yet it was absent in QQQ from 2022 to 2026 [Calc] ([notes](../research_notes/NQ%20futures%20in%20and%20out%20trading/iv_gamma_orderflow.md)).

**Leverage is not an edge.** Leverage means controlling more than the account is worth. The 200-day rule at 2x lost 84% at its worst in 2000-09, no better than the 83% lost by holding with no rule at all [Calc] ([notes](../research_notes/NQ%20futures%20in%20and%20out%20trading/swing_timing_vs_holding.md)). Fast trading has a poor record too: among people who day traded Brazilian index futures for at least 300 days, **97% lost money** [Paper] ([Chague et al.](https://econpapers.repec.org/RePEc:spa:wpaper:2019wpecon47)).

## Optimizing 100 times will always find a fake winner

With enough tries, something beats holding by luck. In 12 simulated 20-year histories, the best of 5,000 random in-and-out rules beat holding every time on the Sharpe ratio (return per unit of ups and downs), with no skill at all [Calc] ([notes](../research_notes/NQ%20futures%20in%20and%20out%20trading/honest_optimization.md)). With five years of data, about 45 tries are enough to produce a Sharpe of 1 by chance [Paper] ([Bailey et al., worked version](https://timelyportfolio.github.io/research_lopezdePrado)). Holding itself scored 0.83 in 2010-26 [Calc]. Real products show the same decay: across 215 bank-built strategies, the typical Sharpe fell from 1.20 in backtests (tests on past data) to 0.31 live [Paper, via summary] ([CXO Advisory](https://www.cxoadvisory.com/big-ideas/live-performance-of-alternative-beta-products/)).

| Step | Do this | Pass mark |
|---|---|---|
| 1. Freeze | Write down rules, costs and dates first. Count every version ever tried. | No changes afterwards |
| 2. Fair rival | Compare with holding using the same account, cash interest and average exposure. | More money at equal ups and downs |
| 3. Luck check | Run Hansen's SPA test on all versions. It asks whether the best one beats holding by more than luck would. | p below 0.05, and an edge t-score of 3 or more |
| 4. Stress | Double the costs, fill one candle late, drop the 10 best days, nudge the settings. | Edge still positive |
| 5. One look | Open the locked years once, for one rule, then paper trade. | Still ahead; a fail ends the rule |

*The t-score measures how far a result stands out from luck. The 3.0 mark is from [Harvey, Liu and Zhu](https://nber.org/papers/w20592) [Paper, read as a summary]. The stress marks are judgement calls.*

**Rule 1 already misses two of these marks.** Its t-score is 2.5, and its edge disappears when it acts one candle late on a daily chart. Volatility sizing scores 1.6 ([notes](../research_notes/NQ%20futures%20in%20and%20out%20trading/swing_timing_vs_holding.md)). Both are worth building as ways to shrink the falls, and neither has earned the label "beats holding".

**The daily data is already used up.** All 32 daily rules and benchmarks were scored on 2010-26, so locking away those years now proves nothing for rules 1 to 3. A locked period is still fair for rule 4, using NQ 5-minute data nobody has scored yet. Even then, five years can only confirm a large edge. On a Premium plan, a 5-minute chart loads only about 72 sessions, so use TradingView's Deep Backtesting for the long history ([cost notes](../research_notes/NQ%20futures%20in%20and%20out%20trading/contract_costs_pine.md)).

## Conclusion

The rule that came closest was in the market about 92% of the time. Its gain came mostly from how it handled two falling markets, 2020 and 2022, which is a different skill from catching moves in and out all day. For Yech on NQ, that means changing the default from "in cash until a setup appears" to "long unless the trend is broken", and using a weak daily close, arguably the slower relative of a sweep, as the dip signal.

Two things remain unknown: whether rule 1 survives real NQ fills just after 16:00, and whether the noise area works on NQ in anyone else's hands. Much of the evidence on day-trading setups comes from a few self-published sites, so a clean test on NQ data would add more than another round of optimizing. The only fully unseen years left for the daily rules are the ones that have not happened yet.
