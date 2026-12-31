# The coordinator's own ideas, written down BEFORE testing any of them (2026-12-31)

These are my own guesses, not taken from a paper. Each is one rule with round-number settings fixed here.
Bar to clear on 1993-2016: next-day or next-week return after the signal differs from normal with |t| of 3 or more
(the bar for a brand-new idea is higher than for a published one), same sign in both halves of the data, and it must hold on at least 2 of 3 other markets.
Fifteen ideas are tested, so one or two will look good by luck alone. Whatever passes gets ONE look at the locked years.

N1  Everything-sells day: SPY, TLT and GLD all close down more than 0.5 of their own 60-day daily volatility on the same day (forced selling). Buy SPY, hold 5 days.
N2  Fear disagreement: SPY closes down but VIX also closes down (fear refuses to rise). Buy SPY next day, hold 1 day. Mirror: SPY up and VIX up more than 3% -> next day weak.
N3  Crash speed: SPY is 5%+ below its 60-day high and got there within 10 days of that high, while above the 200-day average. Buy, hold 10 days. Slow version (took 30+ days) as contrast.
N4  Oversold breadth: at least 7 of the 9 SPDR sectors close in the bottom 20% of their day's range on the same day. Buy SPY, hold 3 days.
N5  Tech-fear gap: VXN/VIX ratio above its 250-day 90th percentile (tech fear unusually high against market fear). Next 20 days of QQQ minus SPY.
N6  Night against day: the last 20 days' overnight return of SPY minus its intraday return (z-score over 250 days). High = gains came at night. Next 5 days.
N7  Safe-haven failure: SPY down more than 1 daily volatility while TLT is also down (bonds fail to hedge). Next 5 days of SPY.
N8  Quiet strength: SPY at a 20-day closing high on a day whose range is below the 20-day median range. Next 5 days (against loud breakouts).
N9  Cross-asset trend breadth as a size dial: share of 8 asset ETFs (SPY EFA EEM IEF TLT GLD DBC VNQ) above their 200-day average. Hold SPY sized by that share. Judge by alpha against SPY.
N10 Residual trend: each sector's 6-month return after removing its beta to SPY. Hold the top 3 sectors, monthly. Judge against equal-weight sectors and against plain 6-month momentum.
N11 Credit leads: HYG/IEF ratio 5-day change below its 250-day 10th percentile while SPY is within 2% of its 20-day high (credit cracks first). Next 10 days of SPY.
N12 Volatility of the bond market: TLT 20-day realized volatility in its top 10% of the last 250 days. Next 20 days of SPY.
N13 Gap fade memory: SPY gaps down more than 1 daily volatility at the open and closes above the open. Next 3 days.
N14 Dollar squeeze: dollar index up more than 1.5 of its daily volatility and SPY down the same day. Next 5 days of SPY.
N15 Small caps lead: IWM/SPY ratio at a 60-day high while SPY is not at a 60-day high. Next 20 days of SPY.

## Results on 1993-2016 (my_ideas.js, my_ideas2.js)
13 of 15 failed the bar. N11 passed at first (t -3.4, 18 events, 2008-2016) but died on longer history with old junk-bond and treasury funds (1993-2016: t -0.7). REJECTED.
N4 PASSED: SPY 3 days after a washout day +0.45% against a normal +0.05% (351 events, t 3.0; QQQ 2.8, IWM 2.6, DIA 2.2; positive in each third; every neighbour setting t 2.2 to 3.5).
What is new in it: a close near the day's low on SPY only bounced when most sectors closed near their lows too (t 3.2). When fewer than 5 sectors agreed, nothing (t 0.2).
Frozen in fam/mine.js as written. It gets one look at the locked years with the rest.

## Second batch, written before testing: does the "agreement" principle carry over? (same bar: |t| 3, both halves)
M1  Melt-up mirror: 7 of 9 sectors close in the TOP 20% of their range. Next 3 days of SPY (expect weak or nothing).
M2  Stocks: a stock closes in the bottom 20% of its range. Split by whether it was a market washout day or not. Next 3 days of the stock minus its own normal 3 days.
M3  Bonds: 5 of 6 bond ETFs (TLT IEF LQD HYG TIP AGG) close in the bottom 20% of their range. Next 3 days of IEF and TLT.
M4  World: 5 of 6 country/region ETFs (EFA EEM EWJ VGK FXI EWZ) close in the bottom 20%. Next 3 days of EFA.
M5  Two washout days in a row against a single one. Next 3 days of SPY.

## Second batch results (my_ideas3.js)
M2 PASSED: a stock closing near its low beat its own normal 3 days by +0.42% on washout days (415 days, 18,945 trades, t 3.2, both halves) and by only +0.07% on ordinary days (t 1.5, nothing in the later half).
M1 melt-up mirror: nothing (t 0.3). M3 bonds: nothing (t 0.0). M4 world: weak for EFA (t 1.3), better for SPY (t 2.5), below the bar. M5: too few double days to say.
Robinhood (checked 2026-12-31): not a TradingView broker; official API is crypto only; "Agentic Trading" (May 2026) lets an AI agent trade in a separate funded account through Robinhood's own MCP server. No TradingView alert route.
