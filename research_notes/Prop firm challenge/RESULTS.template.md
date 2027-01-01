**What could not be run or read: two firms' sites (Apex Trader Funding, Take Profit Trader) refuse automated reading, and so
do Lucid's price pages and Tradeify's help centre. Their facts come from web search summaries of their own pages, were not
read directly, and are labelled "not verified". The other eleven firms' rules were read on the firms' own pages. Every
probability and dollar figure in the odds sections comes from the simulator in this folder and can be rerun with
`bash run_all.sh`.**

# Prop firm challenge: the firms compared, and the real odds

Read dates for firm facts: 2026-12-31 (search summaries) and 2027-01-01 (the pages themselves), UTC. Simulator run: 2027-01-01. Fixed random seed, so a rerun gives the same tables.

## Verdict

1. **No. For someone without a proven edge, a challenge is not a good bet.** With no edge and ordinary trade sizes the
   simulator passes about one challenge in four before trading costs ({{v:pass_r10_e0_notime}} at the {{v:n_notime}} plans
   with no time limit) and about one in ten once each trade carries a small cost ({{v:pass_r10_cost_notime}}). In that
   second, realistic case the expected result after fees is a loss at all {{v:n_plans}} plans (median {{v:ev_cost_r10_med}} per attempt).
2. **The only way the no-edge sums turn positive is to bet the whole loss limit on one or two trades.** That is a coin
   flip that the fee pays for: only {{v:anypay_r100_e0}} of such attempts end with any payout at all, the average result
   once trades carry a small cost is about nothing (median {{v:ev_cost_best_med}} per attempt), and the terms of at least some firms let them refuse to pay for it.
3. **There is no single "best, cheapest, fastest" firm, and no strategy always makes money.** The cheapest, the fastest
   and the most forgiving plans are three different lists (below); what actually decides the outcome is whether the
   trader has a real edge, and a small real edge (each trade making on average 0.10 of what it risks) turns the same
   challenges clearly positive (median {{v:ev_e10_r10_med}} per attempt).

How sure: the barrier arithmetic is certain (the simulator matches the known formulas, see Part B). The firm-by-firm
dollar figures are less sure: they depend on prices that change often, on a simplified model of each firm's rules
(every simplification is listed in `rules.json`), on two firms whose pages could not be read, and on the assumption
that a firm pays every payout its written rules allow.

The repository's own Nasdaq rule, fed in at the smallest size (1 MNQ) with the figures documented in `HOW_TO_USE.md`,
passes {{v:nq_full_pass}} of challenges at the plans with no time limit, takes about {{v:nq_full_days}} trading days to do
it, and is worth {{v:nq_full_ev}} per attempt (median {{v:nq_full_ev_med}}, positive at {{v:nq_full_pos}} of {{v:n_plans}} plans). With half that edge it is worth {{v:nq_half_ev}}. That is the best case in
this report, and it rests on a backtest edge that has lagged simply holding since January 2024. Several firms also
forbid automated trading (see the "Automated trading" column of the scoreboard).

## Scoreboard

One row per plan, cheapest first. "No edge" means trades that win and lose equally often, by the same amount.
"No edge after costs" means each trade loses on average 0.05 of what it risks (for example $10 of commissions and
slippage on a trade that risks $200). Each trade risks one tenth of the loss limit, two trades a day. Expected value
= average payouts over 12 months of a funded account, minus every fee, per challenge bought.

{{T:T0_scoreboard}}

How to read it: the third and fourth columns are what a trader with no edge should expect. The pass rates the firms themselves
publish mostly fall between those two columns (see "Firms' own figures" below). The sixth column is negative on every row.

Frozen rules: none. This topic tests no trading rule and gives no BUY, SELL or STAY OUT signal, so there is no
`run_locked` script. No price data was used at all; the locked years were never touched.

## Words used

- **Challenge (evaluation)**: a paid practice account. Reach the profit target without touching the loss limit and the
  firm gives you a "funded" account. All amounts here are for the 50K size.
- **Loss limit (maximum loss, drawdown)**: the account is closed when the balance falls this far. *Static*: the limit
  never moves. *End-of-day trailing*: it moves up behind the highest end-of-day balance. *Intraday trailing*: it moves up
  behind the highest balance seen at any moment, including profit on trades that are still open.
- **Funded account**: at every firm here this is still a simulated account at first. The firm pays you a share of the
  simulated profit. Your real money at risk is the fees.
- **Risk unit**: the amount risked on one trade. "Average trade +0.10" means each trade makes, on average, 10% of what
  it risks. "Risk 0.10" means each trade risks 10% of the loss limit ($200 when the limit is $2,000).
- **Edge**: a positive average trade after costs. "No edge" is a coin flip.
- **MNQ**: the small Nasdaq futures contract. One is taken as $56,000 of exposure, the figure in `HOW_TO_USE.md`.

---

# Part A. The firms

13 firms, 26 plans looked up, 21 plans simulated. The facts were gathered twice: first from web search summaries
(2026-12-31), then by reading the firms' own pages (2027-01-01) wherever the site allowed it. The address and quote
for every single field are in the `sources/verify_group*.md` files; the earlier search-summary values are in
`sources/digest_group*.md`.

{{FIRMS}}

## The three rankings

They are three different orders. No plan is first in all three.

{{T:T11_rankings}}

Notes on the rankings:

- **Cost.** The list price is what one attempt costs. The next two columns are what a no-edge trader pays on average
  before holding a funded account, and before seeing a first payout, counting failed attempts and monthly renewals.
  Monthly-billed plans look cheap on the price list and are not: slow, careful trading means paying the fee again and again.
  Most firms were showing a discount code or a sale price on the day their pages were read, so list prices overstate
  the fee; the discounted prices seen are in the cost table above and in `out/T3b_fee_variants.md`.
- **Time.** The minimum is what the rules allow, not what happens. The last column is the simulated average for accounts
  that do get paid.
- **Forgiveness.** Measured, not judged: the chance that a no-edge trader passes. Plans with a 30 or 60 day limit come
  last at small trade sizes because there is not enough time; the two right-hand columns show them at larger sizes.
  A static (never moving) limit is the most forgiving type there is (see the barrier table in Part B), but the only static
  plans found cost far more or had unknown funded rules, so none is in the ranking.

## Regulatory actions and payout disputes

**Everything in this section is reported, not proven, unless it says "court" or "regulator".** Items marked
*(read)* were opened and read on 2027-01-01, with the wording recorded in
[sources/verify_regulatory.md](sources/verify_regulatory.md). The rest is what the search tool reported each address as
saying. The full list with every address is [sources/raw_regulatory_and_disputes.md](sources/raw_regulatory_and_disputes.md).

General background:

- **No regulator licenses or supervises challenge firms.** No CFTC, NFA or SEC statement about futures evaluations was found.
  The one large US case against a challenge firm (CFTC v. Traders Global / My Forex Funds, a forex firm, 2023) was
  dismissed with prejudice in an order signed on 13 May 2025, and the court approved sanctions against the CFTC for its
  own conduct *(read)*. No court ruled on whether selling challenges is lawful.
  [Finance Magnates, 2023](https://www.financemagnates.com/forex/310-million-prop-trading-fraud-regulators-freeze-assets-of-my-forex-funds/),
  [Finance Magnates, dismissal](https://www.financemagnates.com/forex/my-forex-funds-parent-defeats-cftc-in-court-as-judge-imposes-sanctions/),
  [Today's General Counsel](https://todaysgeneralcounsel.com/proprietary-trading-lawsuit-dismissal-left-regulatory-questions-unresolved/).
- **European regulators have warned the public** *(read; regulator pages)*. Italy's Consob (press release of 8 July 2024)
  warned about "exercises that simulate an online trading activity in a kind of finance video game" run by "companies
  calling themselves proprietary firms". Belgium's FSMA "warns the public against the risks associated with the
  activities of so-called prop trading firms" and says they "do not hold any authorization".
  [Consob](https://www.consob.it/en/web/consob-and-its-activities/w/press-release-of-28-july-2024),
  [FSMA](https://www.fsma.be/en/warnings/fsma-warns-consumers-against-shadow-investment-game).
- **The platform can disappear under the firm** *(read, except the FundingTicks closure and the 12 July date)*. ProjectX
  was reported to end service to other prop firms on 28 February 2026 and become exclusive to Topstep; NinjaTrader cut
  off Alpha Futures (12 July 2026); futures firms FundingTicks and FundedSeat closed in 2026.
  [Finance Magnates: ProjectX](https://www.financemagnates.com/forex/prop-firms-report-futures-prop-tech-provider-projectx-to-end-its-third-party-service-offering),
  [Finance Magnates: NinjaTrader and Alpha](https://www.financemagnates.com/forex/ninjatrader-and-alpha-futures-breakup-turns-bitter-exposing-a-big-industry-risk/),
  [Finance Magnates: FundedSeat](https://www.financemagnates.com/forex/futures-prop-firm-fundedseat-closes-due-to-limitations-from-big-trading-platforms/).
- **Comparison sites are paid** *(read)*. The largest one, Prop Firm Match, was accused in October 2026 of triggering its
  own affiliate links on internal clicks; it said "This should not have happened" and almost a dozen firms cut ties. [Finance Magnates](https://www.financemagnates.com/forex/prop-firm-match-faces-affiliate-tracking-allegations-topstep-apex-tradeify-and-goat-funded-cut-ties/).

Per firm (news reports and court filings first; user reviews are individual complaints and are marked):

| Firm | What is reported | Kind of source | Address |
|---|---|---|---|
| Apex Trader Funding | 2024: payout delays; some traders asked for video recordings of two trading days before being paid | news (read) | https://www.financemagnates.com/forex/this-prop-firm-requires-recording-your-trades-for-2-days-otherwise-you-wont-get-paid/ |
| Apex Trader Funding | Three federal lawsuits filed 2024 to 2026; one (Lawton, filed 24 July 2026) alleges the marketing lines "No Payout Denials" and "Simple Rules" did not match how payouts were decided. Allegations in filings, no court finding | third-party trackers describing court filings | https://propfirmbriefing.com/apex-trader-funding-lawsuit/ ; https://propdatalab.com/prop-firm-lawsuits-tracker/ |
| Apex Trader Funding | May 2025: reported ban of a large number of profitable traders with payouts withheld | blogs and user reports | https://www.imantrading.org/firmfaq/apex-trader-funding-problems |
| Topstep | Lawsuit by a self-represented trader (filed April 2026) alleging an unregistered commodity pool and rule changes to block payouts; Topstep moved to compel arbitration; no finding | forum and third-party pages describing a court filing | https://settlementinsight.com/topstep-lawsuit ; https://www.helloweekends.com/news/court-stays-discovery-in-mccrudden-v-topstep-pending-arbitration-ruling |
| Topstep | Repeated platform outages in late 2025; some traders said accounts were lost because of them | news (read) | https://www.financemagnates.com/forex/topstep-faces-prop-traders-wrath-due-to-repeated-outages-ceo-sets-january-deadline-for-a-fix/ |
| Topstep | Told "some users" their personal information may have been leaked in a cyberattack; its support said Topstep's own systems were not breached | news (read) | https://www.financemagnates.com/forex/topstep-users-names-and-social-security-numbers-exposed/ |
| Alpha Futures | After NinjaTrader cut it off (July 2026) it closed its Premium plan and voided pending payouts on that plan, causing a backlash; NinjaTrader alleged unpaid bills, which Alpha disputes; later reports on the payouts conflict | news (read) and third-party pages | https://www.financemagnates.com/forex/ninjatrader-and-alpha-futures-breakup-turns-bitter-exposing-a-big-industry-risk/ ; https://propfundhub.com/news/n460 |
| Tradeify | December 2026: cut the number of funded accounts a person may run at once to one in 51 countries while its pricing page still showed five; a later report says raised to 3 | news (read) and a blog | https://financemagnates.com/forex/buy-ten-trade-one-tradeify-slashes-funded-account-limits-across-51-countries |
| My Funded Futures | Individual traders allege large payouts ($40,000, $63,000) refused for "coordinated" trading | user reports and one blog | https://joinprop.com/prop-news/myfundedfutures-under-fire-after-trader-alleges-40000-payout-blocked-without-proof/ |
| Take Profit Trader | A "Sustainable Trading Policy" since mid-2026 is said to let it restrict traders it sees as too aggressive without naming a broken rule | blog | https://propfirmgrades.com/reviews/take-profit-trader |
| Bulenox | Its agreement is said to reserve a discretionary power to deny payouts that meet the published rules | blog | https://bestprops.com/prop-firms/bulenox/ |
| Elite Trader Funding | Removed from Prop Firm Match (April 2025) after a dispute over reviews and affiliate tracking | the comparison site's own account | https://propfirmmatch.com/unlisted-prop-firms/elite-trader-funding |
| Earn2Trade, TradeDay, Lucid, FundedNext Futures, Top One Futures | No lawsuit, regulator action or news report of a payout dispute found; individual complaints of denied payouts exist in user reviews for each | user reports only | see the notes file |

Do not rely on three items that circulate on vendor blogs and could not be confirmed anywhere official: a "2026 CFTC
consultation" on challenge fees, "SEC actions of 15 August 2026", and an "NFA Notice I-26-12".

### Firms' own figures

The firms' published pass rates and payout totals are marketing: unaudited, chosen by the firm, and sometimes
contradicted by the firm's other pages (section E above). They are still worth reading next to the simulator:

{{T:T13_claims}}

The published pass rates per challenge (9% to 20% at five of the six firms with a figure; one of the five, Take Profit
Trader's, is third-party and unverified) fall between what the simulator gives a
trader with no edge after costs (about 10%) and a trader with no edge and no costs (about 25%) at ordinary sizes.
That is what you would see if the typical customer had little or no edge. TradeDay's 36% is the exception and cannot
be explained by the simulator without an edge.

The shares of funded traders who ever get paid are published by four firms (18% to 39%). The simulated shares in the
last two columns are for a trader who takes every payout the moment it is allowed and never breaks a conduct rule. They
range widely because they depend on how soon each firm allows a first small payout; for a trader who keeps a cushion
first they are much lower (section 4d).

---

# Part B. The odds

## How the simulator works

`propsim.py` plays a challenge, then the funded account, trade by trade, one hundred thousand times per table cell
(twenty thousand for the break-even search). Each plan's rules are parameters in `rules.json`: target, loss limit and how
it trails, daily limit, best-day rule, minimum days, time limit, fees, and the payout rules (split, waiting days,
winning days, buffer, minimum, cap, number of payouts).

The simulated trader:

- risks a fixed share of the loss limit on every trade, two trades a day (one and five were also tried);
- wins or loses one risk unit (a version with wins twice the size of losses gives the same picture);
- never risks more than the room left to the loss limit, the daily limit, or the best-day rule;
- once funded, asks for the largest payout allowed as soon as it is allowed, under whichever of three cushion policies
  pays most (keep nothing extra, half the loss limit, or the whole loss limit in the account); payouts are counted for 12 months (252 trading days);
- when a challenge fails, pays the reset fee (or buys a new challenge where there is no reset) and tries again.

These choices favour the trader. Real traders do worse than this robot, not better.

The simulator is checked against five things with known answers before any table is made (`validate.py`; the run stops
if a check fails):

{{T:validation}}

## 4a. No edge: it is a barrier problem

With no edge, a challenge is a race between two barriers: the profit target (T) above and the loss limit (L) below.
For a limit that never moves, the chance of reaching the target first is exactly L / (T + L). With the common
$3,000 target and $2,000 limit that is 40%, whatever the trade size. A trailing limit follows you up, so the room below
you never grows, and the chance drops to about 25%.

{{T:T1_barrier}}

What the table shows:

- The static column matches the formula at every trade size.
- Intraday trailing matches its own formula (24.5%) until the bets get so large that a single trade decides the outcome.
- End-of-day trailing sits between the two: the limit only looks once a day, so bigger or more frequent trades slip
  past it. That is why the pass chance rises with trade size. It is the first sign that these rules reward big bets.

The same for three illustrative rule sets (target $3,000, limit $2,000, fee $100 a month, $100 reset, $100 activation,
90% split: labelled TYPICAL, they are not any firm's rules), with the money added. "Cost per funded account" is the
expected fees per pass: every failed attempt and monthly renewal on the way, plus the activation fee.

{{T:T2_noedge_typical}}

Two things stand out. At small trade sizes (risk 0.05) a no-edge trader takes most of a year to pass and the monthly fee
eats everything. At large sizes the expected value turns positive **even with no edge**, and the next section explains why
that is not the good news it looks like.

The same for each firm's real rules and list prices:

{{T:T3_noedge_firms}}

Counting the plans:

{{T:T12_headcount}}

With no edge after costs, **no plan** has a positive expected value at ordinary trade sizes.

## 6. The trap in those numbers: betting big is a coin flip the fee pays for

Why can a no-edge trader have a positive expected value at all? Because the deal is lopsided. If the funded account
loses, the firm absorbs the loss and the trader loses only the fee. If it wins, the trader is paid. That is a lottery
ticket, and with big enough bets the ticket is worth slightly more than some firms charge for it. The row for risk 1.00
(the whole loss limit on each trade) shows what that ticket looks like:

{{T:T9_bet_big}}

Read the column "Chance that one attempt ends with any payout at all": {{v:anypay_r100_e0}} across the firm plans with no
edge. So more than nine attempts in ten lose the fee, and the positive average comes from the rare one that pays.
After a small cost drag most of these averages are close to zero or negative. And this is the behaviour the firms' small
print is written against. Topstep's Prohibited Conduct list ends with anything it decides "at its sole discretion ... is
not a viable strategy, or is not responsible trading", with "delay or denial of a Payout request" among the penalties (read directly); an Apex legacy
compliance page calls a maximum-size trade to clear the drawdown a "windfall" strategy that can forfeit the payout
([sources/raw_conduct_rules.md](sources/raw_conduct_rules.md)). The simulator assumes every payout the written rules
allow is paid. For a bet-big strategy that assumption is the weakest link.

So there are two honest readings of "passing without an edge": at ordinary sizes you lose the fees slowly; at huge sizes
you buy a fairly priced lottery ticket that the seller may decline to honour. Neither is a way to make money.

## 4b. With a small real edge

The same tables for a trader whose average trade really is +0.05, +0.10 or +0.20 risk units. The three TYPICAL sets and
two firm plans are shown here; all 24 rule sets are in `out/T4_edge_firms.md`.

{{T:T4_edge_firms|TYPICAL;Topstep;Tradeify Select 50K, Flex}}

An edge changes everything, and quickly: at +0.10 most challenges are passed and the funded account pays several
thousand dollars a year. The catch is knowing that you have one. Telling a real +0.10 from luck takes hundreds of trades:

{{T:T14_sample_size}}

A few good weeks prove nothing. A challenge passed by luck leads to a funded account that is then lost (section 4d).

## 4c. The trade size that passes most often is not the one that pays most

{{T:T5_risk_choice|TYPICAL;Topstep;Tradeify Select 50K, Flex;Apex}}

(All rule sets: `out/T5_risk_choice.md`.)

- **With no edge**, the size that passes most often under a trailing limit is a large one (0.33 to 1.00), and the
  best-paying pair uses a large size in the challenge too: it is the lottery ticket again.
- **With an edge**, the size that passes most often is the smallest (0.05), except where a time limit forces bigger
  bets (Apex): small bets let the edge work and keep the account away from the limit. But the size that earns most is
  not the size that survives best. Passing slowly costs monthly fees, and in the funded account the best-paying size
  (0.10 or more in most rows) leaves only a minority of accounts alive after a year at edges of +0.05 and +0.10.
- They differ because passing is about **not hitting the limit**, while money is about **how much is won before the
  account is lost or capped**, and the firm, not the trader, pays for the blow-up.

## 4d. How long a funded account lasts, and what it pays

{{T:T6_funded_survival|TYPICAL end-of-day;Topstep;Tradeify Growth;Apex}}

(All rule sets: `out/T6_funded_survival.md`.)

The left-hand columns are for a cautious trader who keeps the whole loss limit as a cushion before withdrawing (the
policy under which accounts live longest). The four right-hand columns are for a trader who takes every payout the
moment it is allowed (more accounts get paid something, fewer survive).

With no edge, most funded accounts are gone within three months and almost all within a year, and under the cautious
policy the median total payout is zero. With a real +0.10 edge and small trades about half survive six months. Notice
the column "Closed by the payout limit": at plans such as Apex (6 payouts) and Tradeify's Growth Gauntlet (5 payouts)
even a winning account is closed by the firm's own cap, which puts a ceiling on what the challenge can ever be worth.

## 4e. The edge needed to break even on fees

The smallest average trade at which the expected value per attempt reaches zero.

{{T:T7_breakeven}}

At ordinary sizes (risk 0.10) the break-even is between about zero and +0.09 at every plan except Apex (+0.20): fees are not the main
obstacle, having any edge at all is. At small sizes (0.05) monthly-fee plans need a real edge just to cover renewals,
and some plans cannot be completed at that size at all ("above +0.50"): either a time limit runs out, or two
trades a day of that size cannot reach the plan's minimum for a "winning day". The negative numbers in the first column are the
lottery ticket again: with all-in bets a trader can lose a little on every trade and still come out even on average.

## 5. The repository's Nasdaq rule under each firm's rules

What was fed in, and how rough it is: the only inputs are the figures printed in `HOW_TO_USE.md` (no trade list, no
prices). The "In and out only" version (never holds overnight, so it is the only one prop rules allow) is 1,340 trades in
15 years, +10% a year, 59% winners, worst drop 13%. `nq_approx.py` builds a trade generator that reproduces those
four numbers:

{{T:nq_calibration}}

So the rule's edge, as documented, is about {{v:nq_edge}} of an average loss per trade, with roughly one trade every
three days. Best position size per plan (of 1, 2, 3, 5, 10 MNQ), for the documented edge, for half of it, and for the
"Stay long + day trade" version that no firm here would allow because it holds overnight:

{{T:T10_nq_summary}}

(Every size: `out/T10_nq_B.md`, `out/T10_nq_B_half.md`, `out/T10_nq_A.md`.)

What this says:

- The smallest size is best almost everywhere. Larger sizes hit the loss limit: at 1 MNQ the rule's documented worst
  drop of 13% is about {{v:nq_dd_usd}}, which is {{v:nq_dd_x}} times a $2,000 limit.
- At 1 MNQ it passes {{v:nq_full_pass}} of the time where there is no time limit, which is far below the "edge" tables
  above because the rule trades rarely and its losses are large next to the limit. It takes {{v:nq_full_days}} trading
  days, about three months, so monthly-fee plans cost several renewals.
- Expected value per attempt is {{v:nq_full_ev}} (positive at {{v:nq_full_pos}} of {{v:n_plans}} plans). With half the
  edge: {{v:nq_half_ev}} (positive at {{v:nq_half_pos}}). Plans with 30 or 60 day limits suit it badly: it trades too rarely to get there in time.
- Take this as a ceiling, not a forecast. The generator has the backtest's full edge, independent trades, and no bad
  years; the real rule has been behind simply holding since January 2024. And automated trading is forbidden at Alpha Futures and
  Top One, needs written permission at Elite Trader Funding (all three read directly), and is reported as forbidden at
  Take Profit Trader and on Apex funded accounts (search summaries). Tradeify allows a trader's own bot only if it is
  used at no other firm.

## 6 (continued). Streaks

Independent simulated trades understate losing streaks. The streaky version switches between a good and a bad regime
(win rate 10 points above or below its average, 20 trades per regime on average) with the same long-run average.

{{T:T8_streaky|TYPICAL;Topstep}}

(All rule sets: `out/T8_streaky.md`.)

With a real edge, streaks cut the pass chance by about ten points and shorten the funded account's life markedly:
a strategy with an edge fails more challenges than the tidy tables say. With no edge, streaks slightly *raise* the pass
chance, for the same reason big bets do: they make outcomes wilder, and a challenge rewards wildness. That does not
make the gamble better; it means a lucky streak passes challenges, which is how people come to believe they have an edge.

---

## How it could be wrong

The three weakest points, worst first:

1. **The firm facts are one day's reading of pages that change often, and two firms could not be read at all.**
   Apex Trader Funding and Take Profit Trader refuse automated reading, so their rows rest on search summaries; the
   Apex 50K price ($890 list, from one summary of a selector page) is the weakest number here and drives Apex's last
   place on cost. Lucid's prices are search summaries too. Where the pages were read, 36 of about 770 checked fields
   turned out different from the summaries, which is a fair guess at the error rate left in the unread ones. Each plan's
   rules are also simplified to fit one simulator; every simplification is written next to the plan in `rules.json`.
   A wrong rule changes that firm's rows; it does not change the barrier arithmetic or the verdict.
2. **The simulated trader is a tidy robot and the firm always pays.** Fixed-size wins and losses, no tilt, perfect
   payout timing, every payout honoured, 12 months only. Real results are worse on the first four counts. The "cost"
   of 0.05 per trade is a scenario, not a measurement of anyone's commissions. Positive expected values at large bet
   sizes depend entirely on the firm paying a strategy its terms let it refuse.
3. **The Nasdaq rule was approximated from four summary numbers.** No real trade list was used, the generator cannot
   reproduce real losing runs or gaps, and it carries the full backtest edge forward. The half-edge column is a guess at
   "worse", not an estimate. The funded-account results for it would move a lot with the real trade list.

## Rerun

```bash
bash run_all.sh
```

Needs `python3` with `numpy`. No network and no data files. About eight minutes on four cores. It runs `validate.py`
(stops on any failed check), `nq_approx.py`, `tables.py` (all tables into `out/`, every cell also in
`out/all_cells.csv`) and `build_results.py` (writes this file from `RESULTS.template.md` and `out/`).

Files: `PLAN.md` (written first, with dated changes), `propsim.py` (simulator), `rules.json` (each plan's rules, with the
assumptions made where a fact was missing), `FIRMS.md` (comparison with addresses), `sources/` (per-field addresses and
the raw notes).

## Sources

Firm pages were read directly on 2027-01-01 UTC, except where marked "search summary" (read as the search tool's
summary on 2026-12-31, because the site refuses automated reading). The main pages per firm are listed here; every
individual field has its own address and quote in the `sources/verify_group*.md` files.

Firms' own pages:

- Topstep: https://help.topstep.com/en/articles/14289835-topstep-pricing-and-payment-questions ; https://www.topstep.com/risk-disclosure ; https://help.topstep.com/en/articles/10296582-prohibited-conduct ; https://help.topstep.com/en/articles/15520357-topstep-labs
- Apex Trader Funding (search summary): https://apextraderfunding.com/ ; https://apextraderfunding.com/help-center/billing/evaluation-plan-fees-and-access-explained/ ; https://apextraderfunding.com/help-center/performance-accounts-pa/legacy-performance-account-pa-compliance/
- My Funded Futures: https://myfundedfutures.com/ ; https://myfundedfutures.com/how-it-works ; https://help.myfundedfutures.com/en/articles/13134709-rapid-plan-50k-a-comprehensive-look ; https://help.myfundedfutures.com/en/articles/14290805-builder-plan-50k-a-comprehensive-guide ; https://myfundedfutures.com/plans/builder
- Take Profit Trader (search summary): https://takeprofittraderhelp.zendesk.com/hc/en-us/articles/40866422052125-Intraday-Plan-Overview-Specifications ; https://takeprofittraderhelp.zendesk.com/hc/en-us/articles/40866438043037-EOD-Plan-Overview-Specifications
- Tradeify: https://tradeify.co/ ; https://tradeify.co/select-plan ; https://tradeify.co/plan-select-v2 ; https://tradeify.co/plan-growth-gauntlet-v1 ; https://tradeify.co/funded-trader-agreement ; (search summary) https://help.tradeify.co/en/articles/14369021-tradeify-pricing-reference
- Bulenox: https://bulenox.com/accounts-pricing ; https://bulenox.com/faq ; https://bulenox.com/help-center/qualification ; https://bulenox.com/help-center/master
- Earn2Trade: https://www.earn2trade.com/gauntlet-mini ; https://www.earn2trade.com/trader-career-path
- Elite Trader Funding: https://elitetraderfunding.app/1-step-evaluation ; https://elitetraderfunding.app/help/how-the-1-step-plan-works ; https://elitetraderfunding.app/help/how-do-payouts-work ; https://elitetraderfunding.app/payouts
- TradeDay: https://www.tradeday.com/rules-and-fees ; https://tradeday.freshdesk.com/support/solutions/articles/103000335937-quick-pay-funded-sim-payout-policy ; https://tradeday.freshdesk.com/support/solutions/articles/103000404096-fast-pass-funded-sim-payout-policy
- Alpha Futures: https://help.alpha-futures.com/en/articles/11771813-zero-account-overview ; https://help.alpha-futures.com/en/articles/11632512-standard-account-overview ; https://help.alpha-futures.com/en/articles/9508585-prohibited-trading-practices
- Lucid Trading: https://support.lucidtrading.com/en/articles/12890029-lucidpro-evaluation-account ; https://support.lucidtrading.com/en/articles/12890092-lucidpro-payouts ; https://support.lucidtrading.com/en/articles/12945790-lucidflex-evaluation-account ; (search summary, prices) https://lucidtrading.com/
- FundedNext Futures: https://helpfutures.fundednext.com/en/articles/17228899-what-are-the-available-account-sizes-and-their-prices-in-fundednext-futures
- Top One Futures: https://help.toponefutures.com/en/articles/17059267-elite-access-intraday-accounts-overview ; https://help.toponefutures.com/en/articles/17059911-elite-access-intraday-activation-fees-explained

Regulators, courts and news: listed with each item above and in full in
[sources/raw_regulatory_and_disputes.md](sources/raw_regulatory_and_disputes.md).

Inside this repository: `HOW_TO_USE.md` (the Nasdaq rule's documented results), `research_notes/START_HERE.md` (rules for this work).
