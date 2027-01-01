Read directly on 2027-01-01 (UTC).

# Group 3 verification: Earn2Trade, Elite Trader Funding, TradeDay (50K plans)

Pages were downloaded with plain GET requests (curl, user agent `Mozilla/5.0`) between 02:55 and 03:03 UTC on 2027-01-01.
No browser was used. Raw downloads and the fetch log are in `/tmp/claude-0/s/289016189974/scratchpad/verify/g3/`.

Three things to know before reading the tables:

- **All three firms had a sale running at the moment of reading, and two of them end within hours.**
  Earn2Trade code GOODBYE2026 ends "December 31, 2026, at 11:59 p.m. CT" (05:59 UTC on 1 Jan).
  TradeDay code SALE60 has a countdown to "2027-01-01 6:00" (London time, per the page's own script).
  Elite Trader Funding code JINGLE90 runs to 2027-01-04 05:00 UTC (from the page's embedded catalog data).
  Sale prices below are what the pages showed at the time of reading, not necessarily what they show later today.
- **Elite Trader Funding has moved.** `elitetraderfunding.com` and `help.elitetraderfunding.com` now redirect to `elitetraderfunding.app`, with new page addresses. Every digest address on those two hosts landed on a `.app` page, listed in the key below.
- **Earn2Trade's product pages show only the smallest size in their HTML.** The Trader Career Path page renders the 25K plan; the 50K panel appears only after a click. The 50K evaluation numbers for that plan were read from the plan data file the page loads (`E-JS` below) and cross-checked against help articles. That file is marked in each row where it was the source. It has one entry that disagrees with a rendered page (it labels Gauntlet Mini 50K "Trailing" where the page says "EOD Drawdown"), so treat rows resting on it alone as weaker.

## Address key

| Label | Address actually read |
|---|---|
| E-HOME | https://www.earn2trade.com/ |
| E-TCP | https://www.earn2trade.com/trader-career-path |
| E-GM | https://www.earn2trade.com/gauntlet-mini |
| E-JS | https://www.earn2trade.com/_next/static/chunks/0p0d2xrxmi33c.js (plan data file loaded by E-TCP and E-GM) |
| E-TERMS | https://www.earn2trade.com/terms-and-conditions |
| EH-nnn | https://help.earn2trade.com/en/articles/nnn-... (article number given; 2280137 is where the digest's 8320643 redirects; 3224526 is where 2090496 redirects) |
| X-HOME | https://elitetraderfunding.app/ (from https://elitetraderfunding.com/) |
| X-EVAL | https://elitetraderfunding.app/evaluations (from ETF/products/) |
| X-1S | https://elitetraderfunding.app/1-step-evaluation (from ETF/1stepeval/) |
| X-EOD | https://elitetraderfunding.app/end-of-day-evaluation (from ETF/eodeval/) |
| X-ST | https://elitetraderfunding.app/static-drawdown (from ETF/static/) |
| X-ELITE | https://elitetraderfunding.app/elite?type=static (from ETF/elite/?type=static) |
| X-PAY | https://elitetraderfunding.app/payouts (from ETF/payout-analytics) |
| X-TOS | https://elitetraderfunding.app/terms-of-service (from ETF-help terms-of-service) |
| XH-PAY | https://elitetraderfunding.app/help/how-do-payouts-work (from ETF-help payouts) |
| XH-FEES | https://elitetraderfunding.app/help/what-are-the-elite-funded-account-fees (from ETF-help platformfee) |
| XH-PLAN | https://elitetraderfunding.app/help/plan-information-and-faq (from ETF-help elite-rules) |
| XH-1S | https://elitetraderfunding.app/help/how-the-1-step-plan-works |
| XH-EOD | https://elitetraderfunding.app/help/how-the-end-of-day-plan-works |
| XH-ST | https://elitetraderfunding.app/help/how-the-static-account-plan-works |
| XH-SN | https://elitetraderfunding.app/help/safety-net-requirements |
| XH-NEWS | https://elitetraderfunding.app/help/trading-major-economic-releases |
| XH-LIVE | https://elitetraderfunding.app/help/live-elite-information |
| XH-RESET | https://elitetraderfunding.app/help/elite-account-reset-procedure |
| XH-ODTP | https://elitetraderfunding.app/help/add-on-one-day-to-pass |
| T-HOME | https://www.tradeday.com/ |
| T-RULES | https://www.tradeday.com/rules-and-fees |
| T-TERMS | https://www.tradeday.com/terms-and-conditions |
| T-BLOG | https://www.tradeday.com/blog-posts/no-more-subscriptions-tradeday-moves-to-one-time-payments---plus-60-off-every-account |
| TH-nnn | https://tradeday.freshdesk.com/support/solutions/articles/103000nnn-... (last digits of the article number given) |

---

## Earn2Trade :: Trader Career Path (TCP50) 50K

| Field | Digest value | Status | What the page says (short exact quote) | Page address read |
|---|---|---|---|---|
| fee_list | $190 monthly subscription / one payment for 60 days, amount not found (conflict) | DIFFERENT | "50K $190 $95 one-time"; "A single payment gives you 60 calendar days to pass ... with no monthly renewals". $190 is now a one-time price. | E-TCP |
| fee_list (older help article) | $190 monthly | CONFIRMED | Still says "TCP50 $50,000 $190 / month", "Billing: Recurring every 30 days". Out of date against the row above; see Conflicts resolved. | EH-2159050 |
| fee_promo | TCP50 promo price not found | NEW | "50K $190 $95 one-time"; "The 50% discount applies to TCP25, TCP50, and GAU100"; "available through December 31, 2026, at 11:59 p.m. CT"; code GOODBYE2026 | E-TCP |
| fee_promo (homepage "from $75") | that is TCP25 at $150 cut to $75 | CONFIRMED | "25K $150 $75 one-time"; homepage "From $75" | E-TCP, E-HOME |
| reset_fee | dynamic, below current price, amount not found; one free reset per monthly rebill | DIFFERENT | "Each reset costs $5 less than the price you paid for the evaluation, including any discount you received." So $185 at list, $90 at the sale price. Free reset per rebill now applies only to subscriptions bought before 22 Dec 2026. | E-TCP, EH-1518676 |
| activation_fee | $139 one-time from first profitable withdrawal, non-professional LiveSim only / banner "No Activation Fee – Through Dec 31" (conflict) | CONFIRMED | "one-time activation fee of $139 applies to non-professional LiveSim® traders and is deducted only from your first successful withdrawal"; waiver: "The $139 activation fee is waived upon passing an eligible evaluation purchased under this offer" | E-TCP |
| funded_monthly_fees | none for non-pro LiveSim; Live and pro LiveSim $140 (Rithmic) or $156 (NinjaTrader) per exchange per month | CONFIRMED | "Data fees are $140 per month per exchange for Rithmic users, and $156 per month per exchange for NinjaTrader users"; "No subscription fee" | EH-2280137, E-TCP |
| target | $3,000 | CONFIRMED | Plan data: `id:"TCP50" ... name:"Evaluation",goal:3e3`. Not in the rendered HTML (page renders 25K). Help: "TCP 50 ... LiveSim Max Withdrawal $3,000" | E-JS, EH-5452472 |
| max_loss | $2,000; end-of-day trailing; open losses counted, open gains not | CONFIRMED | Plan data: `drawdown:2e3,dd_type:0` (0 = EndOfDay). Help: "Open equity losses are also considered during the day. This drawdown type applies to evaluation accounts" | E-JS, EH-8117088 |
| max_loss_lock_eval | stops at the starting balance ($50,000) | CONFIRMED | "It adjusts upwards as your profit increases until the maximum drawdown reaches the starting balance." | EH-8117088 |
| daily_loss_limit_eval | $1,100; fail; includes open trades and commissions; 5:00 pm to 5:00 pm CT | CONFIRMED | "Example ($50K TCP / Gauntlet Mini™ — $1,100 Daily Loss Limit)"; "calculated daily from 5:00 pm to 5:00 pm (Central Time)"; "your evaluation fails" | EH-3395926 |
| consistency_eval | best day <= 30% of total profit; breach does not fail | CONFIRMED | "No single trading day can exceed 30% of your total profits"; "that does not end your evaluation or make you fail" | EH-3849975 |
| min_days_eval | none since 6 July 2026; 30% rule forces at least 4 profitable days | CONFIRMED | "There is no separate minimum trading days rule; ... passing requires at least 4 profitable trading days". The 6 July 2026 date could not be checked (blog not reachable). | EH-5941958 |
| time_limit_eval | 60 calendar days per payment / none while subscription runs (conflict) | CONFIRMED | "A single payment gives you 60 calendar days to pass your Trader Career Path® evaluation, with no monthly renewals." (first value) | E-TCP |
| contracts | 4 minis / 40 micros; CME, CBOT, NYMEX, COMEX; no Bitcoin or Ether futures | CONFIRMED | "$50,000 4 40"; "listed on the CME, COMEX, NYMEX, and CBOT exchanges, with the exception of Bitcoin and Ether futures" | EH-17779875, E-HOME |
| news | allowed, no restrictions | CONFIRMED | "there are no restrictions on trading around economic announcements" | EH-3224526 |
| overnight | not allowed; flat by 3:50 PM CT (earlier for some contracts) | CONFIRMED | "All positions must be closed by 3:50 PM CT (or earlier for livestock and grain contracts as listed above)." | EH-3224526 |
| automation (copiers, unfair-advantage software) | trade copiers banned on all programs; software or AI giving "unfair advantage" prohibited | CONFIRMED | "The use of trade copiers is not allowed on any of our programs."; "Utilizing software, artificial intelligence, or ultra-fast data entry techniques that could ... provide an unfair advantage" | EH-12034590, EH-9286647 |
| automation (bots or algorithms as such) | not found | NOT ON PAGE | No statement allowing or banning a trader's own automated strategy in the copier article, the prohibited-conduct article, the evaluation-rules article or the Terms. | EH-9286647, E-TERMS |
| funded_name_and_type | LiveSim or Live via "a proprietary trading partner"; LiveSim until withdrawals reach $3,000, then automatic move to Live; may choose Live directly | CONFIRMED | "TCP 50 ... $3,000"; "the total you can withdraw from a LiveSim account before you are automatically moved to a Live account"; "you can opt to start with a Live account directly" | EH-5452472, E-TCP |
| funded_start_balance | $50,000 (floor $48,000) | CONFIRMED | "in a $50,000.00 account your starting trailing drawdown is $48,000.00"; plan data `capital:5e4` for the TCP50 LiveSim/Live step | EH-3292356, E-JS |
| funded_max_loss | $2,000; LiveSim end-of-day, Live intraday incl. open profit; both stop at starting balance | CONFIRMED | "LiveSim® accounts use End of Day (EOD) Drawdown. Live accounts use Trailing Drawdown."; "All rules, including trailing, use closed and open equity intraday." | EH-6877364, EH-3292356 |
| funded_daily_loss_limit | $1,100 | CONFIRMED | "Funded TCP and Gauntlet Mini™ accounts have a daily loss limit that must not be breached."; plan data `losslimit:1100` for the TCP50 funded step | EH-6877364, E-JS |
| funded_consistency | no percentage rule; qualifying-day rule only | CONFIRMED | "No Consistency Requirement: There is no 30%/40% consistency rule on funded accounts." | EH-6877364 |
| payout_split | 50/50 under $2,250, 80/20 on the whole amount from $2,250 | CONFIRMED | "TCP 50 Under $2,250 $2,250+"; "is not based on accumulated profit, it is based on the single withdrawal size" | EH-5452472 |
| payout_first_eligibility (days) | 5 profitable days of $150+ (not consecutive), for subscriptions from 2 Nov 2026 / for everyone (conflict) | CONFIRMED | "Traders must complete at least 5 profitable trading days before each withdrawal request"; "TCP 50 $150". No purchase-date condition is stated (second value). | EH-5452472 |
| payout_first_eligibility (amount) | at least $239 profit ($100 minimum + $139 fee); no buffer | DIFFERENT | "profits must be sufficient to cover the minimum withdrawal amount, the one-time activation fee and the withdrawal fee applicable to their withdrawal method" (so more than $239) | EH-3313030 |
| payout_later_eligibility | 5 new qualifying days per request; Wednesdays; request by 2:00 PM CT prior Friday | CONFIRMED | "Profitable trading days counted toward a previous withdrawal cannot be reused."; "processed weekly on Wednesdays ... by 2:00 PM CT on the preceding Friday" | EH-5452472 |
| payout_min | $100 net | CONFIRMED | "The minimum net withdrawal amount is $100." | EH-5452472 |
| payout_max | no per-request cap; cumulative LiveSim ceiling $3,000 | CONFIRMED | "It is not a limit on any single withdrawal." | EH-5452472 |
| payout_must_keep | not found | NEW | "can request withdrawals from profits earned above their starting balance"; "There is no profit buffer or consistency rule." | E-HOME |
| payout_count_limit | none by count; LiveSim ends at $3,000 withdrawn | CONFIRMED | "LiveSim Max Withdrawal ... TCP 50 ... $3,000" | EH-5452472 |
| loss_limit_after_payout | not found | NOT ON PAGE | Nothing on whether a withdrawal changes the drawdown floor. | EH-5452472, EH-6877364 |
| firm_claims (pass rate) | "evaluation pass rate in 2025 of 8.89%"; 94.77% LiveSim, 5.23% Live (exact page unconfirmed) | CONFIRMED | "In 2025, 8.89% of candidates passed the Trader Career Path® / Gauntlet Mini™ examinations. Percentage is based on subscriptions passed against new subscriptions." Footer "Exam Disclaimer". | E-TCP, E-GM, E-HOME |
| firm_claims (90% of failures were risk-limit breaches) | as stated | NOT REACHABLE (406) | Blog page refused the download. Not in the footer disclaimer. | https://www.earn2trade.com/blog/how-funded-trading-accounts-work/ |
| firm_claims (share of funded accounts paid) | not in digest | NEW | "In 2025, 18.04% of Live accounts and 18.20% of LiveSim® accounts had at least one withdrawal from them."; "6,400+ traders funded in 2025" | E-TCP, E-HOME |
| firm_claims (total payouts) | not found | NOT ON PAGE | No total payout figure on the pages read. | E-HOME |
| payout fees (not in digest) | not in digest | NEW | "Rise $50 per withdrawal for non-US customers / 1.5% for US customers / *3% for US customers who purchase after January 1st, 2027." | EH-5452472 |

## Earn2Trade :: Gauntlet Mini 50K

| Field | Digest value | Status | What the page says (short exact quote) | Page address read |
|---|---|---|---|---|
| fee_list | $170 one-time for 60 days / older recurring-subscription wording (conflict) | CONFIRMED | "50K $170 one-time"; "One payment, 60 days to pass" (first value). Help pricing article still says "GAU50 $50,000 $170 / month". | E-GM, EH-2159050 |
| fee_promo | GOODBYE2026 "60% off" on the product page, discounted price not stated / homepage "from $150" (conflict) | DIFFERENT | The 50K size is not in the sale: "50K $170 one-time" has no cut price; "The 60% discount applies to TCP100, GAU150, and GAU200. The 50% discount applies to TCP25, TCP50, and GAU100." "From $150" is the 150K ("150K $375 $150"). | E-GM |
| reset_fee | $165 | CONFIRMED | "$165 per reset · fresh 60 calendar days" | E-GM |
| activation_fee | $139 from first payout, $0 upfront / banner "No Activation Fee – Through Dec 31" (conflict) | CONFIRMED | "Activation fee: $139 on LiveSim® (from your first withdrawal) · $0 on Live". The waiver excludes this size: "*The $0 activation fee bonus applies to all TCP plans, GAU100, GAU150 & GAU200." | E-GM |
| funded_monthly_fees | none for non-pro LiveSim; Live and pro LiveSim $140 or $156 per exchange per month | CONFIRMED | "Professionals pay $140 per month per exchange."; "$156 per month per exchange for NinjaTrader users" | EH-2280137 |
| target | $3,000 | CONFIRMED | "Profit target $3,000 On a $50,000 simulated trading account" | E-GM |
| max_loss | $2,000; end-of-day trailing; open losses yes, open gains no | CONFIRMED | "EOD Drawdown $2,000"; "open equity losses are taken into consideration when calculating whether or not the account failed" | E-GM, EH-5372687 |
| max_loss_lock_eval | stops trailing at $50,000 | CONFIRMED | "Trailing stops at $50,000" | E-GM |
| daily_loss_limit_eval | $1,100; fail | CONFIRMED | "Daily Loss Limit $1,100"; "Daily Loss Limit (hard fail)" | E-GM, EH-5941958 |
| consistency_eval | best day <= 30%; breach does not fail | CONFIRMED | "Consistency rule * 30%"; "* These rules are monitored automatically by the system and do not cause account failure." | E-GM |
| min_days_eval | none; at least 4 profitable days | CONFIRMED | "No minimum trading days"; "at least four to pass the Trader Career Path® or The Gauntlet Mini™" | E-GM, E-HOME |
| time_limit_eval | 60 days per payment | CONFIRMED | "A single payment gives you 60 calendar days to pass The Gauntlet Mini™ evaluation, with no monthly renewals." | E-GM |
| contracts | 4 minis / 40 micros | CONFIRMED | "Contract limit * 4"; "$50,000 4 40". Pages disagree on a breach: E-GM says the limit does "not cause account failure", EH-5941958 says "Fixed Maximum Position Size (hard fail)". | E-GM, EH-17779875 |
| news | allowed | CONFIRMED | "News trading is allowed" | E-GM |
| overnight | not allowed; flat by 3:50 PM CT | CONFIRMED | "Trading hours Trade until 3:50 PM CT"; "No overnight positions" | E-GM, EH-3224526 |
| automation (copiers) | trade copiers banned | CONFIRMED | "The use of trade copiers is not allowed on any of our programs." | EH-12034590 |
| automation (bots or algorithms as such) | not found | NOT ON PAGE | Same as TCP50. | EH-9286647, E-TERMS |
| funded_name_and_type | LiveSim or Live via a partner firm; LiveSim until withdrawals reach $5,000 | CONFIRMED | "GM 50 Under $2,250 $2,250+ $5,000"; "forwards them to a proprietary trading partner (such as Helios Trading Partners or Appius Trading Limited)" | EH-5452472, EH-6877364 |
| funded_start_balance | $50,000 | CONFIRMED | "Starting balance $50,000 Funded at the size you evaluated" | E-GM |
| funded_max_loss | $2,000; LiveSim end-of-day, stops at $50,000; Live intraday incl. open profit | CONFIRMED | LiveSim panel: "EOD Drawdown $2,000 / Trailing stops at $50,000"; "Live accounts use Trailing Drawdown" | E-GM, EH-6877364 |
| funded_daily_loss_limit | $1,100 | CONFIRMED | LiveSim panel: "Daily Loss Limit $1,100" | E-GM |
| funded_consistency | no percentage rule | CONFIRMED | "No consistency rule" | E-GM |
| payout_split | 50/50 under $2,250, 80/20 from $2,250 | CONFIRMED | "Your profit share 50% below $2,250 80% from $2,250" | E-GM |
| payout_first_eligibility (days) | 5 winning days of $150+ net (not consecutive); no buffer | CONFIRMED | "complete 5 winning days (they don't have to be consecutive) with a net profit of $150 or more each"; "No buffer requirement" | E-GM |
| payout_first_eligibility (amount) | at least $239 profit | DIFFERENT | "profits must be sufficient to cover the minimum withdrawal amount, the one-time activation fee and the withdrawal fee applicable" | EH-3313030 |
| payout_later_eligibility | 5 new qualifying days per request; Wednesdays | CONFIRMED | "Submit your withdrawal request by 2 PM CT on Friday; approved withdrawals are processed the following Wednesday." | E-GM |
| payout_min | $100 net | CONFIRMED | "Minimum net withdrawal $100" | E-GM |
| payout_max | no per-request cap; cumulative LiveSim ceiling $5,000 | CONFIRMED | "It is not a limit on any single withdrawal." | EH-5452472 |
| payout_must_keep | not found | NEW | "can request withdrawals from profits earned above their starting balance" | E-HOME |
| payout_count_limit | none by count; LiveSim ends at $5,000 withdrawn | CONFIRMED | "GM 50 ... $5,000" | EH-5452472 |
| loss_limit_after_payout | not found | NOT ON PAGE | Nothing stated. | EH-5452472 |
| firm_claims | 8.89% pass rate 2025; 94.77% LiveSim, 5.23% Live | CONFIRMED | "5.23% traded a Live account, and 94.77% traded a LiveSim® account" | E-GM |
| skipped: Access 50K | $165 regular; promo $65.40 / implied $82.50 (conflict) | CONFIRMED | "ACC50 $50,000 $165 (60 days)". Sale price is not printed on a page read; the offer data gives 50% off and an Access 50K reset of 77.5 (price less $5), which fits $82.50, not $65.40. | EH-2159050, E-TCP |

---

## Elite Trader Funding :: 1 Step (Live Trailing) 50K

| Field | Digest value | Status | What the page says (short exact quote) | Page address read |
|---|---|---|---|---|
| fee_list | $207 monthly / $197 monthly (conflict) | CONFIRMED | "50K Live Trailing Eval $207 Monthly" (first value). The $197 source page was not reachable (403). | X-1S, X-EVAL |
| fee_promo (code live today) | discounted price not stated; JINGLE90 90% off; live today not confirmed | NEW | "ELITEMAS! Take 90% off Live Trailing, Static, End of Day and Diamond Hands evaluations with code JINGLE90." Catalog: `"price":207 ... "amount":90,"couponCode":"JINGLE90"`, end 2027-01-04 05:00 UTC. 90% off $207 is $20.70 (my arithmetic; the page prints the cut price only for the default 10K plan: "$ 14 .70 $147.00 90% off"). | X-HOME |
| fee_promo (ETF90, ETFBDAY, "until you pass or cancel") | codes on own pages | NOT ON PAGE | Neither code, nor any statement on whether a code also cuts renewals, appears on any page read, including the Terms. | X-TOS, X-HOME |
| reset_fee | $47 / $87 on gift listings / $25 anniversary promo (conflict) | CONFIRMED | "A reset costs $47 from your trader dashboard, and you can reset as many times as you need." (first value) | X-1S |
| reset_fee (free reset, funded reset) | not in digest | NEW | "with an active subscription, a failed evaluation resets for free when it renews"; funded account reset: "1 Step (Live Trailing) 50K $147" | X-1S, XH-RESET |
| activation_fee | $177 one-time, or instead $87 monthly (never both) | CONFIRMED | "$87 monthly or $177 once"; "you pay one or the other, never both" | X-1S, XH-FEES |
| funded_monthly_fees | $87 monthly only if one-time not chosen | CONFIRMED | "The one-time fee is not charged on top of the $87 monthly fee. Accounts that use Rithmic also pay a $45 monthly connection fee" | XH-FEES |
| target | $3,000 | CONFIRMED | "Profit target $3,000" | X-1S |
| max_loss | $2,000; intraday trailing; unrealised counted | CONFIRMED | "Your floor follows your highest open profit during the day and never moves back down." | X-1S |
| max_loss_lock_eval | not found | NEW | "There is no buffer or safety net during the evaluation ... The safety net applies only after you're funded". So the floor keeps trailing for the whole evaluation. | XH-1S |
| daily_loss_limit_eval | none | CONFIRMED | "Daily loss limit None" | X-1S |
| consistency_eval | none | CONFIRMED | "No consistency rule"; "Your best day can be any share of your profit." | X-1S |
| min_days_eval | 5 trading days, or 1 with the "One Day to Pass" add-on | CONFIRMED | "Trading days to pass 5, or 1 with an add-on" | X-1S |
| min_days_eval (add-on price) | $19.99 | NOT ON PAGE | The add-on article gives no price. | XH-ODTP |
| time_limit_eval | none; renews monthly; profit and drawdown carry over | CONFIRMED | "There is no deadline to pass."; "your current profit and drawdown will carry over when your renewal is processed" | X-1S, XH-1S |
| activity rule (not in digest) | not in digest | NEW | "Place at least one trade per account every calendar week, evaluations included, and log in at least once every 30 days. Miss either one and the account is deactivated" | X-1S |
| contracts | 8 minis / 80 micros | CONFIRMED | "Max position 8 minis or 80 micros"; "Going over the limit fails the account." | X-1S |
| news | allowed on all accounts / older Terms flat window (conflict) | CONFIRMED | "Trading during news and economic events is permitted on all Accounts." (first value) | X-TOS |
| overnight | not allowed; flat one minute before each instrument's close | CONFIRMED | "Close every trade one minute before the market closes for the instrument you are trading." | X-1S |
| automation | prohibited unless authorised in writing; approved copiers only between own ETF accounts; trades must last ten seconds | CONFIRMED | "bots, automated trading systems, trade copiers, or other automated trading strategies that are not expressly authorized in writing by ETF"; "minimum holding time of ten (10) seconds" | X-TOS |
| funded_name_and_type | "Elite" sim-funded; moves to LIVE ELITE after $25,000 of sim payouts | DIFFERENT | "You're considered for LIVE ELITE once you reach 1 Reward, 5 Active Trading Days, or $1,000 in Rewards, whichever comes first ... We can also move you at any time." | X-ELITE |
| funded_name_and_type (terms of the move) | not in digest | NEW | "Your sim balance does not become your live balance. You start with a fixed $1,250 to $2,500."; decline: "we pay 5% of your eligible earnings ... and you cannot buy or trade an ETF account for two years" | X-ELITE |
| funded_start_balance | not found | NEW | "Starting point: You open with a $50,000 account balance. Max drawdown: $2,000 → your minimum balance is $48,000." | XH-1S |
| funded_max_loss | $2,000; intraday trailing; locks at start + $100 at the $2,100 safety net | CONFIRMED | "Once you have $2,100 in realized profit, a $52,100 balance, it locks at $50,100 and stops trailing." | X-ELITE |
| funded_daily_loss_limit | none | CONFIRMED | "None has a daily loss limit."; "Once you are funded and up 20%, a second rule applies" | X-1S |
| funded_consistency | Active Trading Day: $250 and 30% of best day; removal if, once up 20%, gives back 35% | CONFIRMED | "a day counts when it makes at least $250 and at least 30% of your best day"; "giving back 35% or more of your peak profit" | X-1S |
| payout_split | "up to 100%" in sim; 80% in LIVE ELITE / old Terms 90/10 (conflict) | CONFIRMED | "Profit split 100% in sim, 80% in LIVE ELITE" (first value) | X-1S |
| payout_first_eligibility | $2,100 realised + 8 Active Trading Days (5 if bought 6 to 27 July 2026) / old Terms 15 days (conflict) | CONFIRMED | "$2,100 on a 50K account. You need it, plus 8 Active Trading Days, before your first payout."; "July 6 – July 27, 2026 = 5 / 5 / 3 / 2" (first value) | X-1S, XH-PAY |
| payout_first_eligibility (deadline) | not in digest | NEW | "You have 45 calendar days from paying your funded account fee, or 25 days plus a one-time 3-day grace period if you paid a one-time fee ... After that, the account can't earn payouts" | X-1S |
| payout_later_eligibility | 10 Active Trading Days per cycle, previous maximum withdrawn; Mondays and Wednesdays / Wednesdays only (conflict) | CONFIRMED | "you must satisfy both the ATD requirement and withdraw the maximum amount for the reward cycle"; "Processed twice weekly, Mondays and Wednesdays" (first value) | XH-1S |
| payout_min | $250 (bought from 6 July 2026) / $100 (conflict) | CONFIRMED | "a $250 minimum withdrawal limit applies to 1-Step accounts purchased from July 6, 2026 onward" (first value) | XH-PAY |
| payout_max | $1,250 in the first cycle, rising toward $2,000 | DIFFERENT | 1 Step table: "$50,000 $250 - $1,000 / $250 - $1,250 / $250 - $1,500 / $250 - $1,750". The $1,250 to $2,000 steps are for End of Day, Static and 1 Step bought before 6 July 2026. | XH-PAY, XH-1S |
| payout_must_keep | the safety net ($2,100 realised above start) | CONFIRMED | "A Reward can never take your balance below the safety net." | XH-1S |
| payout_count_limit | none by count; $25,000 per sim round across all accounts; $150,000 lifetime | CONFIRMED | "up to $25,000 in total across all your accounts per SIM round and $150,000 lifetime" | X-HOME |
| loss_limit_after_payout | not found beyond the lock | NEW | On the 35% rule: "Payouts do not reset it"; "The rule uses the total profit you have earned, shown in the Reward Adjustment column on your dashboard, not your current balance." | X-ELITE |
| firm_claims | "paid out over $13 million to more than 13,000 funded traders"; "59,000+ traders"; no pass rate | DIFFERENT | "paid out over $13 million since February 2022. More than 13,000 traders have reached a sim-funded account, and 59% of traders paid from sim-funded accounts have been paid more than once". "59,000+" is not on the pages; no pass rate. | X-PAY |

## Elite Trader Funding :: End of Day 50K

| Field | Digest value | Status | What the page says (short exact quote) | Page address read |
|---|---|---|---|---|
| fee_list | $347 monthly | CONFIRMED | "50K EOD Eval $347 Monthly" | X-EOD |
| fee_promo (code live today) | discounted price not stated; live today not confirmed | NEW | Banner names End of Day for JINGLE90 90% off; catalog `"name":"50K EOD Eval" ... "price":347 ... "amount":90,"couponCode":"JINGLE90"`. 90% off is $34.70 (my arithmetic). | X-HOME |
| fee_promo (ETF90, ETFBDAY) | codes on own pages | NOT ON PAGE | Not on any page read. | X-TOS |
| reset_fee | $47 / $87 / $25 promo (conflict) | CONFIRMED | "A reset costs $47 from your trader dashboard" (first value) | X-EOD |
| reset_fee (funded reset) | not in digest | NEW | "End Of Day 50K $317" | XH-RESET |
| activation_fee | one-time "from $177", or $87 monthly | CONFIRMED | "50K EOD Eval ... $87 monthly or $177 once" | X-EOD |
| funded_monthly_fees | $87 monthly only if one-time not chosen | CONFIRMED | "you pay one or the other, never both" | XH-FEES |
| target | $3,000 | CONFIRMED | "Profit target $3,000" | X-EOD |
| max_loss (amount, type) | $2,000; end-of-day trailing | CONFIRMED | "EOD trailing drawdown $2,000"; "Your floor moves up only at the session close" | X-EOD |
| max_loss (unrealised counted) | no | DIFFERENT | "Open profit never moves it. Open losses still count: touch the floor during the session and the account fails." | X-EOD |
| max_loss_lock_eval | not found | NOT ON PAGE | Evaluation text only says the floor trails the highest end-of-day balance; the lock is described for the funded account. | XH-EOD |
| daily_loss_limit_eval | $1,100; fail unless TradeShield add-on | CONFIRMED | "$1,100 at 50K ... Touch it and the account fails ... The TradeShield add-on turns this into a soft breach" | X-EOD |
| consistency_eval | none | CONFIRMED | "No consistency rule" | X-EOD |
| min_days_eval | 5, or 1 with the add-on | CONFIRMED | "Trading days to pass 5, or 1 with an add-on" | X-EOD |
| time_limit_eval | none; renews monthly | CONFIRMED | "There is no deadline to pass."; "Evaluations renew every 30 days" | X-EOD |
| contracts | 8 minis / 80 micros | CONFIRMED | "Max position 8 minis or 80 micros" | X-EOD |
| news | allowed / older Terms flat window (conflict) | CONFIRMED | "Trading during news and economic events is permitted on all Accounts." | X-TOS |
| overnight | not allowed; flat one minute before close | CONFIRMED | "End of Day plans do not allow overnight positions." | X-EOD |
| automation | prohibited unless authorised in writing | CONFIRMED | "Bots and algos: only with our written approval first." | X-HOME, X-TOS |
| funded_name_and_type | LIVE ELITE after $25,000 of sim payouts | DIFFERENT | "You are considered after 1 Reward, 5 Active Trading Days, or $1,000 in Rewards, whichever comes first, and ETF can move you at any time." | X-HOME |
| funded_start_balance | not found (implied $50,000) | NOT ON PAGE | Not stated for the funded End of Day account. Table "50K EOD $50,100.00 USD $52,100 USD" (minimum balance, safety net) is consistent with $50,000. | XH-SN |
| funded_max_loss | $2,000; end-of-day trailing; locks at start + $100 at the safety net | CONFIRMED | "The drawdown trails your highest end-of-day balance until you've earned realized profits equal to the max drawdown + $100" | XH-EOD |
| funded_daily_loss_limit | $1,100 until the safety net, then removed | CONFIRMED | "The floor then locks at your starting balance plus $100 and the daily loss limit is removed." | X-EOD |
| funded_consistency | Active Trading Day definition not stated for this plan; 20% / 35% rule | NEW | "a day counts when it makes at least $250 and at least 30% of your best day" (on the End of Day page itself) | X-EOD |
| payout_split | "up to 100%" in sim; 80% in LIVE ELITE | CONFIRMED | "Profit split 100% in sim, 80% in LIVE ELITE" | X-EOD |
| payout_first_eligibility | safety net ($2,100) + 8 Active Trading Days | CONFIRMED | "$2,100 on 50K ... You need it, plus 8 Active Trading Days, before your first payout." | X-EOD |
| payout_later_eligibility | 10 Active Trading Days per cycle and prior maximum withdrawn | CONFIRMED | "you must satisfy both the ATD requirement and withdraw the maximum amount for the reward cycle" | XH-EOD |
| payout_min | $100 per cycle | CONFIRMED | "Withdrawals can be as little as $100, up to the Reward Cycle maximum amount." | XH-EOD |
| payout_max | $1,250 first cycle rising toward $2,000 (tie to this plan not confirmed) | CONFIRMED | End of Day table: "$50,000 $100 – $1,250 / $100 – $1,500 / $100 – $1,750 / $100 – $2,000" | XH-EOD |
| payout_must_keep | the safety net | CONFIRMED | "You cannot withdraw from the safety net during any reward cycles." | XH-EOD |
| payout_count_limit | $25,000 per sim round across all accounts; $150,000 lifetime | CONFIRMED | "The $25,000 Reward cap is per trader, across all of your Elite Sim-Funded accounts combined" | XH-EOD |
| loss_limit_after_payout | not found | NEW | "Payouts do not reset it" (35% give-back rule) | X-ELITE |
| firm_claims | "$13 million", "13,000+ funded traders" | DIFFERENT | "More than 13,000 traders have reached a sim-funded account" (not 13,000 paid traders) | X-PAY |

## Elite Trader Funding :: Static 50K

| Field | Digest value | Status | What the page says (short exact quote) | Page address read |
|---|---|---|---|---|
| fee_list | $497 monthly / $449 in a checkout cart (conflict) | CONFIRMED | "50K Static Eval $497 Monthly" (first value). The cart is a checkout step and was not opened. | X-ST |
| fee_promo (code live today) | discounted price not stated; live today not confirmed | NEW | Banner names Static for JINGLE90 90% off; catalog `"name":"50K Static Eval" ... "price":497 ... "amount":90`. 90% off is $49.70 (my arithmetic). | X-HOME |
| fee_promo (ETF90, ETFBDAY) | codes on own pages | NOT ON PAGE | Not on any page read. | X-TOS |
| reset_fee | $47 / $87 on the gift listing / $25 promo (conflict) | CONFIRMED | "50K Static Eval ... $47" (reset fee column) (first value) | X-ST |
| reset_fee (gift listing $87) | $87 | NOT REACHABLE (429) | Shop host refused the download. | https://shop.elitetraderfunding.com/products/50k-static-drawdown-evaluation-gift-certificate |
| reset_fee (funded reset) | not in digest | NEW | "Static Drawdown 50K $407" | XH-RESET |
| activation_fee | one-time "from $177" ($157 to $177 on gift listings), or $87 monthly | CONFIRMED | "50K Static Eval ... $87 monthly or $177 once" | X-ST |
| funded_monthly_fees | $87 monthly only if one-time not chosen | CONFIRMED | "you pay one or the other, never both" | XH-FEES |
| target | $4,000 | CONFIRMED | "Profit target $4,000" | X-ST |
| max_loss | $2,000; static | CONFIRMED | "Static drawdown $2,000"; "Static, never moves" | X-ST |
| max_loss_lock_eval | fixed at $48,000 (digest arithmetic) | CONFIRMED | "Minimum balance $48,000 The floor, even when you reach $53,000" | X-ST |
| daily_loss_limit_eval | none | CONFIRMED | "Daily loss limit None" | X-ST |
| consistency_eval | none | CONFIRMED | "No consistency rule" | X-ST |
| min_days_eval | 5, or 1 with the add-on | CONFIRMED | "Trading days to pass 5, or 1 with an add-on" | X-ST |
| time_limit_eval | none; renews monthly | CONFIRMED | "There is no deadline to pass." | X-ST |
| contracts (minis) | 4 minis | CONFIRMED | "Max position 4 minis or 40 micros" | X-ST |
| contracts (micros) | micro equivalent not stated | NEW | "4 minis or 40 micros"; "10 micros count as 1 mini" | X-ST |
| news | allowed / older Terms flat window (conflict) | CONFIRMED | "ETF does not impose any restrictions or limitations on traders during major economic news events." | XH-NEWS |
| overnight | not allowed; close 1 minute before market close | CONFIRMED | "Close every trade one minute before the market closes for the instrument you are trading." | X-ST |
| automation | prohibited unless authorised in writing | CONFIRMED | "not expressly authorized in writing by ETF" | X-TOS |
| funded_name_and_type | LIVE ELITE after $25,000 of sim payouts | DIFFERENT | "You're considered for LIVE ELITE once you reach 1 Reward, 5 Active Trading Days, or $1,000 in Rewards, whichever comes first" | X-ELITE |
| funded_start_balance | not found | NEW | "Starting with $50,000 and a $2,000 max loss (minimum balance $48,000)" (Static Elite section) | XH-ST |
| funded_max_loss | not found for Static funded | NEW | "your minimum stays fixed at $48,000 no matter how much profit you make"; "Reaching the safety net does not move your floor." | XH-ST, X-ST |
| funded_daily_loss_limit | not found | NEW | "Is there a daily loss limit on static accounts? No. ... Once you are funded and up 20%, a second rule applies: giving back 35% or more of your peak profit can end the account." | X-ST |
| funded_consistency | not found for this plan | NEW | "a day counts when it makes at least $250 ($125 on 10K and 25K) and at least 30% of your best day" | X-ST |
| payout_split | "up to 100%" in sim; 80% in LIVE ELITE | CONFIRMED | "Profit split 100% in sim, 80% in LIVE ELITE" | X-ST |
| payout_first_eligibility | safety net (max drawdown + $100) + 8 Active Trading Days | CONFIRMED | "$2,100 on 50K. You need it, plus 8 Active Trading Days, before your first payout." | X-ST |
| payout_later_eligibility | 10 Active Trading Days per cycle and prior maximum withdrawn | DIFFERENT | 10 days confirmed, but on Static: "If you qualify for Reward Cycle 2 before fully withdrawing Reward Cycle 1, unused funds from Reward Cycle 1 are forfeited." | XH-ST |
| payout_min | $100 per cycle | CONFIRMED | "Withdrawals can be as little as $100, up to the cycle maximum." | XH-ST |
| payout_max | not found for Static | NEW | Static table: "$50,000 $100 – $1,250 / $100 – $1,500 / $100 – $1,750 / $100 – $2,000" | XH-ST |
| payout_must_keep | the safety net | CONFIRMED | "A Reward can never take your balance below the safety net." | XH-ST |
| payout_count_limit | $25,000 per sim round; $150,000 lifetime | CONFIRMED | "Sim payout limit $25,000 per SIM round, $150,000 lifetime" | X-ST |
| loss_limit_after_payout | not found | NEW | "Payouts do not reset it" (35% give-back rule); the static floor never moves | X-ELITE |
| firm_claims | same as 1 Step | DIFFERENT | "More than 13,000 traders have reached a sim-funded account" | X-PAY |
| skipped: Direct to Funded 50K | $747 one-time | CONFIRMED | Catalog: `"name":"50K DTF" ... "price":747`; "Direct to Funded: no activation fee and no monthly charge." | X-HOME |

---

## TradeDay :: Quick Pay intraday 50K

| Field | Digest value | Status | What the page says (short exact quote) | Page address read |
|---|---|---|---|---|
| fee_list | $124 one-time (regular) / $49 on the rules page without a sale label (conflict) | CONFIRMED | Pricing card: "Intraday 50k $ 124 $ 49 one-time fee ... 60% OFF"; rules page: "$50k Quick Pay Intraday trailing $49" under "Current price". Both values stand. | T-HOME, T-RULES |
| fee_promo | $49 with code SALE60, "60% off", sale "extended"; earlier 55% promo | CONFIRMED | "Sale Extended 60% off + no activation fee ... Use code SALE60 2027-01-01 6:00"; blog: "August - 55% off all accounts" | T-RULES, T-BLOG |
| reset_fee | none; buy a new one | CONFIRMED | "There is no reset fee: to retry a failed evaluation, you buy a new one." The Terms page still carries older wording: "the cost of a reset is $99". | T-RULES, T-TERMS |
| activation_fee | none | CONFIRMED | "No monthly subscription and no activation fee. You pay once per evaluation." | T-RULES |
| funded_monthly_fees | Funded Sim none; Funded Live $156 per month per exchange plus $2 card fee | CONFIRMED | "The professional market data fee is $156 per month, per Exchange."; "there is a $2 a month credit card processing fee that Tradovate charges" | TH-008894 |
| target | $3,000 | CONFIRMED | "Profit target ... $3,000" | T-RULES |
| max_loss | $2,000; intraday trailing; unrealised counted | CONFIRMED | "calculated off the highest balance in the account during the day, even if that position ends up losing money" | TH-335948 |
| max_loss_lock_eval | stops at starting balance and freezes | CONFIRMED | "Trailing max drawdown limits continues to trail your account growth until they reach the starting account balance." | TH-008855 |
| daily_loss_limit_eval | none | CONFIRMED | "Daily loss limit and time limit: neither. The maximum drawdown is the only loss limit" | T-RULES |
| consistency_eval | best day <= 30%; a bigger day raises the target | CONFIRMED | "A bigger day doesn't fail you: the profit target rises to that day's profit divided by the percentage." | T-RULES |
| min_days_eval | 5 | CONFIRMED | "Minimum trading days: 5 on Quick Pay, 3 on Fast Pass." | T-RULES |
| time_limit_eval | none; inactive 30 days closed | CONFIRMED | "there is no time limit to pass. Accounts that are inactive for 30 days are closed." | T-RULES |
| contracts | 5 minis / 50 micros | CONFIRMED | "$50k 5 minis or 50 micros" | T-RULES |
| news | blocked around tier 1 releases; auto-close 2 minutes before, reopen 2 minutes after | CONFIRMED | "Open positions close automatically 2 minutes before each release, and trading reopens 2 minutes after." | T-RULES |
| overnight | not allowed; flat 10 minutes before the close (3:50 pm CT) | CONFIRMED | "must close all positions 10 minutes before the market closes (3:50 pm CT for most CME products)" | T-RULES |
| automation (third-party bots, 200 trades, API) | third-party bots prohibited; over 200 trades a day prohibited; Tradovate API not exposed | CONFIRMED | "Algos and Bots purchased from a third party and employed by the trader are forbidden."; "We do not allow strategies that produce more than 200 trades in a day." | TH-085101, TH-121031 |
| automation (self-built strategy) | not found | NEW | "To use an automated trading system, you must use one of the platforms we support: NinjaTrader, Tradovate, TradingView, Jigsaw and Quantower." | TH-085101 |
| funded_name_and_type | Funded Sim; reviewed at $10,000 gross profit; Funded Live within up to 10 business days; excess forfeited | CONFIRMED | "Funded Sim traders will be reviewed at $10,000 gross profit"; "any profits above the $10,000 gross profit level ... will be forfeited" | TH-353468 |
| funded_start_balance | not found | NEW | "A trader on a $50K Quick Pay Funded Sim account earns $5,000 in profit. Their account balance is now $55,000." | TH-335937 |
| funded_max_loss | $2,000; intraday trailing; stops at starting balance | CONFIRMED | "Trailing Max Drawdown: $2,000 (calculated intraday)"; "will trail until they reach the starting account balance" | T-HOME, TH-250682 |
| funded_daily_loss_limit | not found | NOT ON PAGE | Funded rules article lists only "Rule 1: Do not hit or exceed the maximum drawdown" and a price-limit rule; no daily limit is mentioned either way. | TH-008889 |
| funded_consistency | none | CONFIRMED | "There are no milestones, no consistency requirement, and no payout buffer." | TH-405228 |
| payout_split | 50/50 while gross profit is under $4,000, 80/20 above (if more than $4,000 stays; crossing payout split proportionally); 90/10 live | DIFFERENT | Threshold is on current profit in the account, not gross: "The profit split and threshold amounts are calculated based on current profit." Rules page: "50/50 up to $4,000 net profit, then 80/20". Rest confirmed. | TH-335937, T-RULES |
| payout_first_eligibility | day one, positive balance, no buffer / older "Buffer Zone" article (conflict) | CONFIRMED | "There is no buffer zone requirement before taking a payout. A trader can request a payout as soon as the account has any positive profit." (first value) | TH-008897 |
| payout_later_eligibility | no waiting period; most within 24 hours | CONFIRMED | "Traders can make withdrawals at any time once they have a positive balance."; "Most requests within 24 hours" | TH-353468, T-RULES |
| payout_min | $250 | CONFIRMED | "The minimum payout request is $250." | TH-335937 |
| payout_max | none per request | CONFIRMED | "No maximum payout" | T-RULES |
| payout_must_keep | balance cannot go below the starting balance | CONFIRMED | "You cannot withdraw below the starting account balance at any time." | TH-008897 |
| payout_count_limit | none by count; $10,000 gross-profit review is the ceiling | CONFIRMED | "Each account is evaluated independently at $10,000 for a move to Funded Live." | TH-353468 |
| loss_limit_after_payout | not reset; keeps trailing on gross profit | CONFIRMED | "the TMD is calculated off of gross profits, not the net profits. So the TMD will continue to trail, even if users take payouts." | TH-335937 |
| firm_claims | "36% of evaluations were passed from January to September 2026" / same 36% for January to June (conflict); "more than $18M" | CONFIRMED | Body: "Pass rate: 36% of evaluations were passed from January to September 2026." Footer of the same page: "36% between January 2026 and June 2026". "has paid out more than $18M to funded traders" | T-RULES |

## TradeDay :: Quick Pay end-of-day 50K

| Field | Digest value | Status | What the page says (short exact quote) | Page address read |
|---|---|---|---|---|
| fee_list | regular price not found / $69 on the rules page (conflict) | NEW | Pricing card: "End of Day (Intraday Funded Drawdown) 50k $ 174 $ 69 one-time fee". Regular price is $174. | T-HOME |
| fee_promo | $69 with SALE60, "60% off" | CONFIRMED | "$50k Quick Pay End of day $69"; "Use code SALE60" | T-RULES |
| reset_fee | none | CONFIRMED | "There is no reset fee" | T-RULES |
| activation_fee | none | CONFIRMED | "no activation fee when you pass" | T-RULES |
| funded_monthly_fees | Funded Sim none; Funded Live $156 per exchange plus $2 | CONFIRMED | "For Funded Sim traders there is no market data fee to pay." | TH-008894 |
| target | $3,000 | CONFIRMED | "Profit Target $3,000" | T-HOME |
| max_loss | $2,000; end-of-day trailing; equity must not fall below the floor intraday | CONFIRMED | "Trailing Max Drawdown $2,000 (calculated End of Day)"; "you must never let your equity fall below the active drawdown level at any point during the day" | T-HOME, TH-008855 |
| max_loss_lock_eval | stops at starting balance | CONFIRMED | "Drawdown type: trailing, and it stops rising once it reaches your starting balance." | T-RULES |
| daily_loss_limit_eval | none | CONFIRMED | "Daily loss limit and time limit: neither." | T-RULES |
| consistency_eval | best day <= 30%; bigger day raises target | CONFIRMED | "no single day can make up more than 30% of your total profit on Quick Pay" | T-RULES |
| min_days_eval | 5 | CONFIRMED | "Min Trading Days 5" | T-HOME |
| time_limit_eval | none; 30-day inactivity closure | CONFIRMED | "Accounts that are inactive for 30 days are closed." | T-RULES |
| contracts | 5 minis / 50 micros | CONFIRMED | "Position Limits - 5 Contracts (50 Micros)" | T-HOME |
| news | tier 1 blocked, auto-close 2 minutes before | CONFIRMED | "TradeDay will auto-liquidate all open positions 2 minutes before TradeDay's tier 1 economic data releases" | TH-063272 |
| overnight | not allowed; flat 10 minutes before close | CONFIRMED | "all positions must be closed at least 10 minutes prior to the end of any session" | T-TERMS |
| automation (third-party bots, 200 trades) | prohibited | CONFIRMED | "Using trading bots or Automated Trading Systems (ATS) purchased from a third party." | TH-121031 |
| automation (self-built) | not found | NEW | "To use an automated trading system, you must use one of the platforms we support" | TH-085101 |
| funded_name_and_type | Funded Sim; Funded Live after the $10,000 review | CONFIRMED | "Every Quick Pay Funded Sim account is reviewed for a move to Funded Live when it reaches $10,000 in gross profit." | TH-405228 |
| funded_start_balance | not found | NEW | Example for a $50k Quick Pay account: "Day 0 $0 $50,000 $48,000" (profit, balance, floor) | TH-335937 |
| funded_max_loss | $2,000; switches to intraday in Funded Sim; stops at starting balance | CONFIRMED | "All Quick Pay Funded Sim accounts will have an intraday drawdown"; "regardless of the drawdown had on the evaluation" | TH-008889 |
| funded_daily_loss_limit | not found | NOT ON PAGE | Same as Quick Pay intraday. | TH-008889 |
| funded_consistency | none | CONFIRMED | "Consistency: None" | T-HOME |
| payout_split | 50/50 under $4,000 gross profit, 80/20 above; 90/10 live | DIFFERENT | "Profit Split: 50/50 below $4k net profit, 80/20 above $4k net profit, 90/10 in Funded Live"; help: "calculated based on current profit" | T-HOME, TH-335937 |
| payout_first_eligibility | day one, positive balance, no buffer | CONFIRMED | "No Payout Buffer / Min Days to Payout: 1" | T-HOME |
| payout_later_eligibility | no waiting period | CONFIRMED | "you can withdraw at any time as long as your account balance is positive" | TH-405228 |
| payout_min | $250 | CONFIRMED | "Min Payout Request: $250" | T-HOME |
| payout_max | none per request | CONFIRMED | "Quick Pay has no maximum payout" | T-RULES |
| payout_must_keep | not below the starting balance | CONFIRMED | "You cannot withdraw below the starting account balance at any time." | TH-008897 |
| payout_count_limit | none by count; $10,000 ceiling | CONFIRMED | "Trading pauses, profit above $10,000 is removed" | T-RULES |
| loss_limit_after_payout | not reset; keeps trailing on gross profit | CONFIRMED | "So the TMD will continue to trail, even if users take payouts." | TH-405228 |
| firm_claims | 36% pass claim; "$18M" paid | CONFIRMED | "Pass rate: 36% of evaluations were passed from January to September 2026." | T-RULES |

## TradeDay :: Fast Pass 50K

| Field | Digest value | Status | What the page says (short exact quote) | Page address read |
|---|---|---|---|---|
| fee_list | $248 one-time (regular) / $99 on the rules page (conflict) | CONFIRMED | Pricing card: "Fast Pass ... End of Day 50k $ 248 $ 99 one-time fee"; rules page: "$50k Fast Pass End of day $99". Both values stand. | T-HOME, T-RULES |
| fee_promo | $99 with "60% off", SALE60 | CONFIRMED | "60% off + no activation fee ... Use code SALE60" | T-RULES |
| reset_fee | none | CONFIRMED | "There is no reset fee: to retry a failed evaluation, you buy a new one." | T-RULES |
| activation_fee | none | CONFIRMED | "No activation fee" | T-BLOG |
| funded_monthly_fees | Funded Sim none; Funded Live $156 per exchange plus $2 | CONFIRMED | "The professional market data fee is $156 per month, per Exchange." | TH-008894 |
| target | $3,000 | CONFIRMED | "Profit target $1,500 $3,000 $6,000 $9,000" | TH-405229 |
| max_loss | $2,000; end-of-day trailing; unrealised gains not counted | CONFIRMED | "Fast Pass evaluations come in four sizes, with all drawdowns calculated at End of Day" | TH-405229 |
| max_loss_lock_eval | stops at starting balance | CONFIRMED | "Drawdowns are trailing, and it stops rising once it reaches your starting balance." | TH-008847 |
| daily_loss_limit_eval | none | CONFIRMED | "Daily loss limit and time limit: neither." | T-RULES |
| consistency_eval | best day <= 45%; bigger day raises target | CONFIRMED | "No day greater than 45% of your total profits." | TH-008847 |
| min_days_eval | 3 / none (conflict) | CONFIRMED | "Objective 1: 3 Minimum Trading days" (first value). Homepage FAQ still says "pass in 3 days with no minimum trading day requirement". | TH-008847, T-HOME |
| time_limit_eval | none; 30-day inactivity closure | CONFIRMED | "there is no time limit to pass" | T-RULES |
| contracts | starts at 2 minis, plus one per $2,000 of end-of-day profit up to 5; micros 10 to 1, max 50 | DIFFERENT | That scaling is the Funded Sim rule. Evaluation: "Position limit ... 5 contracts (50 micros)"; "Position limits work differently here than in the evaluation. You start at ... 2 contracts on a 50K account" | TH-405229, T-HOME |
| news | tier 1 blocked | CONFIRMED | "trading is not allowed around tier 1 data releases" | T-RULES |
| overnight | not allowed; flat 10 minutes before close | CONFIRMED | "Exit all positions 10 minutes before the close." | TH-018874 |
| automation (third-party bots, 200 trades) | prohibited | CONFIRMED | "TradeDay does not evaluate systems you have purchased from third parties." | TH-085101 |
| automation (self-built) | not found | NEW | "Please read our prohibited trade practices to ensure your ATS is not in breach of our policies." | TH-085101 |
| funded_name_and_type | Funded Sim; Funded Live at the 5th payout request at the latest | CONFIRMED | "Upon a trader's 5th payout request, the Funded Sim account will transition to a Funded Live account." | TH-404097 |
| funded_start_balance (Funded Live) | "starts at a $0 starting balance" | CONFIRMED | "A new Funded Live account will be opened with: A $0 starting balance" | TH-404097 |
| funded_start_balance (Funded Sim) | not found | NEW | Example on a $50k account: "Current balance after trading, making profits: $6,000 ($56k)" | TH-404096 |
| funded_max_loss | $2,000; end-of-day trailing; stops at starting balance | CONFIRMED | "Passing moves you into a Funded Sim account with the same End of Day drawdown as your evaluation." | TH-405229 |
| funded_daily_loss_limit | not found | NOT ON PAGE | Not mentioned either way. | TH-008889 |
| funded_consistency | best day <= 45% of gross profit, accounts from 26 July 2026 | CONFIRMED | "no single day can make up more than 45% of your total gross profits (gross profits being current profits + payouts)" | TH-404096 |
| payout_split | 80/20 Funded Sim; 90/10 Funded Live | CONFIRMED | "All Funded Sim payouts are made at an 80/20 profit split." | TH-405229 |
| payout_first_eligibility | 5 profitable days of $150+ (not consecutive) plus positive balance; no buffer | CONFIRMED | "$50K Account: 5 days with at least $150 profit per day"; "The account balance must be above the starting account balance" | TH-404096 |
| payout_later_eligibility | 5 qualifying days before each request | CONFIRMED | "you'll need to be profitable from that new level and post five more qualifying days before requesting again" | TH-405229 |
| payout_min | $250 | CONFIRMED | "The minimum payout request amount is $250" | TH-404096 |
| payout_max | 50% of the account balance, up to $1,500 (accounts from 26 July 2026) | CONFIRMED | "Payout requests are limited to a maximum of 50% of the account balance"; "$1,500 on a 50K" | TH-404096 |
| payout_max (meaning of "account balance") | may mean profit balance; not confirmed | NEW | The example counts profit only: "Current balance ... $6,000 ($56k) ... You qualify for a payout of 50% of your account balance (up to $1500 -the 50k payout cap)" | TH-404096 |
| payout_must_keep | not below the starting balance | CONFIRMED | "The account balance must be above the starting account balance" | TH-404096 |
| payout_count_limit | 4 payouts in Funded Sim; 5th request moves to Live | CONFIRMED | "You will be moved to funded live on your fifth payout request." | TH-405229 |
| loss_limit_after_payout | on the first payout request the floor moves to the starting balance and stays | CONFIRMED | "it will automatically move up to the starting account balance and remain fixed there moving forward" | TH-404096 |
| firm_claims | 36% pass claim; "$18M" paid | CONFIRMED | "TradeDay has paid out more than $18M to funded traders" | T-RULES |
| Funded Live terms (not in digest) | not in digest | NEW | "Every Funded Live account starts at $0. Using a $50K account as an example, the TMD is $1500 ... To clear the buffer, you need to grow the account to $2000" | TH-404097 |

---

## Conflicts resolved

Where the digest recorded two values, this is what the live pages show now.

**Earn2Trade**

- TCP50 price, monthly or one payment: **one payment of $190 for 60 calendar days.** The change dates from 22 December 2026 ("Effective December 22, 2026, all three Earn2Trade® funding programs ... are available exclusively as one-time purchases", E-TERMS). The help article "What is the Cost of your Packages?" still shows "$190 / month" and has not been updated. Subscriptions bought before 22 December continue until their last renewal by 30 January 2027 (EH-1518676).
- TCP50 sale price (was not found): **$95 with code GOODBYE2026** (50% off, not the 60% in the banner), until 11:59 pm CT on 31 December 2026.
- TCP50 time limit: **60 calendar days per payment**; a reset starts a fresh 60 days.
- Activation fee versus "No Activation Fee – Through Dec 31": **both hold.** The standing fee is $139 from the first LiveSim withdrawal. The banner is a sale bonus that waives it for all TCP plans and Gauntlet Mini 100K, 150K and 200K bought with the code. **Gauntlet Mini 50K is excluded.**
- Gauntlet Mini 50K price: **$170 one-time for 60 days.**
- Gauntlet Mini 50K sale price: **none.** The 50K size is outside the GOODBYE2026 sale. The homepage "from $150" is the 150K at 60% off.
- Five-day payout rule, new buyers only or everyone: **the help article states it for everyone**, with no purchase-date condition. (The 2 November 2026 date does appear, but for the old contract-scaling rule: "accounts purchased before November 2, 2026 follow the Progression Ladder".)
- Reset price doubt ($165 on Gauntlet Mini against cheaper resets elsewhere): **explained.** A reset now costs $5 less than whatever was paid for the evaluation.
- Access 50K sale price ($65.40 or $82.50): the offer data is 50% off $165, and the Access 50K reset in that data is 77.5, so **$82.50 fits**. The Access page itself was not read.
- Pass-rate page: the 8.89% sentence is in the **"Exam Disclaimer" footer of the product pages and homepage**, not only the blog.

**Elite Trader Funding**

- 1 Step 50K price: **$207 monthly.** The $197 page (`go.` host) refused the download.
- Static 50K price: **$497 monthly** on the plan page and in the catalog. The $449 was seen in a checkout cart, which was not opened.
- Reset fee: **$47** for all three evaluations. $87 and $25 do not appear on any page read (the gift-certificate shop refused the download). A failed evaluation also resets free at the next renewal. Resetting a failed *funded* account is a separate, larger fee: $147 (1 Step), $317 (End of Day), $407 (Static).
- Promo status: **JINGLE90 (90% off) was live at the time of reading** and the catalog data ends it on 2027-01-04 05:00 UTC. ETF90 and ETFBDAY are on none of the pages read.
- News trading: **allowed on all accounts** (current Terms and help article agree).
- Profit split in the live stage: **80/20.** No 90/10 wording on the pages read.
- Days to first payout: **8 Active Trading Days** (5 only for 1 Step bought 6 to 27 July 2026). No 15-day wording.
- Payout days: **Mondays and Wednesdays.**
- Minimum payout: **$250 on 1 Step** bought from 6 July 2026; **$100 on End of Day and Static**.
- Payout steps applied to the wrong plan: the $1,250 / $1,500 / $1,750 / $2,000 steps are **End of Day and Static**. **1 Step is $1,000 / $1,250 / $1,500 / $1,750.**

**TradeDay**

- Quick Pay intraday $124 or $49: **both.** $124 is the struck-through regular price, $49 the sale price with SALE60.
- Quick Pay end-of-day regular price (was not found): **$174**, sale $69.
- Fast Pass $248 or $99: **both**, as above.
- Fast Pass minimum days, 3 or none: **3** (rules page, help articles, pricing card). One homepage FAQ answer still says "no minimum trading day requirement".
- Quick Pay payout buffer: **none.** "There is no buffer zone requirement before taking a payout."
- Pass rate period: **both wordings are on the same page.** The body says January to September 2026; the footer disclaimer says January to June 2026. Both give 36%.
- Fast Pass "50% of the account balance": the help example treats the balance as **profit above the starting balance**.
- Terms page still mentions a $99 reset and subscription renewals; the rules page (last updated 30 December 2026) says there is no reset fee. The rules page is the newer one.

## Pages not reachable

| Address | Result |
|---|---|
| https://earn2trade.com/blog/new-setup-fee-policy/ | 406 (redirects to www; firewall message "Not Acceptable ... generated by Mod_Security") |
| https://www.earn2trade.com/blog/earn2trade-evaluation-rules-profit-split-update/ | 406 |
| https://www.earn2trade.com/blog/earn2trade-rule-updates-november-2026/ | 406 |
| https://www.earn2trade.com/blog/how-funded-trading-accounts-work/ | 406 |
| https://help.earn2trade.com/en/articles/11183609-reset-pricing-for-earn2trade-accounts | 404 (article removed; reset rule read from E-TCP and EH-1518676 instead) |
| https://go.elitetraderfunding.com/futures-prop-firm | 403 |
| https://shop.elitetraderfunding.com/products/50k-static-drawdown-evaluation-gift-certificate | 429 |

Not attempted, on purpose: `blog.earn2trade.com` (the site's own "Blog" link), because the `/blog/` addresses answered with a firewall refusal; any purchase, cart, sign-in or sign-up page; the Earn2Trade Access page (plan skipped in the digest).

Because the four Earn2Trade blog pages were refused, three dates in the digest rest on search summaries only: "no minimum days since 6 July 2026", "split thresholds for purchases from 6 July 2026", and "five-day rule for subscriptions from 2 November 2026". The rules themselves are confirmed from other pages.

## Count

Rows in the plan tables above (8 plans, 271 rows; some digest lines were split into two rows where one part was confirmed and another was not):

| Status | Rows |
|---|---|
| CONFIRMED | 203 |
| DIFFERENT | 17 |
| NOT ON PAGE | 14 |
| NOT REACHABLE | 2 |
| NEW | 35 |

## Addendum (2027-01-01): full wording of the Elite Trader Funding funded deadline

The row "payout_first_eligibility (deadline)" above shortens the quote. The full text on
https://elitetraderfunding.app/1-step-evaluation reads: "Is there a deadline to reach the safety net? Yes. You have 45
calendar days from paying your funded account fee, or 25 days plus a one-time 3-day grace period if you paid a one-time
fee or bought Direct to Funded. After that, the account can't earn payouts and we can close it."
