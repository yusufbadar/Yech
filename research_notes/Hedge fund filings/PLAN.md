# PLAN: does copying published fund holdings work? (written before any test)

Written 2026-12-31, before any holdings were downloaded and before any return was computed.
Everything below is fixed. Later additions go at the bottom with a date, before they are run.

## 0. What is being asked, in plain words

Hedge funds do not publish trades. Large US managers publish a list of their US stock holdings four times a year
(Form 13F), up to 45 days after the quarter ends. The question: if a small account simply buys what famous managers
reported, on the day the report becomes public, does it beat just holding the market?

A second question: what does the public record say about Renaissance Technologies, and what part of it can a small
account copy?

## 1. Data and the three splits

- Holdings: Form 13F-HR from the regulator's free public filing system (EDGAR). Electronic 13F filings exist from about 1999.
  Only filings with a filing date on or before 2016-12-31 are ever requested.
- Prices: the repository's method (Yahoo public chart endpoint, dividend-adjusted close), with `YQ_END=20161231`.
  My own fetcher additionally asks the server for nothing after 2016-12-31 and throws away the response header block
  (it carries the latest quote, which is locked).
- Discovery period: rebalances from the first available quarter to the one whose holding period ends before 2007-01-01.
- Confirmation period: rebalances whose holding period falls in 2007-01-01 to 2016-12-31.
- Locked: everything after 2016-12-31. Never fetched, never looked up.

## 2. The manager list (fixed now, before any test)

Hindsight warning, stated up front: List A below is "managers famous today". They are famous today largely BECAUSE
their past picks did well, so a good result on List A proves little. List B is the counterweight: managers who were
famous in 2000, whatever happened to them afterwards. Every result is reported for A, for B and for A+B separately.
A manager enters a quarter only if its filing for that quarter exists and was public on the trade date; a manager
that stops filing simply drops out (it is not removed from earlier quarters).

Each name is resolved to a regulator ID (CIK) by code, and the resolved filer name is printed so a mismatch is visible.
If a name cannot be resolved or has no 13F filings, that is reported; it is not silently swapped.

### List A: 30 managers well known today

Long-term stock pickers (17)

| # | Manager | Why it is on the list |
|---|---|---|
| 1 | Berkshire Hathaway | Warren Buffett; the most copied portfolio there is |
| 2 | Baupost Group | Seth Klarman; value investor, widely followed |
| 3 | Ruane, Cunniff & Goldfarb | Sequoia Fund; concentrated long-term holder |
| 4 | Southeastern Asset Management | Longleaf funds (Mason Hawkins); concentrated value |
| 5 | Davis Selected Advisers | Davis family; long-term financials-heavy picker |
| 6 | Dodge & Cox | Large, old, low-turnover stock picker |
| 7 | Tweedy, Browne | Classic Graham-style value shop |
| 8 | Fairholme Capital Management | Bruce Berkowitz; very concentrated |
| 9 | Markel | Tom Gayner; insurer run Berkshire-style |
| 10 | Greenlight Capital | David Einhorn; value long/short |
| 11 | Appaloosa Management | David Tepper |
| 12 | Lone Pine Capital | Steve Mandel; "Tiger cub" |
| 13 | Viking Global Investors | Andreas Halvorsen; "Tiger cub" |
| 14 | Tiger Global Management | Chase Coleman; "Tiger cub" |
| 15 | Maverick Capital | Lee Ainslie; "Tiger cub" |
| 16 | Paulson & Co | John Paulson; famous for the 2007 housing trade |
| 17 | Soros Fund Management | George Soros (also famous in 2000) |

Activists (7)

| # | Manager | Why |
|---|---|---|
| 18 | Icahn (Carl C. Icahn / Icahn Capital) | Best-known activist |
| 19 | Pershing Square Capital Management | Bill Ackman |
| 20 | Third Point | Dan Loeb |
| 21 | ValueAct Capital | Board-seat activist |
| 22 | Trian Fund Management | Nelson Peltz |
| 23 | Elliott Management | Paul Singer |
| 24 | JANA Partners | Barry Rosenstein |

Large quant firms (6)

| # | Manager | Why |
|---|---|---|
| 25 | Renaissance Technologies | The subject of Part B |
| 26 | D. E. Shaw & Co | Early statistical-arbitrage firm |
| 27 | Two Sigma Investments | Large quant firm |
| 28 | AQR Capital Management | Large factor-based quant firm |
| 29 | Citadel Advisors | Large multi-strategy firm with heavy quant trading |
| 30 | Bridgewater Associates | Largest hedge fund; macro, systematic |

### List B: 10 managers famous in 2000, whatever happened later

| # | Manager | Why it was famous in 2000 (and, for the record, what followed) |
|---|---|---|
| B1 | Tiger Management | Julian Robertson; one of the two biggest hedge funds of the 1990s (returned outside money in 2000) |
| B2 | Janus Capital | The star growth-fund house of 1998-2000 (hit hard by the tech crash) |
| B3 | Legg Mason Funds Management / Legg Mason Capital Management | Bill Miller, then on a long streak of beating the S&P 500 (large losses in 2008) |
| B4 | Alliance Capital Management | Giant growth manager of the late 1990s |
| B5 | Munder Capital Management | Munder NetNet, the best-known internet fund of 1999 |
| B6 | Firsthand Capital Management | Kevin Landis; technology-fund star |
| B7 | Oak Associates | James Oelschlager; concentrated technology picker, top of the 1990s tables |
| B8 | Marsico Capital Management | Tom Marsico; star growth manager |
| B9 | Van Wagoner Capital Management | Best US fund of 1999 (later collapsed) |
| B10 | Amerindo Investment Advisors | Alberto Vilar; internet-stock star (later shut down) |

Reserve names, used in this order ONLY if a List B name has no 13F filings at all: Pilgrim Baxter & Associates, Strong Capital Management.

Known limit of this list: it was written from memory in 2026 by someone who knows who became famous. List B reduces
that problem but does not remove it (it is itself a memory of who was famous in 2000).

## 3. What counts as a holding

- Original 13F-HR filings only (amendments are ignored; this is a simplification and is noted in results).
- Ordinary share lines only: rows marked as options (put/call) or as principal amount (bonds) are dropped.
  Rows whose issuer or class text marks them as funds, notes, debentures, warrants, preferred or units are dropped
  with a fixed keyword list in the code.
- A manager's weight in a stock = its reported value divided by the total of its kept rows.
- A parsed filing is accepted only if the sum of parsed values is within 5% of the total the filing itself reports.
  Rejected filings are counted and listed.

## 4. Trade timing (nothing from the future)

- Filing deadline for quarter Q = 45 days after quarter end; if that day is a weekend or holiday, the next business day.
- Trade date = the first market close AFTER the deadline day. Bought at that close, held to the next trade date.
- On a trade date, a manager is included only with a filing for quarter Q whose filing date is on or before the deadline day.
  Late filers are left out of that quarter.
- Peek test: every portfolio is rebuilt with all filings after the trade date deleted; any difference fails the rule.

## 5. The five rules (settings fixed now)

| Rule | Exact definition | Neighbours shown |
|---|---|---|
| R1 TOP10 | Each manager's 10 largest positions, equal weight within the manager, managers equally weighted | 5, 20 |
| R2 NEW | Positions of at least 1% of a manager's portfolio that were absent from its previous quarter's filing; equal weight | 0.5%, 2% |
| R3 CONSENSUS | Count, for each stock, the managers holding it at 1% of their portfolio or more; hold the 20 stocks with the highest count (ties: larger summed weight), equal weight | 10, 30 |
| R4 BEST IDEA | Each manager's single largest position, equal weight | none |
| R5 AVOID SOLD | The basket of positions a manager held at 1% or more last quarter and no longer reports. The claim tested is that this basket does WORSE than the comparison basket | 0.5%, 2% |

Quarters where a rule has fewer than 5 names are skipped and counted.

## 6. Comparisons (like with like)

- SPY with dividends, bought and sold on the same trade dates.
- "All 13F-held large stocks, held equally" (EW500): the 500 share lines with the largest total reported value across
  all 40 managers in that quarter, equal weight, same trade dates, same pricing rules, same coverage accounting.
  This is the main comparison, because it suffers from the same missing-price problem as the rules.
- One number per quarter: (rule return) minus (comparison return). t-value = mean / (standard deviation / sqrt(quarters)).

## 7. The missing-price trap: how coverage is counted

Free price sources drop companies that went bankrupt or were bought out. The losers are over-represented among the
missing. So:

- Each share line is matched to a price series through its 9-character security ID (CUSIP), using a free public
  mapping service that needs no key. A match is accepted only if the price series exists on the trade date AND the
  share price implied by the filing (value / shares at quarter end, adjusted for later splits) is within 20% of the
  price series at quarter end. This guards against a dead company's ticker now belonging to a different company.
- Coverage for a rule in a quarter = priced weight / total weight. It is printed for every rule and quarter.
- A quarter is reportable only if coverage is at least 90%. A rule's result for a period is reported only if at least
  80% of the quarters in that period are reportable. Otherwise the verdict for that rule and period is
  "cannot be measured with free prices", and that is the result.
- Sensitivity, always shown next to the main figure: missing names assumed to lose 50% in every quarter they are held
  (a hard lower bound), and missing names assumed to lose 50% over a year (15.9% per quarter).
- A price series that ends before the next trade date: the position is valued at its last close and held as cash
  (shown separately, and also re-run as a 50% loss).

## 8. Costs, lateness, luck

- Cost 0.05% per side on the turnover at each rebalance; also shown at 0.10%.
- One bar late: the same rule traded one market day later.
- Luck check 1 (slid in time): each rule re-run with every manager's filings moved 8, 12, 16, 20 and 24 quarters later
  (the portfolio a manager held 2 to 6 years earlier). If stale holdings do as well as fresh ones, the filing carries no timely information.
- Luck check 2 (random baskets): 1,000 baskets of the same number of names drawn at random from EW500 each quarter;
  the rule's result is reported as a percentile of that distribution.

## 9. Renaissance

Description from its own filings, per quarter: number of share lines, total reported value, turnover (share of this
quarter's lines absent last quarter, and one minus the overlap of weights), concentration (weight of the 10 largest,
effective number of positions), typical position (median weight and median dollar value).

Tests (expectation written now: nothing, because the firm's known trading horizon is far shorter than a quarter):

| Test | Definition |
|---|---|
| RT1 | All Renaissance positions of at least 0.5% of its portfolio, equal weight, against EW500 |
| RT2 | Its 10 largest positions, against EW500 |
| RT3 | Its NEW positions of at least 0.5%, against EW500 |
| RT4 | Positions where its share count rose by half or more, minus positions where it fell by half or more |

## 10. Pass mark and test count

Tests planned: 5 rules at their main setting plus 8 neighbour settings = 13, on 3 manager lists (A, B, A+B) = 39;
plus 4 Renaissance tests = 43 in total. One-bar-late, double-cost and sensitivity re-runs are robustness views of the
same 43, not new ideas.

A rule passes only if ALL hold:
1. Coverage rule of section 7 met in both periods.
2. Return minus EW500 has the same sign in discovery and confirmation, and |t| is at least 1.5 in each.
3. |t| at least 3.0 over the whole history (43 tests: between "a handful" and "about a hundred" in the rulebook's scale).
4. Still the same sign after costs, one bar late, and with missing names losing 50% over a year.
5. Better than all 5 slid-in-time runs and above the 95th percentile of random baskets.
6. Holds on List B as well as List A in sign (a rule that works only on the names famous today is hindsight).
7. Peek-test mismatches: zero.

Expectation written now: published work on "clone" portfolios reports small gains before costs for concentrated
stock pickers and none for quant firms; with honest coverage accounting I expect at most a weak result and quite
possibly "cannot be measured with free prices" for the early years.

## 11. If a source is blocked

Per the brief: if the filings source or the price source cannot be reached from this environment, the first line of
`RESULTS.md` says so, no figure is filled from memory, Part B is written from sources that can be cited, and the
pipeline is handed in runnable so the coordinator can run it where the source is open.

## 12. Part B method

Every claim about Renaissance is tagged FACT (primary document: filing, Senate report, court or agency document),
REPORT (journalism or a book describing what insiders said) or SPECULATION, with its source. Anything remembered but
not found in a source that could be opened is tagged "unverified". No fund performance after 2016 is discussed
beyond the long-run averages the cited sources publish as a single figure.

## Additions (each written before it was run)

### 2026-12-31, before any holdings or prices for single stocks were downloaded: manager name resolution

The regulator's name lookup lists only current entity names, so four names needed a second lookup (full-text search
restricted to 13F-HR filings). Nothing about returns was known when these were fixed; see `managers.py`.

- B02 Janus: filed under regulator ID 812295 (Janus Capital Corp, later Janus Capital Management LLC).
- B03 Legg Mason (Bill Miller): his units filed only notices pointing to the parent's combined report, so the parent
  Legg Mason, Inc. (704051) is used. It is diluted by the parent's other units, more so after 2005.
- B04 Alliance Capital: likewise reported through its parent AXA (898427, 888002) until its own reports start with
  the quarter ending 2010-12-31. Diluted by other AXA units.
- A14 Tiger Global and A29 Citadel: lookup words widened ("tiger global management", "citadel") so the right filers are found.
- All ten List B names have 13F filings, so the reserve names are not used.
- Where one manager has several filers for the same quarter, the report with the largest total is used (not the sum),
  to avoid counting the same holdings twice.

### 2026-12-31, before any holdings were downloaded: details the plan left open

- Identity check of section 7: the price source shows old prices already divided by every later split, including
  splits after 2016 that this study is not allowed to see. So a match is also accepted when the price is off from the
  filing's implied price by a whole split factor (2, 3, 4, 5, 7, 10, 20 or the reverse-split equivalents) within 10%,
  provided the ratio is steady across the quarters the security was held (median deviation of the log ratio at most 0.15
  when there are three or more quarters). Returns are unaffected by such a constant factor.
- Cost is charged on the change between one quarter's target weights and the next (drift within the quarter is ignored).
- The final filing quarter (ending 2016-09-30) is traded in mid-November 2016; its holding period would end in
  February 2017, which is locked, so it is not evaluated. The last evaluated holding period ends in November 2016.
- RT4 share counts are adjusted for splits visible up to 2016 between the two quarter ends.
- A rule and period count as "measurable" only with at least 8 reportable quarters as well as the 80% share.
- `run_locked.sh` runs only rules whose verdict on data to 2016 is PASS (at most three, largest |t| first) and refuses
  to run otherwise, so that untested rules cannot use up the locked years.

### 2026-12-31: the filings archive is blocked from this environment

The regulator's filing-list and name-lookup services answered; its document archive (where the holdings tables live)
refused every request from this network with "Undeclared Automated Tool", with a generic client name, on three tries
spread over about an hour. Per section 11 no holdings test was run. No manager list, rule, setting or pass mark was
changed after this point.
