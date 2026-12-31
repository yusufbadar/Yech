# Daily and multi-day timing rules on the Nasdaq-100 (NQ, QQQ, NDX) versus holding

How to read the evidence tags:
- **[P]** primary paper or its publisher/abstract page, opened. **[P-snip]** primary paper seen only through a search summary. **[B]** blog, vendor or practitioner page, opened. **[B-snip]** the same, search summary only.
- **[OWN]** a calculation made for these notes on 2026-12-21 from daily files already on this machine (`QQQ.1d.json`, `NQ_F.1d.json`). Script and output: `/private/tmp/claude-501/s/493653748876/scratchpad/swing/swing.mjs`, `open.mjs`, `run0.txt` (base), `run1.txt` (one-day delay), `run5.txt` (5 bp cost).
- [OWN] method: position decided at close t and earned from close t to close t+1; daily rebalanced; cash earns the 3-month T-bill rate; leverage above 1x pays the T-bill rate; 2 bp of notional per side (about 5.6 NQ points at 28,000, so conservative for NQ). T-bill rates 1999-2025 are from [Damodaran](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/histretSP.html); 2026 is an **assumed 3.7%**. QQQ total return stands in for "NQ plus T-bills". No futures financing spread above T-bills and no tax is modelled. 28 rule variants plus 4 constant-leverage holds were run, so single t-stats near 2 to 3 are not proof.

Core [OWN] table. CAGR % / Sharpe / worst drawdown %.

| Rule (max 1x unless stated) | 2000-09 | 2010-19 | 2020-26 | 2010-26 |
|---|---|---|---|---|
| **Hold 1x** | -6.4 / -0.10 / -83 | 17.9 / 1.01 / -23 | 18.8 / 0.69 / -35 | **18.3 / 0.83 / -35** |
| Close > 200-day SMA | 0.7 / -0.01 / -55 | 9.6 / 0.67 / -24 | 16.7 / 0.79 / -22 | 12.5 / 0.72 / -24 |
| 50-day > 200-day SMA | 6.2 / 0.26 / -36 | 12.4 / 0.79 / -23 | 17.4 / 0.71 / -29 | 14.4 / 0.74 / -29 |
| 10-month SMA, month-end | 3.7 / 0.15 / -41 | 10.7 / 0.70 / -24 | 15.8 / 0.68 / -29 | 12.7 / 0.68 / -29 |
| 12-month momentum > T-bill, month-end | -1.7 / -0.11 / -47 | 15.2 / 0.89 / -23 | 17.5 / 0.70 / -29 | 16.1 / 0.79 / -29 |
| Donchian 100 in / 50 out (closes) | 2.8 / 0.08 / -38 | 5.9 / 0.48 / -25 | 9.9 / 0.51 / -15 | 7.5 / 0.49 / -25 |
| IBS<0.2 dip buy | 12.0 / 0.47 / -49 | 9.0 / 0.74 / -15 | 27.9 / 1.39 / -11 | 16.4 / 1.05 / -15 |
| IBS<0.2 and > 200-day | 10.1 / 0.58 / -20 | 5.0 / 0.51 / -13 | 14.7 / 1.08 / -10 | 8.9 / 0.76 / -13 |
| RSI(2)<10 dip buy | 13.8 / 0.61 / -30 | 6.1 / 0.59 / -13 | 11.7 / 0.63 / -17 | 8.4 / 0.60 / -17 |
| RSI(2)<10 and > 200-day | 7.2 / 0.49 / -15 | 3.4 / 0.37 / -13 | 8.8 / 0.70 / -8 | 5.6 / 0.50 / -13 |
| Turnaround Tuesday | 5.9 / 0.33 / -18 | 4.0 / 0.61 / -11 | 4.5 / 0.26 / -8 | 4.2 / 0.45 / -11 |
| Turn of month (4 days) | 3.7 / 0.14 / -33 | 4.2 / 0.50 / -11 | 7.9 / 0.50 / -14 | 5.7 / 0.49 / -14 |
| **> 200-day OR IBS dip** | 5.2 / 0.22 / -58 | 14.8 / 0.89 / -26 | 29.8 / 1.16 / -23 | **20.7 / 1.01 / -26** |
| Vol target 20%, cap 1x | 0.7 / -0.01 / -56 | 16.7 / 1.04 / -18 | 16.7 / 0.76 / -27 | 16.7 / 0.91 / -27 |
| Vol target 20%, cap 2x | 0.4 / 0.00 / -56 | 22.0 / 1.01 / -23 | 19.5 / 0.79 / -29 | 21.0 / 0.92 / -29 |
| 200-day, 2x when in | -4.7 / -0.01 / -84 | 17.1 / 0.67 / -43 | 28.0 / 0.79 / -40 | 21.4 / 0.72 / -43 |
| 200-day 1x plus 1x on IBS dip (0-2x) | 8.1 / 0.32 / -74 | 18.0 / 0.83 / -33 | 43.5 / 1.31 / -25 | 27.9 / 1.05 / -33 |
| Hold 1.3x | -11.1 / -0.10 / -91 | 22.9 / 1.01 / -29 | 22.5 / 0.69 / -44 | 22.7 / 0.83 / -44 |
| Hold 2x | -24.4 / -0.10 / -99 | 34.0 / 1.01 / -42 | 28.6 / 0.69 / -63 | 31.8 / 0.83 / -63 |

Same two dip rules, but with IBS read from NQ's own daily bar (about 17:00 ET close) instead of QQQ's 16:00 close, 2010-26: IBS dip 13.4 / 0.85 / -16; "> 200-day OR IBS dip" 18.0 / 0.89 / -29. **On NQ's own bars the combined rule no longer beats holding (18.3) on return.**

Constant leverage has the same Sharpe as holding 1x, which is why it is a useful benchmark for any leveraged rule.

## Trend filters on the Nasdaq: return, Sharpe and drawdown versus holding, including after 2010 and 2020-2026

### Takeaway
Trend filters cut deep bear-market losses (2000-02, 2008, 2022) but have trailed holding on total return since 2010, and most also trailed on Sharpe. They are a drawdown tool; in these tests they out-earned holding only in samples that include the 2000-02 crash.

### Cited Findings
- Zakamulin's long-sample study of moving-average rules reports no statistically significant evidence that timing beat the market in the second half of its sample; the rules do better in bear states and give many false signals in both states [P-snip; SSRN page returned 403] — [SSRN 2677212](https://papers.ssrn.com/abstract=2677212)
- An earlier Zakamulin paper on SMA and momentum timing (1926-2012 data, out-of-sample from 1930, 2 to 24 month lookbacks, 0.5% one-way cost) found only a marginal gain, a 7-12% better net Sharpe on the S&P [B summary of a primary paper] — [CXO Advisory](https://www.cxoadvisory.com/?p=23058)
- A summary of the same work says only 3 of 8 strategy-index combinations beat holding on net monthly Sharpe in 1930-2012, and that four bear markets (1930-31, 1973-74, 2001-02, 2007-08) drive the outperformance [B-snip] — [CXO Advisory](https://www.cxoadvisory.com/technical-trading/net-performance-of-sma-and-intrinsic-momentum-timing-strategies)
- Monthly rule: long if month-end total-return index is above its 10-month average, else cash. S&P 500, Feb 1963-Jul 2015: about 0.6 points a year better than holding with roughly half the drawdown, after 0.6% per round trip. More than 75% of trades lose (average winner +26.5%, average loser -6.0% relative). It failed on most individual stocks. No Nasdaq or post-2009 split is given [B, in-sample] — [Philosophical Economics](https://www.philosophicaleconomics.com/?p=7296)
- Nasdaq-100, 200-day rule over 16 years: 387% versus 637% for holding [B-snip, sells software] — [Liberated Stock Trader](https://www.liberatedstocktrader.com/200-day-moving-average/)
- One vendor gives two inconsistent claims for QQQ: a 200-day rule "791% vs 428%" for 2000-2024, and a 225-day rule earning 38% of holding's return for Jan 2000-Feb 2025. Treat both as unreliable [B-snip] — [FinancialWisdomTV](https://www.financialwisdomtv.com/post/qqq-trading-strategy-that-beats-the-market-proven-backtest-results)
- Nasdaq-100 50-day exit rule: worst drawdown cut from 67% to 22%, but annual return cut from 11.1% to 7.2% [B-snip, Oct 2026] — [MarketInOut](https://www.marketinout.com/blog/nasdaq-100-below-50-day-average)
- Widely shared S&P table (2010-present: +0.08%/day above the 200-day, -0.14%/day below) uses the same day's return that decides the signal, and a commenter points out it is not tradable; ignore it as evidence [B] — [CFA Institute blog](https://rpc.cfainstitute.org/blogs/enterprising-investor/2022/technical-analysis-revisited-moving-averages-above-average-returns)
- [OWN] 2010-26: holding 18.3% a year, Sharpe 0.83, worst loss -35%. The 200-day rule made 12.5%, 0.72, -24%. The 10-month, 12-month momentum, 50/200 and Donchian rules were all below holding on both return and Sharpe — local file `run0.txt`
- [OWN] 2020-26: the 200-day rule had a better Sharpe (0.79 vs 0.69) and smaller loss (-22% vs -35%) but less return (16.7% vs 18.8%) — local file `run0.txt`
- [OWN] The 200-day rule beat holding in 5 of 27 calendar years, the 10-month rule in 6 of 27. Its wins are 2000-02, 2008 and 2022 (-15% vs -33%). In 2026 to date it is 0% vs +11% — local file `run0.txt`

### Inferences
- Start date decides the headline. 2000-2026: 200-day 8.0% versus holding 8.4%; 50/200 cross 11.3% versus 8.4%. From 2010 on, every trend rule tested loses to holding on return.
- Slower rules (50/200, 12-month momentum) lost less to whipsaws than the plain 200-day since 2010. A plus or minus 2% band cut round trips from 3.0 to 1.1 a year but did not improve return since 2010.
- Picking the "best" trend rule from this table would be curve fitting; the spread between them is mostly a handful of trades.

### Gaps
- No peer-reviewed out-of-sample test of these rules on the Nasdaq-100 specifically was found. StockCharts calls the 50/200 cross one of the better QQQ signals but publishes no figures on the open page ([StockCharts](https://articles.stockcharts.com/article/despite-lag-strength-outnumbers-weaknesses-for-50-200-cross-in-qqq/)).

## Volatility targeting and volatility-managed exposure: does it beat holding at equal risk, out of sample?

### Takeaway
For the broad stock market it modestly improves Sharpe and tails; across most other strategies the gain vanishes in real time. On QQQ it is the most consistent of the simple sizing rules (no worse than holding in all three eras), but the edge is small and total-return gains come from using leverage in calm periods.

### Cited Findings
- Cederburg, O'Doherty, Wang and Yan (JFE 2020), 103 equity strategies: volatility-managed versions do not systematically beat the originals. Regression alphas are positive, matching Moreira and Muir (2017), but cannot be earned in real time; reasonable out-of-sample versions usually have lower Sharpe because the regressions are unstable [P abstract] — [EconPapers](https://econpapers.repec.org/RePEc:eee:jfinec:v:138:y:2020:i:1:p:95-117)
- Harvey, Hoyle, Korgaonkar, Rattray, Sargaison and Van Hemert (2018), 60+ assets, US equities from 1926: scaling helps Sharpe only for "risk assets" (equity, credit), through the tendency of volatility to rise when prices fall; negligible for bonds, currencies and commodities; it lowers the chance of extreme returns everywhere. The authors' firm sells such products, and they say the effect may not persist [P summary by authors] — [Man Group](https://www.man.com/insights/the-impact-of-volatility-targeting)
- Size of the gain in that paper: US equity Sharpe about 0.40 unscaled to about 0.48-0.51 scaled [B-snip; page returned 403] — [Alpha Architect](https://alphaarchitect.com/volatility-targeting-improves-risk-adjusted-returns/)
- Barroso and Detzel (JFE 2021): after costs, volatility management survives for the market portfolio but not for other factors; a cited reading is that the market result is concentrated in high-sentiment periods [P-snip; first part also in earlier notes] — [EconPapers](https://econpapers.repec.org/RePEc:eee:jfinec:v:140:y:2021:i:3:p:744-767)
- Wang and Yan (2021): scaling by downside volatility works better than by total volatility across 9 factors and 94 anomalies [P-snip] — [Lehigh PDF](https://www.lehigh.edu/~xuy219/research/Downside.pdf)
- A 2024 conference paper reports VIX-based sizing gives higher after-cost alphas than realized-volatility sizing for the S&P 500 [P-snip, unpublished, not opened] — [EFMA 2024](https://www.efmaefm.org/0EFMAMEETINGS/EFMA%20ANNUAL%20MEETINGS/2024-Lisbon/papers/EFMA%202024_stage-6443_question-Full%20Paper_id-25.pdf)
- [OWN] Rule: exposure = min(cap, 20% / 20-day annualized volatility). 2010-26 with a 2x cap: 21.0% a year, volatility 22%, Sharpe 0.92, worst -29%, versus 18.3%, 21%, 0.83, -35%. Rescaled to exactly holding's volatility: 20.4% a year, -28%. Alpha 3.7 points a year, t = 1.6. With a 1x cap: 16.7%, Sharpe 0.91, -27% — local file `run0.txt`
- [OWN] It is robust to delay: acting one full day late gives 20.9% and Sharpe 0.91 — local file `run1.txt`

### Inferences
- This is the best candidate for a "sizing layer" in Pine: one parameter, about 5 full position turnovers a year, insensitive to fill timing. Do not expect it to win every year (it beat holding in 17 of 27).
- With whole contracts, a target such as 0.7x or 1.3x needs MNQ sizing on a sizeable account; on a small account it collapses to 0, 1 or 2 contracts.
- 20% was chosen near QQQ's long-run volatility, a mild form of hindsight.

### Gaps
- No volatility-targeting paper on Nasdaq futures alone, and no VXN-based sizing study, was found. No VIX or VXN history was available locally, so implied-volatility sizing was not tested.

## "Leverage for the long run" (200-day filter plus 2x or 3x): rules, results, criticism, mapping to NQ

### Takeaway
Rule: hold the index at 1.25x, 2x or 3x when it closes above its 200-day average, T-bills when below. It raises return because of the leverage, and on the Nasdaq it still suffered losses of 80% or more in 2000-02. At equal risk it has not beaten holding QQQ since 2010.

### Cited Findings
- Gayed and Bilello (2016): S&P 500 total return, Oct 1928-Oct 2015, daily leverage, 1% a year leverage cost, switching costs ignored. The 2x timed version has a gross Sharpe of 0.51 versus 0.30 for holding [B summary of primary; full table behind an email gate] — [CXO Advisory](https://www.cxoadvisory.com/volatility-effects/leveraging-the-u-s-stock-market-based-on-sma-rules/)
- Unlevered 200-day timing: gross Sharpe 0.60 and worst loss -50%. The timed 2x version: worst loss about -78%. Untimed constant 2x: -99%. So leverage lowered the Sharpe of the timed rule [B-snip, wording ambiguous, check the paper] — [CXO Advisory](https://www.cxoadvisory.com/?p=28316)
- About five switches a year; the plain rule beats holding in only 49% of rolling 3-year periods, the levered one in 80% [B summary] — [The 7 Circles](https://the7circles.uk/?p=36245)
- The mechanism is lower volatility above the average (leverage compounds better in calm, streaky markets), not higher average return as such [B by an author] — [Bilello](https://www.hvst.com/posts/leverage-for-the-long-run-XWaT5kmZ)
- Newfound (US equities, 30 trend signals): levered 2x trend mean 14.4%, standard deviation 26%; equities 9.4% and 19%; unlevered trend 9.5% and 13%. In years when stocks fell 0-20%, the levered version fell 20-40%; a sudden 50% fall would wipe out a 2x position. The authors call it hindsight and illustrative [B] — [Newfound Research](https://blog.thinknewfound.com/2018/05/leverage-and-trend-following/)
- QuantConnect's short replication (2x S&P ETF above its 200-day, short Treasuries below, five years): Sharpe 0.555 versus 0.524 for SPY, no drawdown given [B] — [QuantConnect](https://www.quantconnect.com/research/15351/leveraged-etfs-with-systematic-risk-management/)
- Nasdaq version (5-day EMA over 200-day EMA, 3x when above, 1x when below, 1999-2026, 3x simulated before 2010): 15.9% a year versus 10.5% for QQQ, but worst loss -95.5% versus -83%. The "out-of-sample" window starts in 2010, and 24 settings were tried on the same data [B, self-reported] — [Yicheng Yang](https://yichengyang-ethan.github.io/holy-grail)
- [OWN] QQQ, 200-day filter, 2010-26: 1.5x 17.3% (-34%), 2x 21.4% (-43%), 3x 27.7% (-58%). Holding 1x 18.3% (-35%); holding 2x 31.8% (-63%). Scaled to holding's volatility, the filtered rule makes 15.5% — local file `run0.txt`
- [OWN] 2000-09: 2x filtered -4.7% a year and -84%; 3x -13.0% and -95%. Holding 1x -6.4% and -83% — local file `run0.txt`

### Inferences
- NQ mapping: leverage = contracts x $20 x price / account equity (MNQ uses $2). At 28,171, one NQ is about $563,000 of notional and one MNQ about $56,300. 1x to 2x on a $100,000 account is therefore roughly 2 to 3 MNQ. Point values are given at [NorthTape](https://www.northtape.com/learn/ibs-internal-bar-strength-strategy/).
- Futures leverage does not need a daily reset, but holding a fixed contract count makes leverage rise as equity falls. Code a rebalance rule (for example, reset when actual leverage is 15% away from target).
- A sensible cap is 1.5x to 2x. Above that, 2000-02 and 2022 losses are account-ending for most people.

### Gaps
- The paper's own full results table was not reachable, so its annual returns are not quoted.

## Short-term dip buying on NDX, QQQ and NQ: after publication, and with a trend filter

### Takeaway
Buying a weak close (low IBS) is the only short-term rule here that kept a visible edge on the Nasdaq after publication. It depends on being filled at or just after that close, and it is weaker when the signal uses NQ's 17:00 bar instead of QQQ's 16:00 close. Alone it did not beat holding on total return over 2010-26. RSI(2), Turnaround Tuesday and turn of month are weak now, and adding a 200-day filter to dip buying lowers return.

### Cited Findings
- IBS = (close - low) / (high - low). NQ daily bars, 7 Jun 2010-16 Apr 2026: buy the close if IBS<0.2, exit on a close above the prior day's high or IBS>0.8, no stop, 1 point per round trip. 575 trades, 70.1% wins, profit factor 1.94, +21,201 points versus +24,677 for holding. 2010-19 +3,302 points; 2020-26 +17,900 points (PF 2.10). Closed-trade drawdown -1,990 versus -5,878 for holding [B] — [NorthTape](https://www.northtape.com/learn/ibs-internal-bar-strength-strategy/)
- Same source, threshold check: IBS<0.1 PF 1.88 (319 trades); IBS<0.3 PF 1.50 (769). With a 200-day filter PF 1.92 but 36% fewer points, and it lost 1,074 points in 2022 when the unfiltered rule made 1,496. The author uses unadjusted contracts and same-close fills [B] — [NorthTape](https://www.northtape.com/learn/ibs-internal-bar-strength-strategy/)
- Implementation risk: one user's QQQ IBS backtest showed 15.1% a year and -28%; the QuantConnect replication gave 5.5% and -33%, blamed on fill prices and bid-ask [B] — [QuantConnect forum](https://www.quantconnect.com/forum/discussion/12403/who-039-s-wrong-me-or-amibroker/)
- RSI(2)<10 with a 200-day filter on Nasdaq-100 **stocks** (4 slots, next-open fills, Dec 2006-late 2025): 17.8% a year, -29%, Sharpe 1.10; no holding comparison and no stated handling of dropped index members, so survivorship bias is possible [B] — [Backtest substack](https://backtest.substack.com/p/the-2-period-rsi-a-simple-system)
- Turn of month (last trading day through third day of the new month): QQQ's effect was strong in the early 2000s and "gradually diminished to zero"; the wider 7-day window has also weakened over the last decade. After 5 bp per side it lowers return versus holding, with equal or lower Sharpe [B] — [QuantSeeker](https://www.quantseeker.com/p/turn-of-the-month-strategies-do-they)
- Original turn-of-month finding for contrast: all of the US market's excess return in 1897-2005 fell in that 4-day window [P-snip, McConnell and Xu, via Quantpedia] — [Quantpedia](https://quantpedia.com/strategies/turn-of-the-month-in-equity-indexes)
- [OWN] IBS<0.2 on QQQ, 2014-26 (after the 2013 publication date used in the earlier notes): 17.4% a year, Sharpe 1.05, -15%, in the market about 30% of days; holding 18.0%, 0.78, -35%. Alpha 7.7 points a year, t = 2.6 — local file `run0.txt`
- [OWN] It was weak in 2010-19: 9.0% a year, Sharpe 0.74, versus 17.9% and 1.01. Most of the edge since publication is from 2020 on — local file `run0.txt`
- [OWN] Fill timing decides it. Acting one full day late drops 2010-26 from 16.4% to 7.2% a year (Sharpe 1.05 to 0.46). Waiting for the next 9:30 open on QQQ in 2020-26 cuts the average trade from 71 to 42 bp — local files `run1.txt`, `open.mjs`
- [OWN] On NQ's own daily bars with fills at the **next bar's open** (the evening reopen), the rule holds up: 2020-26 n=227, 70% wins, PF 2.18, average +62 bp after 4 bp of cost; 2010-19 n=258, 71%, PF 1.64, +34 bp; 2001-09 n=286, 65%, PF 1.38, +33 bp — local file `open.mjs`
- [OWN] RSI(2)<10 since 2010: 8.4% a year, Sharpe 0.60; with the 200-day filter 5.6%, 0.50. Turnaround Tuesday (buy a down Monday close, sell Tuesday close): 4.2%, 0.45. Turn of month: 5.7%, 0.49. None beats holding at equal volatility — local file `run0.txt`

### Inferences
- In Pine on an NQ daily chart, the default next-bar-open fill is close to realistic for this rule, because futures reopen an hour after the 17:00 ET close. That does not hold for QQQ.
- The rule has no stop and holds through bad stretches: worst loss was -49% in 2000-09. It lost 24% in 2001.
- The dip edge is larger below the 200-day average, which is why a trend filter hurts it. That is also where tail risk sits.

### Gaps
- The IBS signal computed from NQ's 17:00 ET bar was weaker than from QQQ's 16:00 bar when applied to the same QQQ returns (2010-26 return 13.4% vs 16.4%, Sharpe 0.85 vs 1.05, alpha t 1.6 vs 2.7). Which close to use should be fixed in advance, not chosen by result.

## VIX term structure, VXN and variance risk premium as in/out signals

### Takeaway
No credible published test was found showing that "long when VIX is below VIX3M, flat when above" beats holding the Nasdaq. The evidence that exists is for trading volatility products, not for timing the index.

### Cited Findings
- Zarattini, Mele and Aziz (2025) rule, as coded by QuantConnect: curve up if VIX<VIX3M; expected premium = VIX minus 10-day realized SPY volatility. It shorts a VIX futures ETF when the curve is up and puts spare capital in SPY; when inverted it holds no SPY. Jan 2016-Jul 2026 Sharpe 0.729 versus 0.582 for SPY; drawdown not reported [B replication of a primary paper] — [QuantConnect](https://www.quantconnect.com/research/21143/harvesting-the-volatility-risk-premium-with-a-dual-vix-signal/)
- A commenter there finds the book is 76-80% long SPY on about 90% of days, so much of the return is plain market exposure [B] — [QuantConnect](https://www.quantconnect.com/research/21143/harvesting-the-volatility-risk-premium-with-a-dual-vix-signal/)
- The VIX futures-to-spot ratio predicted VIX futures returns in 2004-2014 (R-squared 0.16, gross of costs) [B] — [CXO Advisory](https://www.cxoadvisory.com/?p=25985). A search summary adds that it did not predict US stock returns; the open page text does not show that line.
- Cutting stock exposure when VIX is high did slightly better than adding to it, but no difference was statistically significant [B-snip, Aug 2026] — [Advisor Perspectives](https://www.advisorperspectives.com/articles/2026/08/10/fear-spikes-should-buy)

### Inferences
- An inverted curve usually appears after a sharp fall, which is when the dip-buying edge is strongest. Used as an exit it probably fights the IBS rule. This is reasoning, not a tested result.
- If tested in Yech, code it as `VIX close / VIX3M close > 1`, use the prior day's value, and treat it as a hypothesis with its own unseen period.

### Gaps
- No evidence on VXN level or a Nasdaq variance risk premium as a timing signal was found in the time available. No local VIX data, so nothing was computed.

## Futures holding facts and the fair benchmark

### Takeaway
A futures price already contains the financing cost, so NQ profit alone is an "excess over cash" return. Holding NQ at 1x with the cash in T-bills is roughly the same as holding QQQ. The fair test gives the strategy and the hold the same capital, the same interest on cash, and the same average exposure or the same volatility.

### Cited Findings
- CME: the financing rate is embedded in the futures price and shows up in the quarterly calendar spread (the roll); for a fully funded holder that roll is the actual holding cost [P-snip; CME pages did not respond] — [CME cost comparison](https://www.cmegroup.com/education/a-cost-comparison-of-nasdaq-100-futures-and-etfs.html)
- CME notes NQ has no management fee versus 0.20% for QQQ in its (older) comparison; which is cheaper depends on how far the roll trades above the money-market rate [P-snip] — [CME cost comparison](https://www.cmegroup.com/education/a-cost-comparison-of-nasdaq-100-futures-and-etfs.html)
- The roll has been expensive lately, at least for the S&P: 61 bp over 3-month SOFR for the March 2025 roll and 38 bp for June 2025 [P-snip] — [CME Q2 2025 recap](https://www.cmegroup.com/newsletters/quarterly-equity-index-recap/2025-july-equity-index-recap.html); 81 bp for June 2026, the richest June roll since at least 2007 [P-snip] — [CME 2026](https://www.cmegroup.com/articles/2026/funding-the-us-equity-market-to-new-heights.html)
- S&P's index rules use the same split: "excess return" futures indexes come from futures price changes and assume no interest on cash; adding the cash rate gives the "total return" version [P-snip] — [S&P futures index methodology](https://spglobal.com/spdji/jp/documents/methodologies/methodology-sp-futures-indices.pdf)
- 3-month T-bill returns: 0.03-0.14% in 2010-15, 5.28% in 2023, 5.18% in 2024, 4.21% in 2025 [P data] — [Damodaran, NYU](https://pages.stern.nyu.edu/~adamodar/New_Home_Page/datafile/histretSP.html)
- [OWN] An **unadjusted** continuous NQ chart hides the financing cost: price CAGR for Jan 2023-Dec 2026 was 26.1% on NQ=F and 26.9% on QQQ's price, with QQQ total return 27.5%. A real 1x NQ long earned about QQQ total return minus cash, roughly 22% a year, plus whatever its cash earned. The chart overstates the futures-only gain by about 4 points a year in that stretch — local file `run0.txt`

### Inferences
- Fair ways to compare, in order of usefulness:
  1. **Same capital, same cash interest.** Hold = 1x NQ notional plus T-bills. Strategy = its NQ position plus T-bills on all cash. Report CAGR, volatility, Sharpe and worst loss for both.
  2. **Same risk.** Scale the strategy so its volatility (or worst loss) equals holding's, then compare CAGR. This is the only fair test once leverage is allowed.
  3. **Same average exposure.** A rule averaging 1.3x must beat holding 1.3x, not 1x. [OWN] Holding 1.3x made 22.7% in 2010-26 versus 18.3% at 1x, with no skill.
  4. **Regression alpha** against holding, with a t-stat, using returns above cash.
- Unfair shortcuts to avoid: comparing points without account size; starting in 2000 or in 2009 only; crediting the strategy with leverage but not the hold; using closed-trade drawdown for the strategy and mark-to-market drawdown for the hold; giving cash interest to one side only.
- Do not rely on a platform's built-in buy-and-hold line for futures without checking its contract count and capital (TradingView's exact formula was not checked here). Turn on back-adjustment for multi-year NQ tests that hold across rolls, but calculate percentages with care because back-adjusted prices are shifted.
- US tax treatment (futures versus ETF, short-term versus long-term gains) can change the after-tax ranking. Not researched here.

### Gaps
- No NQ-specific roll spread for 2025 or 2026 was found; only S&P figures. If the NQ spread is similar, 0.4 to 0.8 points a year should be taken off every fully invested NQ return above, for the hold and the strategy alike.

## Which rules beat holding by total return without leverage, which only by risk-adjusted return, and which only with leverage?

### Takeaway
Without leverage, only one combination tested here out-earned holding since 2010 (stay long above the 200-day average, and buy weak closes below it). It is fragile: it lost in 2010-19, lost when acted on a day late, and only matched holding when the signal came from NQ's own daily bar. Volatility targeting and dip buying win on risk-adjusted return. Every leveraged trend rule wins only because of the leverage.

### Cited Findings
**A. Beat holding on total return with at most 1x exposure**
- [OWN] "Long if close > 200-day SMA; otherwise long only while an IBS<0.2 dip trade is open." 2010-26: 20.7% versus 18.3% a year, Sharpe 1.01 versus 0.83, worst -26% versus -35%, alpha t = 2.5. But 2010-19: 14.8% versus 17.9%; one day late: 14.9% (loses); signal from NQ's own daily bar: 18.0% (about level, alpha t = 1.3); it won only 10 of 27 calendar years, with 2020 (+98% vs +48%) and 2022 (-1% vs -33%) doing most of the work — local files `run0.txt`, `run1.txt`
- [OWN] IBS<0.2 alone beat holding in 2000-09 and 2020-26 (27.9% vs 18.8%), lost in 2010-19, and trailed slightly over 2010-26 (16.4% vs 18.3%) — local file `run0.txt`

**B. Beat holding only on risk-adjusted return**
- [OWN] IBS<0.2 dip: at holding's volatility (about 1.5x size) it made 23.7% a year versus 18.3%, worst -23% versus -35%, 2010-26. With the signal from NQ's own bar: 18.8% and -23%, so nearly all of the return advantage goes and only the smaller loss remains — local file `run0.txt`
- [OWN] Vol target 20% capped at 1x: Sharpe 0.91 versus 0.83, worst -27% versus -35%, 16.7% a year — local file `run0.txt`
- [OWN] 200-day SMA in 2020-26 only (Sharpe 0.79 vs 0.69). It fails this test for 2010-26 — local file `run0.txt`

**C. Beat holding on total return only with leverage**
- [OWN] 200-day at 2x (21.4%) and 3x (27.7%) in 2010-26; both lose at equal risk, and both lose to simply holding the same leverage — local file `run0.txt`
- [OWN] Vol target 20% with a 2x cap: 21.0%, average exposure 1.27x. Holding 1.3x made 22.7% but with -44% worst loss versus -29% — local file `run0.txt`
- [OWN] 200-day 1x plus 1x on IBS dips (range 0-2x, average 1.14x): 27.9% a year, volatility 25%, worst -33%; 23.6% at holding's volatility. One day late: 17.2%, below holding — local files `run0.txt`, `run1.txt`

**D. Beat holding on neither measure since 2010**
- [OWN] 100-day SMA, 10-month SMA, 12-month momentum, 50/200 cross, Donchian 100/50, IBS with a 200-day filter, RSI(2) with or without filter, Turnaround Tuesday, turn of month — local file `run0.txt`

### Inferences
Codable shortlist for NQ, best supported first:

| # | Rule | Settings to freeze | Expect | Main way it fails |
|---|---|---|---|---|
| 1 | Volatility-sized hold | exposure = min(2, 0.20 / 20-day vol), change only if off by 15% or more | Slightly better Sharpe, smaller worst loss | Trails 1x holding in sharp rebounds |
| 2 | Long above 200-day, plus IBS dips below it | IBS<0.2 in; exit on close > prior high or IBS>0.8; fill at the reopen | Only unlevered rule here that beat 1x holding, and only with the 16:00 signal | Weak decade like 2010-19; late fills; signal taken from the 17:00 bar |
| 3 | IBS dip only | as above | High Sharpe, 30% time in market | Lower total return than holding unless sized up; no stop |
| 4 | Base 1x plus 1x on dips, flat below the 200-day unless in a dip | total cap 2x | Highest return tested here | Leverage, fill timing, 2000-09 loss of -74% |
| 5 | 200-day or 50/200 on its own | none beyond the length | Smaller crash losses | Trails holding in most years |

- The honest claim available to the user: an unlevered in/out rule has beaten holding NQ in some multi-year periods, but not reliably, and nothing found shows a rule that keeps doing so on unseen years after costs. The better-supported goal is similar return with a smaller worst loss.
- "Optimize 100x until it beats holding" will always produce a winner on past data. Earlier notes already hold the numbers: 45 tries on 5 years of data are expected to give a Sharpe of 1 with no skill ([Bailey et al.](https://carmamaths.org/jon/backtest.pdf)), and published predictors lost 26% out of sample and 58% after publication ([McLean and Pontiff](https://www.gwern.net/doc/economics/2016-mclean.pdf)).
- Suggested protocol: freeze rules 1 to 3 as written, use 2000-2019 for any choices, look at 2020-2026 once, and report against holding at equal volatility.

### Gaps
- The [OWN] results come from one instrument and one person's quick code; they were not independently reviewed. The 2010-26 window was looked at for all 32 rows, so it is not an untouched holdout.
- The published IBS and RSI(2) evidence is practitioner-grade; no peer-reviewed Nasdaq study was found.
- CME, Nasdaq.com, SSRN and Alpha Architect pages did not load, so claims marked "snip" from those sites need a manual check before being quoted as fact.
