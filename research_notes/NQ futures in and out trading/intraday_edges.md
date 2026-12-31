# Intraday rules for NQ/MNQ and QQQ: exact rules, reported results, what survived

Compiled 2026-12-21. Reading depth, used as tags below:
- **[P-text]** I read the paper's own text. **[code]** rules came from the author's published code page. **[blog]** self-published test. **[vendor]** the author sells something. **[snippet]** seen only in a search summary, page not opened.
- Web pages were read through a tool that returns a model-made extract, so re-check any number that decides something. The two arXiv papers and Baltussen et al. were read as extracted PDF text.
- "IS" = in-sample, "OOS" = out-of-sample. **[calc]** = my arithmetic.

## Opening range breakout (ORB) on NQ/QQQ

### Takeaway
The gross result replicates on NQ, but it nets to about zero after costs, and the one pre-registered NQ version failed its held-out sample. No source shows an index ORB that works after costs in 2022-2026.

### Cited Findings
**Rule A: Zarattini & Aziz 5-minute ORB (primary paper, not opened; rules via replication) [blog, vendor]**
- Direction = colour of the first 5m candle (09:30-09:35 NY). Enter at the open of the second 5m candle. Stop = other end of candle 1. Target = 10R. Otherwise exit at session close. No filter. — [Krueger replication](https://www.mql5.com/en/blogs/post/776235)
- Paper, as reported there: 24% hit rate, +0.13R per trade, 33%/yr on QQQ with **4x leverage**, commission only, **no spread or slippage, no OOS period**. — [Krueger](https://www.mql5.com/en/blogs/post/776235)
- Replication, NQ CFD, Jan 2015-Jun 2026, no parameter search: gross +0.131R (t 2.9, n 2,934, 23.2% wins). With 2.5 points round-trip cost, and trades dropped if risk < 2x cost: **net +0.002R (t 0.0, n 2,638)**. SPX, Dow, DAX and FTSE were all net negative. — [Krueger](https://www.mql5.com/en/blogs/post/776235)
- Same source by era: 2015-17 negative in every market. 2021-26 gives "+0.06R at best" on NQ. No market or era is significantly positive net. Against a random-direction control NQ is +0.124R (t 2.1), so candle 1 holds a little information, about the size of the cost. — [Krueger](https://www.mql5.com/en/blogs/post/776235)

**Rule B: pre-registered NQ/MNQ ORB [blog; post marked "pending review"]**
- Direction = first 5m candle of **QQQ** (flat candle = no trade). Volume filter: QQQ volume 09:31-09:34 >= its 14-session average. Entry: stop order at range high (long) or low (short), valid until 11:30. Stop: other side of range. Exit 15:55. Risk 1% per trade, notional capped at 4x equity. — [QuantConnect post](https://www.quantconnect.com/forum/discussion/21814/opening-range-breakout-on-nasdaq-100-futures-pre-registered-replicated-with-real-orders-failed-out-of-sample/)
- Development 2020-Nov 2026 (MNQ): 16.8%/yr, Sharpe 0.63, max DD -16.6%, 649 trades. **Held-out 2015-2019 (NQ): -4.0%/yr, Sharpe -0.33, max DD -31.7%, 426 trades.** Whole span: 8.5%/yr, Sharpe 0.31. — [QuantConnect post](https://www.quantconnect.com/forum/discussion/21814/opening-range-breakout-on-nasdaq-100-futures-pre-registered-replicated-with-real-orders-failed-out-of-sample/)
- 51 variants tried; deflated Sharpe 0.83 vs a 0.95 hurdle. Ten trades make 66% of the profit; the median trade is -1R. Using the future's own volume and direction instead of QQQ's turned it negative (Sharpe -0.31). Simulated slippage was 0.16R with minute data and 0.04R with second data. — [QuantConnect post](https://www.quantconnect.com/forum/discussion/21814/opening-range-breakout-on-nasdaq-100-futures-pre-registered-replicated-with-real-orders-failed-out-of-sample/)

**Rule C: 30-minute range, time exit [P-text, single-author preprint]**
- Range = first six 5m bars. Signal at bar close beyond the range, fill at next bar open, hold 15 bars (75 min). Cost 2.0 points round trip. Walk-forward, tested 2023-25, MNQ. — [Mesfin, arXiv 2605.04004](https://arxiv.org/abs/2605.04004)
- Long +2.82 pts net, **t 0.88**, n 447. Short -2.16 pts, t -0.58. Exit after 1 bar: long -0.82, short -3.45 (t -3.16). Pullback entry with a 20-pt stop: -4.44 pts, 80.7% stopped out. All fail. — [Mesfin](https://arxiv.org/abs/2605.04004)

### Inferences
- If ORB is coded at all, Rule C's long side and Rule B are the forms to test. Rule A has already been shown to net to zero on NQ.
- Rule B's holdout is *earlier* than its development data. It shows the rule is not stable, not how it will do next.
- Mesfin's yearly columns do not reconcile with the pooled means. ORB long shows +2.43, +7.04 and +15.05 by year against a pooled +2.82. The VVG reversal pools to +13.49 while all three years are below that, which is impossible. Treat this paper as weak evidence. [calc]

### Gaps
- The original ORB paper (SSRN 4416622) was not opened. Krueger's post does not say whether the +0.06R for 2021-26 is gross or net.
- Krueger used CFD costs of 2.5 points. Futures at roughly 1 point round trip would score better; the author says this was not tested.

## Intraday momentum: noise area, VWAP trail, last half hour

### Takeaway
The noise-area rule is the best-specified and best-replicated candidate. It weakened sharply on SPY/ES after publication (about zero to negative in 2025-26). One self-published NQ version still shows profit in 2025-26, with no buy-and-hold comparison. The last-half-hour trade fails after costs on index ETFs.

### Cited Findings
**Rule D: noise area ("Beat the Market", Zarattini, Aziz, Barbon) [code]**
- VWAP = session-anchored, typical price (H+L+C)/3. move(m) = |close(m)/dayOpen - 1| for each minute of day m. sigma(m) = mean of move(m) over the **previous 14 days**, excluding today. — [Concretum code](https://concretumgroup.com/python-backtesting-beat-the-market-an-effective-intraday-momentum-strategy-for-the-sp500-etf-spy/)
- UB = max(dayOpen, prevClose) x (1 + 1.0 x sigma). LB = min(dayOpen, prevClose) x (1 - 1.0 x sigma). — [Concretum code](https://concretumgroup.com/python-backtesting-beat-the-market-an-effective-intraday-momentum-strategy-for-the-sp500-etf-spy/)
- Check only every 30 minutes. Long if close > UB and close > VWAP; short if close < LB and close < VWAP; otherwise flat. No separate stop or target. Flat at the close. The next minute carries the position (no lookahead). — [Concretum code](https://concretumgroup.com/python-backtesting-beat-the-market-an-effective-intraday-momentum-strategy-for-the-sp500-etf-spy/)
- Size = equity/open x min(2% / 14-day daily volatility, **4x max**). Commission $0.0035/share. — [Concretum code](https://concretumgroup.com/python-backtesting-beat-the-market-an-effective-intraday-momentum-strategy-for-the-sp500-etf-spy/)
- Paper, SPY 2007-early 2024: 19.6%/yr, Sharpe 1.33, max DD 25%. — [replication table](https://github.com/PazSheimy/spy-intraday-momentum-oos)

**Post-publication, SPY and ES [blog/GitHub]**
- Independent replication: IS 2015-24 Sharpe 1.34. **OOS May 2024-Mar 2026: 4.8%/yr, Sharpe 0.39, max DD 18.5%, below SPY buy-and-hold.** — [PazSheimy repo](https://github.com/PazSheimy/spy-intraday-momentum-oos)
- Second replication, SPY Jul 2020-Jul 2026: Sharpe 1.11 overall. Sharpe 1.4-2.0 each year 2020-24; 2022 was +25.8% vs SPY -19.5%. **2025: -4.9% (Sharpe -0.27). 2026 to date: -12.9% (Sharpe -1.91).** ES agrees (0.97 correlation). The author says costs do not explain the fall. — [Brusco repo](https://raw.githubusercontent.com/giovannibrusco/zarattini-2024-momentum-spy/main/docs/CONCLUSIONS.md)
- 27 variants tested: none beat the paper's settings. Re-optimising each quarter was worse (Sharpe 0.57) than leaving settings fixed (0.92). — [Brusco repo](https://raw.githubusercontent.com/giovannibrusco/zarattini-2024-momentum-spy/main/docs/CONCLUSIONS.md)

**Rule E: noise area on NQ [blog, open-source TradingView script, Nov 2026]**
- Same bands (14 days). Checks every 30 min, 10:00-15:30 NY. Fill at next bar open. Trail = max(UB, VWAP) for longs, min(LB, VWAP) for shorts, checked only at the 30-min marks. Flat 16:00. Fixed 1 contract. Cost 1.5 points per trade. — [PINEDIGGA script](https://kr.tradingview.com/script/jiwqijwC-INTRADAY-MOMENTUM-DIGGA-Noise-Area-Breakout/)
- Default adds a filter: trade only with the last closed 15m Trend Magic (CCI 20, ATR 5, x1), and exit on a 5m close through it. The author says this filter **failed their own pre-registered test** and is a forward test only. — [script](https://kr.tradingview.com/script/jiwqijwC-INTRADAY-MOMENTUM-DIGGA-Noise-Area-Breakout/)
- With filter, 2010-2026: 3,709 trades, +14,156 pts, PF 1.27, 36% wins, max DD 1,540 pts. **Without filter: PF 1.25, max DD 2,116 pts.** — [script](https://kr.tradingview.com/script/jiwqijwC-INTRADAY-MOMENTUM-DIGGA-Noise-Area-Breakout/)
- Points by year (with filter): 2018 +1,695; 2019 -209; 2020 +1,084; 2021 +1,208; 2022 +2,481; 2023 +1,886; 2024 +1,922; 2025 +1,435; 2026 to mid-Oct +3,496. 2010-17 flat to negative. — [script](https://kr.tradingview.com/script/jiwqijwC-INTRADAY-MOMENTUM-DIGGA-Noise-Area-Breakout/)
- Points per trade without the filter: 2010-21 +1.5; 2022-25 +9.3; 2025-26 +9.1. — [script](https://kr.tradingview.com/script/jiwqijwC-INTRADAY-MOMENTUM-DIGGA-Noise-Area-Breakout/)
- Remove each year's five best trades and every period is negative. Trades under 30 min average about -20 pts. Limiting to 2 trades a day cost 596 pts. **No buy-and-hold figure is given.** — [script](https://kr.tradingview.com/script/jiwqijwC-INTRADAY-MOMENTUM-DIGGA-Noise-Area-Breakout/)
- A second NQ noise-band script (small ATR targets, 20-bar trend filter) publishes no results, and says walk-forward tests on MES, MYM, MGC and MCL found no robust edge. — [script](https://www.tradingview.com/script/SSa0VuY0/)

**Rule F: last half hour**
- Gao/Baltussen rules: signal = sign of the return from yesterday's close to 10:00 (rONFH), or from yesterday's close to 15:30 (rROD). Trade that direction 15:30-16:00. — [Baltussen et al., JFE 2021, P-text](https://academicweb.nd.edu/~zda/intramom.pdf)
- Equity index futures **basket** (NQ included from Apr 1996), to May 2020, **zero costs**: rROD 6.86%/yr, Sharpe 1.73; rONFH 4.21%/yr, Sharpe 1.07; both signs agreeing 5.47%/yr, Sharpe 1.60; buy-and-hold **8.76%/yr**, Sharpe 0.51. — [Baltussen et al., Table 6](https://academicweb.nd.edu/~zda/intramom.pdf)
- The authors say it "might not be exploitable to many investors" after costs, but that S&P futures stay positive at one tick of cost. — [Baltussen et al.](https://academicweb.nd.edu/~zda/intramom.pdf)
- Replication on SPY/QQQ/IWM/DIA 2014-26 at 2 bp round trip: **-2.30 bp/day (t -5.17)**. QQQ shows no gross effect in any era. — [Dead Signals Lab, blog](https://deadsignalslab.substack.com/p/replication-intraday-momentum-eight)
- Rosa (2022, J. Futures Markets) reports that predictability of the last half hour disappears OOS. — [abstract, snippet](https://ideas.repec.org/a/wly/jfutmk/v42y2022i12p2218-2234.html)

### Inferences
- NQ holding up in 2025-26 while SPY/ES failed is the most useful lead here, and also the least verified: one anonymous author, published after the fact.
- For Pine: use 5m bars, store the move by time-of-day slot in arrays over 14 sessions, evaluate only on 30-min marks, and process orders at next bar open. Keep the paper's settings (14 days, 1.0x, 30 min) rather than tuning them.
- Compare in the same units: fixed 1 contract vs 1 NQ contract held, and volatility-sized vs NQ held at equal volatility. The paper's 19.6%/yr uses up to 4x leverage.

### Gaps
- No independent check of Rule E. No published year-by-year noise-area result on QQQ was found. A Concretum study of 49 ETFs is paywalled.
- An SSRN paper on noise-band momentum in Nasdaq-100 futures (7609644, listed in earlier notes) could not be found by search.

## Overnight versus day session

### Takeaway
The best-documented overnight effect (02:00-03:00 NY) has been about zero since 2021, including on NQ. No source gave a clean close-to-open vs open-to-close split for NQ or QQQ in recent years; that must be computed from price data.

### Cited Findings
- S&P E-mini, 02:00-03:00 NY: about 3.7%/yr in 1998-2020, more than 60% of the contract's 5.9%/yr total. **2021-2025: close to zero.** The authors say the same pattern holds for NQ and YM, without figures. — [NY Fed, Jul 2026](https://libertystreeteconomics.newyorkfed.org/2026/07/the-disappearing-overnight-drift/)
- Their explanation: end-of-day order imbalances roughly halved (standard deviation 6.5% to 2.9%). They expect the drift back only if imbalances widen. — [NY Fed](https://libertystreeteconomics.newyorkfed.org/2026/07/the-disappearing-overnight-drift/)
- SPY, about 30 years to 2025, growth of $1: full day $20.77, overnight only $17.27, day only $1.20. Sharpe 0.41 / 0.66 / 0.04. Overnight had the better Sharpe but **less total return than holding**. The authors expect costs to erase most or all of it. — [Elm Wealth](https://elmwealth.com/night-shift/)
- NightShares ETFs, built to capture this, closed after about 14 months. — [NY Fed](https://libertystreeteconomics.newyorkfed.org/2026/07/the-disappearing-overnight-drift/)
- QQQ since Jan 2010: about 545% for an overnight-type hold vs 643% for holding throughout. Zero-cost script claim. — [TradingView script, snippet](https://www.tradingview.com/script/rEZ9Pggd-Overnight-Gap-Analysis/)

### Inferences
- Futures costs are far lower than two ETF trades a day: at 1.0-1.5 points round trip and NQ at 25,000, about 0.4-0.6 bp a night, or 1.0-1.5% a year. [calc] So "costs kill it" is less certain for NQ than for ETFs; the open question is whether the return is still there.
- Rule to test: buy at 16:00 NY, sell at 09:30 NY, optionally only above the 200-day average.

### Gaps
- No NQ/QQQ overnight split for 2021-2026, and no NQ net-of-cost study.

## VWAP trend, gaps, first and last hour, weekday, FOMC/CPI

### Takeaway
VWAP trend looks spectacular in-sample and mostly disappears outside it. Gap fades, news-day drift, volume spikes and Asia-session breakouts all fail on MNQ after 2 points of cost.

### Cited Findings
**Rule G: VWAP trend (Zarattini & Aziz)**
- 1-minute bars, session VWAP from (H+L+C)/3. Skip the first bar; from then on, close > VWAP = long, close < VWAP = short, reversing on every cross. Fill at next bar open. Flat one minute before the close. About 100% of equity. — [LEAN reproduction, code](https://www.quantconnect.com/terminal/cache/embedded_backtest_b115d0894231d55994b1068202f6c0ae.html)
- Paper, QQQ Jan 2018-Sep 2023, IS: +671%, Sharpe 2.1, max DD 9.4%, vs buy-and-hold +126%, Sharpe 0.7, max DD 37%. — [Concretum](https://concretumgroup.com/volume-weighted-average-price-vwap-the-holy-grail-for-day-trading-systems/)
- Reproduction, same dates, $0.0005/share and **zero slippage**: +593%, Sharpe 1.75, max DD 9.1%, 17% wins, 24,387 orders. — [LEAN reproduction](https://www.quantconnect.com/terminal/cache/embedded_backtest_b115d0894231d55994b1068202f6c0ae.html)
- Same author, settings frozen, **from Sep 2023: Sharpe falls toward ~0.7, and break-even cost is below ~1 bp round trip**. — [LEAN reproduction](https://www.quantconnect.com/terminal/cache/embedded_backtest_b115d0894231d55994b1068202f6c0ae.html)
- Another user's QQQ VWAP run over about 5 years: -11.6%/yr, Sharpe -0.6, max DD 49% (settings and dates not shown). — [QuantConnect report](https://www.quantconnect.com/reports/2dd44a5c1394e0ba3de9c7f4d7dc0716)

**Gaps**
- NQ day-session gaps, 2015-2025, 2,791 days: 60.3% fill by the close. By size: under 0.3 ATR 77.8%; 0.3-0.7 ATR 42.0%; 0.7-1.2 ATR 25.6%; over 1.2 ATR 8.2%. A random walk gives 81.3 / 43.3 / 14.0 / 1.6%. — [ThorTradeCopier citing TradingStats, vendor](https://thortradecopier.com/blog/do-gaps-always-fill)
- Fading the gap on MNQ, 2 pts cost, OOS 2023-25: entry 09:30 -1.92 pts (t -0.44, n 766); 09:45 -1.05; 10:00 -1.43. All fail. — [Mesfin, P-text](https://arxiv.org/abs/2605.04004)
- Gap continuation short (first-30-min velocity z > 2.5): +14.52 pts net, t 1.46, only 35 trades, 2024 negative. Fails. — [Mesfin](https://arxiv.org/abs/2605.04004)
- 24 opening-gap direction rules on NQ: 4 beat random direction, all weakly. — [QuantConnect post](https://www.quantconnect.com/forum/discussion/21814/opening-range-breakout-on-nasdaq-100-futures-pre-registered-replicated-with-real-orders-failed-out-of-sample/)

**Other intraday patterns on MNQ, net of 2 pts [P-text]**
- Volume spikes, next bar: up -1.92 (t -2.21), down -2.45 (t -3.08). Asia-session range expansion (1.5x), next bar: -2.27 (t -11.52); the move is over by the bar's close. Asia liquidity-grab fade: -2.20 (t -14.12, 6,442 events). — [Mesfin](https://arxiv.org/abs/2605.04004)
- Big first-30-min move + big gap + heavy first-bar volume (about 4.4% of days): eight directional versions, none passed. — [Mesfin, arXiv 2605.11423](https://arxiv.org/abs/2605.11423)
- The same author's two "passing" signals need a Gaussian-mixture model. One was chosen after 53+ combinations; the other flips from t +4.30 to t -2.78 if entry is one bar late. — [Mesfin](https://arxiv.org/abs/2605.04004)

**FOMC and CPI**
- Entering after high-impact US news, from the sixth 5m bar on: t 0.14-0.69 at every horizon. No lasting drift. — [Mesfin](https://arxiv.org/abs/2605.04004)
- Pre-FOMC drift: after 2011 it moved to the second day before the meeting and shrank to 22 bp; the 1996-2020 average was about 36 bp. — [BIS WP 1079, snippet](https://www.bis.org/publ/work1079.pdf)
- Nasdaq-100 average move on CPI days: +/-2.51% vs 1.64% on all days in 2022, but +/-0.97% vs 0.95% in 2023. Size, not direction. — [Nasdaq.com, snippet](https://www.nasdaq.com/articles/ndx-numbers-to-know-before-this-weeks-cpi-report)

**Day of week**
- Buy Monday, sell Friday on Nasdaq futures: PF 1.34, 57% wins, flat Nov 2021-Dec 2023. No costs, dates or buy-and-hold shown. This is a multi-day hold. — [Rogue Quant, vendor blog](https://roguequant.substack.com/p/does-buy-monday-sell-friday-actually)
- The Monday effect had vanished from futures data by 1982. — [Johnston, Kracaw, McConnell 1991, snippet](https://business.purdue.edu/faculty/mcconnell/publications/Day-of-the-Week-Effects-in-Financial-Futures.pdf)

### Inferences
- VWAP trend trades about 17 orders a day. On NQ, 1.5 points round trip is 0.6 bp at 25,000 and 1.0 bp at 15,000, right at the reported break-even. [calc] Worth one test on NQ with real costs, with low expectations.
- Gap statistics are close to chance for small gaps, so a high fill rate is not an edge.
- News days are better used as a volatility switch or a no-trade window than as a direction signal.

### Gaps
- No NQ-specific pre-FOMC or CPI-day return after costs. No credible first-hour or weekday table for NQ 2015-2026.
- The VWAP out-of-sample figure is one line in one author's code header; the full write-up was not found. It does not say whether the 0.7 is before or after slippage.

## Has anything beaten holding NQ/QQQ after costs in truly unseen data?

### Takeaway
**By total return: I found none.** By risk-adjusted return: none verified. The NQ noise-area rule is the only one still in the running, on one unverified author's numbers.

### Cited Findings
| Rule | Unseen data | After costs | Beat holding on total return? | Beat holding on risk-adjusted return? |
|---|---|---|---|---|
| Noise area, SPY | May 2024-Mar 2026 | 4.8%/yr, Sharpe 0.39 | No ([source](https://github.com/PazSheimy/spy-intraday-momentum-oos)) | No Sharpe given for holding; author says it underperforms |
| Noise area, SPY, 2nd test | 2025 to Jul 2026 | -4.9%, then -12.9% | No ([source](https://raw.githubusercontent.com/giovannibrusco/zarattini-2024-momentum-spy/main/docs/CONCLUSIONS.md)) | No (negative Sharpe) |
| Noise area, NQ | No declared split; positive 2020-26 | PF 1.25 unfiltered at 1.5 pts | Not reported ([source](https://kr.tradingview.com/script/jiwqijwC-INTRADAY-MOMENTUM-DIGGA-Noise-Area-Breakout/)) | Not reported |
| ORB, NQ, pre-registered | 2015-2019 | -4.0%/yr, Sharpe -0.33 | No ([source](https://www.quantconnect.com/forum/discussion/21814/opening-range-breakout-on-nasdaq-100-futures-pre-registered-replicated-with-real-orders-failed-out-of-sample/)) | No |
| ORB, NQ, paper rule | 2015-Jun 2026 | +0.002R | No edge ([source](https://www.mql5.com/en/blogs/post/776235)) | No |
| VWAP trend, QQQ | From Sep 2023 | Sharpe ~0.7; break-even under ~1 bp | Not reported ([source](https://www.quantconnect.com/terminal/cache/embedded_backtest_b115d0894231d55994b1068202f6c0ae.html)) | Not shown; edge gone at retail ETF costs |
| Last half hour, QQQ and 3 ETFs | 2014-2026 | -2.30 bp/day | No ([source](https://deadsignalslab.substack.com/p/replication-intraday-momentum-eight)) | No |
| 02:00-03:00 drift | 2021-2025 | About 0 before costs | No ([source](https://libertystreeteconomics.newyorkfed.org/2026/07/the-disappearing-overnight-drift/)) | No |

- Where a strategy did beat holding, it was in-sample, used leverage up to 4x, or was in a falling year. The clearest case is SPY noise area in 2022: +25.8% vs -19.5%. — [Brusco repo](https://raw.githubusercontent.com/giovannibrusco/zarattini-2024-momentum-spy/main/docs/CONCLUSIONS.md)

### Inferences
- "Optimise until it beats holding" is the procedure these sources warn about: 51 ORB variants, 27 noise-area variants and 53+ combinations produced good-looking development results that failed, added nothing, or carry an unresolved selection problem.
- A flat-overnight rule gives up overnight return, which on SPY was most of the long-run gain. Beating holding in dollars therefore needs leverage or a falling market. A fairer goal is a better return per unit of drawdown, or a rule combined with a core long position.
- Suggested test order on local NQ data: (1) Rule E without the Trend Magic filter, paper settings; (2) long-only version of the same; (3) overnight hold 16:00-09:30; (4) Rule G at 1.5 pts; (5) Rule C long. Fix the settings first, log every variant, and report 2025-26 separately.

### Gaps
- No audited live record was found for any of these rules on NQ.
- Not opened: SSRN originals for ORB and VWAP. A 2005 study of NQ intraday momentum and reversal (Yu, Rentzler, Wolf) returned 404.
