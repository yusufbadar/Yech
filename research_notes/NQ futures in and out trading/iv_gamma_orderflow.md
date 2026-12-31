# IV levels, dealer gamma / option walls and futures order flow on the Nasdaq-100

Labels: **[Paper]** read from the paper, its abstract page or a saved copy. **[Secondary]** a summary or search extract, original not read. **[Vendor]** seller of the product. **[Own test]** computed for these notes on 2026-12-21 from files already on disk; scripts and output are in `/private/tmp/claude-501/s/493653748876/scratchpad/ivresearch/`.

Own-test data: QQQ and NQ continuous daily bars; Cboe VXN daily file (starts Sept 2009), VIX, VIX3M; QQQ 1-minute bars Jan 2022 to 31 Mar 2026 (1,050 sessions, from a public Hugging Face dataset whose volume source is not documented). QQQ is the main series because its 09:30-16:00 bars are clean. 1 bp of NQ at 28,171 is about 2.8 points. **None of these tests was pre-registered and more than 100 cells were looked at, so an isolated |t| of 2 to 2.7 is expected by chance.** No Pine code was compiled.

## 1. Expected-move bands from VXN: how often does price close inside, and what follows a touch or a close outside?

### Takeaway
The VXN 1-sigma band is a good range estimate (QQQ closes inside about 78% of days, against 68% in theory), but not a reversal level. Fading a touch does not pay in any version tested; the upper band leans slightly towards continuation. After a close outside, the next days are not reliably different from normal drift.

### Cited Findings
- Rule used: `U/L = prevClose * (1 ± k * VXN[1]/100 * sqrt(1/252))`; weekly uses last week's VXN close and `sqrt(5/252)`. — [Own test](file:///private/tmp/claude-501/s/493653748876/scratchpad/ivresearch/daily.txt)
- Coverage, QQQ, Sept 2009 to Dec 2026, 4,344 days — [Own test](file:///private/tmp/claude-501/s/493653748876/scratchpad/ivresearch/daily.txt):

| Band | Closed inside | Touched either side | 2009-17 inside | 2018-26 inside |
|---|---|---|---|---|
| 0.5 sigma daily | 50.3% | 82.9% | 53.3% | 47.5% |
| 1 sigma daily | 78.1% | 37.9% | 80.2% | 76.1% |
| 1.5 sigma daily | 92.2% | 14.0% | 93.0% | 91.4% |
| 2 sigma daily | 97.2% | 4.8% | 97.3% | 97.2% |
| 1 sigma weekly (901 weeks) | 77.6% | 39.0% | 78.9% | 76.3% |
| 2 sigma weekly | 98.6% | 2.9% | 98.8% | 98.3% |

- NQ futures (near-24h bars) give almost the same close-inside rate (78.1% daily, 77.1% weekly) but more touches (40.2%, 42.6%). — [Own test](file:///private/tmp/claude-501/s/493653748876/scratchpad/ivresearch/daily.txt)
- The cushion shrinks as VXN rises: inside rate 85.7% (VXN under 16), 79.7% (16-20), 76.4% (20-25), 74.6% (25-30), 68.4% (above 30). — [Own test](file:///private/tmp/claude-501/s/493653748876/scratchpad/ivresearch/daily.txt)
- The same pattern is published for SPX with VIX: about 81% daily and 83% weekly inside since 2006, falling to 69.5% with VIX above 30. — [Theta Desk blog, from the earlier notes](https://thetadesk.substack.com/p/how-often-does-the-expected-move)
- After first touch of the 1-sigma daily band, holding from the band to that day's close, QQQ 2009-2026, gross — [Own test](file:///private/tmp/claude-501/s/493653748876/scratchpad/ivresearch/daily.txt):
  - Upper band, long: +8.4 bp, t=2.70, n=718 (+7.9 bp in 2009-17, +8.8 bp in 2018-26). So shorting the upper band lost money in both halves.
  - Lower band, long: -5.6 bp, t=-1.58, n=730. In 2018-26 it was -14.3 bp (t=-2.74), so buying the lower band lost money. On NQ 24h bars the same trade was +1.9 bp (t=0.27), so this does not carry across sessions.
- 1-minute check, QQQ 2022 to Mar 2026, 1-sigma band anchored on the prior close, return in the direction of the touch — [Own test](file:///private/tmp/claude-501/s/493653748876/scratchpad/ivresearch/intra.txt):
  - Next 30 minutes: up +4.6 bp (t=1.19), down -0.3 bp (t=-0.08). No bounce.
  - To the close: up +8.8 bp (t=1.19), down +12.0 bp (t=1.70). Leans to continuation, not significant.
  - Anchoring on the 09:30 open gives the same picture (to close: up +14.5 bp, t=1.40; down +12.0 bp, t=1.65).
- After a close outside 1 sigma, compared with the average day (+7.5 bp next day, +36.5 bp next 5 days) — [Own test](file:///private/tmp/claude-501/s/493653748876/scratchpad/ivresearch/excess.txt):
  - Below the lower band: next day +16.1 bp (excess t=1.08); next 5 days +58.6 bp (excess t=1.40), but only +39.6 bp once overlapping windows are removed (excess t=0.19).
  - Above the upper band: next day -5.2 bp (excess t=-2.10); next 5 days +5.0 bp (excess t=-2.47, overlapping windows).
- [Vendor] A TradingView script sold as "Implied Volatility Walls" uses open-anchored excursion percentiles with a VIX multiplier and shows no profitability evidence. — [OmegaTools, from the earlier notes](https://www.tradingview.com/script/kpwku8Io/)

### Inferences
- Use the band for sizing, for a "target too far" cap, and to avoid chasing. Do not use it as an entry signal in either direction.
- The one repeatable lean (weak returns after a close above +1 sigma) is a reason not to add longs that evening, not a short signal.
- Untested Pine sketch: `vxn = request.security("CBOE:VXN","1D",close[1],lookahead=barmerge.lookahead_on)` and `s = prevClose*vxn/100*math.sqrt(1.0/252)`.

### Gaps
- No published VXN / NDX daily or weekly coverage study was found. A tastylive episode covers NDX with VXN over 45 days, but its page shows no percentages ([page](https://tastylive.com/shows/market-measures/episodes/us-indices-actual-moves-vs-expected-moves-05-13-2016)).
- Stop-order slippage at the band was not modelled. Days that opened beyond the band were left out of the touch tests.

## 2. Implied minus realised volatility and VIX term structure as a filter

### Takeaway
No filter tested beat holding QQQ on return without leverage when filled at the next open. "Long only when VXN is above 21-day realised volatility" came closest: slightly lower return and a much smaller drawdown, but it is fragile. VIX/VIX3M backwardation should not be used as a "go flat" switch.

### Cited Findings
- [Paper] The implied-minus-realised variance gap explained more than 15% of quarterly US stock returns, 1990-2005. This is a quarterly horizon, not a day-trading one. — [Bollerslev and Zhou draft, via search extract](https://m.nber.org/conferences/2007/si2007/AP/zhou.pdf)
- Out-of-sample evidence is disputed: one paper reports strong results ([Roh](https://acfr.aut.ac.nz/__data/assets/pdf_file/0018/61713/Taiyong-ComprehensiveVRP_TY-Roh-1125.pdf)), another cites Pyun (2016) as finding weak ones ([Reading draft](https://centaur.reading.ac.uk/81483/1/Draft_OIV.pdf)). Both read as search extracts only.
- VIX term structure: backwardation precedes positive S&P returns and contango is insignificant, 2010-2017, adjusted R2 0.9-3.5%. — [Fassas and Hourvouliades, from the earlier notes](https://mdpi.com/1911-8074/12/3/113)
- QQQ total return, Nov 2009 to Dec 2026, signal at the close, filled at the **next open**, 1 bp per switch, cash earns 0% — [Own test](file:///private/tmp/claude-501/s/493653748876/scratchpad/ivresearch/vrp.txt):

| Rule | CAGR | Sharpe | Max drawdown | Time in market |
|---|---|---|---|---|
| Hold | 18.8% | 0.93 | 35% | 100% |
| Long if VXN > RV21 | 17.4% | 1.00 | 21% | 79% |
| Same, RV10 | 17.0% | 1.03 | 39% | 79% |
| Same, RV15 | 18.2% | 1.07 | 32% | 79% |
| Same, RV30 | 13.4% | 0.79 | 28% | 78% |
| Same, RV42 | 13.5% | 0.78 | 34% | 79% |
| Same, RV63 | 11.6% | 0.68 | 29% | 77% |

- By period, RV21 rule against hold: 2009-17 Sharpe 1.16 against 1.14 (no real gain); 2018-26 0.90 against 0.83 with drawdown 21% against 35%. It lagged badly in 2019 (16.9% against 39.0%) and 2020 (21.4% against 48.2%), and helped in 2022 (-10.1% against -32.7%). — [Own test](file:///private/tmp/claude-501/s/493653748876/scratchpad/ivresearch/vrp.txt)
- Placebo: sliding the same signal in time matched or beat its Sharpe 5.7% of the time (RV21, full sample), before any allowance for the number of variants tried. — [Own test](file:///private/tmp/claude-501/s/493653748876/scratchpad/ivresearch/vrp.txt)
- Checks outside the main sample: SPY with VIX > RV21, 1993 to Oct 2009, gave Sharpe 0.45 against 0.44 (no gain). QQQ with VIX > 0.7*RV21, 1999-2009, gave 0.53 against 0.11, but the multiplier was chosen here because VXN data does not reach back that far. — [Own test](file:///private/tmp/claude-501/s/493653748876/scratchpad/ivresearch/vrp.txt)
- Filling at the signal close instead of the next open lifts 2018-26 to 23.1% CAGR and Sharpe 1.16. Most of the apparent edge therefore sits in one overnight gap, and a backtest that fills on the signal bar will overstate it. — [Own test](file:///private/tmp/claude-501/s/493653748876/scratchpad/ivresearch/vrp.txt)
- Other filters, 2010-2026, filled at the signal close (a flattering assumption), hold = 18.8% / 0.93 / 35% drawdown — [Own test](file:///private/tmp/claude-501/s/493653748876/scratchpad/ivresearch/daily.txt):
  - Long if VIX/VIX3M < 1: 15.1%, Sharpe 0.89, drawdown 41%. Worse than holding on all three.
  - Long if VIX/VIX3M < 0.95: 11.3%, 0.77, 37%.
  - Long if VXN < 25: 12.3%, 0.94, 19%.
  - Size = min(1, 20/VXN): 15.0%, 0.96, 29%.
  - Size = min(2, 25/VXN): 21.1%, 1.01, 36%. The higher return comes with average exposure of 1.26x, so this is leverage plus a small Sharpe gain.
- Days after VIX/VIX3M closed at or above 1, 2018-26: average +28.0 bp (t=1.31, n=194), average absolute move 218 bp, day-to-day correlation -0.34 (standard error 0.07). Big two-way days, not a trend. — [Own test](file:///private/tmp/claude-501/s/493653748876/scratchpad/ivresearch/daily.txt)
- Breakout or fade by regime: daily trendiness, |close-open|/(high-low), was almost flat across VIX/VIX3M buckets (0.475-0.496 in 2018-26). First break of the 30-minute range held to the close, 2022 to Mar 2026, was +9.2 bp long (t=2.08) and +7.5 bp short (t=1.59) before slippage, with no regime bucket reversing sign reliably in both halves. — [Own test, daily](file:///private/tmp/claude-501/s/493653748876/scratchpad/ivresearch/daily.txt), [Own test, intraday](file:///private/tmp/claude-501/s/493653748876/scratchpad/ivresearch/intra.txt)

### Inferences
- If one filter is taken to Pine, use `vxn > rv21` with `rv21 = math.sqrt(math.sum(math.pow(close/close[1]-1,2),21)/21*252)*100` on daily bars, as a drawdown reducer. It should be judged on Sharpe and drawdown, not on beating hold's return.
- VXN level is best used for size, not for on/off.
- No tested regime variable justifies switching between breakout and fade.

### Gaps
- VIX9D was not tested (no local history). No Nasdaq-specific published test of either filter was found.

## 3. Dealer gamma: does its sign predict trend or mean reversion?

### Takeaway
The effect on volatility is reasonably supported: positive dealer gamma goes with calmer, more mean-reverting trading. The effect on direction is weak and short-lived. The one Nasdaq-specific trading result, last-half-hour momentum, was strong in 1996-2020 and is absent in the 2022-26 data tested here.

### Cited Findings
- [Paper] Baltussen, Da, Lammers, Martens (JFE 2021), **NQ futures 1996-2020**: last-30-minute return on the return from prior close to 15:30 has slope 6.36 (x100), t=7.97, R2 4.10%, out-of-sample R2 3.76%. — [Paper](https://academicweb.nd.edu/~zda/intramom.pdf)
- [Paper] On S&P futures the slope is 6.63 (t=4.78) after negative net gamma and 0.82 (t=1.03) after positive. The authors exclude costs and say many investors might not be able to exploit it. — [Paper](https://academicweb.nd.edu/~zda/intramom.pdf)
- Same regression on QQQ, 2022 to Mar 2026: slope 0.59 (x100), t=0.63, R2 0.07%. Trading the sign made -0.5 bp per day before costs (t=-0.48, n=1,048); in 2024-26 it made -2.9 bp (t=-2.48). — [Own test](file:///private/tmp/claude-501/s/493653748876/scratchpad/ivresearch/intra.txt)
- No-chain gamma proxies did not rescue it. By prior-day VIX/VIX3M (under 0.85, 0.85-0.95, 0.95 and up) and VXN (under 20, 20-25, 25 and up), no bucket was positive in both 2022-23 and 2024-26 with |t| above 2. — [Own test](file:///private/tmp/claude-501/s/493653748876/scratchpad/ivresearch/intra.txt)
- [Secondary] Adams et al., SSRN 5641974: higher market-maker net gamma predicts lower S&P volatility over the next 10 minutes and stronger reversal in E-mini order flow. The effects fade after about an hour. Market makers stay net long gamma through the day. No strategy returns are given. — [Quantpedia summary](https://quantpedia.com/do-sp500-0dtes-options-increase-market-volatility/)
- [Industry] Cboe (May 2025): 0DTE net market-maker hedging is at most about 0.2% of SPX daily liquidity. Cboe lists these options, and the page does not cover NDX. — [Cboe](https://www.cboe.com/insights/posts/0-dt-es-decoded-positioning-trends-and-market-impact)
- A Princeton senior thesis (Shi, Apr 2026, not peer reviewed) finds the gamma-hedging channel adds no meaningful power to intraday variance forecasts. — [Abstract](https://theses-dissertations.princeton.edu/entities/publication/61115cd1-cb09-4a8b-9230-ff488fc2a386)
- OptionMetrics (Maurer, May 2026): dealer gamma adds information about overnight gap **size** only in low-VIX regimes. S&P only, and no claim about direction. — [OptionMetrics](https://optionmetrics.com/research/dealer-gamma-exposure-and-overnight-gap-risk-incremental-information-in-low-volatility-regimes/)
- [Secondary] Barbon and Buraschi, single stocks: 1 standard deviation of gamma imbalance changes the absolute daily return by 5-25 bp. This is volatility, not direction. — [Summary, from the earlier notes](https://paperswithbacktest.com/strategies/gamma-fragility)
- [Vendor] SqueezeMetrics' GEX assumes dealers are long all calls and short all puts; the sign is assumed, not observed. — [White paper, from the earlier notes](https://slopeofhope.com/wp-content/uploads/2020/11/GEX-white_paper.pdf)

### Inferences
- No validated chain-free gamma proxy exists. VIX/VIX3M and VXN measure stress, and here they predicted the size of moves far better than their direction.
- Leave "negative gamma = trade breakouts" out of the backtested logic.

### Gaps
- Ni et al. (2021) was not re-read; the earlier notes used only its 2006 draft. The primary 0DTE papers were not read directly. No NDX or QQQ-specific dealer-gamma study was found.
- The 2022-26 replication uses QQQ, not NQ, covers about four years, and has no real gamma data, so it shows the raw effect is missing, not that the gamma-conditioned version is.

## 4. Do call walls and put walls hold more often than random levels?

### Takeaway
There is no good evidence that they do. High vendor hold rates mostly reflect distance from price. The only controlled test located, which could not be read directly, found walls held no better than ordinary strikes. Nothing was found for NQ or NDX.

### Cited Findings
- [Vendor] SpotGamma: Call Wall held in 83% of daily sessions and Put Wall in 89%, May 2019 to May 2024. Seen in a search extract only (the page returned 403), with no distance control visible. — [SpotGamma support](https://support.spotgamma.com/hc/en-us/articles/31209900542867)
- [Vendor] FlashAlpha, SPY and QQQ 2022-2025, 2,002 symbol-sessions, 3,723 walls: QQQ walls within 0.1% of the close were crossed the next day 77% of the time, and walls more than 3% away 3% of the time. The page reports no random-level baseline. — [FlashAlpha](https://flashalpha.com/articles/gamma-expiry-research-spy-qqq-expiry-impact-walls-delta-backtest)
- [Secondary] Guth, SSRN preprint 7764658, SPX 2012-2026: 39.4% raw bounce rate at gamma levels against 41.9% at other strikes; the gamma flip was indistinguishable from an ordinary strike. The earlier notes took this from a search abstract. Two new searches did not find the paper, so **it is not independently confirmed**. — [SSRN listing](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=7764658)
- [Secondary] Elms (2026), SSRN 6564078, SPY 2016-2025, 2,294 days: five tests find no pinning, and high near-expiry at-the-money open interest goes with roughly 16% **wider** daily ranges. — [Harbourfront summary](https://harbourfrontquant.substack.com/p/from-pinning-to-amplification-evidence)

### Inferences
- An 83-89% hold rate means little without a same-distance control: a random level 3% away also "holds" almost every day.
- Walls cannot be backtested in Pine from index data. If shown, make them typed-in, display-only lines that are excluded from strategy results.

### Gaps
- No independent, readable, distance-matched test on NQ, NDX or QQQ was found.

## 5. Futures order flow: does imbalance or cumulative delta predict NQ returns after costs?

### Takeaway
Order flow explains the move that is happening, not the next one. Published predictability is gone within seconds to minutes, and the up/down volume proxy available in Pine had no usable predictive power for QQQ from 1 to 60 minutes.

### Cited Findings
- [Paper] Cont, Kukanov, Stoikov: order flow imbalance explains about 65% of **same-interval** 10-second price changes, against about 32% for trade imbalance (50 US stocks, April 2010). They do not claim to forecast future returns. — [arXiv 1011.6402](https://ar5iv.labs.arxiv.org/html/1011.6402)
- [Paper] Cont, Cucuringu, Zhang, top 100 S&P 500 stocks, 2017-2019: same-interval out-of-sample R2 is 65-84%, but next-minute out-of-sample R2 is **negative** (-0.10% to -0.37%). Their profit figures ignore trading costs, and the cross-asset signal decays rapidly. — [arXiv 2112.13213](https://ar5iv.labs.arxiv.org/html/2112.13213)
- [Paper] Takahashi, S&P 500 E-mini, one-second data: order-flow shocks "dissipate almost entirely within a second" (abstract only). — [arXiv 2508.06788](https://arxiv.org/abs/2508.06788v4)
- [Paper] Mesfin (preprint), Micro Nasdaq futures 2021-2025, 14 signal families from 5-minute price and volume bars: eleven had gross edges of 0.07-1.50 points against a 2.0-point cost floor, and no signal passed all five criteria. It tests price/volume signals, not delta. — [arXiv 2605.04004](https://arxiv.org/abs/2605.04004)
- Pine-style proxy, `delta = sum(sign(close-open)*volume) / sum(volume)` over 1-minute bars, QQQ 2022 to Mar 2026 — [Own test](file:///private/tmp/claude-501/s/493653748876/scratchpad/ivresearch/intra.txt):

| Bar | R2 with same bar | R2 with next bar | t, next bar | Next bar after top-decile delta | After bottom-decile delta |
|---|---|---|---|---|---|
| 1 min | 44.6% | 0.000% | 0.78 | -0.06 bp | -0.11 bp |
| 5 min | 42.3% | 0.001% | -0.88 | -0.19 bp | +0.10 bp |
| 15 min | 39.3% | 0.008% | 1.49 | +0.22 bp | -0.88 bp |
| 30 min | 38.6% | 0.001% | 0.27 | +0.95 bp | +0.81 bp |
| 60 min | 39.3% | 0.024% | 1.19 | +1.21 bp | +0.40 bp |

- Once the bar's own return is included, delta adds nothing for the next bar at any of the five sizes (|t| of 1.23 or less, full sample). — [Own test](file:///private/tmp/claude-501/s/493653748876/scratchpad/ivresearch/intra.txt)
- Pine's volume delta and footprint infer side from intrabar candle direction, not from exchange bid/ask data, and lower-timeframe history is capped at 100K-200K intrabars. — [TradingView footprint guide](https://www.tradingview.com/support/solutions/43000726164-volume-footprint-charts-a-complete-guide/), [Pine limits](https://www.tradingview.com/pine-script-docs/writing/limitations/) (both from the earlier notes)

### Inferences
- The largest gap in the table is 15-minute, about 1.1 bp between top and bottom deciles (0.8 bp in 2022-23, 1.3 bp in 2024-26). Trading both sides would earn about 0.55 bp, or 1.5 NQ points, per trade before costs, which is below the 2.0-point cost floor Mesfin uses. It is not tradable.
- Delta may still describe a move in progress, but it should not gate entries unless an on/off test shows a benefit.

### Gaps
- No published out-of-sample test of cumulative delta on NQ with costs was found; the pages that turned up were indicator sellers.
- The proxy was tested on QQQ volume, not CME NQ volume. Delta divergence at session extremes was not tested.
