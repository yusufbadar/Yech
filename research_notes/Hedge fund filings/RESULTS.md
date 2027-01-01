**BLOCKED: the regulator's document archive (www.sec.gov, where the 13F holdings tables live) refused every request from this environment, so no holdings could be downloaded and NOT ONE of the 43 planned copy-the-funds tests was run. Nothing below is filled in from memory. The price source worked. Part B (Renaissance) is done from documents that could be opened.**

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

Filings dated up to 2016-12-31, for quarters ending 1998-12-31 to 2016-09-30 (72 quarters).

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
- SPECULATION (mine): if the banks were the legal owners, those positions may not have been in Renaissance's own quarterly reports at all, in which case the reports would mostly show the slower outside-investor funds. No document I opened says how the option positions were treated in the quarterly reports, so this is a question for the data, not a finding.
- FACT: one snapshot of what such a bank-held book looked like (Barclays' own analysis, June 2010): 4,124 names held long worth $9,898 million and 2,935 names sold short worth $10,274 million; 7,059 names and $20,172 million in total, in 19 countries, 79.5% of the value in the United States [S2 Exhibit 58, p.708]. (My arithmetic: about $2.9 million per name.)

### What is publicly known (Part B, step 5)

Tags. **FACT** = stated in a government, regulatory or sworn document that I opened and checked myself (where it is the firm's own representation to a regulator, that is said). **REPORT** = a book or journalist reporting what insiders said. **SPECULATION** = inference, marked as mine. Sources [S1] etc. are listed at the end.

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

#### Returns before and after fees

| Claim | Tag | Source |
|---|---|---|
| Before fees: "average annual returns (before management fees and performance allocations) of 76.91% over the past twenty years" | FACT that the firm told the Labor Department so (published January 2012). Not audited in the notice | [S4] |
| Before fees: "71.88% over the twenty year period from January 1994 to December 2013"; 71.80% for January 1994 to June 2014 | Same | [S5], [S6] |
| After fees: "a net average return in excess of 40 percent per annum since 1998, including net returns for 2005 through 2010 ranging from approximately 33 to 98 percent" | Same | [S4] |
| Fees on Medallion: management fee "at the annualized rate of 5% of net asset value"; profit share "ranges between 20% and 44%" | Same | [S4] |
| Why a fund owned by staff charges itself fees: it "has the effect of shifting income away from the largest owners of the firm, like me, to the rest of the employees" | FACT (Simons, 2008) | [S3 p.128] |
| The 2019 book's figures, as quoted by a reviewer: "From 1988 to 2018, Medallion returned 66.1% annually before fees. Net of fees, the gains were 39.1%." Fees: "5 and 44" | REPORT (the book, seen through a review; I could not open the book itself) | [S11] |
| A second review of the same book gives "69% gross return (39% after fees ...)" for 1988 through 2018. The two reviews disagree on the before-fee figure and I could not open the book to settle it | REPORT | [S12] |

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

Plain reading: the fund outsiders can buy is a different product: holds stocks for longer, is mostly long, borrows little. The fund with the famous record takes no outside money.

#### The tax dispute (for completeness)

| Claim | Tag | Source |
|---|---|---|
| The options produced "more than $35 billion in trading profits" for Renaissance; the Senate staff estimated "tax avoidance of more than $6 billion" | FACT (the estimate is the staff's, not a tax assessment) | [S1 pp.2, 5] |
| The firm's position: "We would have purchased these options regardless of their tax treatment." | FACT (Mark Silber, under oath) | [S2 p.27] |
| In September 2021 insiders agreed to pay as much as $7 billion to settle | REPORT (press accounts of a private letter; no public primary document found) | [S10] |

#### Unverified

Things I recall or that a helper recalled but that no opened source supports. Do not rely on them.

- UNVERIFIED: Robert Mercer's remark that the firm is right about 50.75% of the time. Attributed to the 2019 book; I saw it only as reader highlights in search results, not in a source I opened. (The firm's own sworn wording, "profitable only slightly more often than not", is the verified version of the same idea.)
- UNVERIFIED: that the book gives Medallion's typical holding period as one to two days and its leverage as about 12.5 times. (The Senate report's verified figures are above.)
- UNVERIFIED: the fee history (profit share raised from 20% to 36% and then 44%, and in which years) and a fund-size cap of about $5 billion raised later to about $10 billion. (Verified: 5% and 20% to 44% as of 2012, and a size of $8.9 billion in mid-2014.)
- UNVERIFIED: the early history usually told from the book: Monemetrics (1978), Leonard Baum, the 1989-1990 redesign toward short-term trading under Elwyn Berlekamp, Henry Laufer, Sandor Straus collecting and cleaning price data, Brown and Mercer arriving from IBM's speech-recognition group in 1993.
- UNVERIFIED: descriptions by former staff in interviews and lectures (for example Nick Patterson on heavy data cleaning and simple methods such as regression; hidden Markov models; one combined model rather than many separate ones). I believe these exist but opened none of them.
- UNVERIFIED: that RIEF started in 2005 with a stated capacity of up to $100 billion. (Verified: it existed by 2008, is long-only in design, and a bank wrote in 2009 that its assets had fallen from $25 billion to under $10 billion.)
- UNVERIFIED: the academic paper by Bradford Cornell on Medallion's record; not opened.

### What a small account can and cannot copy (Part B, step 6)

| Ingredient | What the documents say | Can a small account with free daily data copy it? | What to do instead |
|---|---|---|---|
| Honest accounting of costs | The firm names cost models next to forecast models [S9]; it trades tens of millions of times a year, so a tiny cost error would sink it | **Yes.** This is the cheapest thing to copy | Put a cost on every trade in every test, show it doubled, and drop any rule whose edge is smaller than the cost (this repository's rulebook already does) |
| Many small independent bets | "a large number of recommendations ... law of large numbers" [S2 p.130] | **Partly.** A small account can spread over a few dozen positions and a handful of unrelated rules, not thousands | Prefer several weak, unrelated rules to one strong-looking one; never size one idea to matter alone |
| Testing against luck | Their own statement: right "only slightly more often than not" and "easily overwhelmed by external events" [S2 p.130]. An edge that small cannot be seen without very careful testing | **Yes.** Two periods, slid-in-time luck runs, counting the tests: all free | Keep the rulebook's discipline. Expect most ideas to fail, as the earlier searches here found |
| No faith in a single model | "never to put your full faith in a model" [S2 p.58] | **Yes** | Cap what any one rule can lose |
| Staying in liquid markets | "only highly liquid, publicly listed securities" [S3 p.133] | **Yes** | Trade large, liquid stocks and funds only |
| Speed | Positions that "lasted minutes"; 100,000 to 150,000 trades a day per bank [S1 pp.3, 52] | **No.** Free data is one bar a day, and orders reach the market seconds to minutes later | Do not look for patterns that live for less than a day. Rules that trade at most every few days are the realistic ones |
| Data | "all the publicly available data we can find", every quote and trade worldwide, cleaned by a large staff [S2 p.130] | **No.** Free data is adjusted daily bars for living companies (this session could not even price dead companies) | Assume any pattern visible in free daily bars has been seen by people with better data |
| Borrowed money | 12 to 20 times capital in bank-owned accounts, with the loss limited to the premium [S1 pp.2, 80-81] | **No.** A retail account gets 2:1 on stocks, pays interest on it, and is liquidated on a bad week | Treat their headline returns as what a small edge looks like AFTER 12 times borrowing, not as a target |
| Staff and time | About 300 people, over 90 doctorates, "a thousand man-years" [S2 pp.71-72, S1 p.31] | **No** | Borrow the method, not the ambition |
| Their fund itself | Closed to outsiders since 2005 [S3 p.134] | **No** | The fund outsiders can buy (RIEF) is by the founder's own description a substitute for an index fund |

**What this implies for realistic expectations.** The firm's own sworn description is of a tiny edge per trade that pays only because it is repeated tens of millions of times a year with borrowed money of 12 times capital or more; "on an unlevered basis, our models would produce modest returns". A small account has none of those multipliers. Its edge per trade, if it finds one, is no larger than theirs; it can make perhaps a few hundred trades a year, not tens of millions; and it cannot borrow 12 times. So the realistic target is not a Renaissance-like return. It is: lose less to costs and to self-deception than most people do, and keep the few weak, honest edges that survive testing. Copying the firm's quarterly holdings list is the one thing its public record gives little reason to expect anything from, and this session could not test it.

## Frozen rules

**None.** No rule was tested, so no rule is frozen and there is nothing to code in Pine Script.

`run_locked.sh FROM TO` exists and needs no edits: it reads `out/scoreboard.json` from a completed run on data to 2016, takes the rules whose verdict is PASS (at most three, largest |t| first), and runs exactly those on the date range given. Today it refuses ("REFUSED: out/scoreboard.json does not exist"), which is the correct behaviour: an untested rule must not use up the locked years. If a later run produces no PASS it prints "NOTHING TO OPEN".

A note for whoever does run it: a copy rule cannot be a chart-symbol rule in Pine Script. It is a list of tickers that changes four times a year (mid-February, mid-May, mid-August, mid-November). In Pine it would be a BUY on the chart symbol from the first close after a deadline when the symbol is on that quarter's list (typed in by hand as dated inputs) and a SELL at the first close after the next deadline when it is not.

## How it could be wrong

1. **The central question has no answer here.** Anyone reading "not run" as "does not work" would be wrong. Published studies (see the note below) report that some copy rules did beat the market in past decades before costs; this session neither confirms nor refutes them.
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

## What published studies say about copying 13F holdings

Not opened in this session, so nothing is quoted. From memory only, and therefore UNVERIFIED: academic papers since the early 2000s have studied "copycat" portfolios built from these filings, and the general finding I recall is a small advantage before costs for the largest positions of concentrated stock pickers and little for diversified or fast-trading managers. That recollection is the reason for the expectation written in `PLAN.md` and is not evidence.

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
- [S11] Barry Ritholtz, "How Jim Simons Built the Best Hedge Fund Ever" (Bloomberg Opinion column, republished on the author's site), October 2019, reviewing Gregory Zuckerman, *The Man Who Solved the Market* (Portfolio/Penguin, 2019). https://ritholtz.com/2019/10/bbrg-how-jim-simons-built-the-best-hedge-fund-ever
- [S12] CFA Institute, Enterprising Investor, book review of *The Man Who Solved the Market*, 2020. https://rpc.cfainstitute.org/blogs/enterprising-investor/2020/book-review-the-man-who-solved-the-market
