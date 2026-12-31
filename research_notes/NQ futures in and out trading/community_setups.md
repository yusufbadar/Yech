# Community NQ setups: what traders claim works, and which claims have test results

Read 2026-12-21. How to read the tags:
- [P] = I opened the page this session through a fetch tool that returns a model-written extract, so re-check load-bearing numbers at the source.
- [S] = search-result extract only, page not opened.
- [E] = carried over from the earlier notes (research.json, entry 4), not re-read here.
- [C] = my arithmetic.

Evidence grades used in the ranking: A = independently replicated; B = published code plus rules and out-of-sample test; C = rules, sample size and costs published, but no code or data seen; D = vendor or script author's own claim; E = anecdote. Nothing found on NQ reaches A as a *profitable* setup. The A-grade results are all negative ones.

## Ranked list: which community NQ setups have codable rules, and how good is the evidence?

### Takeaway
No setup close to Yech (sweep, IFVG, 10-11am window, SMT) has a published NQ result that stays positive after costs across a long sample. The least-bad results are continuation trades (first-hour direction, opening range breakout), and those are weak and concentrated in recent trending years.

### Cited Findings

**1. First-hour direction, held to the close (continuation). Grade C. Positive in every block since 2023, but only one block is statistically clear.**
- Rules: at 10:30 ET enter in the direction of the 09:30-10:30 move, exit 16:00, one trade a day. Optional filter: first-hour move at least 0.1 ATR. No stop is mentioned in the extract. — [TradingEdgeJournal, 18 Dec 2026](https://tradingedgejournal.com/blog/does-the-first-hour-predict-the-day/) [P]
- NQ net of 0.79 points per round trip: first half of 2023-26 +14.53 pts/trade (n=469, 95% range +3.7 to +25.3); next quarter +8.91 (n=234, -18.4 to +36.2); newest quarter +2.29 (n=235, -23.8 to +28.4). With the filter: +16.43 (n=337), +6.75 (n=181), +10.51 (n=172); the last two ranges include zero, and in the middle block a random-direction control did better (+14.90). — [same page](https://tradingedgejournal.com/blog/does-the-first-hour-predict-the-day/) [P]

**2. First 5-minute candle breakout with a volume gate. Grade B (public MIT code, pre-registered test). Good 2020-26, failed 2015-19.**
- Rules: direction = colour of QQQ's first 5-minute candle (flat = no trade); volume 09:31-09:34 at least the average of the prior 14 sessions; buy stop at the range high or sell stop at the range low, valid to 11:30; stop at the other side of the range; exit 15:55; risk 1%, notional capped at 4x equity. — [QuantConnect forum, Ludwig J Marx](https://www.quantconnect.com/forum/discussion/21814/opening-range-breakout-on-nasdaq-100-futures-pre-registered-replicated-with-real-orders-failed-out-of-sample/) [P]
- MNQ 2020-Nov 2026: 16.8%/yr, Sharpe 0.63, worst loss -16.6%, 649 trades. NQ 2015-19 (sealed test): -4.0%/yr, Sharpe -0.33, worst loss -31.7%, 426 trades. Full 2015-2026: 8.5%/yr, Sharpe 0.31. Failed all three registered pass conditions. Ten best trades made 66% of the profit; the median trade is a full 1R loss. — [same thread](https://www.quantconnect.com/forum/discussion/21814/opening-range-breakout-on-nasdaq-100-futures-pre-registered-replicated-with-real-orders-failed-out-of-sample/) [P]
- "Real orders" appears to mean orders simulated in QuantConnect's engine rather than a funded live account; the extract does not say outright, so do not describe it as live trading.
- Code is MIT licensed; price data is not included. — [GitHub quant-research](https://github.com/LudwigJMarx/quant-research) [P]

**3. 15-minute opening range breakout with VWAP slope. Grade C/D. Marginal.**
- Rules: range 09:30-09:45 on 5-minute bars; enter on the first close beyond it by 15:00; longs only if VWAP is rising, shorts only if falling; stop beyond the opposite side; target 1R; re-entry only after a close back inside; flat 15:55; 1% risk. — [Trader's Second Brain](https://traderssecondbrain.com/strategies/15-minute-opening-range-breakout-nasdaq) [P]
- 3 years, 885 trades, 53% wins, profit factor 1.12, +$43,551 on $100,000, worst drop -16.5%. By year: -$5.8k, +$43k, +$6.4k, so one year made nearly all of it. Costs "included" but amounts not given. Only 3 of 34 markets were profitable. — [same page](https://traderssecondbrain.com/strategies/15-minute-opening-range-breakout-nasdaq) [P]
- Conflicting evidence: a different 5-minute ORB (solid candle close beyond range, 1.4 ATR stop, 2R) on NQ was -0.06R over 2010-24 (n=3,616), -0.04R Jan 2025-May 2026, -0.16R since June 2026. The 15-minute chart version was +0.01R, +0.02R, -0.28R. — [TradingEdgeJournal ORB](https://tradingedgejournal.com/blog/opening-range-breakout-futures-backtest/) [P]

**4. Noise-band intraday momentum. Grade B on SPY, D on NQ (no published NQ numbers found).**
- Rules as ported to MNQ (open source, "Prop Safe" default): for each time slot average the move from the 09:30 open over 14 sessions; build a band around the larger and smaller of today's open and yesterday's 16:00 close; check every 30 minutes 10:00-15:00; long on a close above the band if price is above the 20-session average of closes, mirrored for shorts; target 0.08x and stop 0.15x the 14-day ATR; long exit also below the higher of upper band or VWAP; flat 15:55. — [Xiznit Noise Band Momentum](https://www.tradingview.com/script/SSa0VuY0/) [P]
- Costs in that script: $0.75 per side and 1 tick; next-bar-open fills; no request.security, no lookahead. The author says walk-forward tests on MES, MYM, MGC and MCL found no robust edge. The page gives no NQ profit figures. — [same page](https://www.tradingview.com/script/SSa0VuY0/) [P]
- The original paper covers SPY: 19.6% net a year, Sharpe 1.33, worst drawdown -25%, May 2007-Apr 2024 (secondary summary). — [CXO Advisory](https://www.cxoadvisory.com/?p=45565) [S]
- Counter-evidence: an arXiv preprint tested 14 families of price/volume signals on MNQ, 947 days 2021-25; none passed. — [arXiv 2605.04004](https://arxiv.org/abs/2605.04004) [E]

**5. Sweep of a named level, then IFVG, on 15m or higher (closest to Yech). Grade C. Positive on small samples, did not hold on older data.**
- Rules: sweep of previous-day high/low, Asia/London range or swing; an FVG formed at most 6 bars earlier; body close through the whole gap; 09:30-11:00 ET; enter next open; stop at the swept extreme; target nearest opposite level at least 1R away. — [IDFX](https://idfxtrading.com/studies/ifvg/) [E]
- NQ May 2023-Oct 2026 after costs: 15m/4H +0.195R (n=48); 1H/Daily +0.275R (n=126); 5m/1H -0.112R (n=131). Ten "promising" cells re-run on 2018-21: none held. — [IDFX](https://idfxtrading.com/studies/ifvg/) [E]
- IvanSetuper's IFVG script on Nasdaq 15m: +0.059R 2020-25 (n=1,164), -0.006R 2010-19, -0.126R in 2026. — [TradingView](https://www.tradingview.com/script/2SF9PP1o-IFVG-Model-Inversion-Fair-Value-Gap-/) [E]

**6. 15-minute sweep failure of prior-day or overnight high/low. Grade C/D. Ten good months in 2026, a loss over the full history.**
- Rules: levels = prior 09:30-16:00 high/low and 18:00-09:30 overnight high/low. High sweep: bar opens at or below the level, trades at least 1 tick above, closes back below. Confirmation: within the next 3 bars a close at least 2 ticks beyond the sweep bar's opposite end. Enter next open; stop 2 ticks beyond the confirmation bar's far end; target 2R; time exit 90 minutes before the close. Mirror for lows. — [PickMyTrade](https://blog.pickmytrade.io/best-ict-liquidity-sweep-setup-for-nasdaq-futures/) [P]. The extract is internally inconsistent about which end of the sweep bar must be passed; check the linked script before coding.
- NQ 10 Feb-11 Dec 2026, $12.50 per side: plain rules +$17,770; with a machine-learning filter 44 trades, 52.3% wins, profit factor 1.42. The filtered version over full history (chart starts about 2001): 935 trades, 39.0% wins, -$45,825, profit factor 0.79. — [same page](https://blog.pickmytrade.io/best-ict-liquidity-sweep-setup-for-nasdaq-futures/) [P]
- On 5-minute bars the plain rules lost $4,892 (59 trades, NQ+ES, Sep-Dec 2026) while 15-minute bars made $7,647 (38 trades). — [same page](https://blog.pickmytrade.io/best-ict-liquidity-sweep-setup-for-nasdaq-futures/) [P]

**7. ICT stop raid on 5m, then FVG entry on 30 seconds. Grade B (public repo, 3+ years of tick-built bars). Negative.**
- Rules: target = old hourly high/low; wait for a 5-minute swing sweep the other way; enter on a retrace into a 30-second FVG; base version 12-point stop at 1:1; second version stop at the displacement swing, target nearest 5-minute level, 1.5R minimum, 5R cap. — [GitHub ict-cameron-scalp-model](https://github.com/hindsight-finance/ict-cameron-scalp-model) [P]
- The second version looked excellent for three months (Aug-Nov 2025: 618 trades, profit factor 1.68, +0.47R) and then lost on the longer set (Jul 2022-Nov 2025: 7,138 trades, 22.9% wins, profit factor 0.95, -0.03R). Base version: 11,391 trades, profit factor 0.81. Costs were only 0.25 points per round trip, so real results would be worse. The "out-of-sample" window contains the in-sample months. — [same repo](https://github.com/hindsight-finance/ict-cameron-scalp-model) [P]

**8. 1-minute "A+ IFVG" (Asia/London sweep then IFVG, 09:30-11:00, 1:1). Grade C. Negative.**
- 1,540 NQ trades June 2010-Sept 2026, 48.4% wins, -0.102R after costs (95% range -0.152 to -0.053); random entries -0.197R. It has some information, less than its costs, and was also negative before costs. Worst stretch 2024-26. — [TradingEdgeJournal killzones](https://tradingedgejournal.com/blog/ict-killzones-tested/) [P]

**9. Silver bullet, 10:00-11:00. Grade A for "does not work as taught" (several independent tests agree).**
- Rules (first-gap version): on 5m, first FVG inside 03:00-04:00, 10:00-11:00 or 14:00-15:00; limit at the gap edge; stop beyond the displacement candle; 2R; skip if target is under 10 points; flat 15:55. — [Trader's Second Brain](https://traderssecondbrain.com/strategies/ict-silver-bullet-three-windows-first-gap) [P]
- New here: Nasdaq 100 CFD, 3 years, 1,527 trades, 36% wins, profit factor 0.70, -$92,992 on $100,000; 52 rule variations, none profitable; 3 of 36 simulated Topstep 50K starts passed. All three windows are pooled. — [same page](https://traderssecondbrain.com/strategies/ict-silver-bullet-three-windows-first-gap) [P]
- NQ 10:00 window alone, 2010-24, 1R: -0.077R vs random -0.121R. It was the least bad of the three windows. — [TradingEdgeJournal killzones](https://tradingedgejournal.com/blog/ict-killzones-tested/) [P]
- Agrees with GBB (92 of 92 hour-market cells negative) and BacktestingMax (0 of 10). — [GBB script](https://www.tradingview.com/script/teL2dDvS-Silver-Bullet-GBB/), [BacktestingMax](https://www.backtestingmax.com/backtests/ict-silver-bullet) [E]
- A 9am-hour sweep version has public code: mark the 09:00-10:00 high/low, 1m sweep after 10:00, displacement body over 1.5 ATR and at least 70% of the bar, FVG at least 0.3 ATR, 2.5R minimum, breakeven at 3R. The README states no results and no costs. — [GitHub Silver-Bullet-AM-Session](https://github.com/hindsight-finance/Silver-Bullet-AM-Session) [P]

**10. Add-ons: SMT, order blocks, market structure shift, gap fade. Grade C. No help.**
- SMT NQ/ES: 0 of 36 versions beat control. — [TradingEdgeJournal SMT](https://tradingedgejournal.com/blog/smt-divergence-es-nq/) [E]
- Order blocks on NQ hold 65.8%, same as random bands. — [TradingEdgeJournal order blocks](https://tradingedgejournal.com/blog/do-order-blocks-work/) [E]
- Requiring a structure shift cut trades 70% and gave -0.254R. — [TradingEdgeJournal sweeps](https://tradingedgejournal.com/blog/do-liquidity-sweeps-work/) [E]. A separate article reports 150 structure-break variations on ticks did worse than random entries. — [TradingEdgeJournal blog index](https://tradingedgejournal.com/blog/) [P, index description only]
- Fading the opening gap to the prior close, stop one gap-size away: NQ -0.169R in 2010-24, -0.018R and -0.046R in the two later windows. — [TradingEdgeJournal gaps](https://tradingedgejournal.com/blog/do-gaps-always-get-filled/) [P]

**11. 50-bar breakout (viral). Grade C. Faded.**
- Rules: NQ 30m, 24-hour chart, stop orders at the 50-bar high/low, exit next bar open, $1,000 stop, two trades a day. +$63,400 per contract 2010-22 (nearly all 2018-22), about -$1,600 since 2023, and no better than random entry since 2023. — [TradingEdgeJournal](https://tradingedgejournal.com/blog/donchian-breakout-nq-backtest/) [P]

### Inferences
- Two patterns repeat: (a) sweep/FVG entries beat random timing but by less than costs; (b) short windows look superb and then fail on longer history (items 6 and 7 are the clearest cases). Any Yech result on under about 2 years should be treated as unproven.
- 15m versions beat 1m and 5m versions in three separate sources (IDFX, IvanSetuper, PickMyTrade), plausibly because costs are a smaller share of each trade's risk. It is the most consistent hint available for Yech, and it has still not survived older data.
- Evidence leans to continuation in the 10:30-16:00 period and does not favour reversal at 10-11am. A continuation module is worth testing next to the reversal one.
- Much of this rests on one self-published site, TradingEdgeJournal, which published most of these studies between 2 Nov and 20 Dec 2026. I saw no code or data for it. Its results do agree in direction with IDFX, GBB, BacktestingMax and Trader's Second Brain.

### Gaps
- None of the ranked setups' pages, as extracted, compares the result with holding NQ over the same dates. "Better than holding" is therefore unproven for every setup here. The one direct comparison found (Backtrex, a long-only FVG rule, below) lost badly to holding.
- The first-hour trade's 2010-22 result is not in the extract, and neither is its exact definition of first-hour direction.

## What published statistics exist for NQ levels, opening range, gaps and news times?

### Takeaway
The base rates are solid and mostly agree across sources: yesterday's range, the overnight range and the first-hour range get broken on most days. Where someone checked against a control, most of the "edge" was explained by how close price already was to the level.

### Cited Findings
**Previous day high/low (09:30-16:00)**
- 2016-25, 2,488 sessions. Open inside yesterday's range (59.1% of days): one side broken 74.0%, both 8.3%, neither 17.7%. Open above (26.3%): closes above the prior high 69.9%, never reaches the prior low 88.1%. Open below (14.6%): closes below the prior low 59.5%, never reaches the prior high 90.4%. — [nqstats RTH breaks](https://nqstats.com/rth_breaks.html) [P]
- 2010-26, 4,030 NQ days. When the prior low breaks the day closes red 71.6-77.8% depending on weekday; when the prior high breaks it closes green 75.8-81.0%. Red/green is measured against the prior close. — [TradingEdgeJournal PDH/PDL](https://tradingedgejournal.com/blog/previous-day-high-low-nq/) [P]
- Pooled from its table [C]: prior high broken on about 56% of days (2,250), prior low about 43% (1,750); closes green about 78%, red about 75%.
- Opens in the top quarter of yesterday's range take the prior high 80.2% (564 of 703), but other opens at the same distance do so about as often in most distance buckets (0.1-0.2 ATR: 72.8% vs 68.0%; 0.2-0.3 ATR: 62.9% vs 61.7%). — [same page](https://tradingedgejournal.com/blog/previous-day-high-low-nq/) [P]
- Shorting the break of the prior low, exit 16:00, net: -2.28 pts 2010-22 (n=1,333); +4.50, +8.35, +19.36 in the three blocks since 2023, all ranges spanning zero. — [same page](https://tradingedgejournal.com/blog/previous-day-high-low-nq/) [P]
- On NAS100 price came back through a broken previous-day level within 3 hours 41% of the time vs 47% for a control level. — [IDFX killzones](https://idfxtrading.com/studies/killzones/) [E]

**Overnight and session levels**
- Overnight high or low broken in about 96% of NQ sessions; high 66%, low 59%, both 29%. No sample period or original source given. — [NexusFi article](https://nexusfi.com/a/data/pre-market-data-overnight-session-analysis) [S, low confidence]
- After a close through the overnight high, NQ closes back inside within 60 minutes 65% of the time; through the first-hour range, also 65%. Fade trades on the opening range (tested on ES only) had no survivors in 96 versions. — [TradingEdgeJournal ORB](https://tradingedgejournal.com/blog/opening-range-breakout-futures-backtest/) [P]
- Asia 20:00-02:00, London 02:00-08:00, New York 08:00-16:00; 2016-25, 2,542 sessions. London breaks only Asia's high (41.0% of days): New York takes London's high 80.8%, low 65.5%, both 47.6%. London breaks only Asia's low (30.2%): takes London's low 75.0%, high 68.6%. London takes both sides (22.0%): 71.5% / 70.4%. Inside Asia (6.9%): 81.1% / 74.9%. — [nqstats ALN](https://nqstats.com/aln_sessions.html) [P]

**Initial balance (09:30-10:30)**
- 2016-25, 2,571 sessions: one side broken by noon 82.5%, by the close 96.1%. High broken by the close 62.9%, low 54.9%. First hour closes above its midpoint and low printed first: high breaks by the close 84.0% (n=1,114). Mirror: 78.0% (n=974). — [nqstats IB breaks](https://nqstats.com/ib_breaks.html) [P]
- Separate data, June 2019-Oct 2026, 1,814 sessions: 10:30 price in the upper half, high breaks first 77%; lower half, low breaks first 74%. After the high breaks, price returns to the middle 56% (small first hour), 48%, 36% (large). 1x extension reached 27% (small) vs 9% (large). — [NQ IB Odds, protected source](https://in.tradingview.com/script/SCdiy4ty-NQ-IB-Odds/) [P]
- That author tested and dropped as no use out of sample: gap, overnight range, sweeps of overnight or prior-day levels during the first hour, opening 15 minutes, weekday. — [same page](https://in.tradingview.com/script/SCdiy4ty-NQ-IB-Odds/) [P]

**First hour and midday**
- First hour "predicts the day" 67-74% by weekday, but only because the day includes the first hour. Predicting 10:30-16:00 it is 49.9% (Mon) to 57.3% (Fri), 4,030 days. — [TradingEdgeJournal first hour](https://tradingedgejournal.com/blog/does-the-first-hour-predict-the-day/) [P]
- The 08:00-16:00 high and low fall on opposite sides of noon 72.8% of the time (n=2,479, 2016-25). — [nqstats noon curve](https://nqstats.com/noon_curve.html) [P]
- When an hour opens inside the previous hour's range and breaks it, price returns to that hour's open 61.5% of the time (17,701 breaks, 2016-25). Hour-by-hour values were not readable. — [nqstats hour stats](https://nqstats.com/hour_stats.html) [P]

**Gap fill**
- 2010-24, 3,539 NQ gaps: 62% fill same day, 83% within five sessions. Smallest fifth 92%, largest fifth 25%. A mirror level the same distance on the other side is hit 60%. Since June 2026 only 47% filled (n=106). — [TradingEdgeJournal gaps](https://tradingedgejournal.com/blog/do-gaps-always-get-filled/) [P]
- Edgeful: 53% of NQ gap-ups filled over a six-month window. — [Edgeful](https://www.edgeful.com/blog/posts/nq-futures-trading) [S, small sample]

**8:30, 9:30, 10:00**
- 08:30 and 09:30 are volatility spike minutes on NQ in all three test periods; 10:00 is a spike on ES only. No direction result at those times passed on NQ. — [TradingEdgeJournal killzones](https://tradingedgejournal.com/blog/ict-killzones-tested/) [P]
- After US news releases 2010-Mar 2026 (4,792 events), once the news candle was swept, continuation target hit first 52.2%, reversal target 45.7%, neither 2.1%. Not split by release time, no costs. — [GitHub news-analysis](https://github.com/hindsight-finance/news-analysis) [P]

### Inferences
- "The level gets swept" is close to a certainty on most days, so a sweep on its own carries little information. What matters is what the trade does after costs.
- Using the first-hour midpoint and which extreme printed last as a direction filter is simple to code and has two independent datasets behind it, but only for *which side breaks*, not for profit.

### Gaps
- nqstats publishes no controls or trade results. Its first-hour continuation page showed blank values.
- No NQ-specific split at 8:30 or 10:00 with numbers was readable.

## Has anyone published a mechanical backtest of ICT / smart money ideas on NQ after costs?

### Takeaway
Yes, several, and they agree: near zero or negative after costs. The new sources in this pass (a public tick-based repo, a vendor's own 25-year run, a 52-variant CFD test) point the same way as the earlier notes.

### Cited Findings
- See ranked items 5-10 for rules, samples and links.
- A YouTube study of 25,000 random silver bullet settings on 16 years of NQ/ES 1-minute data concluded it "can" be profitable, mainly with about 2:1 reward to risk. — [gist.ly summary](https://gist.ly/youtube-summarizer/i-backtested-25000-ict-silver-bullet-trades) [S]. Earlier notes put survivors at 1.7% of graded settings, with the sweep rule doing the work [E].
- A long-only 1-hour FVG plus engulfing rule on NAS100 15m: +38% in ten years, 852 trades, far behind buy-and-hold. — [Backtrex](https://backtrex.com/en/backtests/ict-fair-value-gap-nasdaq) [S]

### Inferences
- The Backtrex result is the only direct comparison with holding that surfaced, and holding won easily. It comes from a search extract, not the opened page.

### Gaps
- No peer-reviewed test of ICT on NQ found. No published test of Yech's exact rules (breakeven at internal high/low, its target order, 50% retrace continuation).

## What do experienced posters report surviving live, and what do they report failing?

### Takeaway
I found almost no checkable live records. Everything in this section is anecdote (grade E) and should not drive design choices.

### Cited Findings
- Reddit: two general searches returned no Reddit threads, and the earlier notes record Reddit refusing automated reading. I did not try to get around that. No Reddit content is included.
- Anecdote: a commenter running a 15-minute ORB on NAS100 CFDs for about three months called results "very ordinary", in line with the backtest. Another dropped an automated TQQQ ORB because of drawdowns and prefers a different intraday momentum method on ES/NQ (no numbers). — [Lay Quant comments, 2025](https://layquant.substack.com/p/orbs-day-trading-and-trying-to-make/comments) [P]
- Anecdote: an Elite Trader thread logged live-called NQ trades with weekly results such as +15, +14, -2, +11, +8.75 points, then the poster stopped calling them live. — [Elite Trader "el bastardo NQ"](https://elitetrader.com/et/threads/el-bastardo-nq.289121/post-4087248) [S]
- Anecdote: a futures.io journal notes that opens above VWAP tend to revert to VWAP by 11:00, and calls it not a good strategy to follow. — [futures.io journal](https://futures.io/trading-journals/41350-bear-down-trading-journal-11.html) [S]
- An automated-strategy newsletter forward-tests 37 NinjaTrader variations on simulated accounts; "several strategies tanked" in week one. — [Automated Trading Strategies](https://automatedtradingstrategies.substack.com/p/nasdaq-futures-violate-multi-year) [P]

### Inferences
- What is reported as failing (ORB drawdowns, strategies that fade out of sample) matches the test evidence. Nobody credible was found showing a multi-year live record for a mechanical ICT model on NQ.

### Gaps
- NexusFi returned 403 on a journal page; I did not retry. X posts and YouTube videos were not opened. The absence of positive live evidence here partly reflects those blocks.

## What do studies say about day trader profitability in futures and prop firms?

### Takeaway
Very few day traders make money over time: 97% of persistent futures day traders in Brazil lost, and under 1% in Taiwan were reliably profitable. At Topstep, one in six evaluations passed in 2025, and one in three funded traders got any payout.

### Cited Findings
- Brazil equity index futures, people who started 2013-15 and kept going at least 300 days: 97% lost money; 0.4% earned more than a bank teller (US$54/day). — [Chague, De-Losso, Giovannetti, EconPapers abstract](https://econpapers.repec.org/RePEc:spa:wpaper:2019wpecon47) [P]
- Another version reports a cohort of 19,646 and 1.1% earning above the minimum wage. — [SSRN 3423101](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3423101) [S]
- Taiwan stocks 1992-2006: less than 1% of day traders reliably earn positive returns after fees. — [Barber, Lee, Liu, Odean 2014](https://econpapers.repec.org/RePEc:eee:finmar:v:18:y:2014:i:c:p:1-24) [S]
- Topstep, Jan-Dec 2025: 16.8% of Trading Combines started were passed; 51.8% of people passed at least one; 33.3% of people at the funded level received a payout; 0.71% of Express Funded participants were moved to a live account. — [Topstep risk disclosure](https://www.topstep.com/risk-disclosure) [P, primary]
- 2024: 12.4%, 46.6%, 28.3%, 0.96%. — [Trader's Second Brain, citing an archived Topstep page](https://traderssecondbrain.com/guides/topstep-statistics) [P]

### Inferences
- The Topstep rates have different denominators (evaluations, people, funded people). Multiplying the per-person ones gives roughly 17% of entrants ever paid (0.518 x 0.333) [C]; that is an estimate, and it says nothing about being ahead after fees.

### Gaps
- Topstep publishes no raw counts, and no share of traders who are net profitable after fees. Barber et al. covers stocks, not futures.

## Which open-source NQ strategies show realistic costs and no repainting?

### Takeaway
Very few state both. Xiznit Noise Band Momentum is the best documented on TradingView, but it publishes no profit figures. The best-evidenced code is Marx's ORB repo, which reports its own failure.

### Cited Findings
| Code | Costs stated | Repainting stated | Results | Verdict |
|---|---|---|---|---|
| [Marx ORB (GitHub, MIT)](https://github.com/LudwigJMarx/quant-research) [P] | "After costs"; slippage 0.04-0.16R | Order-level simulation | Good 2020-26, failed 2015-19 | Best template for method |
| [Xiznit Noise Band (TradingView, open)](https://www.tradingview.com/script/SSa0VuY0/) [P] | $0.75/side + 1 tick | Says confirmed bars, next-open fills, no lookahead | None published for NQ | Best Pine template; run it |
| [ict-cameron-scalp-model (GitHub, no licence)](https://github.com/hindsight-finance/ict-cameron-scalp-model) [P] | 0.25 pt round trip (too low) | Tick-ordered data | Negative on 3+ years | Honest negative |
| [ICT Sessions Liquidity Sweeps (TradingView)](https://www.tradingview.com/script/X2Y61umI-ICT-Sessions-Liquidity-Sweeps-Strategy/) [E] | 2-tick slippage + commission | Not noted | MNQ 15m, about 10 months, 126 trades, PF 2.01 | Too short |
| [15 Min ORB Real Version MNQ (TradingView, open)](https://in.tradingview.com/script/6HYQYnFl-15-Min-ORB-Real-Version-MNQ/) [P] | None stated | None stated | PF 1.62, 71% wins, Sep 2025-Apr 2026, no trade count | Do not rely on it |

### Inferences
- A sensible cost floor for Yech is 0.79 NQ points per round trip (used by TradingEdgeJournal), or $12.50 per side on NQ (used by PickMyTrade) as a stress case. $25 round trip is 1.25 NQ points [C].

### Gaps
- Non-repainting statements are the authors' own. I did not read any script's source, and I compiled and tested nothing.
