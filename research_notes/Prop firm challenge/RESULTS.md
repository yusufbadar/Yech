**What could not be run: this session could not open any firm's web pages (every direct download was refused by the
session's network settings). The firm facts below come from the web search tool's summaries of each firm's own pages, with
the page address the tool gave. They were not read directly and are labelled that way. Every probability and dollar figure
in the odds sections comes from the simulator in this folder and can be rerun with `bash run_all.sh`.**

# Prop firm challenge: the firms compared, and the real odds

Read date for firm facts: 2026-12-31 (UTC). Simulator run: 2027-01-01. Fixed random seed, so a rerun gives the same tables.

## Verdict

1. **No. For someone without a proven edge, a challenge is not a good bet.** With no edge and ordinary trade sizes the
   simulator passes about one challenge in four before trading costs (24% to 27% at the 17 plans
   with no time limit) and about one in ten once each trade carries a small cost (9% to 11%). In that
   second, realistic case the expected result after fees is a loss at all 21 plans (median -$135 per attempt).
2. **The only way the no-edge sums turn positive is to bet the whole loss limit on one or two trades.** That is a coin
   flip that the fee pays for: only 3% to 10% of such attempts end with any payout at all, the average gain is
   tiny (median $2 per attempt after costs), and the terms of at least some firms let them refuse to pay for it.
3. **There is no single "best, cheapest, fastest" firm, and no strategy always makes money.** The cheapest, the fastest
   and the most forgiving plans are three different lists (below); what actually decides the outcome is whether the
   trader has a real edge, and a small real edge (each trade making on average 0.10 of what it risks) turns the same
   challenges clearly positive (median $1,849 per attempt).

How sure: the barrier arithmetic is certain (the simulator matches the known formulas, see Part B). The firm-by-firm
dollar figures are only as good as rule facts that were collected from search summaries, not read directly, and as the
assumption that a firm pays every payout its written rules allow.

The repository's own Nasdaq rule, fed in at the smallest size (1 MNQ) with the figures documented in `HOW_TO_USE.md`,
passes 42% to 51% of challenges at the plans with no time limit, takes about 46 to 70 trading days to do
it, and is worth $163 to $974 per attempt. With half that edge it is worth -$192 to $335. That is the best case in
this report, and it rests on a backtest edge that has lagged simply holding since January 2024. Several firms also
forbid automated trading (see the last column of the scoreboard).

## Scoreboard

One row per plan, cheapest first. "No edge" means trades that win and lose equally often, by the same amount.
"No edge after costs" means each trade loses on average 0.05 of what it risks (for example $10 of commissions and
slippage on a trade that risks $200). Each trade risks one tenth of the loss limit, two trades a day. Expected value
= average payouts over 12 months of a funded account, minus every fee, per challenge bought.

| Plan (50K size) | One attempt at list price (fee + activation) | Chance of passing, no edge | Chance of passing, no edge after costs | Expected value per attempt, no edge | Expected value per attempt, no edge after costs | Expected value per attempt with a real edge of +0.10 | Average trade needed to break even | Repository's Nasdaq rule at 1 MNQ: chance of passing / expected value per attempt | Automated trading |
|---|---|---|---|---|---|---|---|---|---|
| Tradeify Growth Gauntlet | $95 | 27% | 11% | $83 | -$74 | $2,288 | -0.01 | 50% / $761 | allowed with conditions |
| TradeDay Quick Pay intraday | $124 | 25% | 10% | $90 | -$71 | $1,602 | -0.01 | 43% / $416 | third-party bots prohibited; self-built not found |
| LucidFlex | $130 | 27% | 11% | $10 | -$66 | $761 | +0.00 | 50% / $763 | allowed with conditions |
| FundedNext Futures Flex | $142 | 24% | 9% | $12 | -$68 | $1,351 | +0.00 | 42% / $496 | allowed on the Futures help pages; general Terms forbid unauthorised automation |
| Alpha Futures Standard | $149 | 27% | 11% | -$135 | -$276 | $2,676 | +0.02 | 50% / $655 | not allowed |
| MFFU Builder | $153 | 27% | 11% | -$19 | -$135 | $1,191 | +0.01 | 51% / $738 | allowed with conditions |
| Alpha Futures Zero | $169 | 27% | 11% | -$186 | -$321 | $2,622 | +0.03 | 51% / $325 | not allowed |
| Tradeify Select, Flex payouts | $174 | 27% | 11% | $40 | -$103 | $2,624 | +0.00 | 49% / $974 | allowed with conditions |
| Tradeify Select, Daily payouts | $174 | 26% | 11% | $47 | -$102 | $2,921 | +0.00 | 49% / $937 | allowed with conditions |
| LucidPro | $181 | 27% | 11% | $22 | -$113 | $1,849 | +0.00 | 50% / $845 | allowed with conditions |
| Topstep Trading Combine | $198 | 27% | 11% | $14 | -$97 | $2,605 | +0.00 | 51% / $952 | allowed with conditions |
| MFFU Rapid | $209 | 27% | 11% | -$45 | -$190 | $2,885 | +0.02 | 50% / $773 | allowed with conditions |
| Top One Futures Elite ACCESS Intraday | $228 | 2% | 1% | -$30 | -$35 | $84 | +0.06 | 4% / -$1 | not allowed |
| TradeDay Fast Pass | $248 | 27% | 11% | -$123 | -$217 | $911 | +0.03 | 50% / $429 | third-party bots prohibited; self-built not found |
| Take Profit Trader Intraday | $280 | 25% | 10% | -$210 | -$260 | $2,056 | +0.04 | 45% / $362 | not allowed |
| FundedNext Futures Rapid Pro | $300 | 26% | 11% | -$55 | -$144 | $1,565 | +0.02 | 50% / $356 | allowed on the Futures help pages; general Terms forbid unauthorised automation |
| Earn2Trade Gauntlet Mini | $309 | 10% | 4% | -$116 | -$158 | $628 | +0.05 | 12% / -$60 | not found |
| Bulenox Qualification, trailing (funded rules third-party) | $323 | 7% | 3% | -$44 | -$80 | $986 | +0.03 | 4% / -$14 | own-built allowed per FAQ; Terms require approval for third-party algorithms |
| Take Profit Trader EOD | $339 | 27% | 11% | -$347 | -$389 | $2,180 | +0.04 | 51% / $366 | not allowed |
| Elite Trader Funding 1 Step | $384 | 24% | 10% | -$269 | -$298 | $2,772 | +0.04 | 44% / $163 | prohibited unless authorised in writing |
| Apex Intraday Trail | $890 | 2% | 1% | -$878 | -$888 | -$690 | +0.20 | 4% / -$815 | full automation prohibited on funded accounts |

How to read it: the third and fourth columns are what a trader with no edge should expect. The fourth is close to the
pass rates the firms themselves publish (see "Firms' own figures" below). The sixth column is negative on every row.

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

13 firms, 26 plans looked up, 21 plans simulated. Full field-by-field addresses are in [FIRMS.md](FIRMS.md) and the
digests in `sources/`.

### A. What it costs

| Firm and plan | Challenge fee (list) | Billing | Discounts seen on the firm's own pages | Reset | Activation after passing | Main page |
|---|---|---|---|---|---|---|
| Topstep Trading Combine | $49, or $95 on the "No Activation Fee" path | monthly | routine: referral code 15% (50% until 2026-12-31), 20% affiliate codes, 25% one-week code | same as one month ($49 / $95) | $149, or $0 on the $95 path | [pricing](https://help.topstep.com/en/articles/14289835-topstep-pricing-and-payment-questions) |
| Apex Intraday Trail | **uncertain**: selector page showed "$890.00 / $89.00 (with Coupon Code), One Pack" | one-time, 30 days of access | routine: a coupon price is shown beside every list price ("up to 90% off") | none: buy a new one | free on the no-activation-fee option; $79 on the standard option | [selector](https://apextraderfunding.com/?picker_balance=50k&picker_fee=nofee&picker_type=intraday-trail&picker_vendor=Tradovate), [fees](https://apextraderfunding.com/help-center/billing/evaluation-plan-fees-and-access-explained/) |
| Apex EOD Trail | not found | one-time, 30 days | as above | none | free or $79 | [EOD evaluations](https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-evaluations/) |
| MFFU Rapid | $209 | one-time (since 2026-08-25) | routine: homepage shows "$125 based on current promotions" | exists, amount not found | $0 | [checkout](https://myfundedfutures.com/challenge?entry_point=sidebar_start_challenge&id=71), [guide](https://help.myfundedfutures.com/en/articles/13134709-rapid-plan-50k-a-comprehensive-look) |
| MFFU Builder | $153 ($125 with a $1,500 loss limit) | one-time | $107 / $87 "30% off" on the plan page | amount not found | $0 | [plan](https://myfundedfutures.com/plans/builder) |
| MFFU Pro | $265 | one-time | "starting at $159" | amount not found | $0 | [plan](https://myfundedfutures.com/plans/pro) |
| Take Profit Trader Intraday | $150 | monthly | routine: code NOFEE40 gives $90 and waives activation | $89 | $130 | [plan](https://takeprofittraderhelp.zendesk.com/hc/en-us/articles/40866422052125-Intraday-Plan-Overview-Specifications) |
| Take Profit Trader Classic | $170 | monthly | $102 with NOFEE40 | $99 \| $100 | $130 | [plan](https://takeprofittraderhelp.zendesk.com/hc/en-us/articles/40866438124957-Classic-Plan-Overview-Specifications) |
| Take Profit Trader EOD | $209 | monthly | about $125 with NOFEE40 | $109 | $130 | [plan](https://takeprofittraderhelp.zendesk.com/hc/en-us/articles/40866438043037-EOD-Plan-Overview-Specifications) |
| Tradeify Select | $174 \| $107, $251, $111 on other own pages | one-time | routine: codes for 30% and 35% off, both ending 2026-12-31 | $119 | none | [pricing](https://help.tradeify.co/en/articles/14369021-tradeify-pricing-reference) |
| Tradeify Growth Gauntlet | $95 | one-time | same codes | none: buy a new one | none | [plan](https://help.tradeify.co/en/articles/19156708-meet-the-growth-gauntlet-and-miami-plan-v3) |
| Bulenox Qualification | $175 | one-time, 30 days | routine: "always-on coupon", size not stated | $78 | amount not found on own pages \| $148 (3p) | [pricing](https://bulenox.com/accounts-pricing) |
| Earn2Trade Gauntlet Mini | $170 | one-time, 60 days | code for 60% off on the product page | $165 | $139, taken from the first withdrawal \| "No Activation Fee through Dec 31" banner | [plan](https://www.earn2trade.com/gauntlet-mini) |
| Earn2Trade Trader Career Path | $190 monthly \| one payment per 60 days (conflict) | unclear | TCP50 sale price not found | amount not found | $139 | [plan](https://www.earn2trade.com/trader-career-path) |
| Elite Trader Funding 1 Step | $207 \| $197 | monthly | routine: 80% and 90% codes on own pages; discounted price not stated | $47 \| $87 \| $25 | $177 once, or $87 a month | [products](https://elitetraderfunding.com/products/) |
| Elite Trader Funding End of Day | $347 | monthly | as above | as above | from $177 | [plan](https://elitetraderfunding.com/eodeval/) |
| Elite Trader Funding Static | $497 \| $449 | monthly | as above | as above | from $177 | [plan](https://elitetraderfunding.com/static/) |
| TradeDay Quick Pay intraday | $124 | one-time (since 2026-11-12) | routine: $49 with code SALE60 | none: buy a new one | none | [rules and fees](https://www.tradeday.com/rules-and-fees) |
| TradeDay Fast Pass | $248 | one-time | $99 with SALE60 | none | none | [rules and fees](https://www.tradeday.com/rules-and-fees) |
| Alpha Futures Zero | $169 \| $139 | monthly | none found in December 2026 | $149 | none | [plan](https://help.alpha-futures.com/en/articles/11771813-zero-account-overview) |
| Alpha Futures Standard | $149 | monthly | a 50% code in an older launch post | $129 | none | [plan](https://help.alpha-futures.com/en/articles/11632512-standard-account-overview) |
| LucidPro | $181.43 | one-time | $127 "with a coupon at checkout" on the homepage | $127 | none | [homepage](https://lucidtrading.com/), [payouts](https://support.lucidtrading.com/en/articles/12890092-lucidpro-payouts) |
| LucidFlex | $130 (category listing, not confirmed) | one-time | not found | $80.75 (not confirmed) | none | [plan](https://support.lucidtrading.com/en/articles/12945790-lucidflex-evaluation-account) |
| FundedNext Futures Flex | $141.99 \| $133.99 | one-time | built in: $74.99 on a first purchase | $82.99 | none | [prices](https://helpfutures.fundednext.com/en/articles/17228899-what-are-the-available-account-sizes-and-their-prices-in-fundednext-futures) |
| FundedNext Futures Rapid Pro | $299.99 | one-time | $149.99 on a first purchase | $172.99 | none | same page |
| Top One Futures Elite ACCESS Intraday | $39 (not clear it is the 50K price) | one-time, 30 days | not found | $35 | $189 (homepage only) | [plan](https://help.toponefutures.com/en/articles/17059267-elite-access-intraday-accounts-overview) |

No firm was found charging a monthly fee on the simulated funded account, except Elite Trader Funding ($87 a month if the
one-time activation is not chosen) and Bulenox ($100 a month only for a third-party API connection). Live accounts at
Earn2Trade and TradeDay pay exchange data fees of about $140 to $156 a month.

### B. What you have to do to pass

All plans below: starting balance $50,000, micro contracts allowed (10 micros count as 1 mini).

| Firm and plan | Profit target | Maximum loss, and how it moves | Daily loss limit | Best-day ("consistency") rule | Minimum days | Time limit | Contracts (minis) |
|---|---|---|---|---|---|---|---|
| Topstep Trading Combine | $3,000 | $2,000, trails the end-of-day balance, stops at the starting balance | optional $1,000, pauses the day \| "automatic" on one page | best day at most 55% of the target, or the target rises | 2 | none | 5 |
| Apex Intraday Trail | $3,000 | $2,000, trails intraday **including open profit** | none | none | none | 30 calendar days | 6 |
| Apex EOD Trail | $3,000 | $2,000, trails end of day | $1,000, pauses | none | none | 30 calendar days | 6 |
| MFFU Rapid | $3,000 | $2,000, end of day | none | best day at most 50% | 2 | none (7-day inactivity rule) | 5 |
| MFFU Builder | $3,000 | $2,000, end of day | $1,000, pauses | not found | 1 | none | not found |
| Take Profit Trader Intraday | $3,000 | $2,000, intraday including open profit, stops at the starting balance | none | best day under 50% of profit, or the goal rises | 3 \| 5 (older page) | none | 6 |
| Take Profit Trader EOD | $3,000 | $2,000, end of day, stops at the starting balance | $1,000; fails the account if hit below the starting balance | same | 3 | none | 6 |
| Tradeify Select | $3,000 | $2,000, end of day, locks at start + $100 | none | best day at most 40% (30% and 50% variants) | 3 | none (one trade a week) | 4 |
| Tradeify Growth Gauntlet | $3,000 | $2,000, end of day, locks at start + $100 | $1,250, pauses | none | 1 | none | 4 |
| Bulenox Qualification (trailing) | $3,000 | "up to $2,500", intraday including open positions | none | none | none | 30 days | 7 |
| Earn2Trade Gauntlet Mini | $3,000 | $2,000, end of day, stops at the starting balance | $1,100, **fails** the account | best day at most 30% of profit | none (the 30% rule forces 4) | 60 days | 4 |
| Elite Trader Funding 1 Step | $3,000 | $2,000, intraday including open profit | none | none | 5 (1 with a paid add-on) | none | 8 |
| Elite Trader Funding Static | $4,000 | $2,000, never moves | none | none | 5 | none | 4 |
| TradeDay Quick Pay intraday | $3,000 | $2,000, intraday including open profit, stops at the starting balance | none | best day at most 30% of profit, or the target rises | 5 | none | 5 |
| TradeDay Fast Pass | $3,000 | $2,000, end of day, stops at the starting balance | none | 45% | 3 \| none | none | 2 rising to 5 |
| Alpha Futures Zero | $3,000 | $2,000, end of day, stops at the starting balance | $1,000, pauses | none | 1 | not found | 3 |
| Alpha Futures Standard | $3,000 | $2,000, end of day | none | 50% | 2 | not found | 5 |
| LucidPro | $3,000 | $2,000, end of day, locks at start + $100 | optional $1,200, pauses | none | none | not found | 4 |
| LucidFlex | $3,000 | $2,000, end of day, locks at start + $100 | optional | 40% | none (the 40% rule forces 3) | not found | 4 |
| FundedNext Futures Flex | $2,500 | $1,500, end of day, locks at start + $100 | none | best day at most 40% of the target, or the target rises | not found | none | 3 |
| FundedNext Futures Rapid Pro | $3,000 | $2,000, end of day, locks at start + $100 | none (optional $1,000) | none | none | none | 4 |
| Top One Futures Elite ACCESS Intraday | $3,000 | $2,000, end of day in the challenge | none | none | 1 | 30 days | 3 |

Topstep also sells a one-time "50K Static Combine" ($149, $4,000 target, $2,000 loss limit that never moves, no resets):
[Topstep Labs](https://help.topstep.com/en/articles/15520357-topstep-labs). Its funded-stage rules were not found, so it is not simulated.

### C. Conduct rules that matter for a rule-based strategy

| Firm | Overnight | News | Automated trading |
|---|---|---|---|
| Topstep | no; flat by 3:10 PM CT | no general rule found | allowed with conditions (no support, no high-frequency) |
| Apex | no; flat before the close | not found for current plans | **full automation prohibited** on funded accounts; not found for the challenge |
| MFFU | no; flat before session end | challenge free; funded Rapid and Pro flat 2 minutes either side of top-tier releases | allowed (own parameters, no high-frequency) |
| Take Profit Trader | no; auto-close 4:55 PM ET | funded: flat 1 minute either side of FOMC, payrolls, CPI | **not allowed** ("no automated or bot trading of any kind") |
| Tradeify | no; flat by 4:45 PM ET | allowed | allowed with conditions (own strategy, trades mostly held over 10 seconds) |
| Bulenox | no; flat by 3:59 PM CT | allowed | own-built allowed per FAQ \| Terms require approval for third-party algorithms |
| Earn2Trade | no; flat by 3:50 PM CT | allowed | not found |
| Elite Trader Funding | no; flat one minute before the close | allowed \| older Terms restrict | **prohibited** unless authorised in writing |
| TradeDay | no; flat 10 minutes before the close | blocked 2 minutes either side of top-tier releases | third-party bots prohibited; self-built not found |
| Alpha Futures | no; flat before 4:20 PM ET | funded: no orders 2 minutes either side | **not allowed** |
| Lucid Trading | no | allowed (LucidDaily: not allowed) | allowed with conditions |
| FundedNext Futures | no; flat by 3:10 PM CT | not restricted | allowed on the Futures help pages \| general Terms forbid unauthorised automation |
| Top One Futures | no; flat by 4:10 PM ET | funded: no trading 2 minutes either side | **not allowed** |

No firm found allows holding a position overnight in a 50K challenge or simulated funded account. That rules out the
repository's "Stay long + day trade" style at every firm listed.

### D. After passing: the funded account and payouts

Every funded account below is **simulated** at the start. "Live" comes later, usually at the firm's discretion.

| Firm and plan | Funded loss rule | Profit split | First payout needs | Minimum | Maximum per request | Limit on number | Move to live |
|---|---|---|---|---|---|---|---|
| Topstep (Express Funded Account) | $2,000 end of day, locks at $0 balance (account starts at $0); set to $0 after each payout | 90% | 5 winning days of $150+ | $125 | $2,000, and never more than 50% of the balance | none found | firm's call, no fixed trigger |
| Apex Intraday (Performance Account) | $2,000 intraday incl. open profit, stops at start + $100 | 100% | 5 days of $200+, no day 50% or more of the profit, balance $52,600 | $500 | $1,500 first, $2,000 second, later not found | **6, then the account is closed** | separate program, path not found |
| MFFU Rapid | **intraday** trailing $2,000 (stricter than the challenge), locks at start + $100 | 90% | $2,100 buffer, 24 hours after the first trade | $500 | not found | not found | at $10,000 in one session, or firm's call |
| MFFU Builder | end of day | 80% | 2 days, buffer $2,100 plus $500, 50% best-day rule | $500 | $2,000 | 5, then live | after 5 payouts |
| Take Profit Trader (PRO) | Intraday and Classic plans: intraday incl. open profit; EOD plan: end of day; stops at the starting balance | 80% (90% live) | from day one, only above a $2,000 buffer | none ($50 fee under $250, per a firm blog) | none | not found | invitation only |
| Tradeify Select, Flex | end of day, locks at start + $100 or at the first payout request | 90% | 5 winning days of $150+ | not found | 50% of profit, up to $2,500 | none stated | after 3 payouts, firm's call |
| Tradeify Select, Daily | same, plus $1,000 daily limit | 90% | balance above a $2,100 buffer | $250 | $1,250 | none stated | same |
| Tradeify Growth Gauntlet | end of day, $1,250 daily limit | 90% | balance $53,000, no day over 40% of profit, one request every 3 days | $500 | $1,500 | **5, then the account closes ($7,500 in total)** | never |
| Bulenox (Master) | not found on own pages | 90% \| 100% of first $10,000 (3p) | not found \| 10 trading days, $2,600 reserve, 40% best day (3p) | not found \| $1,000 (3p) | not found \| $1,500 for the first three (3p) | none found | after 3 payouts, firm's call |
| Earn2Trade (LiveSim) | end of day, $1,100 daily limit | **50% under $2,250 withdrawn, 80% from $2,250** | 5 winning days of $150+ | $100 | none per request | simulated stage ends at $5,000 withdrawn | automatic at that point |
| Elite Trader Funding (Elite) | same type as the challenge, locks at start + $100 | "up to 100%" (80% live) | $2,100 safety net plus 8 active days of $250+ (later cycles 10) | $250 \| $100 | $1,250 first cycle, rising toward $2,000 | $25,000 per round across all accounts | after $25,000 of payouts |
| TradeDay Quick Pay | **intraday** trailing even if the challenge was end of day; stops at the starting balance | 50% below $4,000 gross profit, 80% above | day one, any profit | $250 | none | reviewed at $10,000 gross profit; profit above it is forfeited | after that review |
| TradeDay Fast Pass | end of day; moves to the starting balance at the first payout | 80% | 5 winning days of $150+, 45% best-day rule | $250 | 50% of balance, up to $1,500 | 4, then live | at the 5th request |
| Alpha Futures Zero (Qualified) | end of day, $1,000 daily limit | 90% | 5 winning days of $200+, no day 40% or more of profit | $200 | $1,500, and at most 50% of profit | 4 a month | firm's call |
| Alpha Futures Standard | same | 90% | same | $500 | $3,000, at most 50% of profit | 4 a month | firm's call |
| LucidPro | inferred: $2,000 end of day, locks at start + $100 | 90% | $500 cycle profit, 40% best-day rule, balance above $52,100 | $500 | $2,000 first, $2,500 later | 5, then live review | after payout 5 |
| LucidFlex | end of day; locks at start + $100 at the first payout request | 90% | 5 days of $150+ | not found | 50% of profit, up to $2,000 | 5 | after 5 |
| FundedNext Futures Flex | $1,500 end of day; set to start + $100 after the first withdrawal | 95% | 5 days of $200+, $500 cycle profit | $250 | 50% of profit, up to $1,500 | **5, then the account is concluded** | review, not guaranteed |
| FundedNext Futures Rapid Pro | $2,000 end of day; start + $100 after the first withdrawal | 90% | 40% best-day rule, $500 cycle profit, every 3 days | $250 | $1,000 for the first three, $1,250 for the next two | **5, then concluded** | review after 15 rewards |
| Top One Futures Elite ACCESS Intraday | **intraday** incl. open trades (amount not stated), $1,000 daily limit | 90% | 5 days of $250+, $2,000 buffer, 40% best-day rule | $500 | $1,500 | 3, then live review | after 3 |

Three patterns to notice:

1. **The funded account is often stricter than the challenge.** MFFU Rapid, TradeDay Quick Pay, Top One and two Take Profit
   Trader plans switch from an end-of-day limit in the challenge to an intraday one when funded.
2. **Most simulated funded accounts are capped.** Apex closes the account after 6 payouts, Tradeify's Gauntlet after 5 ($7,500
   in total), FundedNext after 5, TradeDay forfeits profit above $10,000, and first payouts are capped at $1,000 to $2,500 almost everywhere.
3. **"Up to 90% of profits" is the headline; the first dollars often pay less.** Earn2Trade pays 50% on withdrawals under $2,250
   and TradeDay 50% on the first $4,000.

### E. What the firms publish about results (claims, not audited)

| Firm | Claim | Address |
|---|---|---|
| Topstep | 2025: 16.8% of Combines started were passed; 51.8% of individuals got funded at least once; 33.3% of funded individuals received a payout; 0.71% moved to a live account | https://www.topstep.com/risk-disclosure |
| Topstep | "$2B+ paid to traders"; "99.26% approval rate for payout requests" | https://www.topstep.com/blog/does-topstep-payout |
| Tradeify | 17.2% of evaluations started were passed; 28.5% of funded traders received a payout; 3.0% reached live (firm disclaimer as quoted by third parties) | https://wayofthetrader.com/education/prop-trading/prop-firm-pass-rate (3p) |
| Earn2Trade | "evaluation pass rate in 2025 of 8.89%" | https://www.earn2trade.com/blog/how-funded-trading-accounts-work/ (exact page unconfirmed) |
| TradeDay | "36% of evaluations were passed" (January to September 2026) | https://www.tradeday.com/rules-and-fees |
| Take Profit Trader | 16.86% pass rate in 2024 (attributed to the firm by third-party pages) | https://traderssecondbrain.com/guides/prop-firm-statistics (3p) |
| My Funded Futures | about 20% of evaluations passed; about 1% reach live (plan-page disclaimers as quoted by third parties; figures disagree) | see [regulatory notes](sources/raw_regulatory_and_disputes.md), section 3 |
| Apex | "$828M+ total compensation since 2022"; "NO payout denials" (homepage) | https://apextraderfunding.com/ |
| Alpha Futures | "does not publish a universal pass rate"; "$120M approved payouts" \| "$50M" on another own page | https://alpha-futures.com/posts/how-to-pass-a-futures-prop-evaluation-2026 |
| Lucid Trading | "$1B+ earned by traders" \| "$850M" \| "$500,000,000" on other own pages | https://lucidtrading.com/ |

The payout totals cannot be checked and several firms contradict themselves. The pass rates are more useful, because they
are small: 9% to 20% per challenge at four of the five firms that publish one.

## The three rankings

They are three different orders. No plan is first in all three.

**Lowest cost to a first payout**

| Rank | Rule set | One attempt at list price + activation | Simulated cost per funded account, no edge, risk 0.10 | Simulated cost per account that reaches a payout, no edge, risk 0.10 |
|---|---|---|---|---|
| 1 | Tradeify Growth Gauntlet 50K | $95 | $355 | $1,425 |
| 2 | TradeDay Quick Pay intraday 50K | $124 | $506 | $618 |
| 3 | LucidFlex 50K | $130 | $352 | $436 |
| 4 | FundedNext Futures Flex 50K | $142 | $410 | $662 |
| 5 | Alpha Futures Standard 50K | $149 | $1,432 | $2,279 |
| 6 | MFFU Builder 50K | $153 | $571 | $1,981 |
| 7 | Alpha Futures Zero 50K | $169 | $1,626 | $2,447 |
| 8 | Tradeify Select 50K, Flex payouts | $174 | $503 | $625 |
| 9 | Tradeify Select 50K, Daily payouts | $174 | $509 | $1,528 |
| 10 | LucidPro 50K | $181 | $527 | $1,838 |
| 11 | Topstep Trading Combine 50K | $198 | $634 | $876 |
| 12 | MFFU Rapid 50K | $209 | $786 | $3,058 |
| 13 | Top One Futures Elite ACCESS Intraday 50K | $228 | $1,942 | $7,479 |
| 14 | TradeDay Fast Pass 50K | $248 | $931 | $1,402 |
| 15 | Take Profit Trader Intraday 50K | $280 | $1,436 | $4,702 |
| 16 | FundedNext Futures Rapid Pro 50K | $300 | $781 | $1,354 |
| 17 | Earn2Trade Gauntlet Mini 50K | $309 | $1,798 | $5,845 |
| 18 | Bulenox Qualification 50K, trailing (funded rules third-party) | $323 | $1,420 | $6,218 |
| 19 | Take Profit Trader EOD 50K | $339 | $1,921 | $5,722 |
| 20 | Elite Trader Funding 1 Step 50K | $384 | $1,749 | $5,839 |
| 21 | Apex Intraday Trail 50K | $890 | $45,178 | $162,125 |

**Shortest minimum time to a first payout**

| Rank | Rule set | Minimum trading days in the challenge | Minimum trading days funded before a payout request | Total | Simulated average, no edge, risk 0.10: days in a passed challenge + funded days to the first payout (accounts that get one) |
|---|---|---|---|---|---|
| 1 | MFFU Rapid 50K | 2 | 1 | 3 | 107 |
| 2 | MFFU Builder 50K | 1 | 2 | 3 | 110 |
| 3 | Take Profit Trader Intraday 50K | 3 | 1 | 4 | 95 |
| 4 | Take Profit Trader EOD 50K | 3 | 1 | 4 | 102 |
| 5 | Tradeify Select 50K, Daily payouts | 3 | 1 | 4 | 101 |
| 6 | Tradeify Growth Gauntlet 50K | 1 | 3 | 4 | 119 |
| 7 | LucidPro 50K | 1 | 3 | 4 | 110 |
| 8 | FundedNext Futures Rapid Pro 50K | 1 | 3 | 4 | 80 |
| 9 | Apex Intraday Trail 50K | 1 | 5 | 6 | 64 |
| 10 | TradeDay Quick Pay intraday 50K | 5 | 1 | 6 | 61 |
| 11 | Alpha Futures Zero 50K | 1 | 5 | 6 | 76 |
| 12 | Top One Futures Elite ACCESS Intraday 50K | 1 | 5 | 6 | 66 |
| 13 | Topstep Trading Combine 50K | 2 | 5 | 7 | 73 |
| 14 | Alpha Futures Standard 50K | 2 | 5 | 7 | 78 |
| 15 | Tradeify Select 50K, Flex payouts | 3 | 5 | 8 | 69 |
| 16 | TradeDay Fast Pass 50K | 3 | 5 | 8 | 76 |
| 17 | LucidFlex 50K | 3 | 5 | 8 | 69 |
| 18 | FundedNext Futures Flex 50K | 3 | 5 | 8 | 88 |
| 19 | Earn2Trade Gauntlet Mini 50K | 4 | 5 | 9 | 80 |
| 20 | Bulenox Qualification 50K, trailing (funded rules third-party) | 1 | 10 | 11 | 74 |
| 21 | Elite Trader Funding 1 Step 50K | 5 | 8 | 13 | 96 |

**Most forgiving loss rules**

| Rank | Rule set | Challenge loss rule | Simulated chance of passing, no edge, risk 0.10, 2 trades a day | Same at risk 0.33 | Highest at any risk size tried |
|---|---|---|---|---|---|
| 1 | Take Profit Trader EOD 50K | $2,000 trails the end-of-day balance; target $3,000; daily limit $1,000 | 27.0% | 31.0% | 31.0% |
| 2 | LucidPro 50K | $2,000 trails the end-of-day balance; target $3,000 | 26.9% | 31.6% | 37.5% |
| 3 | Topstep Trading Combine 50K | $2,000 trails the end-of-day balance; target $3,000 | 26.8% | 32.2% | 32.6% |
| 4 | MFFU Builder 50K | $2,000 trails the end-of-day balance; target $3,000; daily limit $1,000 | 26.8% | 30.5% | 37.5% |
| 5 | Tradeify Growth Gauntlet 50K | $2,000 trails the end-of-day balance; target $3,000; daily limit $1,250 | 26.7% | 31.6% | 37.8% |
| 6 | Alpha Futures Zero 50K | $2,000 trails the end-of-day balance; target $3,000; daily limit $1,000 | 26.7% | 31.0% | 37.6% |
| 7 | LucidFlex 50K | $2,000 trails the end-of-day balance; target $3,000 | 26.7% | 30.8% | 30.8% |
| 8 | TradeDay Fast Pass 50K | $2,000 trails the end-of-day balance; target $3,000 | 26.6% | 31.7% | 31.7% |
| 9 | Alpha Futures Standard 50K | $2,000 trails the end-of-day balance; target $3,000 | 26.6% | 31.8% | 32.4% |
| 10 | MFFU Rapid 50K | $2,000 trails the end-of-day balance; target $3,000 | 26.6% | 31.8% | 32.1% |
| 11 | Tradeify Select 50K, Flex payouts | $2,000 trails the end-of-day balance; target $3,000 | 26.5% | 30.4% | 30.4% |
| 12 | FundedNext Futures Rapid Pro 50K | $2,000 trails the end-of-day balance; target $3,000 | 26.5% | 32.0% | 37.6% |
| 13 | Tradeify Select 50K, Daily payouts | $2,000 trails the end-of-day balance; target $3,000 | 26.2% | 30.4% | 30.7% |
| 14 | Take Profit Trader Intraday 50K | $2,000 trails intraday, open profit counts; target $3,000 | 24.5% | 24.4% | 27.1% |
| 15 | TradeDay Quick Pay intraday 50K | $2,000 trails intraday, open profit counts; target $3,000 | 24.5% | 24.2% | 24.5% |
| 16 | Elite Trader Funding 1 Step 50K | $2,000 trails intraday, open profit counts; target $3,000 | 24.3% | 24.2% | 32.9% |
| 17 | FundedNext Futures Flex 50K | $1,500 trails the end-of-day balance; target $2,500 | 23.7% | 28.4% | 28.4% |
| 18 | Earn2Trade Gauntlet Mini 50K | $2,000 trails the end-of-day balance; target $3,000; daily limit $1,100 (fails); 42 trading days allowed | 10.0% | 28.7% | 29.2% |
| 19 | Bulenox Qualification 50K, trailing (funded rules third-party) | $2,500 trails intraday, open profit counts; target $3,000; 21 trading days allowed | 6.6% | 30.2% | 40.9% |
| 20 | Top One Futures Elite ACCESS Intraday 50K | $2,000 trails the end-of-day balance; target $3,000; 21 trading days allowed | 2.0% | 31.7% | 37.4% |
| 21 | Apex Intraday Trail 50K | $2,000 trails intraday, open profit counts; target $3,000; 21 trading days allowed | 2.0% | 22.4% | 30.6% |

Notes on the rankings:

- **Cost.** The list price is what one attempt costs. The next two columns are what a no-edge trader pays on average
  before holding a funded account, and before seeing a first payout, counting failed attempts and monthly renewals.
  Monthly-billed plans look cheap on the price list and are not: slow, careful trading means paying the fee again and again.
  Almost every firm runs permanent discounts, so list prices overstate the fee; the discounted prices seen are in the cost table above.
- **Time.** The minimum is what the rules allow, not what happens. The last column is the simulated average for accounts
  that do get paid.
- **Forgiveness.** Measured, not judged: the chance that a no-edge trader passes. Plans with a 30 or 60 day limit come
  last at small trade sizes because there is not enough time; the two right-hand columns show them at larger sizes.
  A static (never moving) limit is the most forgiving type there is (see the barrier table in Part B), but the only static
  plans found cost far more or had unknown funded rules, so none is in the ranking.

## Regulatory actions and payout disputes

**Everything in this section is reported, not proven, unless it says "court" or "regulator".** None of it was read
directly; it is what the search tool reported each address as saying. The full list with every address is
[sources/raw_regulatory_and_disputes.md](sources/raw_regulatory_and_disputes.md).

General background:

- **No regulator licenses or supervises challenge firms.** No CFTC, NFA or SEC statement about futures evaluations was found.
  The one large US case against a challenge firm (CFTC v. Traders Global / My Forex Funds, a forex firm, filed August 2023)
  was dismissed with prejudice on 13 May 2025 and the court sanctioned the CFTC for its own conduct. No court ruled on
  whether selling challenges is lawful.
  [Finance Magnates](https://www.financemagnates.com/forex/310-million-prop-trading-fraud-regulators-freeze-assets-of-my-forex-funds/),
  [Reuters via TradingView](https://tw.tradingview.com/news/reuters.com%2C2025%3Anewsml_L1N3TB0SH%3A0-cftc-ordered-to-pay-3-1-million-legal-tab-in-my-forex-funds-case),
  [Today's General Counsel](https://todaysgeneralcounsel.com/proprietary-trading-lawsuit-dismissal-left-regulatory-questions-unresolved/).
- **European regulators have warned the public.** Italy's Consob (July 2024) described the product as exercises that
  "simulate online trading in a type of finance video game"; Belgium's FSMA "warns the public against the activities of such
  prop trading firms". (Regulator pages.)
  [Consob](https://www.consob.it/en/web/consob-and-its-activities/w/press-release-of-28-july-2024),
  [FSMA](https://www.fsma.be/en/warnings/fsma-warns-consumers-against-shadow-investment-game).
- **The platform can disappear under the firm.** ProjectX ended service to every prop firm except Topstep (February 2026);
  NinjaTrader cut off Alpha Futures on 12 July 2026; futures firms FundingTicks and FundedSeat closed in 2026.
  [Finance Magnates: ProjectX](https://www.financemagnates.com/forex/prop-firms-report-futures-prop-tech-provider-projectx-to-end-its-third-party-service-offering),
  [Finance Magnates: NinjaTrader and Alpha](https://www.financemagnates.com/forex/ninjatrader-and-alpha-futures-breakup-turns-bitter-exposing-a-big-industry-risk/),
  [Finance Magnates: FundedSeat](https://www.financemagnates.com/forex/futures-prop-firm-fundedseat-closes-due-to-limitations-from-big-trading-platforms/).
- **Comparison sites are paid.** The largest one, Prop Firm Match, was reported in October 2026 to have routed clicks through
  its own affiliate links; several firms cut ties. [Finance Magnates](https://www.financemagnates.com/forex/prop-firm-match-faces-affiliate-tracking-allegations-topstep-apex-tradeify-and-goat-funded-cut-ties/).

Per firm (news reports and court filings first; user reviews are individual complaints and are marked):

| Firm | What is reported | Kind of source | Address |
|---|---|---|---|
| Apex Trader Funding | 2024: payout delays; some traders asked for video recordings of two trading days before being paid | news | https://www.financemagnates.com/forex/this-prop-firm-requires-recording-your-trades-for-2-days-otherwise-you-wont-get-paid/ |
| Apex Trader Funding | Three federal lawsuits filed 2024 to 2026; one (Lawton, filed 24 July 2026) alleges the marketing lines "No Payout Denials" and "Simple Rules" did not match how payouts were decided. Allegations in filings, no court finding | third-party trackers describing court filings | https://propfirmbriefing.com/apex-trader-funding-lawsuit/ ; https://propdatalab.com/prop-firm-lawsuits-tracker/ |
| Apex Trader Funding | May 2025: reported ban of a large number of profitable traders with payouts withheld | blogs and user reports | https://www.imantrading.org/firmfaq/apex-trader-funding-problems |
| Topstep | Lawsuit by a self-represented trader (filed April 2026) alleging an unregistered commodity pool and rule changes to block payouts; Topstep moved to compel arbitration; no finding | forum and third-party pages describing a court filing | https://settlementinsight.com/topstep-lawsuit ; https://www.helloweekends.com/news/court-stays-discovery-in-mccrudden-v-topstep-pending-arbitration-ruling |
| Topstep | Repeated platform outages in late 2025; some traders said accounts were lost because of them | news | https://www.financemagnates.com/forex/topstep-faces-prop-traders-wrath-due-to-repeated-outages-ceo-sets-january-deadline-for-a-fix/ |
| Topstep | Personal data of users exposed (names and Social Security numbers); Topstep said its own systems were not breached | news | https://www.financemagnates.com/forex/topstep-users-names-and-social-security-numbers-exposed/ |
| Alpha Futures | After losing NinjaTrader and Tradovate (July 2026) it closed its Premium plan, refunding fees but at first not honouring pending payouts on that plan; later reports conflict | news and third-party pages | https://www.financemagnates.com/forex/ninjatrader-and-alpha-futures-breakup-turns-bitter-exposing-a-big-industry-risk/ ; https://propfundhub.com/news/n460 |
| Tradeify | Cut the number of funded accounts a person may hold to one in 51 countries while still selling unlimited challenges; later raised to 3 | news | https://financemagnates.com/forex/buy-ten-trade-one-tradeify-slashes-funded-account-limits-across-51-countries |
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

| Rule set | Firm's published pass rate per challenge (a claim) | Simulated: no edge after costs, risk 0.10 | Simulated: no edge, risk 0.10 | Simulated: no edge after costs, best risk | Simulated: no edge, best risk | Firm's published share of funded traders ever paid (a claim) | Simulated share of funded accounts ever paid: no edge after costs, risk 0.10 | Simulated: no edge, risk 0.10 |
|---|---|---|---|---|---|---|---|---|
| Topstep Trading Combine 50K | 16.8% of Combines started in 2025 (topstep.com/risk-disclosure) | 10.9% | 26.8% | 29.2% | 32.6% | 33.3% of funded individuals, 2025 (same page) | 59.4% | 72.4% |
| Tradeify Select 50K, Flex payouts | 17.2% of evaluations started, Aug 2025 to Jul 2026 (firm disclaimer as quoted by third parties) | 10.9% | 26.5% | 26.1% | 30.4% | 28.5% of funded traders (same) | 70.6% | 80.5% |
| Take Profit Trader Intraday 50K | 16.86% in 2024 (attributed to the firm by third-party pages) | 10.0% | 24.5% | 24.4% | 27.1% | none found | 15.2% | 30.5% |
| Earn2Trade Gauntlet Mini 50K | 8.89% in 2025 (earn2trade.com blog; exact page unconfirmed) | 4.4% | 10.0% | 24.0% | 29.2% | none found | 14.2% | 30.8% |
| TradeDay Quick Pay intraday 50K | 36% of evaluations, Jan to Sep 2026 (tradeday.com/rules-and-fees) | 10.2% | 24.5% | 20.4% | 24.5% | none found | 72.9% | 81.8% |

The published pass rates per challenge (9% to 17% at four of the five firms) sit at or below what the simulator gives a
trader with **no edge after costs** at ordinary sizes. That is what you would see if the typical customer had no edge.
The simulated "ever paid" shares in this table are for a trader who takes every payout the moment it is allowed and
never breaks a conduct rule, which is why they are higher than the two published ones; for a trader who keeps a cushion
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
  pays most; payouts are counted for 12 months (252 trading days);
- when a challenge fails, pays the reset fee (or buys a new challenge where there is no reset) and tries again.

These choices favour the trader. Real traders do worse than this robot, not better.

The simulator is checked against four things with known answers before any table is made (`validate.py`; the run stops
if a check fails):

| Check | Simulated | Known answer | Allowed gap | Result | Formula |
|---|---|---|---|---|---|
| V1 static, no edge, T=3000 L=2000 r=0.1 | 0.3998 | 0.4000 | 0.0033 | PASS | L/(T+L) |
| V1 static, no edge, T=3000 L=2000 r=0.25 | 0.4012 | 0.4000 | 0.0033 | PASS | L/(T+L) |
| V1 static, no edge, T=3000 L=2500 r=0.2 | 0.4531 | 0.4545 | 0.0033 | PASS | L/(T+L) |
| V1 static, no edge, T=6000 L=2000 r=0.5 | 0.2504 | 0.2500 | 0.0029 | PASS | L/(T+L) |
| V2 static, edge +0.05, r=0.1 | 0.6878 | 0.6889 | 0.0031 | PASS | gambler's ruin |
| V2 static, edge +0.10, r=0.25 | 0.6389 | 0.6376 | 0.0032 | PASS | gambler's ruin |
| V2 static, edge +0.20, r=0.5 | 0.6415 | 0.6398 | 0.0032 | PASS | gambler's ruin |
| V2 static, edge -0.05, r=0.1 | 0.1534 | 0.1535 | 0.0024 | PASS | gambler's ruin |
| V3 intraday trailing, no edge, T=3000 L=2000 lock=None r=0.02 | 0.2185 | 0.2231 | 0.0100 | PASS | exp(-T/L), or exp(-1) x L/T with a lock at the start |
| V3 intraday trailing, no edge, T=3000 L=2000 lock=0 r=0.02 | 0.2476 | 0.2453 | 0.0100 | PASS | exp(-T/L), or exp(-1) x L/T with a lock at the start |
| V3 intraday trailing, no edge, T=1500 L=2000 lock=None r=0.02 | 0.4700 | 0.4724 | 0.0100 | PASS | exp(-T/L), or exp(-1) x L/T with a lock at the start |
| V4 funded, no edge, static, keep=1.0: mean(withdrawn + final balance - start) | 9.0980 | 0.0000 | 17.6742 | PASS | dollars; must be 0 |
| V4 funded, no edge, eod, keep=1.0: mean(withdrawn + final balance - start) | 2.0780 | 0.0000 | 16.5926 | PASS | dollars; must be 0 |
| V4 funded, no edge, intraday, keep=0.0: mean(withdrawn + final balance - start) | -3.0278 | 0.0000 | 10.8385 | PASS | dollars; must be 0 |
| V4 funded, no edge, eod, keep=0.0: mean(withdrawn + final balance - start) | 3.2300 | 0.0000 | 12.3617 | PASS | dollars; must be 0 |

## 4a. No edge: it is a barrier problem

With no edge, a challenge is a race between two barriers: the profit target (T) above and the loss limit (L) below.
For a limit that never moves, the chance of reaching the target first is exactly L / (T + L). With the common
$3,000 target and $2,000 limit that is 40%, whatever the trade size. A trailing limit follows you up, so the room below
you never grows, and the chance drops to about 25%.

| Risk per trade (share of loss limit) | Static limit: simulated | Static: formula L/(T+L) | End-of-day trailing: simulated | Intraday trailing: simulated | Trailing, tiny bets: formula exp(-1) x L/T (limit stops at start) | Trailing that never stops: formula exp(-T/L) |
|---|---|---|---|---|---|---|
| 0.05 | 39.9% | 40.0% | 25.6% | 24.7% | 24.5% | 22.3% |
| 0.10 | 40.0% | 40.0% | 26.9% | 24.7% | 24.5% | 22.3% |
| 0.20 | 40.2% | 40.0% | 29.1% | 24.5% | 24.5% | 22.3% |
| 0.33 | 39.8% | 40.0% | 32.1% | 24.6% | 24.5% | 22.3% |
| 0.50 | 39.8% | 40.0% | 33.4% | 24.5% | 24.5% | 22.3% |
| 1.00 | 40.0% | 40.0% | 37.6% | 33.4% | 24.5% | 22.3% |

Same, risk 0.10, by number of trades per day (the end-of-day limit only looks once a day):

| Trades per day | TYPICAL static limit | TYPICAL end-of-day trailing | TYPICAL intraday trailing |
|---|---|---|---|
| 1 | 40.1% | 25.9% | 24.4% |
| 2 | 40.0% | 26.9% | 24.7% |
| 5 | 40.0% | 27.3% | 24.6% |

Same with wins twice the size of losses and a 33.3% win rate (still no edge):

| Risk per trade | TYPICAL static limit | TYPICAL end-of-day trailing | TYPICAL intraday trailing |
|---|---|---|---|
| 0.05 | 40.2% | 26.0% | 24.6% |
| 0.10 | 40.1% | 27.1% | 24.3% |
| 0.20 | 40.0% | 29.8% | 24.4% |
| 0.33 | 39.9% | 33.0% | 24.4% |
| 0.50 | 39.9% | 34.6% | 27.0% |
| 1.00 | 39.8% | 39.7% | 34.3% |

What the table shows:

- The static column matches the formula at every trade size.
- Intraday trailing matches its own formula (24.5%) until the bets get so large that a single trade decides the outcome.
- End-of-day trailing sits between the two: the limit only looks once a day, so bigger or more frequent trades slip
  past it. That is why the pass chance rises with trade size. It is the first sign that these rules reward big bets.

The same for three illustrative rule sets (target $3,000, limit $2,000, fee $100 a month, $100 reset, $100 activation,
90% split: labelled TYPICAL, they are not any firm's rules), with the money added. "Cost per funded account" is the
expected fees per pass: every failed attempt and monthly renewal on the way, plus the activation fee.

**No edge (average trade = 0)**

| Rule set | Risk per trade | Chance of passing | Trading days when passing | Fee payments per pass (first fee, renewals, retries) | Cost per funded account (fees + activation) | Funded accounts that get any payout | Average payout per funded account, 12 months | Expected value per funded account | Expected value per attempt |
|---|---|---|---|---|---|---|---|---|---|
| TYPICAL static limit | 0.05 | 39.9% | 350 | 37.0 | $3,802 | 75.9% | $1,296 | -$2,506 | -$999 |
| TYPICAL static limit | 0.10 | 40.0% | 88 | 10.2 | $1,116 | 70.7% | $1,784 | $668 | $267 |
| TYPICAL static limit | 0.20 | 40.2% | 22 | 3.6 | $457 | 64.6% | $1,804 | $1,347 | $542 |
| TYPICAL static limit | 0.33 | 39.8% | 9 | 2.6 | $361 | 50.9% | $1,811 | $1,451 | $578 |
| TYPICAL static limit | 0.50 | 39.8% | 4 | 2.5 | $351 | 38.9% | $1,808 | $1,457 | $580 |
| TYPICAL static limit | 1.00 | 40.0% | 2 | 2.5 | $350 | 22.2% | $1,631 | $1,282 | $513 |
| TYPICAL end-of-day trailing | 0.05 | 25.6% | 224 | 34.2 | $3,517 | 74.4% | $1,176 | -$2,340 | -$599 |
| TYPICAL end-of-day trailing | 0.10 | 26.9% | 58 | 9.9 | $1,092 | 68.1% | $1,181 | $90 | $24 |
| TYPICAL end-of-day trailing | 0.20 | 29.1% | 16 | 4.0 | $497 | 61.7% | $990 | $493 | $144 |
| TYPICAL end-of-day trailing | 0.33 | 32.1% | 7 | 3.1 | $412 | 44.3% | $925 | $512 | $165 |
| TYPICAL end-of-day trailing | 0.50 | 33.4% | 3 | 3.0 | $399 | 28.8% | $911 | $512 | $171 |
| TYPICAL end-of-day trailing | 1.00 | 37.6% | 2 | 2.7 | $366 | 17.3% | $1,104 | $738 | $278 |
| TYPICAL intraday trailing | 0.05 | 24.7% | 218 | 33.6 | $3,461 | 73.5% | $1,167 | -$2,293 | -$567 |
| TYPICAL intraday trailing | 0.10 | 24.7% | 55 | 9.9 | $1,093 | 65.6% | $1,111 | $19 | $5 |
| TYPICAL intraday trailing | 0.20 | 24.5% | 14 | 4.4 | $541 | 55.1% | $799 | $258 | $63 |
| TYPICAL intraday trailing | 0.33 | 24.6% | 6 | 4.1 | $507 | 28.0% | $678 | $171 | $42 |
| TYPICAL intraday trailing | 0.50 | 24.5% | 3 | 4.1 | $507 | 20.0% | $672 | $164 | $40 |
| TYPICAL intraday trailing | 1.00 | 33.4% | 2 | 3.0 | $399 | 12.4% | $813 | $414 | $138 |

**No edge after costs (average trade = -0.05 risk units)**

| Rule set | Risk per trade | Chance of passing | Trading days when passing | Fee payments per pass (first fee, renewals, retries) | Cost per funded account (fees + activation) | Funded accounts that get any payout | Average payout per funded account, 12 months | Expected value per funded account | Expected value per attempt |
|---|---|---|---|---|---|---|---|---|---|
| TYPICAL static limit | 0.05 | 4.3% | 242 | 206.8 | $20,784 | 50.8% | $538 | -$20,246 | -$875 |
| TYPICAL static limit | 0.10 | 15.3% | 79 | 22.3 | $2,335 | 54.9% | $911 | -$1,424 | -$218 |
| TYPICAL static limit | 0.20 | 26.2% | 22 | 5.3 | $631 | 55.5% | $1,187 | $556 | $145 |
| TYPICAL static limit | 0.33 | 30.9% | 9 | 3.3 | $435 | 43.3% | $1,240 | $805 | $249 |
| TYPICAL static limit | 0.50 | 34.0% | 4 | 2.9 | $394 | 32.9% | $1,209 | $814 | $277 |
| TYPICAL static limit | 1.00 | 36.8% | 2 | 2.7 | $372 | 18.3% | $893 | $521 | $192 |
| TYPICAL end-of-day trailing | 0.05 | 3.3% | 194 | 184.9 | $18,591 | 50.0% | $508 | -$18,082 | -$604 |
| TYPICAL end-of-day trailing | 0.10 | 10.9% | 55 | 21.3 | $2,233 | 53.1% | $723 | -$1,511 | -$165 |
| TYPICAL end-of-day trailing | 0.20 | 19.3% | 16 | 5.9 | $688 | 52.8% | $757 | $70 | $13 |
| TYPICAL end-of-day trailing | 0.33 | 25.0% | 7 | 4.0 | $501 | 37.6% | $705 | $204 | $51 |
| TYPICAL end-of-day trailing | 0.50 | 28.6% | 3 | 3.5 | $449 | 23.7% | $633 | $184 | $53 |
| TYPICAL end-of-day trailing | 1.00 | 34.5% | 2 | 2.9 | $390 | 14.1% | $607 | $217 | $75 |
| TYPICAL intraday trailing | 0.05 | 3.3% | 188 | 177.0 | $17,799 | 49.5% | $504 | -$17,294 | -$571 |
| TYPICAL intraday trailing | 0.10 | 10.1% | 52 | 21.2 | $2,219 | 51.3% | $690 | -$1,529 | -$154 |
| TYPICAL intraday trailing | 0.20 | 16.4% | 14 | 6.5 | $748 | 47.1% | $621 | -$126 | -$21 |
| TYPICAL intraday trailing | 0.33 | 19.2% | 6 | 5.2 | $621 | 27.9% | $504 | -$118 | -$23 |
| TYPICAL intraday trailing | 0.50 | 20.7% | 3 | 4.8 | $582 | 16.3% | $441 | -$141 | -$29 |
| TYPICAL intraday trailing | 1.00 | 30.0% | 2 | 3.3 | $434 | 10.0% | $439 | $6 | $2 |

Two things stand out. At small trade sizes (risk 0.05) a no-edge trader takes most of a year to pass and the monthly fee
eats everything. At large sizes the expected value turns positive **even with no edge**, and the next section explains why
that is not the good news it looks like.

The same for each firm's real rules and list prices:

| Rule set | Average trade (risk units) | Risk 0.10: chance of passing | Fee payments per pass (first fee, renewals, retries) | Cost per funded account | Average 12-month payout per funded account | Expected value per attempt | Best risk (challenge / funded) | Best risk: chance of passing | Cost per funded account | Average 12-month payout | Expected value per attempt |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Topstep Trading Combine 50K | +0.00 | 26.8% | 9.9 | $634 | $688 | $14 | 1.00 / 0.50 | 32.6% | $299 | $792 | $161 |
| Topstep Trading Combine 50K | -0.05 | 10.9% | 21.4 | $1,196 | $302 | -$97 | 1.00 / 0.33 | 29.2% | $317 | $513 | $57 |
| Apex Intraday Trail 50K | +0.00 | 2.0% | 50.8 | $45,178 | $611 | -$878 | 1.00 / 0.20 | 30.6% | $2,905 | $688 | -$679 |
| Apex Intraday Trail 50K | -0.05 | 0.9% | 113.0 | $100,565 | $196 | -$888 | 1.00 / 0.33 | 27.5% | $3,238 | $398 | -$781 |
| MFFU Rapid 50K | +0.00 | 26.6% | 3.8 | $786 | $616 | -$45 | 1.00 / 1.00 | 32.1% | $650 | $886 | $76 |
| MFFU Rapid 50K | -0.05 | 10.8% | 9.2 | $1,927 | $178 | -$190 | 1.00 / 1.00 | 28.4% | $735 | $741 | $2 |
| MFFU Builder 50K | +0.00 | 26.8% | 3.7 | $571 | $501 | -$19 | 1.00 / 0.20 | 37.5% | $408 | $631 | $84 |
| MFFU Builder 50K | -0.05 | 11.1% | 9.0 | $1,380 | $164 | -$135 | 1.00 / 0.50 | 33.8% | $452 | $422 | -$10 |
| Take Profit Trader Intraday 50K | +0.00 | 24.5% | 10.0 | $1,436 | $582 | -$210 | 1.00 / 1.00 | 27.1% | $520 | $810 | $79 |
| Take Profit Trader Intraday 50K | -0.05 | 10.0% | 21.3 | $2,780 | $189 | -$260 | 1.00 / 1.00 | 24.4% | $556 | $682 | $30 |
| Take Profit Trader EOD 50K | +0.00 | 27.0% | 9.9 | $1,921 | $635 | -$347 | 0.50 / 1.00 | 30.9% | $583 | $903 | $99 |
| Take Profit Trader EOD 50K | -0.05 | 11.2% | 20.9 | $3,694 | $203 | -$389 | 1.00 / 1.00 | 25.7% | $653 | $730 | $20 |
| Tradeify Select 50K, Flex payouts | +0.00 | 26.5% | 3.8 | $503 | $654 | $40 | 0.33 / 0.50 | 30.4% | $447 | $787 | $103 |
| Tradeify Select 50K, Flex payouts | -0.05 | 10.9% | 9.2 | $1,148 | $199 | -$103 | 1.00 / 0.50 | 26.1% | $511 | $521 | $3 |
| Tradeify Select 50K, Daily payouts | +0.00 | 26.2% | 3.8 | $509 | $689 | $47 | 1.00 / 1.00 | 30.7% | $443 | $964 | $160 |
| Tradeify Select 50K, Daily payouts | -0.05 | 10.8% | 9.2 | $1,156 | $215 | -$102 | 1.00 / 1.00 | 26.5% | $504 | $676 | $45 |
| Tradeify Growth Gauntlet 50K | +0.00 | 26.7% | 3.7 | $355 | $666 | $83 | 1.00 / 0.20 | 37.8% | $251 | $672 | $159 |
| Tradeify Growth Gauntlet 50K | -0.05 | 11.0% | 9.1 | $861 | $192 | -$74 | 1.00 / 0.20 | 33.7% | $282 | $347 | $22 |
| Bulenox Qualification 50K, trailing (funded rules third-party) | +0.00 | 6.6% | 15.1 | $1,420 | $764 | -$44 | 1.00 / 1.00 | 40.9% | $436 | $1,088 | $267 |
| Bulenox Qualification 50K, trailing (funded rules third-party) | -0.05 | 3.5% | 28.9 | $2,497 | $199 | -$80 | 1.00 / 0.20 | 37.5% | $453 | $313 | -$53 |
| Earn2Trade Gauntlet Mini 50K | +0.00 | 10.0% | 10.0 | $1,798 | $640 | -$116 | 1.00 / 1.00 | 29.2% | $710 | $717 | $2 |
| Earn2Trade Gauntlet Mini 50K | -0.05 | 4.4% | 22.5 | $3,861 | $296 | -$158 | 1.00 / 1.00 | 24.0% | $832 | $587 | -$59 |
| Elite Trader Funding 1 Step 50K | +0.00 | 24.3% | 10.0 | $1,749 | $638 | -$269 | 1.00 / 0.20 | 32.9% | $480 | $702 | $73 |
| Elite Trader Funding 1 Step 50K | -0.05 | 10.1% | 21.2 | $3,129 | $162 | -$298 | 0.50 / 0.33 | 20.3% | $568 | $337 | -$47 |
| TradeDay Quick Pay intraday 50K | +0.00 | 24.5% | 4.1 | $506 | $873 | $90 | 0.10 / 0.10 | 24.5% | $506 | $873 | $90 |
| TradeDay Quick Pay intraday 50K | -0.05 | 10.2% | 9.8 | $1,217 | $522 | -$71 | 0.50 / 0.20 | 20.4% | $608 | $538 | -$14 |
| TradeDay Fast Pass 50K | +0.00 | 26.6% | 3.8 | $931 | $470 | -$123 | 0.33 / 0.20 | 31.7% | $782 | $575 | -$66 |
| TradeDay Fast Pass 50K | -0.05 | 10.9% | 9.2 | $2,274 | $285 | -$217 | 1.00 / 0.20 | 27.5% | $901 | $394 | -$139 |
| Alpha Futures Zero 50K | +0.00 | 26.7% | 9.9 | $1,626 | $928 | -$186 | 1.00 / 0.10 | 37.6% | $416 | $928 | $193 |
| Alpha Futures Zero 50K | -0.05 | 11.0% | 21.2 | $3,422 | $499 | -$321 | 1.00 / 0.10 | 33.8% | $460 | $499 | $13 |
| Alpha Futures Standard 50K | +0.00 | 26.6% | 10.0 | $1,432 | $923 | -$135 | 1.00 / 0.10 | 32.4% | $418 | $923 | $164 |
| Alpha Futures Standard 50K | -0.05 | 10.9% | 21.4 | $3,031 | $491 | -$276 | 1.00 / 0.50 | 28.6% | $471 | $516 | $13 |
| LucidPro 50K | +0.00 | 26.9% | 3.7 | $527 | $608 | $22 | 1.00 / 0.33 | 37.5% | $393 | $744 | $131 |
| LucidPro 50K | -0.05 | 10.9% | 9.2 | $1,218 | $179 | -$113 | 1.00 / 0.33 | 34.5% | $423 | $434 | $4 |
| LucidFlex 50K | +0.00 | 26.7% | 3.8 | $352 | $388 | $10 | 0.33 / 0.33 | 30.8% | $311 | $680 | $114 |
| LucidFlex 50K | -0.05 | 11.0% | 9.1 | $786 | $182 | -$66 | 1.00 / 0.33 | 26.3% | $356 | $476 | $32 |
| FundedNext Futures Flex 50K | +0.00 | 23.7% | 4.2 | $410 | $460 | $12 | 0.33 / 0.33 | 28.4% | $351 | $539 | $54 |
| FundedNext Futures Flex 50K | -0.05 | 8.8% | 11.4 | $1,001 | $231 | -$68 | 1.00 / 0.33 | 24.3% | $401 | $378 | -$6 |
| FundedNext Futures Rapid Pro 50K | +0.00 | 26.5% | 3.8 | $781 | $571 | -$55 | 1.00 / 0.20 | 37.6% | $588 | $589 | $1 |
| FundedNext Futures Rapid Pro 50K | -0.05 | 10.9% | 9.2 | $1,717 | $389 | -$144 | 1.00 / 0.10 | 34.4% | $630 | $389 | -$83 |
| Top One Futures Elite ACCESS Intraday 50K | +0.00 | 2.0% | 50.0 | $1,942 | $466 | -$30 | 1.00 / 0.10 | 37.4% | $287 | $466 | $67 |
| Top One Futures Elite ACCESS Intraday 50K | -0.05 | 0.9% | 115.1 | $4,221 | $153 | -$35 | 1.00 / 0.33 | 34.2% | $295 | $274 | -$7 |

Counting the plans:

| Average trade (risk units) | Plans with positive expected value per attempt at risk 0.05 (range) | At risk 0.10 (range) | At the best risk pair (range) |
|---|---|---|---|
| No edge after costs (-0.05) | 0 of 21 (-$1,196 to -$39, median -$165) | 0 of 21 (-$888 to -$35, median -$135) | 11 of 21 (-$781 to $57, median $2) |
| No edge (0) | 1 of 21 (-$1,712 to $52, median -$103) | 8 of 21 (-$878 to $90, median -$44) | 19 of 21 (-$679 to $267, median $90) |
| +0.05 | 12 of 21 (-$1,845 to $912, median $297) | 19 of 21 (-$831 to $777, median $429) | 20 of 21 (-$385 to $1,167, median $661) |
| +0.10 | 15 of 21 (-$1,559 to $2,597, median $1,436) | 20 of 21 (-$690 to $2,921, median $1,849) | 21 of 21 ($144 to $3,877, median $2,456) |
| +0.20 | 17 of 21 (-$1,010 to $7,467, median $2,412) | 20 of 21 (-$1 to $12,633, median $5,378) | 21 of 21 ($1,688 to $13,472, median $6,083) |

With no edge after costs, **no plan** has a positive expected value at ordinary trade sizes.

## 6. The trap in those numbers: betting big is a coin flip the fee pays for

Why can a no-edge trader have a positive expected value at all? Because the deal is lopsided. If the funded account
loses, the firm absorbs the loss and the trader loses only the fee. If it wins, the trader is paid. That is a lottery
ticket, and with big enough bets the ticket is worth slightly more than some firms charge for it. The row for risk 1.00
(the whole loss limit on each trade) shows what that ticket looks like:

| Rule set | Average trade | Chance of passing at risk 1.00 | Trading days when passing | Cost per funded account | Funded accounts ever paid (same bet size) | Chance that one attempt ends with any payout at all | Funded alive after 1 month | Average payout per funded account | Expected value per attempt | Expected value per attempt if funded risk drops to 0.10 |
|---|---|---|---|---|---|---|---|---|---|---|
| TYPICAL static limit | +0.00 | 40.0% | 2 | $350 | 22.2% | 8.9% | 8.1% | $1,631 | $513 | $574 |
| TYPICAL static limit | -0.05 | 36.8% | 2 | $372 | 18.3% | 6.7% | 5.0% | $893 | $192 | $199 |
| TYPICAL end-of-day trailing | +0.00 | 37.6% | 2 | $366 | 17.3% | 6.5% | 5.2% | $1,104 | $278 | $307 |
| TYPICAL end-of-day trailing | -0.05 | 34.5% | 2 | $390 | 14.1% | 4.9% | 3.1% | $607 | $75 | $115 |
| TYPICAL intraday trailing | +0.00 | 33.4% | 2 | $399 | 12.4% | 4.2% | 4.0% | $813 | $138 | $238 |
| TYPICAL intraday trailing | -0.05 | 30.0% | 2 | $434 | 10.0% | 3.0% | 2.3% | $439 | $2 | $77 |
| Topstep Trading Combine 50K | +0.00 | 32.6% | 3 | $299 | 11.9% | 3.9% | 5.5% | $696 | $130 | $127 |
| Topstep Trading Combine 50K | -0.05 | 29.2% | 3 | $317 | 9.6% | 2.8% | 3.6% | $391 | $22 | -$4 |
| Apex Intraday Trail 50K | +0.00 | 30.6% | 1 | $2,905 | 11.6% | 3.6% | 6.0% | $445 | -$752 | -$703 |
| Apex Intraday Trail 50K | -0.05 | 27.5% | 1 | $3,238 | 9.3% | 2.6% | 4.0% | $270 | -$815 | -$836 |
| MFFU Rapid 50K | +0.00 | 32.1% | 3 | $650 | 25.1% | 8.1% | 0.0% | $886 | $76 | -$11 |
| MFFU Rapid 50K | -0.05 | 28.4% | 3 | $735 | 22.7% | 6.5% | 0.0% | $737 | $2 | -$158 |
| MFFU Builder 50K | +0.00 | 37.5% | 2 | $408 | 16.5% | 6.2% | 8.4% | $506 | $41 | $35 |
| MFFU Builder 50K | -0.05 | 33.8% | 2 | $452 | 13.2% | 4.4% | 5.6% | $332 | -$40 | -$98 |
| Take Profit Trader Intraday 50K | +0.00 | 27.1% | 3 | $520 | 25.1% | 6.8% | 0.0% | $810 | $79 | $17 |
| Take Profit Trader Intraday 50K | -0.05 | 24.4% | 3 | $556 | 22.7% | 5.5% | 0.0% | $682 | $30 | -$90 |
| Take Profit Trader EOD 50K | +0.00 | 30.8% | 5 | $584 | 33.3% | 10.2% | 0.0% | $903 | $98 | $16 |
| Take Profit Trader EOD 50K | -0.05 | 25.7% | 5 | $653 | 29.8% | 7.7% | 0.0% | $730 | $20 | -$116 |
| Tradeify Select 50K, Flex payouts | +0.00 | 30.3% | 4 | $448 | 11.7% | 3.5% | 4.9% | $771 | $98 | $62 |
| Tradeify Select 50K, Flex payouts | -0.05 | 26.1% | 4 | $511 | 9.4% | 2.5% | 3.1% | $442 | -$18 | -$81 |
| Tradeify Select 50K, Daily payouts | +0.00 | 30.7% | 4 | $443 | 33.2% | 10.2% | 3.7% | $946 | $160 | $75 |
| Tradeify Select 50K, Daily payouts | -0.05 | 26.5% | 4 | $504 | 29.5% | 7.8% | 2.3% | $666 | $45 | -$77 |
| Tradeify Growth Gauntlet 50K | +0.00 | 37.8% | 2 | $251 | 12.5% | 4.7% | 10.1% | $348 | $37 | $157 |
| Tradeify Growth Gauntlet 50K | -0.05 | 33.7% | 2 | $282 | 9.0% | 3.1% | 6.8% | $190 | -$31 | -$30 |
| Bulenox Qualification 50K, trailing (funded rules third-party) | +0.00 | 40.9% | 2 | $436 | 6.8% | 2.8% | 5.9% | $1,037 | $267 | $134 |
| Bulenox Qualification 50K, trailing (funded rules third-party) | -0.05 | 37.5% | 2 | $453 | 4.6% | 1.7% | 3.7% | $254 | -$69 | -$95 |
| Earn2Trade Gauntlet Mini 50K | +0.00 | 29.2% | 7 | $710 | 23.1% | 6.7% | 0.0% | $717 | $2 | -$20 |
| Earn2Trade Gauntlet Mini 50K | -0.05 | 24.0% | 7 | $832 | 19.0% | 4.6% | 0.0% | $587 | -$59 | -$129 |
| Elite Trader Funding 1 Step 50K | +0.00 | 32.9% | 5 | $480 | 8.8% | 2.9% | 6.7% | $510 | $15 | $52 |
| Elite Trader Funding 1 Step 50K | -0.05 | 29.7% | 5 | $495 | 6.7% | 2.0% | 4.7% | $236 | -$77 | -$99 |
| TradeDay Quick Pay intraday 50K | +0.00 | 24.4% | 6 | $508 | 25.1% | 6.1% | 0.0% | $502 | $10 | $89 |
| TradeDay Quick Pay intraday 50K | -0.05 | 20.4% | 6 | $609 | 22.7% | 4.6% | 0.0% | $454 | -$27 | -$18 |
| TradeDay Fast Pass 50K | +0.00 | 31.6% | 4 | $786 | 11.6% | 3.7% | 6.0% | $269 | -$162 | -$100 |
| TradeDay Fast Pass 50K | -0.05 | 27.5% | 4 | $901 | 9.4% | 2.6% | 4.1% | $182 | -$198 | -$170 |
| Alpha Futures Zero 50K | +0.00 | 37.6% | 2 | $416 | 22.0% | 8.3% | 8.9% | $515 | $37 | $193 |
| Alpha Futures Zero 50K | -0.05 | 33.8% | 2 | $460 | 18.0% | 6.1% | 6.2% | $346 | -$39 | $13 |
| Alpha Futures Standard 50K | +0.00 | 32.4% | 3 | $418 | 22.0% | 7.1% | 7.2% | $709 | $95 | $164 |
| Alpha Futures Standard 50K | -0.05 | 28.6% | 3 | $471 | 17.9% | 5.1% | 4.8% | $467 | $1 | $6 |
| LucidPro 50K | +0.00 | 37.5% | 1 | $393 | 11.0% | 4.1% | 7.2% | $468 | $28 | $81 |
| LucidPro 50K | -0.05 | 34.5% | 1 | $423 | 8.1% | 2.8% | 4.6% | $248 | -$60 | -$84 |
| LucidFlex 50K | +0.00 | 30.6% | 4 | $313 | 11.7% | 3.6% | 5.2% | $478 | $54 | $23 |
| LucidFlex 50K | -0.05 | 26.3% | 4 | $356 | 9.4% | 2.5% | 3.5% | $330 | -$6 | -$46 |
| FundedNext Futures Flex 50K | +0.00 | 28.0% | 4 | $355 | 11.7% | 3.3% | 5.3% | $386 | $9 | $29 |
| FundedNext Futures Flex 50K | -0.05 | 24.3% | 4 | $401 | 9.3% | 2.3% | 3.5% | $262 | -$34 | -$41 |
| FundedNext Futures Rapid Pro 50K | +0.00 | 37.6% | 1 | $588 | 11.1% | 4.2% | 7.8% | $222 | -$136 | -$6 |
| FundedNext Futures Rapid Pro 50K | -0.05 | 34.4% | 1 | $630 | 8.0% | 2.8% | 4.9% | $117 | -$176 | -$83 |
| Top One Futures Elite ACCESS Intraday 50K | +0.00 | 37.4% | 1 | $287 | 17.8% | 6.6% | 6.6% | $316 | $11 | $67 |
| Top One Futures Elite ACCESS Intraday 50K | -0.05 | 34.2% | 1 | $295 | 14.6% | 5.0% | 4.7% | $231 | -$22 | -$49 |

Read the column "Chance that one attempt ends with any payout at all": 3% to 10% across the firm plans with no
edge. So more than nine attempts in ten lose the fee, and the positive average comes from the rare one that pays.
After a small cost drag most of these averages are close to zero or negative. And this is the behaviour the firms' small
print is written against. Topstep's Prohibited Conduct list ends with anything it decides "at its sole discretion ... is
not a viable strategy, or is not responsible trading", with denial of a payout among the penalties; an Apex legacy
compliance page calls a maximum-size trade to clear the drawdown a "windfall" strategy that can forfeit the payout
([sources/raw_conduct_rules.md](sources/raw_conduct_rules.md)). The simulator assumes every payout the written rules
allow is paid. For a bet-big strategy that assumption is the weakest link.

So there are two honest readings of "passing without an edge": at ordinary sizes you lose the fees slowly; at huge sizes
you buy a fairly priced lottery ticket that the seller may decline to honour. Neither is a way to make money.

## 4b. With a small real edge

The same tables for a trader whose average trade really is +0.05, +0.10 or +0.20 risk units. The three TYPICAL sets and
two firm plans are shown here; all 24 rule sets are in `out/T4_edge_firms.md`.

| Rule set | Average trade (risk units) | Risk 0.10: chance of passing | Fee payments per pass (first fee, renewals, retries) | Cost per funded account | Average 12-month payout per funded account | Expected value per attempt | Best risk (challenge / funded) | Best risk: chance of passing | Cost per funded account | Average 12-month payout | Expected value per attempt |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TYPICAL static limit | +0.05 | 68.8% | 5.7 | $669 | $3,524 | $1,965 | 0.10 / 0.10 | 68.8% | $669 | $3,524 | $1,965 |
| TYPICAL static limit | +0.10 | 87.2% | 3.8 | $479 | $6,586 | $5,325 | 0.05 / 1.00 | 98.2% | $856 | $7,163 | $6,194 |
| TYPICAL static limit | +0.20 | 98.2% | 2.3 | $326 | $16,092 | $15,487 | 0.05 / 0.50 | 100.0% | $505 | $21,343 | $20,831 |
| TYPICAL end-of-day trailing | +0.05 | 49.3% | 5.7 | $667 | $2,053 | $683 | 0.10 / 0.05 | 49.3% | $667 | $2,454 | $881 |
| TYPICAL end-of-day trailing | +0.10 | 70.9% | 3.8 | $480 | $4,796 | $3,060 | 0.05 / 1.00 | 92.7% | $849 | $5,079 | $3,919 |
| TYPICAL end-of-day trailing | +0.20 | 93.7% | 2.3 | $327 | $14,093 | $12,904 | 0.05 / 1.00 | 99.8% | $504 | $15,518 | $14,985 |
| TYPICAL intraday trailing | +0.05 | 46.0% | 5.7 | $667 | $1,899 | $567 | 0.10 / 0.05 | 46.0% | $667 | $2,433 | $812 |
| TYPICAL intraday trailing | +0.10 | 66.9% | 3.8 | $481 | $4,539 | $2,715 | 0.05 / 0.10 | 91.7% | $847 | $4,539 | $3,384 |
| TYPICAL intraday trailing | +0.20 | 91.9% | 2.3 | $328 | $13,838 | $12,410 | 0.05 / 0.10 | 99.7% | $504 | $13,838 | $13,299 |
| Topstep Trading Combine 50K | +0.05 | 49.4% | 5.7 | $428 | $1,856 | $705 | 0.05 / 0.10 | 68.8% | $789 | $1,856 | $734 |
| Topstep Trading Combine 50K | +0.10 | 70.8% | 3.8 | $335 | $4,013 | $2,605 | 0.05 / 0.10 | 92.5% | $516 | $4,013 | $3,235 |
| Topstep Trading Combine 50K | +0.20 | 93.8% | 2.3 | $260 | $10,511 | $9,619 | 0.05 / 0.10 | 99.8% | $347 | $10,511 | $10,144 |
| Tradeify Select 50K, Flex payouts | +0.05 | 48.8% | 2.0 | $299 | $1,793 | $730 | 0.05 / 0.10 | 68.6% | $228 | $1,793 | $1,074 |
| Tradeify Select 50K, Flex payouts | +0.10 | 70.4% | 1.4 | $224 | $3,951 | $2,624 | 0.05 / 0.10 | 92.4% | $184 | $3,951 | $3,483 |
| Tradeify Select 50K, Flex payouts | +0.20 | 93.6% | 1.1 | $182 | $10,384 | $9,546 | 0.05 / 0.10 | 99.8% | $174 | $10,384 | $10,190 |

An edge changes everything, and quickly: at +0.10 most challenges are passed and the funded account pays several
thousand dollars a year. The catch is knowing that you have one. Telling a real +0.10 from luck takes hundreds of trades:

| True average trade (risk units) | Win rate that goes with it (equal-sized wins and losses) | Trades before the average stands 2 standard errors above zero | Months at 2 trades a day |
|---|---|---|---|
| +0.05 | 52.5% | 1,596 | 38 |
| +0.10 | 55.0% | 396 | 9 |
| +0.20 | 60.0% | 96 | 2 |

A few good weeks prove nothing. A challenge passed by luck leads to a funded account that is then lost (section 4d).

## 4c. The trade size that passes most often is not the one that pays most

| Rule set | Average trade | Risk with the best chance of passing | That chance | Funded risk with the highest 12-month payout | That payout | Funded accounts alive after 12 months at that risk | Risk pair with the highest expected value (challenge / funded) | That expected value per attempt |
|---|---|---|---|---|---|---|---|---|
| TYPICAL static limit | +0.00 | 0.20 | 40.2% | 0.33 | $1,811 | 0.0% | 1.00 / 0.33 | $585 |
| TYPICAL static limit | +0.05 | 0.05 | 87.0% | 0.10 | $3,524 | 8.9% | 0.10 / 0.10 | $1,965 |
| TYPICAL static limit | +0.10 | 0.05 | 98.2% | 1.00 | $7,163 | 9.7% | 0.05 / 1.00 | $6,194 |
| TYPICAL static limit | +0.20 | 0.05 | 100.0% | 0.50 | $21,343 | 23.1% | 0.05 / 0.50 | $20,831 |
| TYPICAL end-of-day trailing | +0.00 | 1.00 | 37.6% | 0.10 | $1,181 | 0.0% | 1.00 / 0.10 | $307 |
| TYPICAL end-of-day trailing | +0.05 | 0.05 | 68.7% | 0.05 | $2,454 | 41.5% | 0.10 / 0.05 | $881 |
| TYPICAL end-of-day trailing | +0.10 | 0.05 | 92.7% | 1.00 | $5,079 | 6.7% | 0.05 / 1.00 | $3,919 |
| TYPICAL end-of-day trailing | +0.20 | 0.05 | 99.8% | 1.00 | $15,518 | 20.1% | 0.05 / 1.00 | $14,985 |
| TYPICAL intraday trailing | +0.00 | 1.00 | 33.4% | 0.05 | $1,167 | 16.1% | 1.00 / 0.05 | $256 |
| TYPICAL intraday trailing | +0.05 | 0.05 | 66.6% | 0.05 | $2,433 | 40.0% | 0.10 / 0.05 | $812 |
| TYPICAL intraday trailing | +0.10 | 0.05 | 91.7% | 0.10 | $4,539 | 22.6% | 0.05 / 0.10 | $3,384 |
| TYPICAL intraday trailing | +0.20 | 0.05 | 99.7% | 0.10 | $13,838 | 68.9% | 0.05 / 0.10 | $13,299 |
| Topstep Trading Combine 50K | +0.00 | 1.00 | 32.6% | 0.50 | $792 | 0.1% | 1.00 / 0.50 | $161 |
| Topstep Trading Combine 50K | +0.05 | 0.05 | 68.8% | 0.10 | $1,856 | 10.0% | 0.05 / 0.10 | $734 |
| Topstep Trading Combine 50K | +0.10 | 0.05 | 92.5% | 0.10 | $4,013 | 28.1% | 0.05 / 0.10 | $3,235 |
| Topstep Trading Combine 50K | +0.20 | 0.05 | 99.8% | 0.10 | $10,511 | 73.7% | 0.05 / 0.10 | $10,144 |
| Apex Intraday Trail 50K | +0.00 | 1.00 | 30.6% | 0.20 | $688 | 0.0% | 1.00 / 0.20 | -$679 |
| Apex Intraday Trail 50K | +0.05 | 1.00 | 33.8% | 0.10 | $1,496 | 0.9% | 1.00 / 0.10 | -$385 |
| Apex Intraday Trail 50K | +0.10 | 0.20 | 38.8% | 0.10 | $2,667 | 0.6% | 0.20 / 0.10 | $144 |
| Apex Intraday Trail 50K | +0.20 | 0.20 | 60.0% | 0.20 | $4,658 | 0.0% | 0.20 / 0.20 | $1,907 |
| Tradeify Select 50K, Flex payouts | +0.00 | 0.33 | 30.4% | 0.50 | $787 | 0.0% | 0.33 / 0.50 | $103 |
| Tradeify Select 50K, Flex payouts | +0.05 | 0.05 | 68.6% | 0.10 | $1,793 | 10.0% | 0.05 / 0.10 | $1,074 |
| Tradeify Select 50K, Flex payouts | +0.10 | 0.05 | 92.4% | 0.10 | $3,951 | 28.1% | 0.05 / 0.10 | $3,483 |
| Tradeify Select 50K, Flex payouts | +0.20 | 0.05 | 99.8% | 0.10 | $10,384 | 73.5% | 0.05 / 0.10 | $10,190 |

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

| Rule set | Average trade | Risk per trade | Alive after 1 month | 3 months | 6 months | 12 months | Median life (trading days) | Closed by a rule breach within 12 months | Closed by the payout limit or moved to live | Ever paid | Average day of first payout | Average number of payouts in 12 months | Average total payout | Median total payout | If every payout is taken at once instead: ever paid | Average total payout | Median total payout | Alive after 3 months |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| TYPICAL end-of-day trailing | -0.05 | 0.10 | 72.1% | 20.7% | 3.7% | 0.1% | 34 | 99.9% | 0.0% | 12.6% | 51 | 0.3 | $205 | $0 | 53.1% | $723 | $720 | 8.6% |
| TYPICAL end-of-day trailing | -0.05 | 0.20 | 22.8% | 1.1% | 0.0% | 0.0% | 12 | 100.0% | 0.0% | 17.3% | 17 | 0.4 | $396 | $0 | 52.8% | $757 | $720 | 0.0% |
| TYPICAL end-of-day trailing | +0.00 | 0.10 | 80.9% | 36.4% | 12.2% | 1.5% | 46 | 98.5% | 0.0% | 28.8% | 53 | 1.0 | $710 | $0 | 68.1% | $1,181 | $720 | 14.7% |
| TYPICAL end-of-day trailing | +0.00 | 0.20 | 31.5% | 3.0% | 0.1% | 0.0% | 14 | 100.0% | 0.0% | 27.0% | 17 | 0.8 | $780 | $0 | 61.7% | $990 | $720 | 0.0% |
| TYPICAL end-of-day trailing | +0.05 | 0.10 | 87.7% | 54.3% | 28.5% | 8.1% | 71 | 91.9% | 0.0% | 50.9% | 51 | 2.7 | $2,053 | $720 | 81.0% | $1,866 | $1,440 | 21.9% |
| TYPICAL end-of-day trailing | +0.05 | 0.20 | 41.5% | 7.2% | 0.6% | 0.0% | 17 | 100.0% | 0.0% | 38.9% | 17 | 1.5 | $1,509 | $0 | 69.9% | $1,260 | $720 | 0.0% |
| TYPICAL end-of-day trailing | +0.10 | 0.10 | 92.5% | 70.6% | 49.6% | 24.5% | 125 | 75.5% | 0.0% | 71.7% | 45 | 6.3 | $4,796 | $3,600 | 89.8% | $2,813 | $2,160 | 29.2% |
| TYPICAL end-of-day trailing | +0.10 | 0.20 | 51.8% | 14.8% | 2.4% | 0.0% | 23 | 100.0% | 0.0% | 51.7% | 16 | 2.7 | $2,877 | $1,080 | 77.1% | $1,567 | $1,440 | 0.0% |
| TYPICAL end-of-day trailing | +0.20 | 0.10 | 97.7% | 91.4% | 83.8% | 70.4% | over 252 | 29.6% | 0.0% | 93.9% | 32 | 17.7 | $14,093 | $15,480 | 97.8% | $5,110 | $4,320 | 38.0% |
| TYPICAL end-of-day trailing | +0.20 | 0.20 | 71.2% | 39.9% | 17.0% | 3.0% | 47 | 97.0% | 0.0% | 74.2% | 14 | 8.6 | $9,944 | $5,400 | 87.8% | $2,301 | $1,800 | 0.0% |
| Topstep Trading Combine 50K | -0.05 | 0.10 | 75.6% | 22.4% | 4.5% | 0.2% | 35 | 99.8% | 0.0% | 19.0% | 41 | 0.7 | $216 | $0 | 59.4% | $302 | $270 | 2.1% |
| Topstep Trading Combine 50K | -0.05 | 0.20 | 24.5% | 2.0% | 0.1% | 0.0% | 12 | 100.0% | 0.0% | 19.8% | 16 | 0.5 | $377 | $0 | 52.4% | $396 | $180 | 0.1% |
| Topstep Trading Combine 50K | +0.00 | 0.10 | 83.4% | 38.3% | 13.9% | 2.0% | 48 | 98.0% | 0.0% | 36.3% | 42 | 2.0 | $688 | $0 | 72.4% | $437 | $270 | 2.8% |
| Topstep Trading Combine 50K | +0.00 | 0.20 | 33.1% | 4.9% | 0.3% | 0.0% | 15 | 100.0% | 0.0% | 29.0% | 16 | 0.9 | $730 | $0 | 60.6% | $561 | $180 | 0.2% |
| Topstep Trading Combine 50K | +0.05 | 0.10 | 89.2% | 56.2% | 31.1% | 10.0% | 75 | 90.0% | 0.0% | 57.1% | 41 | 4.8 | $1,856 | $360 | 83.3% | $619 | $270 | 3.6% |
| Topstep Trading Combine 50K | +0.05 | 0.20 | 42.6% | 10.4% | 1.5% | 0.0% | 18 | 100.0% | 0.0% | 40.1% | 16 | 1.6 | $1,394 | $0 | 68.1% | $808 | $180 | 0.8% |
| Topstep Trading Combine 50K | +0.10 | 0.10 | 93.2% | 71.9% | 52.2% | 28.1% | 135 | 71.9% | 0.0% | 75.2% | 37 | 9.4 | $4,013 | $3,240 | 91.0% | $866 | $450 | 5.3% |
| Topstep Trading Combine 50K | +0.10 | 0.20 | 52.6% | 19.0% | 4.4% | 0.2% | 23 | 99.8% | 0.0% | 51.7% | 15 | 2.8 | $2,575 | $720 | 74.9% | $1,195 | $540 | 2.1% |
| Topstep Trading Combine 50K | +0.20 | 0.10 | 98.0% | 92.2% | 85.6% | 73.7% | over 252 | 26.3% | 0.0% | 94.5% | 28 | 20.7 | $10,511 | $11,520 | 97.9% | $1,842 | $810 | 14.8% |
| Topstep Trading Combine 50K | +0.20 | 0.20 | 71.2% | 43.7% | 21.6% | 5.3% | 52 | 94.7% | 0.0% | 72.9% | 14 | 7.7 | $8,154 | $4,680 | 85.9% | $2,815 | $900 | 10.1% |
| Apex Intraday Trail 50K | -0.05 | 0.10 | 72.6% | 18.1% | 3.2% | 0.1% | 32 | 99.4% | 0.5% | 13.0% | 46 | 0.3 | $189 | $0 | 13.2% | $196 | $0 | 18.1% |
| Apex Intraday Trail 50K | -0.05 | 0.20 | 19.4% | 1.6% | 0.0% | 0.0% | 11 | 99.7% | 0.3% | 17.6% | 15 | 0.3 | $339 | $0 | 17.7% | $351 | $0 | 1.7% |
| Apex Intraday Trail 50K | +0.00 | 0.10 | 80.8% | 32.3% | 9.9% | 0.5% | 42 | 95.3% | 4.2% | 27.4% | 47 | 0.8 | $594 | $0 | 27.9% | $611 | $0 | 32.7% |
| Apex Intraday Trail 50K | +0.00 | 0.20 | 27.3% | 4.0% | 0.1% | 0.0% | 13 | 98.8% | 1.2% | 25.9% | 15 | 0.5 | $671 | $0 | 26.1% | $688 | $0 | 4.2% |
| Apex Intraday Trail 50K | +0.05 | 0.10 | 87.4% | 49.8% | 20.8% | 1.0% | 63 | 80.9% | 18.1% | 47.7% | 46 | 1.9 | $1,473 | $0 | 48.1% | $1,496 | $0 | 50.2% |
| Apex Intraday Trail 50K | +0.05 | 0.20 | 36.4% | 8.3% | 0.2% | 0.0% | 15 | 95.7% | 4.3% | 35.8% | 15 | 1.0 | $1,263 | $0 | 35.9% | $1,277 | $0 | 8.4% |
| Apex Intraday Trail 50K | +0.10 | 0.10 | 91.9% | 66.0% | 27.0% | 0.6% | 91 | 56.0% | 43.4% | 67.5% | 42 | 3.3 | $2,645 | $3,100 | 68.1% | $2,667 | $3,100 | 66.5% |
| Apex Intraday Trail 50K | +0.10 | 0.20 | 46.1% | 14.2% | 0.3% | 0.0% | 19 | 88.7% | 11.3% | 46.7% | 14 | 1.5 | $2,166 | $0 | 46.7% | $2,178 | $0 | 14.3% |
| Apex Intraday Trail 50K | +0.20 | 0.10 | 97.4% | 82.1% | 11.7% | 0.0% | 88 | 14.6% | 85.4% | 91.9% | 32 | 5.3 | $4,283 | $4,700 | 92.0% | $4,297 | $4,700 | 82.1% |
| Apex Intraday Trail 50K | +0.20 | 0.20 | 66.1% | 23.6% | 0.1% | 0.0% | 43 | 62.0% | 38.0% | 68.1% | 13 | 3.1 | $4,644 | $4,700 | 68.3% | $4,658 | $4,700 | 23.8% |
| Tradeify Growth Gauntlet 50K | -0.05 | 0.10 | 71.8% | 21.4% | 4.1% | 0.1% | 34 | 99.6% | 0.3% | 9.7% | 59 | 0.2 | $173 | $0 | 9.7% | $192 | $0 | 20.8% |
| Tradeify Growth Gauntlet 50K | -0.05 | 0.20 | 23.2% | 3.0% | 0.3% | 0.0% | 12 | 99.4% | 0.6% | 17.4% | 16 | 0.3 | $304 | $0 | 17.3% | $342 | $0 | 2.1% |
| Tradeify Growth Gauntlet 50K | +0.00 | 0.10 | 80.7% | 37.3% | 12.9% | 0.9% | 47 | 95.6% | 3.5% | 24.9% | 62 | 0.6 | $618 | $0 | 24.9% | $666 | $0 | 36.1% |
| Tradeify Growth Gauntlet 50K | +0.00 | 0.20 | 32.4% | 7.3% | 1.3% | 0.0% | 14 | 96.9% | 3.1% | 27.2% | 17 | 0.6 | $636 | $0 | 27.0% | $662 | $0 | 5.5% |
| Tradeify Growth Gauntlet 50K | +0.05 | 0.10 | 87.7% | 55.1% | 25.6% | 1.9% | 73 | 80.4% | 17.6% | 47.6% | 59 | 1.6 | $1,637 | $0 | 47.8% | $1,761 | $0 | 53.4% |
| Tradeify Growth Gauntlet 50K | +0.05 | 0.20 | 42.4% | 14.3% | 2.6% | 0.1% | 18 | 89.3% | 10.7% | 38.8% | 16 | 1.0 | $1,233 | $0 | 38.5% | $1,223 | $0 | 11.2% |
| Tradeify Growth Gauntlet 50K | +0.10 | 0.10 | 92.6% | 70.7% | 33.1% | 1.2% | 100 | 53.4% | 45.4% | 69.9% | 52 | 2.9 | $3,024 | $4,230 | 69.9% | $3,375 | $4,050 | 68.9% |
| Tradeify Growth Gauntlet 50K | +0.10 | 0.20 | 53.1% | 22.3% | 3.3% | 0.0% | 24 | 75.2% | 24.8% | 51.6% | 16 | 1.7 | $2,109 | $990 | 51.3% | $2,067 | $1,350 | 18.6% |
| Tradeify Growth Gauntlet 50K | +0.20 | 0.10 | 97.8% | 80.2% | 12.4% | 0.0% | 87 | 12.1% | 87.8% | 93.6% | 37 | 4.5 | $4,815 | $5,310 | 93.6% | $5,839 | $6,750 | 85.3% |
| Tradeify Growth Gauntlet 50K | +0.20 | 0.20 | 72.3% | 26.3% | 0.8% | 0.0% | 45 | 40.5% | 59.5% | 74.2% | 14 | 3.2 | $4,040 | $6,390 | 74.0% | $4,043 | $6,750 | 23.8% |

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

| Rule set | Break-even average trade, best risk sizes | Break-even at risk 0.10 in both phases | Break-even at risk 0.05 in both phases |
|---|---|---|---|
| TYPICAL static limit | -0.18 | -0.01 | +0.04 |
| TYPICAL end-of-day trailing | -0.13 | +0.00 | +0.04 |
| TYPICAL intraday trailing | -0.10 | +0.00 | +0.04 |
| Topstep Trading Combine 50K | -0.10 | +0.00 | +0.05 |
| Apex Intraday Trail 50K | +0.10 | +0.20 | above +0.50 |
| MFFU Rapid 50K | -0.04 | +0.02 | +0.03 |
| MFFU Builder 50K | -0.03 | +0.01 | +0.02 |
| Take Profit Trader Intraday 50K | -0.08 | +0.04 | +0.08 |
| Take Profit Trader EOD 50K | -0.06 | +0.04 | +0.09 |
| Tradeify Select 50K, Flex payouts | -0.05 | +0.00 | +0.02 |
| Tradeify Select 50K, Daily payouts | -0.08 | +0.00 | +0.02 |
| Tradeify Growth Gauntlet 50K | -0.06 | -0.01 | +0.01 |
| Bulenox Qualification 50K, trailing (funded rules third-party) | -0.03 | +0.03 | +0.21 |
| Earn2Trade Gauntlet Mini 50K | +0.00 | +0.05 | +0.17 |
| Elite Trader Funding 1 Step 50K | -0.02 | +0.04 | above +0.50 |
| TradeDay Quick Pay intraday 50K | -0.03 | -0.01 | +0.00 |
| TradeDay Fast Pass 50K | +0.02 | +0.03 | +0.04 |
| Alpha Futures Zero 50K | -0.05 | +0.03 | +0.06 |
| Alpha Futures Standard 50K | -0.05 | +0.02 | +0.05 |
| LucidPro 50K | -0.05 | +0.00 | +0.02 |
| LucidFlex 50K | -0.08 | +0.00 | +0.02 |
| FundedNext Futures Flex 50K | -0.04 | +0.00 | above +0.50 |
| FundedNext Futures Rapid Pro 50K | +0.01 | +0.02 | +0.03 |
| Top One Futures Elite ACCESS Intraday 50K | -0.03 | +0.06 | above +0.50 |

At ordinary sizes (risk 0.10) the break-even is between about zero and +0.06 at every plan except Apex: fees are not the main
obstacle, having any edge at all is. At small sizes (0.05) monthly-fee plans need a real edge just to cover renewals,
and plans with a time limit cannot be passed at that size at all. The negative numbers in the first column are the
lottery ticket again: with all-in bets a trader can lose a little on every trade and still come out even on average.

## 5. The repository's Nasdaq rule under each firm's rules

What was fed in, and how rough it is: the only inputs are the figures printed in `HOW_TO_USE.md` (no trade list, no
prices). The "In and out only" version (never holds overnight, so it is the only one prop rules allow) is 1,340 trades in
15 years, +10% a year, 59% winners, worst drop 13%. `nq_approx.py` builds a trade generator that reproduces those
four numbers:

| Quantity | Variant B: in and out only (per trade) | Variant A: stay long + day trade (per day) |
|---|---|---|
| Documented: return per year / worst drop | +10% / 13% | +27% / 28% |
| Fitted model reproduces: return per year / median worst drop | 10.0% / 13.0% | 27.0% / 28.0% |
| Share of winning steps | 59% (documented) | 54% of days (model output, not documented) |
| Average step, % of exposure | +0.110% | +0.103% |
| Spread (standard deviation) of a step | 0.87% | 1.23% |
| Average win / average loss | 0.68% / 0.71% (ratio 0.96) | n/a |
| Average trade in units of the average loss | +0.15 | n/a |
| Steps per trading day | 0.354 | 1 |
| Per 1 MNQ ($56,000): average step / spread | $+62 / $485 | $+57 / $691 |
| Worst drop in the model, 10th to 90th percentile | 10% to 18% | n/a |

So the rule's edge, as documented, is about +0.15 of an average loss per trade, with roughly one trade every
three days. Best position size per plan (of 1, 2, 3, 5, 10 MNQ), for the documented edge, for half of it, and for the
"Stay long + day trade" version that no firm here would allow because it holds overnight:

| Rule set | In and out: best size (MNQ) | Pass chance | Days to pass | Expected value per attempt | Half edge: best size | Pass chance | Days to pass | Expected value per attempt | Stay long (if overnight were allowed): best size | Pass chance | Days to pass | Expected value per attempt |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| TYPICAL static limit | 1 | 69.2% | 84 | $2,087 | 1 | 54.7% | 93 | $933 | 1 | 54.5% | 19 | $1,567 |
| TYPICAL end-of-day trailing | 1 | 50.6% | 61 | $799 | 5 | 30.7% | 6 | $317 | 1 | 39.4% | 14 | $557 |
| TYPICAL intraday trailing | 1 | 44.8% | 57 | $598 | 10 | 23.9% | 4 | $235 | 1 | 33.0% | 12 | $359 |
| Topstep Trading Combine 50K | 1 | 50.5% | 61 | $952 | 2 | 31.1% | 23 | $302 | 1 | 38.1% | 16 | $699 |
| Apex Intraday Trail 50K | 2 | 21.2% | 12 | -$591 | 2 | 17.2% | 12 | -$744 | 1 | 26.6% | 10 | -$477 |
| MFFU Rapid 50K | 1 | 49.7% | 60 | $773 | 1 | 37.1% | 64 | $217 | 1 | 37.2% | 17 | $287 |
| MFFU Builder 50K | 1 | 50.6% | 61 | $738 | 1 | 37.7% | 64 | $237 | 1 | 39.8% | 14 | $430 |
| Take Profit Trader Intraday 50K | 1 | 44.7% | 57 | $362 | 2 | 24.2% | 22 | $35 | 1 | 31.5% | 16 | $211 |
| Take Profit Trader EOD 50K | 1 | 51.0% | 62 | $366 | 2 | 31.2% | 28 | $57 | 1 | 38.1% | 18 | $317 |
| Tradeify Select 50K, Flex payouts | 1 | 49.5% | 62 | $974 | 1 | 36.6% | 65 | $331 | 1 | 34.7% | 22 | $540 |
| Tradeify Select 50K, Daily payouts | 1 | 49.4% | 62 | $937 | 1 | 36.6% | 65 | $335 | 1 | 34.6% | 22 | $430 |
| Tradeify Growth Gauntlet 50K | 1 | 50.2% | 60 | $761 | 1 | 37.4% | 63 | $287 | 1 | 40.1% | 14 | $467 |
| Bulenox Qualification 50K, trailing (funded rules third-party) | 10 | 22.5% | 3 | $689 | 10 | 20.5% | 3 | $194 | 1 | 33.5% | 11 | $812 |
| Earn2Trade Gauntlet Mini 50K | 1 | 11.6% | 30 | -$60 | 1 | 7.8% | 30 | -$116 | 1 | 12.7% | 17 | -$90 |
| Elite Trader Funding 1 Step 50K | 2 | 32.0% | 17 | $238 | 2 | 26.3% | 18 | $39 | 1 | 32.6% | 12 | $522 |
| TradeDay Quick Pay intraday 50K | 1 | 43.4% | 70 | $416 | 1 | 31.1% | 74 | $136 | 1 | 25.9% | 35 | $89 |
| TradeDay Fast Pass 50K | 1 | 50.3% | 61 | $429 | 1 | 37.5% | 64 | $86 | 1 | 36.7% | 19 | $131 |
| Alpha Futures Zero 50K | 1 | 51.1% | 61 | $325 | 2 | 34.1% | 22 | $26 | 1 | 40.2% | 14 | $427 |
| Alpha Futures Standard 50K | 1 | 50.2% | 61 | $655 | 2 | 29.9% | 25 | $175 | 1 | 37.7% | 18 | $729 |
| LucidPro 50K | 1 | 49.7% | 60 | $845 | 1 | 37.2% | 63 | $274 | 1 | 39.1% | 14 | $505 |
| LucidFlex 50K | 1 | 49.7% | 62 | $763 | 1 | 37.1% | 65 | $302 | 1 | 34.8% | 22 | $397 |
| FundedNext Futures Flex 50K | 1 | 41.7% | 46 | $496 | 1 | 31.1% | 47 | $183 | 1 | 28.8% | 18 | $216 |
| FundedNext Futures Rapid Pro 50K | 1 | 49.6% | 60 | $356 | 1 | 37.2% | 63 | $66 | 1 | 39.2% | 14 | $146 |
| Top One Futures Elite ACCESS Intraday 50K | 2 | 25.6% | 13 | $125 | 2 | 20.5% | 13 | $36 | 1 | 33.5% | 11 | $173 |

(Every size: `out/T10_nq_B.md`, `out/T10_nq_B_half.md`, `out/T10_nq_A.md`.)

What this says:

- The smallest size is best almost everywhere. Larger sizes hit the loss limit: at 1 MNQ the rule's documented worst
  drop of 13% is about $7,280, which is 3.6 times a $2,000 limit.
- At 1 MNQ it passes 42% to 51% of the time where there is no time limit, which is far below the "edge" tables
  above because the rule trades rarely and its losses are large next to the limit. It takes 46 to 70 trading
  days, about three months, so monthly-fee plans cost several renewals.
- Expected value per attempt is $163 to $974 (positive at 17 of 21 plans). With half the
  edge: -$192 to $335 (positive at 13). Plans with 30 or 60 day limits suit it badly: it trades too rarely to get there in time.
- Take this as a ceiling, not a forecast. The generator has the backtest's full edge, independent trades, and no bad
  years; the real rule has been behind simply holding since January 2024. And Take Profit Trader, Alpha Futures,
  Top One, Elite Trader Funding and Apex (funded stage) are reported to forbid automated trading.

## 6 (continued). Streaks

Independent simulated trades understate losing streaks. The streaky version switches between a good and a bad regime
(win rate 10 points above or below its average, 20 trades per regime on average) with the same long-run average.

| Rule set | Average trade | Risk | Pass chance: independent trades | Pass chance: streaky | Funded alive at 6 months: independent | Streaky | 12-month payout: independent | Streaky | Expected value per attempt: independent | Streaky |
|---|---|---|---|---|---|---|---|---|---|---|
| TYPICAL static limit | +0.00 | 0.10 | 40.0% | 41.0% | 14.6% | 9.1% | $1,784 | $1,996 | $267 | $480 |
| TYPICAL static limit | +0.00 | 0.20 | 40.2% | 41.4% | 0.1% | 0.1% | $1,804 | $2,173 | $542 | $731 |
| TYPICAL static limit | +0.10 | 0.10 | 87.2% | 76.5% | 52.7% | 32.4% | $6,586 | $5,565 | $5,325 | $3,907 |
| TYPICAL static limit | +0.10 | 0.20 | 69.0% | 62.6% | 2.7% | 1.8% | $4,503 | $4,601 | $2,900 | $2,691 |
| TYPICAL end-of-day trailing | +0.00 | 0.10 | 26.9% | 30.2% | 12.2% | 7.8% | $1,181 | $1,340 | $24 | $160 |
| TYPICAL end-of-day trailing | +0.00 | 0.20 | 29.1% | 32.9% | 0.1% | 0.1% | $990 | $1,184 | $144 | $246 |
| TYPICAL end-of-day trailing | +0.10 | 0.10 | 70.9% | 61.1% | 49.6% | 30.1% | $4,796 | $3,948 | $3,060 | $2,128 |
| TYPICAL end-of-day trailing | +0.10 | 0.20 | 53.2% | 51.4% | 2.4% | 1.6% | $2,877 | $3,102 | $1,362 | $1,432 |
| TYPICAL intraday trailing | +0.00 | 0.10 | 24.7% | 28.1% | 10.0% | 7.0% | $1,111 | $1,247 | $5 | $121 |
| TYPICAL intraday trailing | +0.00 | 0.20 | 24.5% | 29.0% | 0.1% | 0.1% | $799 | $1,020 | $63 | $162 |
| TYPICAL intraday trailing | +0.10 | 0.10 | 66.9% | 57.8% | 45.9% | 28.0% | $4,539 | $3,746 | $2,715 | $1,898 |
| TYPICAL intraday trailing | +0.10 | 0.20 | 46.0% | 45.5% | 1.9% | 1.4% | $2,471 | $2,764 | $982 | $1,107 |
| Topstep Trading Combine 50K | +0.00 | 0.10 | 26.8% | 30.0% | 13.9% | 10.3% | $688 | $913 | $14 | $124 |
| Topstep Trading Combine 50K | +0.00 | 0.20 | 29.0% | 33.0% | 0.3% | 0.5% | $730 | $1,076 | $112 | $252 |
| Topstep Trading Combine 50K | +0.10 | 0.10 | 70.8% | 61.1% | 52.2% | 34.9% | $4,013 | $3,477 | $2,605 | $1,925 |
| Topstep Trading Combine 50K | +0.10 | 0.20 | 53.3% | 51.2% | 4.4% | 3.2% | $2,575 | $2,790 | $1,236 | $1,299 |

(All rule sets: `out/T8_streaky.md`.)

With a real edge, streaks cut the pass chance by about ten points and shorten the funded account's life markedly:
a strategy with an edge fails more challenges than the tidy tables say. With no edge, streaks slightly *raise* the pass
chance, for the same reason big bets do: they make outcomes wilder, and a challenge rewards wildness. That does not
make the gamble better; it means a lucky streak passes challenges, which is how people come to believe they have an edge.

---

## How it could be wrong

The three weakest points, worst first:

1. **The firm facts were not read directly.** They are search-tool summaries of the firms' pages, on one date, and these
   firms change prices and rules monthly. Known holes: the Apex 50K price (the $890 list figure comes from one cached
   selector page and drives Apex's last place on cost), every Bulenox funded-stage number (third-party pages), Top One's
   price, and several payout caps. A wrong rule changes that firm's rows; it does not change the barrier arithmetic or the verdict.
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

All read (as search summaries) on 2026-12-31 UTC unless noted. One main page per firm is listed here; every individual
field has its own address in the `sources/digest_group*.md` files.

Firms' own pages:

- Topstep: https://help.topstep.com/en/articles/14289835-topstep-pricing-and-payment-questions ; https://www.topstep.com/risk-disclosure ; https://help.topstep.com/en/articles/10296582-prohibited-conduct (2027-01-01) ; https://help.topstep.com/en/articles/15520357-topstep-labs
- Apex Trader Funding: https://apextraderfunding.com/ ; https://apextraderfunding.com/help-center/billing/evaluation-plan-fees-and-access-explained/ ; https://apextraderfunding.com/help-center/performance-accounts-pa/legacy-performance-account-pa-compliance/ (2027-01-01)
- My Funded Futures: https://help.myfundedfutures.com/en/articles/13134709-rapid-plan-50k-a-comprehensive-look ; https://myfundedfutures.com/plans/builder ; https://myfundedfutures.com/plans/pro
- Take Profit Trader: https://takeprofittraderhelp.zendesk.com/hc/en-us/articles/40866422052125-Intraday-Plan-Overview-Specifications ; https://takeprofittraderhelp.zendesk.com/hc/en-us/articles/40866438043037-EOD-Plan-Overview-Specifications
- Tradeify: https://help.tradeify.co/en/articles/14369021-tradeify-pricing-reference ; https://help.tradeify.co/en/articles/19156708-meet-the-growth-gauntlet-and-miami-plan-v3
- Bulenox: https://bulenox.com/accounts-pricing
- Earn2Trade: https://www.earn2trade.com/gauntlet-mini ; https://www.earn2trade.com/trader-career-path
- Elite Trader Funding: https://elitetraderfunding.com/products/ ; https://elitetraderfunding.com/eodeval/ ; https://elitetraderfunding.com/static/
- TradeDay: https://www.tradeday.com/rules-and-fees
- Alpha Futures: https://help.alpha-futures.com/en/articles/11771813-zero-account-overview ; https://help.alpha-futures.com/en/articles/11632512-standard-account-overview
- Lucid Trading: https://lucidtrading.com/ ; https://support.lucidtrading.com/en/articles/12890092-lucidpro-payouts ; https://support.lucidtrading.com/en/articles/12945790-lucidflex-evaluation-account
- FundedNext Futures: https://helpfutures.fundednext.com/en/articles/17228899-what-are-the-available-account-sizes-and-their-prices-in-fundednext-futures
- Top One Futures: https://help.toponefutures.com/en/articles/17059267-elite-access-intraday-accounts-overview

Regulators, courts and news: listed with each item above and in full in
[sources/raw_regulatory_and_disputes.md](sources/raw_regulatory_and_disputes.md).

Inside this repository: `HOW_TO_USE.md` (the Nasdaq rule's documented results), `research_notes/START_HERE.md` (rules for this work).
