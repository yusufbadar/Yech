# Futures prop firms: rules and prices at the 50K account size

**Read dates: 2026-12-31 (UTC) for the first pass, 2027-01-01 (UTC) for the second.**

## How these facts were collected

Two passes.

1. **First pass (2026-12-31): web search summaries.** At the start of the session no firm page could be downloaded, so
   the facts were taken from the web search tool's summaries of each firm's own pages, with the page address the tool
   gave. These are in `sources/digest_group1.md` to `digest_group4.md` (one line per field, each with its address).
2. **Second pass (2027-01-01): the pages themselves.** Later in the session most firm sites could be downloaded. Every
   line of the digests was then checked against the text of the page and marked CONFIRMED, DIFFERENT, NOT ON PAGE,
   NOT REACHABLE or NEW, with a short quote. These records are `sources/verify_group1.md`, `verify_group2.md`,
   `verify_group3.md`, `verify_group4a.md` and `verify_group4b.md`. Counts over all five: 731 fields confirmed,
   36 different, 181 newly found, 89 not on the page, 176 not reachable. The tables below carry the second-pass values.

Sites that answered "403 forbidden" to a plain download were left alone: a site that refuses automated reading was not
worked around. For those, the first-pass search summaries stand, unverified:

| Firm | How its facts were checked |
|---|---|
| Topstep | read directly (help centre and main site) |
| Apex Trader Funding | **search summaries only** (both its sites refuse automated reading) |
| My Funded Futures (MFFU) | read directly; reset fees, and for Rapid and Pro the evaluation stop level, come from the plan data embedded in its "how it works" page, not from visible wording (the Builder stop level is written in its plan guide) |
| Take Profit Trader | **search summaries only** (both its sites refuse automated reading) |
| Tradeify | read directly on tradeify.co; its help centre refuses automated reading, so a few help-only details stay search summaries |
| Bulenox | read directly; collapsed help sections were read from the content feed the help page itself loads |
| Earn2Trade | read directly; the 50K Trader Career Path test numbers come from the plan data file its page loads, checked against help articles; its blog pages refused the download |
| Elite Trader Funding | read directly (its pages have moved to elitetraderfunding.app) |
| TradeDay | read directly |
| Alpha Futures | read directly |
| Lucid Trading | rules read directly (help centre); **prices are search summaries** (the marketing site refuses automated reading) |
| FundedNext Futures | read directly (futures help centre); marketing site not read |
| Top One Futures | read directly |

Nothing was filled in from memory. `not found` means no source. Where two of a firm's own pages disagree, both values are
shown as `A | B` with the current one first. `(3p)` marks a third-party page. No sign-up, login or form was used anywhere.

Prices at these firms change often (several own pages still showed older prices), and several sale codes seen were due to
expire within days of the read date. Treat every price as "what the page said on that day" and check the checkout page
before paying anything.

## A. What it costs

| Firm and plan | Challenge fee (list) | Billing | Discounts seen on the firm's own pages | Reset | Activation after passing | Main page |
|---|---|---|---|---|---|---|
| Topstep Trading Combine | $49, or $95 on the "No Activation Fee" path ($10 a month less on that path with a daily loss limit added at purchase) | monthly | referral code 15% off (50% from 2026-11-16 to 2026-12-31), affiliate codes 20% off, one discount per purchase; no page calls discounts routine | same as one month ($49 / $95) | $149, or $0 on the $95 path | [pricing](https://help.topstep.com/en/articles/14289835-topstep-pricing-and-payment-questions) |
| Apex Intraday Trail *(not verified)* | **uncertain**: a selector page was reported as "$890.00 / $89.00 (with Coupon Code), One Pack" | one-time, 30 days of access | routine: a coupon price beside every list price ("up to 90% off") | none: buy a new one | free on the no-activation-fee option; $79 on the standard option | [selector](https://apextraderfunding.com/?picker_balance=50k&picker_fee=nofee&picker_type=intraday-trail&picker_vendor=Tradovate), [fees](https://apextraderfunding.com/help-center/billing/evaluation-plan-fees-and-access-explained/) |
| Apex EOD Trail *(not verified)* | not found | one-time, 30 days | as above | none | free or $79 | [EOD evaluations](https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-evaluations/) |
| MFFU Rapid | $209 | one-time | routine: "$125 Based on current promotions" shown beside the $209; "Save 40% On Any Plan With Code CLUB" | $209 (plan data) | $0 | [guide](https://help.myfundedfutures.com/en/articles/13134709-rapid-plan-50k-a-comprehensive-look), [how it works](https://myfundedfutures.com/how-it-works) |
| MFFU Builder | $153 ($125 with a $1,500 loss limit) | one-time | same 40% code: $92 shown as the current price (40% off, two uses only; $107 with 30% off) | $153, or $125 for the $1,500 version (plan data) | $0 | [plan](https://myfundedfutures.com/plans/builder), [guide](https://help.myfundedfutures.com/en/articles/14290805-builder-plan-50k-a-comprehensive-guide) |
| MFFU Pro | $265 | one-time | same 40% code | $265 (plan data) | $0 | [plan](https://myfundedfutures.com/plans/pro) |
| Take Profit Trader Intraday *(not verified)* | $150 | monthly | routine: code NOFEE40 gives $90 and waives activation | $89 | $130 | [plan](https://takeprofittraderhelp.zendesk.com/hc/en-us/articles/40866422052125-Intraday-Plan-Overview-Specifications) |
| Take Profit Trader Classic *(not verified)* | $170 | monthly | $102 with NOFEE40 | $99 \| $100 in a firm comparison post | $130 | [plan](https://takeprofittraderhelp.zendesk.com/hc/en-us/articles/40866438124957-Classic-Plan-Overview-Specifications) |
| Take Profit Trader EOD *(not verified)* | $209 | monthly | about $125 with NOFEE40 | $109 | $130 | [plan](https://takeprofittraderhelp.zendesk.com/hc/en-us/articles/40866438043037-EOD-Plan-Overview-Specifications) |
| Tradeify Select | $174 with the 40% best-day rule ($145 with 30%, $216 with 50%) \| $165 on the older select-plan page | one-time | $122 with the 30% code DEC, shown until 2026-12-31; routine by the firm's own words in a help article (search summary) | $119 ($99 with the 30% rule, $149 with the 50% rule); up to 10 a month | none | [homepage](https://tradeify.co/), [plan](https://tradeify.co/plan-select-v2) |
| Tradeify Growth Gauntlet | **$136** (the $95 recorded in the first pass is the price after a 30% code) | one-time | $95 with the 30% code | none: buy a new one | none | [plan](https://tradeify.co/plan-growth-gauntlet-v1) |
| Bulenox Qualification | $175 | one-time, 30 days of access, no renewal (the older Russian page that described a subscription now answers 404) | an "always-on coupon" is mentioned; no discounted price on the pricing page | $78 | $148 | [pricing](https://bulenox.com/accounts-pricing), [Master account](https://bulenox.com/help-center/master) |
| Earn2Trade Gauntlet Mini | $170 | one-time, 60 days \| an old help article still says monthly | the year-end sale did not cover the 50K size | $165 | $139, taken from the first withdrawal (the "no activation fee" offer excluded the 50K) | [plan](https://www.earn2trade.com/gauntlet-mini) |
| Earn2Trade Trader Career Path | $190 | one-time, 60 days (since 2026-12-22) \| an old help article still says $190 a month | $95 with a 50% code until 2026-12-31, activation waived under that offer | $5 less than the price paid ($185 at list) | $139, taken from the first withdrawal | [plan](https://www.earn2trade.com/trader-career-path) |
| Elite Trader Funding 1 Step | $207 \| $197 in the search summary of a page that could not be read | monthly | a 90% code (JINGLE90) was live until 2027-01-04 ($20.70 by arithmetic; the page prints the cut price only for the 10K size); the other codes that made discounts look routine in the first pass are not on the pages read | $47; a failed evaluation also resets free at renewal | $177 once, or $87 a month | [plan](https://elitetraderfunding.app/1-step-evaluation) |
| Elite Trader Funding End of Day | $347 | monthly | same code ($34.70 by arithmetic) | $47 | $177 once, or $87 a month | [plan](https://elitetraderfunding.app/end-of-day-evaluation) |
| Elite Trader Funding Static | $497 \| $449 seen in a checkout cart in the first pass (cart not opened) | monthly | same code ($49.70 by arithmetic) | $47 | $177 once, or $87 a month | [plan](https://elitetraderfunding.app/static-drawdown) |
| TradeDay Quick Pay intraday | $124 regular; the site was showing $49 ("60% off") | one-time | routine: the rules page lists the sale price (code SALE60, sale "extended") as the "current price" | none: buy a new one | none | [rules and fees](https://www.tradeday.com/rules-and-fees) |
| TradeDay Fast Pass | $248 regular; $99 shown | one-time | as above | none | none | [rules and fees](https://www.tradeday.com/rules-and-fees) |
| Alpha Futures Zero | $169 \| $139 only in the hidden page data of the product page | monthly | none active (the firm's codes page, last updated 2026-12-16) | $149 \| the Terms say a reset costs the same as the monthly fee | none | [plan](https://help.alpha-futures.com/en/articles/11771813-zero-account-overview) |
| Alpha Futures Standard | $149 | monthly | none active (a 50% launch code, ALPHA50, is in an article from July 2026) | $129 | none | [plan](https://help.alpha-futures.com/en/articles/11632512-standard-account-overview) |
| LucidPro *(price not verified)* | $181.43 (the price differs with the daily loss limit option) | one-time | $127 "with a coupon at checkout" | $127 \| $90 ($54 promo) on a reset category listing, plan unclear | none | [homepage](https://lucidtrading.com/), [evaluation](https://support.lucidtrading.com/en/articles/12890029-lucidpro-evaluation-account) |
| LucidFlex *(price not verified)* | $130 (category listing) | one-time | not found | $80.75 (not confirmed) | none | [plan](https://support.lucidtrading.com/en/articles/12945790-lucidflex-evaluation-account) |
| FundedNext Futures Flex | $141.99 | one-time | $74.99 on the first two purchases with the firm's coupon, $84.99 from the third (the $69.99 of the first pass is not on the page) | $82.99 | none | [prices](https://helpfutures.fundednext.com/en/articles/17228899-what-are-the-available-account-sizes-and-their-prices-in-fundednext-futures) |
| FundedNext Futures Rapid Pro | $299.99 | one-time | $149.99 on the first-ever purchase (47% off, code FN), $174.99 on later ones | $172.99 | none | same page |
| Top One Futures Elite ACCESS Intraday | $39 (the same for every size) | one-time, 30 days | "Buy 1, Get 1 FREE" with code XMAS on the homepage 50K Elite Access card; whether it covers the Intraday version is not spelled out | $35 | **$123** ($189 is the fee of the regular end-of-day Elite ACCESS) | [plan](https://help.toponefutures.com/en/articles/17059267-elite-access-intraday-accounts-overview), [activation fees](https://help.toponefutures.com/en/articles/17059911-elite-access-intraday-activation-fees-explained) |

No firm was found charging a monthly fee on the simulated funded account, except Elite Trader Funding ($87 a month if the
one-time activation is not chosen, plus a $45 monthly connection fee on accounts that use Rithmic) and Bulenox ($100 a
month only when connecting to Rithmic through a third-party API or composite software; traders with professional data
status also pay $116 a month for data per the pricing page, $133 per the help centre). For Top One no page read mentions
a monthly fee either way. Topstep sells optional extras (depth-of-market data $44 a month, API access $29 a month). Live
accounts at Earn2Trade and TradeDay pay exchange data fees of $140 to $156 a month per exchange (at Earn2Trade so do
simulated accounts of traders with professional status).

## B. What you have to do to pass

All plans below: starting balance $50,000, micro contracts allowed (10 micros count as 1 mini).

| Firm and plan | Profit target | Maximum loss, and how it moves | Daily loss limit | Best-day ("consistency") rule | Minimum days | Time limit | Contracts (minis) |
|---|---|---|---|---|---|---|---|
| Topstep Trading Combine | $3,000 | $2,000, trails the end-of-day balance, stops at the starting balance | optional $1,000 (chosen at checkout), pauses the day; automatic only for traders the firm has placed in its Responsible Trading Program | best day at most 55% of the target, or the target rises | 2 | none | 5 |
| Apex Intraday Trail *(not verified)* | $3,000 | $2,000, trails intraday **including open profit**; stops at $53,000 on Rithmic and WealthCharts, keeps trailing on Tradovate | none | none | none | 30 calendar days | 6 (from the EOD and position sizing pages, not confirmed separately for this plan) |
| Apex EOD Trail *(not verified)* | $3,000 | $2,000, trails end of day; stops at $53,000 on Rithmic and WealthCharts, not found for Tradovate | $1,000, pauses | none | none | 30 calendar days | 6 |
| MFFU Rapid | $3,000 | $2,000, end of day, stops at start + $100 (plan data) | none | best day at most 50% of total test profit (going over does not fail the account) | 2 | none (7-day inactivity rule) | 4 for purchases from 2026-12-08 (5 before) |
| MFFU Builder | $3,000 | $2,000, end of day, stops at start + $100 (written in the plan guide) | $1,000, pauses | none | 1 | none (7-day inactivity rule) | 4 |
| Take Profit Trader Intraday *(not verified)* | $3,000 | $2,000, intraday including open profit, stops at the starting balance | none | best day under 50% of total profit, or the goal rises \| "50% of the profit target" on a landing page | 3 \| 5 (older page) | none | 6 |
| Take Profit Trader EOD *(not verified)* | $3,000 | $2,000, end of day, stops at the starting balance | $1,000; pauses the day if hit at or above the starting balance, fails the account if hit below it; unclear whether it applies in the test or only once funded | same | 3 \| 5 (older page) | none | 6 |
| Tradeify Select | $3,000 | $2,000, end of day. The homepage says it "follows you up" in the test and stops at $50,100 only once funded \| a help-article summary has it stop in the evaluation too | none | best day at most 40% of total profit (30% and 50% variants) | 3 (4 with the 30% rule, 2 with the 50% rule) | none (one trade a week) | 4 |
| Tradeify Growth Gauntlet | $3,000 | $2,000, end of day; the stop is stated only for the funded stage | $1,250, pauses | none | none (can pass in 1 day) | none (one trade a week) | 4 |
| Bulenox Qualification (trailing) | $3,000 | $2,500, trails in real time including open positions; a stop is stated only for the Master account | none | none listed (the rules name no such rule and do not say "none") | none | 30 days | 7 |
| Earn2Trade Gauntlet Mini | $3,000 | $2,000, end of day, stops at the starting balance; open losses count | $1,100, **fails** the account | best day at most 30% of profit (does not fail the account, delays the pass) | none (at least 4 profitable days are needed) | 60 days | 4 |
| Elite Trader Funding 1 Step | $3,000 | $2,000, intraday including open profit, **never stops during the evaluation** | none | none | 5 (1 with an add-on) | none | 8 |
| Elite Trader Funding Static | $4,000 | $2,000, never moves | none | none | 5 (1 with an add-on) | none | 4 |
| TradeDay Quick Pay intraday | $3,000 | $2,000, intraday including open profit, stops at the starting balance | none | best day at most 30% of profit, or the target rises | 5 | none | 5 |
| TradeDay Fast Pass | $3,000 | $2,000, end of day, stops at the starting balance | none | best day at most 45% of profit, or the target rises | 3 \| "no minimum" on the homepage | none | 5 |
| Alpha Futures Zero | $3,000 | $2,000, end of day, stops at the starting balance | $1,000, pauses | none | 1 | none | 3 |
| Alpha Futures Standard | $3,000 | $2,000, end of day, stops at the starting balance | none | best day at most 50% of net profit | 2 | none | 5 |
| LucidPro | $3,000 | $2,000, end of day, locks at start + $100 | optional $1,200, pauses | none | none | none | 4 |
| LucidFlex | $3,000 | $2,000, end of day, locks at start + $100 | optional, pauses; amount not stated | best day at most 40% of profit (50% with an add-on); going over does not fail | none (the 40% rule forces 3) | none | 4 |
| FundedNext Futures Flex | $2,500 | $1,500, end of day, locks at start + $100 | none | best day at most 40% of the target, or the target rises | not stated | none | 3 |
| FundedNext Futures Rapid Pro | $3,000 | $2,000, end of day, locks at start + $100 | none (optional $1,000) | none | none | none | 4 |
| Top One Futures Elite ACCESS Intraday | $3,000 | $2,000, end of day in the challenge, stops at start + $100 once the end-of-day balance reaches $52,100 | none | none | 1 profitable day | 30 days | 3 |

Topstep also sells a one-time "50K Static Combine" ($149, $4,000 target, $2,000 loss limit that never moves, no resets):
[Topstep Labs](https://help.topstep.com/en/articles/15520357-topstep-labs). Its funded-stage rules were not found, so it is not simulated.

## C. Conduct rules that matter for a rule-based strategy

| Firm | Overnight | News | Automated trading |
|---|---|---|---|
| Topstep | no; flat by 3:10 PM CT | no new opening trades in mini contracts from 5 minutes before to 5 minutes after CPI, FOMC, payrolls (NFP) and PPI; the same page's table lists "$50K Standard ... Capped at 3 micros"; trading the full position size into major news on purpose is prohibited ([page](https://help.topstep.com/en/articles/13613539-risk-adjustments-high-risk-high-volatility)) | allowed "with conditions" (no support, no high-frequency) |
| Apex *(not verified)* | no; flat before the close | not found for current plans | **full automation prohibited** on funded accounts \| an older page allows monitored semi-automated software; not found for the challenge |
| MFFU | no; flat before session end | challenge free; funded Rapid and Pro flat 2 minutes either side of top-tier releases | allowed (own parameters, no high-frequency) |
| Take Profit Trader *(not verified)* | no; auto-close 4:55 PM ET | funded: flat 1 minute either side of FOMC, payrolls, CPI | **not allowed** ("We do not allow any automated or bot trading of any kind") |
| Tradeify | no; flat by 4:45 PM ET | allowed | allowed with conditions: the trader must be able to prove sole ownership of the bot, no high-frequency bots, "50% or more" of the account's profit must come from trades held longer than 10 seconds (agreement) \| the homepage says over half of trades and of profit, once funded; and **the bot may not be used at other firms** |
| Bulenox | no; flat by 3:59 PM CT | allowed | own-built tools allowed per the FAQ \| the Terms require approval for third-party algorithms |
| Earn2Trade | no; flat by 3:50 PM CT | allowed | not stated for a trader's own system; trade copiers banned |
| Elite Trader Funding | no; flat one minute before the close | allowed (the current Terms and the help article agree; the restriction recorded in the first pass is not on them) | **prohibited** unless authorised in writing |
| TradeDay | no; flat 10 minutes before the close | blocked 2 minutes either side of top-tier releases | own system allowed on the supported platforms; bots bought from a third party forbidden; over 200 trades a day forbidden |
| Alpha Futures | no; flat before 4:20 PM ET | funded: no orders 2 minutes either side | **not allowed** ("AI, bots, and other automated trading mechanisms ... strictly prohibited") |
| Lucid Trading | no; flat by 4:45 PM ET | allowed (LucidDaily: not allowed) | allowed if rule-compliant; no high-frequency |
| FundedNext Futures | no; flat by 3:10 PM CT | not restricted | allowed with conditions on the Futures help pages \| the general Terms forbid automation "not expressly authorised" (search summary; fundednext.com was not read) |
| Top One Futures | no; flat by 4:10 PM ET | funded: no trading 2 minutes either side | **not allowed** |

No firm found allows holding a position overnight in a 50K challenge or simulated funded account. That rules out the
repository's "Stay long + day trade" style at every firm listed.

## D. After passing: the funded account and payouts

Every funded account below is **simulated** at the start (Bulenox does not say either way; Earn2Trade also lets a trader
start with a live account directly). "Live" comes later, usually at the firm's discretion.

| Firm and plan | Funded loss rule | Profit split | First payout needs | Minimum | Maximum per request | Limit on number | Move to live |
|---|---|---|---|---|---|---|---|
| Topstep (Express Funded Account) | $2,000 end of day, locks at $0 balance (account starts at $0); set to $0 after each payout | 90% | 5 winning days of $150+ | $125 | $2,000, and never more than 50% of the balance | none found | firm's call, no fixed trigger |
| Apex Intraday (Performance Account) *(not verified)* | $2,000 intraday incl. open profit, stops at start + $100; a daily limit that pauses the session, amount not found | 100% | 5 days of $200+, no day 50% or more of the profit, balance $52,600 | $500 | $1,500 first, $2,000 second, later not found | **6, then the account is closed** | separate program, path not found |
| MFFU Rapid | **intraday** trailing $2,000 (stricter than the challenge), locks at start + $100 | 90% | $2,100 buffer, 24 hours after the first trade | $500 | none (plan data; no cap in the wording) | not found | automatic at $10,000 net profit in one trading day (profit above that is forfeited), or after a risk team review of payout performance |
| MFFU Builder | end of day, locks at start + $100; $1,000 daily limit | 80% | 2 days, buffer $2,100 plus $500, 50% best-day rule | $500 | $2,000 | 5, then live | eligible after the 5th payout |
| Take Profit Trader (PRO) *(not verified)* | Intraday plan: intraday incl. open profit; EOD plan: end of day; Classic plan: end of day in the test, intraday when funded; stops at the starting balance; the EOD plan also has a $1,000 daily limit | 80% (90% live) | from day one, only above a $2,000 buffer | none ($50 fee under $250, per a firm blog) | none | not found | invitation only |
| Tradeify Select, Flex | end of day, stops at $50,100 | 90% | 5 winning days of $150+ | not found | 50% of profit, up to $2,500 ($2,000 with the 50% rule variant) | none stated | firm's sole discretion; its internal guideline is 3 payouts on one account or 10 in total, which gives no right to it |
| Tradeify Select, Daily | same, plus $1,000 daily limit | 90% | balance above a $2,100 buffer | $250 | $1,250, and at most twice the profit since the last payout | none stated | same |
| Tradeify Growth Gauntlet | end of day, stops at $50,100 or at the first payout request; daily limit $1,250, rising to $2,000 at $3,000 of profit | 90% | balance $53,000, no day over 40% of the profit since the last payout; one request every 3 days (search summary, help article not readable) | $500 | $1,500 | **5, then the account closes ($7,500 in total)** | never |
| Bulenox (Master) | $2,500 trailing in real time, fixed at $50,100 once the account reaches $52,600 | 90% | 10 trading days, $2,600 reserve kept, best day at most 40% | $1,000 | $1,500 for each of the first three; later under 50% of total profit | none found | may be considered after 3 payouts, not automatic |
| Earn2Trade (LiveSim) | end of day, stops at the starting balance; $1,100 daily limit | **50% under $2,250, 80% from $2,250** | 5 winning days of $150+; the first withdrawal must also cover the $139 fee and the withdrawal fee | $100 | none per request | simulated stage ends at $5,000 withdrawn (Gauntlet Mini 50K; $3,000 on Trader Career Path 50K) | automatic at that point |
| Elite Trader Funding (Elite), 1 Step | same type as the challenge, locks at $50,100 at the $2,100 safety net; payout deadline: 45 calendar days from paying the funded account fee, or 25 days plus a one-time 3-day grace period if the one-time fee was paid, after which the account cannot earn payouts | 100% (80% live) | $2,100 safety net plus 8 active days (each $250+ and at least 30% of the best day; later cycles 10) | $250 | $1,000, then $1,250, $1,500, $1,750 | $25,000 per round across all accounts, $150,000 lifetime | considered after 1 payout, 5 active days or $1,000 paid, whichever comes first, and the firm can move a trader "at any time"; the live account starts with a fixed $1,250 to $2,500 |
| TradeDay Quick Pay intraday | intraday trailing, stops at the starting balance; a payout does not reset it (it keeps trailing on gross profit) | 50% while the current profit in the account is up to $4,000, 80% above (90% live) | day one, any profit | $250 | none | each account reviewed at $10,000 gross profit; profit above that is forfeited | after that review |
| TradeDay Fast Pass | end of day, stops at the starting balance; moves there at the first payout request | 80% (90% live) | 5 winning days of $150+, 45% best-day rule | $250 | 50% of profit, up to $1,500 | 4, then live | at the 5th request |
| Alpha Futures Zero (Qualified) | $2,000 end of day, stops at the starting balance; $1,000 daily limit, pauses; a payout does not move the loss limit | 90% | 5 winning days of $200+, no day 40% or more of the profit since the last request | $200 | $1,500, and at most 50% of profit | 4 a month | firm's review after 5 payout cycles or at $40,000 of payable balance; for selected traders only |
| Alpha Futures Standard | same | 90% | same | $500 | $3,000, at most 50% of profit | 4 a month | same |
| LucidPro | $2,000 end of day, locks at start + $100; the optional daily limit is $1,200 until the account closes above $52,100, then 60% of the best end-of-day profit | 90% | $500 cycle profit, 40% best-day rule, balance above $52,100 | $500 | $2,000 first, $2,500 later | 5, then live review (6 on accounts bought or reset by 2026-02-27) | after payout 5 |
| LucidFlex | $2,000 end of day; locks at start + $100 above $52,100 or at the first payout request; optional daily limit, amount not stated | 90% | 5 days of $150+ | $500 | 50% of profit, up to $2,000 | 5 | after 5 |
| FundedNext Futures Flex | $1,500 end of day; set to start + $100 after the first withdrawal | 95% | 5 days of $200+, $500 cycle profit | $250 | 50% of profit, up to $1,500 | **5, then the account is concluded** | review pool after 15 rewards across all accounts, not guaranteed |
| FundedNext Futures Rapid Pro | $2,000 end of day; start + $100 after the first withdrawal | 90% | 40% best-day rule, $500 cycle profit, every 3 days | $250 | $1,000 for the first three, $1,250 for the next two | **5, then concluded** | review pool after 15 rewards, not guaranteed |
| Top One Futures Elite ACCESS Intraday | **intraday** $2,000 incl. open trades, no stop until the first payout request, then fixed at start + $100; $1,000 daily limit | 90% | 5 days of $250+, $2,500 of profit (the $2,000 buffer plus $500), 40% best-day rule | $500 | $1,500 | 3, then live review | eligible after 3 payouts |

Three patterns to notice:

1. **The funded account is often stricter than the challenge.** MFFU Rapid, Top One and Take Profit Trader's Classic plan
   switch from an end-of-day limit in the challenge to an intraday one when funded.
2. **Most simulated funded accounts are capped.** Apex closes the account after 6 payouts, Tradeify's Gauntlet after 5 ($7,500
   in total), FundedNext after 5, Earn2Trade ends the simulated stage at $5,000 (Gauntlet Mini 50K), and the first payout is
   capped at $1,000 to $3,000 in 16 of the 20 rows above (no cap per request at MFFU Rapid, Take Profit Trader, Earn2Trade
   and TradeDay Quick Pay).
3. **"Up to 90% of profits" is the headline; the first dollars often pay less.** Earn2Trade pays 50% on withdrawals under $2,250
   and TradeDay Quick Pay 50% while the profit in the account is up to $4,000.

## E. What the firms publish about results (claims, not audited)

| Firm | Claim | Address | How read |
|---|---|---|---|
| Topstep | 2025: 16.8% of Combines started were passed; 51.8% of individuals got funded at least once; 33.3% of funded individuals received a payout; 0.71% moved to a live account | https://www.topstep.com/risk-disclosure | directly |
| Tradeify | August 2025 to July 2026: 17.2% of evaluation accounts passed; 28.5% of funded participants got a payout; 3.0% called up to live | https://tradeify.co/select-plan | directly |
| My Funded Futures | 19.97% completed the evaluation; 39.2% of funded traders earned a payout; 4.2% promoted to live (period not stated) | https://myfundedfutures.com/ | directly |
| Earn2Trade | "In 2025, 8.89% of candidates passed the Trader Career Path® / Gauntlet Mini™ examinations"; "In 2025, 18.04% of Live accounts and 18.20% of LiveSim® accounts had at least one withdrawal from them" | https://www.earn2trade.com/gauntlet-mini ; https://www.earn2trade.com/trader-career-path | directly |
| TradeDay | "36% of evaluations were passed from January to September 2026" (the same page's footer says January to June) | https://www.tradeday.com/rules-and-fees | directly |
| Take Profit Trader | 16.86% pass rate in 2024, attributed to the firm by third-party pages; not in the field-by-field records, only in `sources/raw_regulatory_and_disputes.md` | https://traderssecondbrain.com/guides/prop-firm-statistics (3p) | search summary, not verified |
| Elite Trader Funding | over $13 million paid since February 2022; more than 13,000 traders "have reached a sim-funded account"; no pass rate | https://elitetraderfunding.app/payouts | directly |
| Topstep | "Over $2B Paid Out All Time"; "99.26% Payout Approval" | https://www.topstep.com/ | directly |
| Apex | "$828M+ Total Compensation Since 2022"; "NO Payout Denials"; an older page gave a 43.13% evaluation pass rate for January to September 2023 | https://apextraderfunding.com/payouts/ | search summary |
| Alpha Futures | "does not publish a universal pass rate"; "$120M Approved Payouts" (the "$50M" and "$70M+" of the first pass were not found on any page read) | https://alpha-futures.com/posts/how-to-pass-a-futures-prop-evaluation-2026 ; https://alpha-futures.com/ | directly |
| Lucid Trading | "$1B+ earned by traders" \| "$850M" and "over $800 million" on two of its other pages (the "$500,000,000" of the first pass was not found on the help pages read) | https://lucidtrading.com/ | search summary |

The payout totals cannot be checked, and Lucid's own pages gave different totals in the search summaries. The pass rates
are more useful, because they are small: 9% to 20% per challenge at four of the five firms whose own page was read
(Earn2Trade 8.89%, Topstep 16.8%, Tradeify 17.2%, My Funded Futures 19.97%); TradeDay says 36%. The only other figure in
the records is the unverified 43.13% from an older Apex page.

## F. Gaps that remain

- Apex and Take Profit Trader: nothing could be read directly. The Apex 50K price is the weakest number in this file.
- Lucid: prices and reset fees (the marketing site could not be read); the dollar amount of the LucidFlex daily loss limit.
- Take Profit Trader: no pass rate or payout claim in the checked records.
- FundedNext: minimum days for the Flex challenge are not stated; the general Terms on automation could not be read.
- Top One: whether the buy-one-get-one code covers the Intraday version.
- Tradeify: whether the loss limit stops trailing during the evaluation (two of its own sources disagree).
- Bulenox: whether the Master account is simulated; the discounted price.
- Topstep: the current funded scaling table.
- Elite Trader Funding: how often traders are actually moved to the small live account after a first payout.
