**BLOCKED: the regulator's document archive (www.sec.gov, where the 13F holdings tables live) refused every request from this environment, so no holdings could be downloaded and NOT ONE of the 43 planned copy-the-funds tests was run. Nothing below is filled in from memory. The price source worked. Part B (Renaissance) is done from documents that could be opened, most of them checked twice.**

# Hedge fund filings: does copying published holdings work, and what is publicly known about Renaissance?

## Verdict

1. **Copying the funds: not answered here.** The holdings could not be downloaded, so there is no result for or against any copy rule; the complete, self-tested pipeline is handed in and one command runs it wherever the archive is open.
2. **What the filing record itself shows (real, rerunnable):** all 40 pre-chosen managers have filings, and they file at the last moment: the median filing arrives 45 days after the quarter ends, and 88% of the "famous today" managers' filings arrive in the last five days before the deadline, so a copier is always working from a list that is about six and a half weeks old.
3. **Renaissance: its own sworn statements and the 2014 Senate report describe a business a small account cannot copy** (right "only slightly more often than not", tens of millions of trades a year, most positions gone within weeks, borrowed money of 12 to 20 times capital inside bank-owned accounts); the firm itself says the same models without borrowing "would produce modest returns". I am sure of what the documents say; I have no evidence of my own on whether its quarter-end holdings predict anything.

## Scoreboard

### A. The copy-the-funds tests (planned in `PLAN.md` before anything was downloaded)

| Idea | Settings planned | Lists | Discovery t | Confirmation t | Coverage | Luck check | After cost | Result |
|---|---|---|---|---|---|---|---|---|
| R1 TOP10: each manager's 10 largest positions | 10 (neighbours 5, 20) | A, B, A+B | not run | not run | not run | not run | not run | **NOT RUN** |
| R2 NEW: positions that were not there last quarter | 1% (0.5%, 2%) | A, B, A+B | not run | not run | not run | not run | not run | **NOT RUN** |
| R3 CONSENSUS: the 20 stocks most managers hold | 20 (10, 30) | A, B, A+B | not run | not run | not run | not run | not run | **NOT RUN** |
| R4 BEST IDEA: each manager's largest position | 1 | A, B, A+B | not run | not run | not run | not run | not run | **NOT RUN** |
| R5 AVOID SOLD: what they sold should do worse | 1% (0.5%, 2%) | A, B, A+B | not run | not run | not run | not run | not run | **NOT RUN** |
| RT1 to RT4: four tests on Renaissance's own holdings | see `PLAN.md` | Renaissance | not run | not run | not run | not run | not run | **NOT RUN** |

Tests planned: 43. Tests run: 0. Winners: 0. There are no coverage figures because no portfolio could be formed.

### B. What did run

| Step | Source | Result |
|---|---|---|
| Price source check | Yahoo chart endpoint, the repository's `fetch.js` with `YQ_END=20161231` | Works. `check.js` prints SPY held 2003-2016 at 8.95% a year, Sharpe 0.487: the rulebook's sanity figures |
| Regulator's name lookup and filing-list service | efts.sec.gov, data.sec.gov | Work. Used for the census below |
| Regulator's document archive | www.sec.gov/Archives | **Refused** ("Your Request Originates from an Undeclared Automated Tool"), three tries over about an hour, generic client name |
| Security-ID to ticker mapping | OpenFIGI, no key | Works |
| Pipeline logic | `selftest.py`, made-up data | 33 of 33 checks pass (parser, dates, five rules, peek test, coverage arithmetic, pessimistic re-runs) |
| End-to-end plumbing | `plumbing_check.py`, made-up holdings of real securities | 6 of 6 checks pass, including: a company that failed in 2008 is counted as unpriced rather than silently dropped |

### C. Filing census: the one thing measured (from `census.py`, output in `out/census.md`)

Filings dated up to 2016-12-31, for quarters ending 1998-12-31 to 2016-09-30 (72 quarters). Source: the regulator's filing-list service [S8].

| | List A: 30 managers famous today | List B: 10 managers famous in 2000 |
|---|---|---|
| Managers with at least one quarterly holdings report | 30 of 30 | 10 of 10 |
| Manager-quarters with a report | 1,839 of 2,160 possible | 560 of 720 possible |
| Median days from quarter end to filing | 45 | 45 |
| Filed by the deadline | 96% | 95% |
| Filed in the last five days before the deadline | 88% | 78% |
| Filed within 30 days of quarter end | 2% | 8% |

Plain reading: the rule "trade on the filing date, not the quarter end" matters. Almost nobody files early. The information a copier gets is a snapshot that is already about 45 days old when it appears, and it then has to last another three months.

Two of the List B names stop filing before 2016 (Van Wagoner after the quarter ending 2007-09-30, Amerindo after 2005-03-31; see `out/census.md`). That is the point of List B: a list of only today's famous names never contains a manager who disappeared.

Renaissance: 71 quarterly reports in the 72 quarters, median lag 43 days, 99% on time.

## The Renaissance section

### What its filings show (Part A, step 4): NOT RUN

Number of positions, turnover, concentration and position size all need the holdings tables, which could not be downloaded. `rentech.py` computes them and the four prediction tests RT1 to RT4 are in `backtest.py`; both stop with "NOT RUN".

What can be said from documents instead, and it bears directly on the expectation written in the plan ("nothing, because the horizon is far shorter than a quarter"):

- FACT: for the years the Senate examined, the flagship fund's stock trading was done inside option accounts that the banks owned. "The referenced account was opened in the name of the bank and operated as the bank's own proprietary trading account. All assets were purchased in the name of the bank." [S1 p.3]. Renaissance's own statement: "Medallion does not own the underlying instruments" [S2 p.132, as transcribed by a research helper from the scanned page].
- FACT: "Of the four RenTec funds, only the Medallion Fund made use of the basket option structure." [S1 p.32]
- FACT: the Senate report cites Renaissance's quarterly holdings report once: "As of March 31, 2014, its combined holdings exceeded $41 billion." [S1 p.31]
- REPORT: a 2000 magazine profile, citing the regulator's filings: "At the end of the second quarter, Renaissance held stock positions of about $2 billion in all its funds" [B5]. The same article describes a separate stock fund for outsiders that "will turn over only one to three times per year".
- SPECULATION (mine): if the banks were the legal owners, those positions may not have been in Renaissance's own quarterly reports at all, in which case the reports would mostly show the slower outside-investor funds. No document I opened says how the option positions were treated in the quarterly reports, so this is a question for the data, not a finding.
- FACT: one snapshot of what such a bank-held book looked like (Barclays' own analysis, June 2010): 4,124 names held long worth $9,898 million and 2,935 names sold short worth $10,274 million; 7,059 names and $20,172 million in total, in 19 countries, 79.5% of the value in the United States [S2 Exhibit 58, p.708]. (My arithmetic: about $2.9 million per name.)

### What is publicly known (Part B, step 5)

Tags. **FACT** = stated in a government, regulatory or sworn document that I opened and checked myself (where it is the firm's own representation to a regulator, that is said). **REPORT** = a book or journalist reporting what insiders said. **SPECULATION** = inference, marked as mine. Sources [S1] etc. are listed at the end. A dagger (†) marks a source that a research helper opened and quoted but that I did not re-open myself; treat those one notch lower.

#### Who built it

| Claim | Tag | Source |
|---|---|---|
| Founded 1982 by James Simons, who "had previously served as a code breaker for the United States military and then headed the mathematics department at SUNY-Stony Brook" | FACT | [S1 pp.30-31] |
| Simons, in his own words: PhD from Berkeley, 1975 Veblen Prize, taught at MIT and Harvard, "four years as a code cracker for the National Security Agency" | FACT (sworn written testimony) | [S3 p.133] |
| The flagship Medallion fund "is an investment fund established on April 1, 1988", a Bermuda partnership formed to trade commodities and futures; worth $585.9 million on 30 April 1995 | FACT | [S7] |
| Peter Brown and Robert Mercer were co-chief executives in 2014 | FACT | [S1 p.31] |
| James Ax and Elwyn Berlekamp are named as contributors to the trading algorithm | FACT (a footnote of the Senate report) | [S1 p.32] |
| About 300 staff, about 50 on the strategy behind the options; "over 90 members of RenTec's staff hold doctorates" | FACT | [S2 p.71], [S1 p.31] |
| "The algorithm has been developed over 25 years. It probably has a thousand man-years of work into it." Over "a million lines of code". One or two changes a week | FACT (Brown, under oath, 2014) | [S2 pp.58, 72] |

Early history, from the book and the press (all REPORT unless a named person is speaking):

| Claim | Tag | Source |
|---|---|---|
| Book timeline: 1964 Simons becomes a code breaker; 1978 he "leaves academia to start Monemetrics, a currency trading firm, and a hedge fund called Limroy"; 1979 "Lenny Baum and James Ax join"; 1982 "Firm's name changes to Renaissance Technologies Corporation"; 1988 "Simons shuts down Limroy, launches the Medallion fund"; 1989 Ax leaves and Elwyn Berlekamp leads Medallion | REPORT (the book's own timeline, publisher's sample) | [B1] |
| Two Bloomberg articles give 1977, not 1978, for leaving academia | REPORT (discrepancy, unresolved) | [B6], [B7] |
| The early futures rules were simple: "If a futures contract opened sharply higher versus its previous close, they would short it; if it opened sharply lower, they would buy it" (attributed to Sandor Straus, a former manager) | REPORT | [B6] |
| The 1989 rebuild: Berlekamp "became President of Axcom in August 1989 ... Algorithms were soon revised. Trading resumed in November 1989"; "On December 31, 1990, Berlekamp sold out his interest." | STATEMENT (Berlekamp's own university page) | [B4] |
| The rebuild moved to short-term trading: "in 1990, after focusing exclusively on shorter-term trading, Medallion chalked up a 56 percent return, net of fees" | REPORT | [B7] |
| The book on the same change: "cutting Medallion's average holding time to just a day and a half from a week and a half" | REPORT (book, via a reader's highlights) | [B9]† |
| Peter Brown on arriving from IBM's speech-recognition group: "Nick recommended us to Jim"; the stock system "had only lost money"; "We rewrote the entire equities system and then ... in, I think, 1996, we were put in charge of equities trading"; "at the end of 2002, Bob and I also took over the rest of the technical side of the firm"; Simons "retired at the end of 2009. And at that point, Bob and I became co-CEOs." | STATEMENT (Brown, 2023 interview, official transcript) | [B3] |
| Hiring: "We don't hire people from business schools. We don't hire people from Wall Street ... We hire people who have done good science." (Simons, 2000). "We find it much easier to teach mathematicians about the markets than it is to teach mathematics and programming to people who know about the markets." (Brown, 2023) | STATEMENT | [B5], [B3] |
| Sandor Straus "had transformed into a data purist, foraging and cleaning data the rest of the world cared little about"; he collected "tick data featuring intraday volume and pricing information" | REPORT (book, via readers' highlights) | [B9]† |

#### Returns before and after fees

| Claim | Tag | Source |
|---|---|---|
| Before fees: "average annual returns (before management fees and performance allocations) of 76.91% over the past twenty years" | FACT that the firm told the Labor Department so (published January 2012). Not audited in the notice | [S4] |
| Before fees: "71.88% over the twenty year period from January 1994 to December 2013"; 71.80% for January 1994 to June 2014 | Same | [S5], [S6] |
| After fees: "a net average return in excess of 40 percent per annum since 1998, including net returns for 2005 through 2010 ranging from approximately 33 to 98 percent" | Same | [S4] |
| Fees on Medallion: management fee "at the annualized rate of 5% of net asset value"; profit share "ranges between 20% and 44%" | Same | [S4] |
| Why a fund owned by staff charges itself fees: it "has the effect of shifting income away from the largest owners of the firm, like me, to the rest of the employees" | FACT (Simons, 2008) | [S3 p.128] |
| The book's own headline: "Since 1988, Renaissance's flagship Medallion hedge fund has generated average annual returns of 66 percent, racking up trading profits of more than $100 billion (see Appendix 1 for how I arrive at these numbers)." | REPORT (the book, publisher's sample) | [B1] |
| The book's year-by-year table (its Appendix 1), as reproduced in an academic note, is in `out/medallion_reported.md` for 1988 to 2016. Plain average over those 29 years: 65.0% a year before fees, 39.0% after fees (my arithmetic, `book_table.py`). The note's own averages for 1988 to 2018: 66.07% and 39.20% | REPORT (book appendix via the paper) plus my arithmetic | [B2] |
| In that table the fund lost money after fees in 1 year of 29 (1989) and in no year before fees | Same | [B2] |
| The table's after-fee column is exactly (before-fee minus 5%) times (1 minus the profit share) in every year, so it is calculated, not separately reported | My arithmetic | `book_table.py` |
| **Two independent sources agree.** The firm told the Labor Department 71.88% a year before fees for January 1994 to December 2013; the book's table averages 71.16% over the same years | Cross-check, my arithmetic | [S5], [B2], `book_table.py` |
| They disagree on one thing: the firm said after-fee returns for 2005 to 2010 ranged "from approximately 33 to 98 percent"; the book's table shows 29.4% to 82.4% for those years. The table applies the top 44% profit share to everyone; the firm says the share varies from 20% to 44% by investor | Discrepancy, explained only in part | [S4], [B2] |
| Academic note on the book's figures: "$100 invested in Medallion would have grown to $398.7 million, representing a compound return of 63.3%" (1988 to 2018, before fees); "a beta of approximately -1.0"; "To date, there is no adequate rational market explanation for this performance." It adds that this "overstate[s] growth that could be achieved in the aggregate because there were times when the fund was not accepting new investments" | PAPER | [B2] |
| What was printed at the time: after fees, "annual returns of 35.6 percent" since March 1988 (November 2000); "From the end of 1989 through 2006, it returned 38.5 percent annualized, net of fees" (November 2007); "annualized returns of almost 80 percent a year, before fees" (November 2016) | REPORT | [B5], [B6], [B7] |
| Berlekamp, who ran it in 1990: "Returns to all investors in calendar 1990 exceeded 55%, net of all trading costs and steep performance fees"; for the rest of the decade "an annualized net rate of return to investors of about 30%" | STATEMENT | [B4] |
| Loose ends: one review of the book gives 69% before fees where the book says 66% [B11]; Bloomberg gives 85.9% for 2007 where the table has 73.42% after fees [B7]; Bloomberg in 2007 gives the profit share as 36% where the table has 44% [B6] | Discrepancies, unresolved | as cited |

The gap between about 72 to 77% before fees and about 40% after fees is the fee schedule above. Nobody outside the firm can buy either number.

#### Capacity: why outside money was returned

| Claim | Tag | Source |
|---|---|---|
| The strategy "cannot be executed efficiently if too much capital has been invested in such Funds. Therefore, the Medallion Funds have for a number of years imposed an aggregate limit on the amount of capital" | FACT that the firm told the Labor Department so | [S4] |
| "because of capacity constraints ... for a number of years the Funds have returned all or substantially all of their profits to investors" | Same | [S4] |
| "by 1993, RenTec management began to remove all outside investors" | FACT (Senate report, citing an interview with Brown) | [S1 p.33] |
| "we determined that the fund had grown too large, and we began to return capital to investors who were not employees of the firm. That process was completed in 2005" | FACT (Simons, sworn written testimony) | [S3 p.134] |
| Size of Medallion: about $8.9 billion on 30 June 2014 | FACT that the firm told the Labor Department so | [S6] |
| By 31 March 2009 "over 99%" of Medallion was firm and employee money | FACT | [S1 p.33] |

Rows from the press and the book:

| Claim | Tag | Source |
|---|---|---|
| "By 1993, after three dazzling years, Medallion had reached $270 million in assets and stopped taking new money." | REPORT (2000) | [B5] |
| "In 1993, Renaissance stopped accepting new money from outsiders"; a former investor "along with every other outsider, was finally booted from Medallion in 2005" | REPORT (2016) | [B7] |
| "In 2003, we used to have investors. Then we threw all the investors out at one point." | STATEMENT (Brown, 2013 talk) | [B8] |
| "Too much money destroys returns. Renaissance currently caps Medallion's assets between $9 billion and $10 billion, about twice what it was a decade ago. Profits get distributed every six months." | REPORT (2016) | [B7] |
| Fund size in the book's table: about $5.2 billion from 2004 to 2009, $10 billion from 2010 to 2013, $9.5 billion from 2014 to 2016 | REPORT (book appendix via the paper) | [B2] |
| "The size limit meant Medallion sometimes identified more market aberrations and phenomena than it could put to use. The discarded trading signals usually involved longer-term opportunities." | REPORT (book, via a reader's highlights) | [B9]† |
| Simons: "we bought out all the investors because there's a capacity to the fund"; it "can't manage an enormous amount of money because ... you are going to end up pushing the market around too much" | STATEMENT (2015 interviews) | [B12]†, [B13]† |

Plain reading: the edge is real but small in dollars. Past roughly $10 billion the firm's own trading would move prices enough to eat it, so they cap the fund and pay out the profits every year. That is the opposite of a strategy that scales.

#### Leverage (borrowed money)

| Claim | Tag | Source |
|---|---|---|
| An ordinary US brokerage account may borrow up to 2:1. The bank option accounts allowed "a leverage ratio of as much as 20:1" | FACT | [S1 p.2] |
| Actually used, 2005-2006: Deutsche Bank options averaged 11.7:1 (peak 15.9:1); Barclays options averaged 12.9:1 (peak 16.8:1). Counted as longs plus shorts over the fund's own money | FACT (the firm's 2012 letter to the tax authority, quoted in the Senate report) | [S1 pp.80-81] |
| "At its peak, with bank financing, RenTec's basket option securities portfolio reached an outstanding notional value of more than $50 billion." | FACT | [S1 p.81] |
| A bank's own description (2009): "maximum of 18X NAV in gross value of longs plus shorts, or a 9X9 long versus short portfolio"; in August 2007 "they were then running at 12x leverage and they delevered immediately" | FACT that a Deutsche Bank executive wrote this internally | [S2 Exhibit 26, pp.423-424] |
| Outside the options: "the Medallion Funds' equities positions generally equal 4 to 5 times its investor capital" | FACT that the firm told the Labor Department so (2012) | [S4] |
| Why borrow at all: "On an unlevered basis, our models would produce modest returns with very low volatility. Therefore, we can responsibly increase our leverage to produce stronger returns." | FACT (Brown, under oath) | [S2 p.58] |
| "the rate of return obtained by applying the recommendations to an unleveraged portfolio would be very small" | FACT (the firm's written statement to the Senate) | [S2 p.130] |
| The book: "Competitors generally had about seven dollars of financial instruments for each dollar of cash. By contrast, Medallion's options strategy allowed it to have $12.50 worth of financial instruments for every dollar of cash"; "In 2002, Medallion managed over $5 billion, but it controlled more than $60 billion of investment positions" | REPORT (book, via readers' highlights) | [B9]† |
| Bloomberg, on the stock-trading group: "leverage of four to five times its capital, according to documents filed with the U.S. Department of Labor" (this is [S4] above) | REPORT | [B7] |
| My arithmetic, mixing figures from different years, so a rough order of size only: about 72% a year before fees divided by about 12 times borrowed exposure is about 6% a year per dollar of positions actually held | SPECULATION | from [S5] and [S1 pp.80-81] |

#### Holding periods and trading volume

| Claim | Tag | Source |
|---|---|---|
| "RenTec estimated that the company conducted from 100,000 to 150,000 trades per day with each bank", which the Senate staff turned into 26 to 39 million trades a year | FACT | [S1 p.52] |
| Brown, asked about 30 million trades a year: "I do not know if it is 30 million or 35 million or 40 million. It is millions, many millions." | FACT (under oath) | [S2 p.74] |
| One option account "was found to have experienced 129 million orders in a year" (regulator's examination) | FACT | [S1 p.3] |
| Medallion, 1 January 2007 to 31 March 2009: 86.97% of positions closed within three months, 97.41% within six, 99.84% within twelve; 0.16% held over a year. The table starts at three months; subtracting its first row, 74.72% were closed within two months | FACT (table from a Renaissance chart) plus my subtraction | [S1 p.64] |
| "Many of those trading positions lasted minutes, and the overall composition of the securities basket changed on a second-to-second basis." | FACT that the Senate staff wrote this about the option accounts it reviewed (two hedge funds) | [S1 p.3] |
| The whole portfolio turned over "several times a year", and the firm "viewed the rate of change as critical to the success" of the strategy | FACT | [S1 p.64] |

Rows from the press and the book:

| Claim | Tag | Source |
|---|---|---|
| "Unlike Medallion, which turns over its holdings dozens of times each year, RIEF keeps its positions for months or longer." | REPORT (2007) | [B6] |
| "A source says positions are held anywhere from seconds to seasons." | REPORT (2016, unnamed source) | [B7] |
| Simons, 1999: "We do this all day long. We're always in and out and out and in. So we're dependent on activity to make money." | STATEMENT (quoted in a 2000 profile) | [B5] |
| The book, for about 2010: "Medallion still held thousands of long and short positions at any time, and its holding period ranged from one or two days to one or two weeks." Faster trades existed "but many of those were for hedging purposes or to gradually build its positions." | REPORT (book, via readers' highlights) | [B9]† |
| The book gives 150,000 to 300,000 trades a day, much of it one order cut into small pieces | REPORT (book, as read aloud on a podcast and paraphrased in a reader's notes) | [B10]† |
| The win rate: "Medallion was right on only about 50.75% of its trades", which "taken over millions of trades ... allowed the firm to make billions" (the paper's paraphrase of a remark by Robert Mercer reported in the book). It is a remark to a friend, not a measured statistic | REPORT (book via the paper) | [B2] |

Plain reading: a holdings list published once a quarter, 45 days late, describes a portfolio most of which no longer exists.

#### Data and methods described in public

| Claim | Tag | Source |
|---|---|---|
| The edge is tiny per trade: "The model developed by Renaissance for Medallion makes predictions that are profitable only slightly more often than not. Moreover, the predicted price movements can be easily overwhelmed by external events." | FACT (the firm's written statement to the Senate; I read the scanned page) | [S2 p.130] |
| Many small bets: "the model generates a large number of recommendations, so that by virtue of the mathematical principle known as the law of large numbers, the variability of the returns produced by the model is greatly reduced" | Same | [S2 p.130] |
| Data: "We collect all the publicly available data we can find that we believe might bear on the movement of the prices of tradable instruments: news stories, analysts' reports, energy reports, crop reports, weather reports, regulatory filings, accounting data, and, of course, quotes and trades from markets around the world." | Same | [S2 p.130] |
| Run by machine: "funds whose trading is determined by mathematical formulas designed to predict market behavior. Individual trades are generated by computers"; people "carefully monitor the trade execution process" | FACT (Simons, sworn written testimony) | [S3 p.133] |
| Balanced and contrarian: "we hold balanced portfolios in each country, i.e., portfolios very close to being equally long and short. Our trading models tend to buy stocks that are recently out of favor and sell those recently in favor." | Same | [S3 p.133] |
| It loses on individual bets all the time: in September 2008 Medallion "held long positions in many of the most troubled of the financial stocks, including Lehman Brothers and Washington Mutual. We of course lost money on those trades!" | Same | [S3 p.134] |
| Only liquid markets: "We operate in only highly liquid, publicly listed securities" | Same | [S3 p.133] |
| Method for stocks: "several different equity trading strategies primarily based on technical methods that produce a statistical forecast of future prices of individual securities" | FACT that the firm told the Labor Department so | [S4] |
| The Senate staff's label: "statistical arbitrage" | FACT | [S1 p.31] |
| Models can fail: in March 2000 "we had positions in Nasdaq stocks which our models thought were hedged by positions in NYSE stocks"; Brown offered to resign and was told "you now know never to put your full faith in a model" | FACT (Brown, under oath) | [S2 p.58] |
| People do override the machine in a crisis: "the models don't see the government intervention but we do ... So we have actually intervened and we do that from time to time" | FACT (Brown on a 2008 call, quoted by the Senate report) | [S1 pp.62-63] |
| Careful cost modelling: the firm's current regulatory brochure lists "forecast models, risk models, and cost models" and says profit depends on "the accuracy of the underlying forecast and cost models" | FACT per a research helper who opened the brochure; I could not re-open it myself, and it is dated after 2016 | [S9] |

What insiders have said in talks and interviews, and what the book and press add:

| Claim | Tag | Source |
|---|---|---|
| Thousands of weak signals, none good enough alone: "any one of these or any handful of these wouldn't be enough to overcome transaction costs, but if you combined lots and lots and lots of them together, then you can overcome transaction costs and you have something" | STATEMENT (Brown, 2013 talk) | [B8] |
| The one example ever disclosed: "when it's cloudy in Paris, the French market is less likely to go up than when it's sunny in Paris" | STATEMENT (Brown, 2013) | [B8] |
| Strong, obvious signals are gone: "if there were signals that made a lot of sense that were very strong, they would have long ago been traded out"; "It's all noise in finance" | STATEMENT (Brown, 2013) | [B8] |
| Signals wear out: "a system from 10 years ago ... gradually degrades with time, and that must be because other people are catching on" | STATEMENT (Brown, 2013) | [B8] |
| Scale of the search in 2013: "like 90 PhDs in math and physics, who just sit there looking for these signals all day long. We have 10,000 processors" | STATEMENT (Brown, 2013) | [B8] |
| The test a signal must pass: "We search through historical data looking for anomalous patterns that we would not expect to occur at random. Our scheme is to analyze data and markets to test for statistical significance and consistency over time" | STATEMENT (Simons, 2000) | [B5] |
| Costs: "If you don't get those details straight, the transaction costs will just eat you alive." | STATEMENT (Brown, 2023) | [B3] |
| Costs again: "They also pay close attention to the cost of trades and to how their own trading moves the markets." | REPORT (2016) | [B7] |
| The simplest tools, used carefully: "our most important statistical tool was simple regression with one target and one independent variable"; "we had 7 Phd's just cleaning data and organizing the databases" | STATEMENT by Nick Patterson (former staff) on a 2016 podcast, as transcribed by a listener; I checked the transcription exists, not the recording | [B14] |
| One system: "Medallion uses dozens of 'strategies' that run together as one system. The code powering the fund includes several million lines"; "in practice everybody can work on everything" | REPORT (2016) | [B7] |
| The book says the same: "Medallion would have a single, monolithic trading system. All staffers enjoyed full access to each line of the source code" | REPORT (book, via a reader's highlights) | [B9]† |
| Methods the book's introduction names: "hidden Markov models, kernel methods of machine learning, and stochastic differential equations" | REPORT (the book, publisher's sample) | [B1] |
| The machine decides: "We don't override the models." The article adds: "Only in cases of extreme volatility, or if the signals appear to be weakening, does the firm sometimes manually cut back." | STATEMENT and REPORT (2000) | [B5] |
| "We just don't interfere with our trading systems. Yes, of course there are a few occasions where something's going on in the world and so we'll cut back" | STATEMENT (Brown, 2023) | [B3] |
| August 2007, when many similar funds lost together: Brown wanted to hold, "But it was three against one. And so, we continued cutting back ... what we learned from that was to always make sure we have enough on reserve to just hang on." | STATEMENT (Brown, 2023) | [B3] |
| Data: "The real thing was to gather a tremendous amount of data -- and we had to get it by hand in the early days"; "We take in terabytes of data a day"; "In a certain sense, what we did was machine learning" | STATEMENT (Simons, 2015 interview) | [B12]† |
| "By 1997, though, more than half of the trading signals Simons's team was discovering were nonintuitive, or those they couldn't fully understand." | REPORT (book, via a reader's highlights) | [B9]† |

#### The inside fund and the outside funds

| Claim | Tag | Source |
|---|---|---|
| In 2014 the firm ran four fund families: Medallion, Renaissance Institutional Equities Fund (RIEF), Renaissance Institutional Futures Fund (RIFF), Renaissance Institutional Diversified Alpha (RIDA) | FACT | [S1 p.32] |
| Medallion "is almost entirely owned by Renaissance employees" | FACT (Simons) | [S3 p.128] |
| RIEF "is net long one dollar of U.S.-traded stocks for each dollar of equity in the fund and is designed to be a lower-volatility and higher-return substitute for an index fund" | FACT (Simons, sworn written testimony) | [S3 p.134] |
| The outside funds "are both lightly leveraged and charge fees roughly half of those charged by most hedge funds" | FACT (Simons) | [S3 p.128] |
| Medallion "is long and short equal amounts of equity"; the outside fund "is designed to be a dollar long" | FACT (Simons, oral) | [S3 p.178] |
| A bank's view in August 2009: the fund "open to outside investors (RIEF, a 175/75 S+P plus style) has badly underperformed S+P this year and AUM is down from $25 billion to less tha[n] $10 billion" | FACT that a Deutsche Bank executive wrote this internally; not a performance record | [S2 Exhibit 26, p.423] |
| The firm says it runs each fund family's models "on separate machines that do not interact with one another" | FACT per a research helper who opened the brochure; not re-opened by me; dated after 2016 | [S9] |

Rows from the press and interviews:

| Claim | Tag | Source |
|---|---|---|
| "In August 2005, Simons started Renaissance Institutional Equities Fund, or RIEF, which invests in U.S. stocks. Through Sept. 30 [2007], it has returned 12.8 percent annualized." Simons said at launch it "could theoretically manage as much as $100 billion"; it had $25.6 billion on 30 September 2007 | REPORT (2007) | [B6] |
| Why it was built: "suppose there was a vehicle that had S&P-like returns, but with significantly lower risk ... So, that was the genesis of the institutional funds." | STATEMENT (Brown, 2023) | [B3] |
| An earlier stock fund for outsiders (1999): "about 1,000 positions", "will turn over only one to three times per year", leverage "a modest 2- or 3-to-1" | REPORT (2000) | [B5] |
| The book on RIEF's early years: "In 2008, after RIEF dropped about 17 percent ... in 2009 ... RIEF lost over 6 percent and the S&P 500 soared 26.5 percent." | REPORT (book, via a reader's highlights) | [B9]† |
| The academic note's summary: the outside funds' returns "have been relatively mundane and in no way comparable to Medallion" | PAPER (helper's quote) | [B2]† |

Plain reading: the fund outsiders can buy is a different product: holds stocks for longer, is mostly long, borrows little. The fund with the famous record takes no outside money.

#### The tax dispute (for completeness)

| Claim | Tag | Source |
|---|---|---|
| The options produced "more than $35 billion in trading profits" for Renaissance; the Senate staff estimated "tax avoidance of more than $6 billion" | FACT (the estimate is the staff's, not a tax assessment) | [S1 pp.2, 5] |
| The firm's position: "We would have purchased these options regardless of their tax treatment." | FACT (Mark Silber, under oath) | [S2 p.27] |
| In September 2021 insiders agreed to pay as much as $7 billion to settle | REPORT (press accounts of a private letter; no public primary document found) | [S10] |

#### Unverified

Recalled, or seen only in a search-result snippet, with no opened source. Do not rely on these.

- UNVERIFIED: that the options let leverage reach about 20 times according to the book (one podcast reading only; the Senate report's 20:1 ceiling is verified above).
- UNVERIFIED: the book appendix's own stated source for its table (said to be fund annual reports and investors).
- UNVERIFIED: details of the newer outside fund RIDA (launch date, what it trades, risk target) and the outside funds' exact fee levels before 2017.
- UNVERIFIED: a line sometimes attributed to Peter Brown about trading as much as possible and gathering as much data as possible. It is not in the two Brown transcripts opened.
- UNVERIFIED: that the academic note [B2] was later published in a journal; only the December 2019 working-paper text was opened.
- Not found at all: a transcript of Robert Mercer's 2014 lifetime-award speech, a full transcript of Simons's 2010 MIT talk, lectures by Robert Frey, and any court-hosted document from the firm's trade-secret suit against two former employees.

### What a small account can and cannot copy (Part B, step 6)

| Ingredient | What the documents say | Can a small account with free daily data copy it? | What to do instead |
|---|---|---|---|
| Honest accounting of costs | The firm names cost models next to forecast models [S9]; it trades tens of millions of times a year, so a tiny cost error would sink it | **Yes.** This is the cheapest thing to copy | Put a cost on every trade in every test, show it doubled, and drop any rule whose edge is smaller than the cost (this repository's rulebook already does) |
| Many small independent bets | "a large number of recommendations ... law of large numbers" [S2 p.130]; no single signal "would be enough to overcome transaction costs" [B8] | **Partly.** A small account can spread over a few dozen positions and a handful of unrelated rules, not thousands | Prefer several weak, unrelated rules to one strong-looking one; never size one idea to matter alone |
| Testing against luck | Their own statement: right "only slightly more often than not" and "easily overwhelmed by external events" [S2 p.130]. Their signal test: "statistical significance and consistency over time" [B5]. An edge that small cannot be seen without very careful testing | **Yes.** Two periods, slid-in-time luck runs, counting the tests: all free | Keep the rulebook's discipline. Expect most ideas to fail, as the earlier searches here found |
| No faith in a single model | "never to put your full faith in a model" [S2 p.58] | **Yes** | Cap what any one rule can lose |
| Staying in liquid markets | "only highly liquid, publicly listed securities" [S3 p.133] | **Yes** | Trade large, liquid stocks and funds only |
| Speed | Positions that "lasted minutes"; 100,000 to 150,000 trades a day per bank [S1 pp.3, 52] | **No.** Free data is one bar a day, and orders reach the market seconds to minutes later | Do not look for patterns that live for less than a day. Rules that trade at most every few days are the realistic ones |
| Data | "all the publicly available data we can find", every quote and trade worldwide, cleaned by a large staff [S2 p.130] | **No.** Free data is adjusted daily bars for living companies (this session could not even price dead companies) | Assume any pattern visible in free daily bars has been seen by people with better data: "if there were signals that made a lot of sense that were very strong, they would have long ago been traded out" [B8] |
| Borrowed money | 12 to 20 times capital in bank-owned accounts, with the loss limited to the premium [S1 pp.2, 80-81] | **No.** A retail account gets 2:1 on stocks, pays interest on it, and is liquidated on a bad week | Treat their headline returns as what a small edge looks like AFTER 12 times borrowing, not as a target |
| Staff and time | About 300 people, over 90 doctorates, "a thousand man-years" [S2 pp.71-72, S1 p.31] | **No** | Borrow the method, not the ambition |
| Simple tools used carefully | A former researcher: the most important tool was "simple regression with one target and one independent variable", and seven PhDs did nothing but clean data [B14] | **Yes, in spirit.** Nothing here needs exotic mathematics | Spend the effort on clean data and honest tests, not on complicated models |
| Their fund itself | Closed to outsiders since 2005 [S3 p.134] | **No** | The fund outsiders can buy (RIEF) is by the founder's own description a substitute for an index fund |

**What this implies for realistic expectations.** The reported record (about 65% a year before fees and 39% after, 1988 to 2016, one losing year, per the book's table) is the output of the whole machine, not of a stock-picking idea. The firm's own sworn description is of a tiny edge per trade that pays only because it is repeated tens of millions of times a year with borrowed money of 12 times capital or more; "on an unlevered basis, our models would produce modest returns". A small account has none of those multipliers. Its edge per trade, if it finds one, is no larger than theirs; it can make perhaps a few hundred trades a year, not tens of millions; and it cannot borrow 12 times. So the realistic target is not a Renaissance-like return. It is: lose less to costs and to self-deception than most people do, and keep the few weak, honest edges that survive testing. Copying the firm's quarterly holdings list is the one thing its public record gives little reason to expect anything from, and this session could not test it.

## Frozen rules

**None.** No rule was tested, so no rule is frozen and there is nothing to code in Pine Script.

`run_locked.sh FROM TO` exists and needs no edits: it reads `out/scoreboard.json` from a completed run on data to 2016, takes the rules whose verdict is PASS (at most three, largest |t| first), and runs exactly those on the date range given. Today it refuses ("REFUSED: out/scoreboard.json does not exist"), which is the correct behaviour: an untested rule must not use up the locked years. If a later run produces no PASS it prints "NOTHING TO OPEN".

A note for whoever does run it: a copy rule cannot be a chart-symbol rule in Pine Script. It is a list of tickers that changes four times a year (mid-February, mid-May, mid-August, mid-November). In Pine it would be a BUY on the chart symbol from the first close after a deadline when the symbol is on that quarter's list (typed in by hand as dated inputs) and a SELL at the first close after the next deadline when it is not.

## How it could be wrong

1. **The central question has no answer here.** Anyone reading "not run" as "does not work" would be wrong. Published studies (see the table further down) report that copying a few concentrated stock pickers, or managers' largest positions, did beat the market in past decades; this session neither confirms nor refutes them.
2. **The pipeline has only been proven on made-up data.** The parser for the older typed tables (1999 to 2012) is written from the known layout and checked against the filing's own stated total, but real filings are messier than my two samples. Expect rejected filings on first contact; the run reports every one, and a high rejection rate for a manager would bias that manager's history.
3. **The manager list is hindsight and the coverage rule may make the early years unmeasurable.** List A was written in 2026 by someone who knows who became famous; List B only partly offsets that. And free prices do not include dead companies (the plumbing check shows a 2008 failure coming back unpriced), so 1999 to 2003, when many List B holdings later died, may fail the 90% coverage bar. If so the honest result will be "cannot be measured with free prices", not a number.

Smaller points: Bill Miller's and Alliance's holdings are only available inside their parents' combined reports (diluted); amendments and holdings that managers were allowed to file confidentially are ignored; part B quotes the firm's own statements, which are sworn but self-interested, and the return figures are the firm's representations, not audited numbers.

## How to rerun

    cd "research_notes/Hedge fund filings"
    ./run_all.sh                                  # self-tests, census, then holdings, Renaissance description, 43 tests, tables
    EDGAR_UA="Your Name your@address" ./run_all.sh   # if the archive asks you to declare yourself, as it did here
    python3 plumbing_check.py                     # optional end-to-end check on made-up holdings
    ./run_locked.sh 20170101 20231231             # coordinator only; refuses unless a rule passed on data to 2016

The regulator asks automated clients to identify themselves with a name and contact. This session was not allowed to send personal details and a generic name was refused from this network, so the download has to be run by someone who can declare themselves, or from a network the archive accepts. Everything after the download is automatic. Outputs: `out/census.md`, `out/parse_report.json`, `out/rentech.md`, `out/scoreboard.md`, `out/coverage.md` (share of every rule's holdings that could be priced, by quarter).

Data never enters git (`data/` is ignored). No request asked for anything dated after 2016-12-31; the price fetcher discards the part of the response that carries the latest quote before anything is written to disk.

## What published studies say about copying disclosed holdings

These are other people's results, not mine, quoted from the papers' public abstracts by a research helper (†: not re-opened by me). They are context for whoever runs Part A, not evidence from this session.

| Study | Finding, in the abstract's words | Link |
|---|---|---|
| Frank, Poterba, Shackelford and Shoven, "Copycat Funds" (2004) | For high-expense mutual funds in the 1990s, "after expenses copycat funds earned statistically indistinguishable, and possibly higher, returns" | https://ideas.repec.org/a/ucp/jlawec/y2004v47i2p515-41.html † |
| Martin and Puthenpurackal, on copying Berkshire Hathaway, 1976-2006 (2008) | A portfolio that copies the investments "at the beginning of the following month after they are publicly disclosed also earns significantly positive abnormal returns of 10.75% over the S&P 500 Index" | https://www.valuewalk.com/imitation-sincerest-form-flattery-warren-buffett-berkshire-hathaway/ † |
| Cohen, Polk and Silli (later Anton, Cohen and Polk), "Best Ideas" | Managers' highest-conviction positions "outperform the market, as well as the other stocks in those managers' portfolios, by approximately 2.8 to 4.5 percent per year" | https://personal.lse.ac.uk/polk/research/BestIdeas.pdf † |
| Griffin and Xu, "How Smart Are the Smart Guys?" (2009) | From quarterly holdings, "hedge funds are better than mutual funds at stock picking by only 1.32% per year on a value-weighted basis, and this result is insignificant on an equal-weighted basis" | https://ideas.repec.org/a/oup/rfinst/v22y2009i7p2331-2370.html † |
| Agarwal, Jiang, Tang and Yang, on holdings that funds were allowed to keep confidential (2013) | "Confidential holdings exhibit superior performance up to twelve months." (That is, the positions left OUT of the public report did better) | https://ideas.repec.org/a/bla/jfinan/v68y2013i2p739-783.html † |
| Aragon, Hertzel and Shi, "Why Do Hedge Funds Avoid Disclosure?" (2013) | "confidential positions earn positive and significant abnormal returns over the post-filing confidential period" | https://ideas.repec.org/a/cup/jfinqa/v48y2013i05p1499-1518_00.html † |

Plain reading: the studies that found something found it for a few concentrated stock pickers and for managers' largest positions (rules R1 and R4 here), in earlier decades and mostly before costs; for hedge funds as a group the advantage was small; and the best positions were often the ones kept out of the public report. None of them is about a quant firm, and none uses the 90% coverage rule of this study.

## Sources

Opened and checked by me unless noted. Quotes from the two hearings were checked against the text versions and, for the written statements, against the scanned pages; the page numbers for spoken testimony are as located in the PDF by a research helper.

- [S1] US Senate Permanent Subcommittee on Investigations, staff report, "Abuse of Structured Financial Products: Misusing Basket Options to Avoid Taxes and Leverage Limits", 22 July 2014 (copy updated 30 September 2014). Page numbers are the report's printed pages. https://www.hsgac.senate.gov/wp-content/uploads/imo/media/doc/REPORT-Abuse%20of%20Structured%20Financial%20Products%20(Basket%20Options)%20(7-22-14,%20updated%209-30-14).pdf
- [S2] Hearing record of the same title, S. Hrg. 113-422, 22 July 2014, including the joint written statement of Renaissance's witnesses (p.130 on) and bank exhibits. https://www.govinfo.gov/content/pkg/CHRG-113shrg89882/pdf/CHRG-113shrg89882.pdf
- [S3] "Hedge Funds and the Financial Market", hearing before the House Committee on Oversight and Government Reform, 13 November 2008, Serial No. 110-210, with James Simons's written statement (pp.131-137). https://www.govinfo.gov/content/pkg/CHRG-110hhrg56582/pdf/CHRG-110hhrg56582.pdf
- [S4] US Department of Labor, proposed exemption for Renaissance Technologies (application D-11655), Federal Register vol. 77, p.3038, 20 January 2012. https://www.govinfo.gov/content/pkg/FR-2012-01-20/html/2012-932.htm
- [S5] US Department of Labor, proposed amendment (D-11730), Federal Register vol. 79, p.47674, 14 August 2014. https://www.govinfo.gov/content/pkg/FR-2014-08-14/html/2014-19212.htm
- [S6] US Department of Labor, grant of amendment (exemption 2014-09), Federal Register vol. 79, p.66409, 7 November 2014. https://www.govinfo.gov/content/pkg/FR-2014-11-07/html/2014-26432.htm
- [S7] US Department of Labor, proposed exemption involving the Medallion Fund (D-10022), Federal Register vol. 60, p.49014, 21 September 1995. https://www.govinfo.gov/content/pkg/FR-1995-09-21/html/95-23464.htm
- [S8] The regulator's filing-list service for Renaissance Technologies LLC (ID 1037389) and the other 39 managers, via `census.py`. https://data.sec.gov/submissions/CIK0001037389.json
- [S9] Renaissance Technologies LLC, Form ADV Part 2A brochure dated 30 March 2026. Opened by a research helper, not re-opened by me (the link returned an error when I tried). https://files.adviserinfo.sec.gov/IAPD/Content/Common/crd_iapd_Brochure.aspx?BRCHR_VRSN_ID=1033088
- [S10] Press accounts of the September 2021 tax settlement, opened by a research helper: Reuters via CNBC, 3 September 2021, https://www.cnbc.com/2021/09/03/renaissance-executives-agree-to-pay-7-billion-to-settle-tax-dispute.html

Book, press, interviews and papers (B1 to B8 and B11 opened and checked by me; † = opened by a research helper only):

- [B1] Gregory Zuckerman, *The Man Who Solved the Market* (2019), publisher's sample (front matter, timeline, introduction). https://cdn.penguin.co.uk/dam-assets/books/9780241309735/9780241309735-sample.pdf
- [B2] Bradford Cornell, "Medallion Fund: The Ultimate Counterexample?", working paper, 2 December 2019 (reproduces the book's Appendix 1 as its Table 1). https://www.cornell-capital.com/uploads/papers/medallion-fund.pdf
- [B3] Peter Brown interviewed by Raj Mahajan, Goldman Sachs "Exchanges: Great Investors", recorded 27 July 2023, official transcript. https://www.goldmansachs.com/pdfs/insights/podcasts/episodes/09-11-2023-peter-brown-f/transcript.pdf
- [B4] Elwyn Berlekamp, "Financial Engineering", his own University of California, Berkeley page. https://math.berkeley.edu/~berlek/research_interests/finance.html
- [B5] Hal Lux, "The Secret World of Jim Simons", Institutional Investor, 1 November 2000. https://www.institutionalinvestor.com/article/2btfwtg2jyu7f6oj3i6f4/home/the-secret-world-of-jim-simons
- [B6] Richard Teitelbaum, "Simons at Renaissance Cracks Code, Doubling Assets", Bloomberg, 27 November 2007 (copy on a Stanford course archive). https://web.stanford.edu/class/archive/cs/cs224n/cs224n.1114/renaissance.html
- [B7] Katherine Burton, "Inside a Moneymaking Machine Like No Other", Bloomberg Markets, November 2016 (syndicated full text, Business Day, 5 December 2016). https://www.businessday.co.za/bd/companies/financial-services/2016-12-05-inside-the-worlds-greatest-money-making-machine/
- [B8] Peter Brown and Robert Mercer, remarks at the workshop "Twenty Years of Bitext", October 2013, transcript by Matt Post (archived copy). https://gwern.net/doc/psychology/linguistics/bilingual/2013-10-brown-20yearsofbitext.html
- [B9]† Readers' public Kindle highlights of the book on Goodreads (verbatim excerpts, no page numbers), for example https://www.goodreads.com/notes/46025922-the-man-who-solved-the-market/88044824-alok-kejriwal and https://www.goodreads.com/notes/46025922-the-man-who-solved-the-market/13424516-zubair-habib
- [B10]† Acquired podcast, "Renaissance Technologies", transcript, 18 March 2024 (reads book passages aloud), https://www.acquired.fm/episodes/renaissance-technologies ; and Novel Investor's notes on the book, https://novelinvestor.com/notes/the-man-who-solved-the-market-by-gregory-zuckerman/
- [B11] CFA Institute, Enterprising Investor, review of the book, 2020. https://rpc.cfainstitute.org/blogs/enterprising-investor/2020/book-review-the-man-who-solved-the-market (A second review, by Barry Ritholtz, October 2019, repeats the book's figures: https://ritholtz.com/2019/10/bbrg-how-jim-simons-built-the-best-hedge-fund-ever)
- [B12]† James Simons interviewed by Chris Anderson, TED2015, official transcript. https://www.ted.com/talks/jim_simons_a_rare_interview_with_the_mathematician_who_cracked_wall_street/transcript
- [B13]† James Simons, Numberphile interview (2015), transcript marked "not verbatim" by its host. https://hedgefundalpha.com/strategies/jim-simons-numberphile/
- [B14] A listener's transcription of Nick Patterson on the "Talking Machines" podcast (episode of 29 February 2016). https://news.ycombinator.com/item?id=19065226

One disclosure about the lock: the paper [B2] prints the book's table through 2018. While checking it, two rows of the fund's own reported returns for years after 2016 appeared on my screen. They are a private fund's results, not market prices; they are not in `book_table.py`, not in any table here, and nothing in this write-up reasons from them. No stock, ETF, index or futures price after 2016-12-31 was requested or seen.
