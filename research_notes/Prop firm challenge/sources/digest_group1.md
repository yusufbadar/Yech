# Group 1 digest (Topstep, Apex Trader Funding, My Funded Futures), 50K plans

Condensed from `group1.md` only. Read date 2026-12-31, via web-search summaries (pages not opened directly). No new searches, nothing from memory.

## Topstep :: Trading Combine 50K
fee_list: $49 monthly (Standard path) | $95 monthly (No Activation Fee path); two paths, not a conflict; path cannot be changed after purchase (https://help.topstep.com/en/articles/14289835-topstep-pricing-and-payment-questions)
fee_promo: referral code 15% off first purchase normally, 50% off from 2026-11-16 to 2026-12-31 23:59 CT; affiliate codes 20% off; code 2BILLION25 25% off 11/25-11/30/2026 only; no stacking; a code applies to a new Combine or a reset, not both; three promotions seen in about six weeks so discounts look routine (no page says so in those words) (https://www.topstep.com/blog/friendsgiving-topstep-discount)
reset_fee: same as one month's fee: $49 (Standard) | $95 (No Activation Fee); each monthly rebill adds one free Reset Credit; max 2 resets per account per day; older Learning example says $85 (conflict, outdated) (https://help.topstep.com/en/articles/14289835-topstep-pricing-and-payment-questions)
activation_fee: $149 once per funded account (Standard path) | $0 (No Activation Fee path) (https://help.topstep.com/en/articles/14289835-topstep-pricing-and-payment-questions)
funded_monthly_fees: not found (data fees not found; optional TopstepX API access $29/month is unrelated) (https://help.topstep.com/en/articles/11187768-topstepx-api-access)
target: $3,000; rises if the consistency target is broken (https://help.topstep.com/en/articles/8284197-trading-combine-parameters)
max_loss: $2,000; end-of-day trailing (trails highest end-of-day balance, never moves down); unrealised counted: not found (summary says the account is liquidated "if touched") (https://help.topstep.com/en/articles/8284204-what-is-the-maximum-loss-limit)
max_loss_lock_eval: locks at the starting balance (https://www.topstep.com/blog/what-is-futures-prop-firm-beginners-guide)
daily_loss_limit_eval: optional $1,000 chosen at checkout, pause (flatten, no trading until 5 PM CT, not a violation) | "all new Trading Combines and XFAs automatically get a Daily Loss Limit" on the Responsible Trading Program page (conflict: optional vs automatic) (https://help.topstep.com/en/articles/8284207-what-is-the-daily-loss-limit-and-what-happens-if-i-exceed-it)
consistency_eval: best day <= 55% of the profit target, no buffer; breaking it raises the target instead of failing (example: best day $2,200 makes the target $4,000) (https://help.topstep.com/en/articles/8284208-what-is-the-consistency-target)
min_days_eval: 2 trading days (https://help.topstep.com/en/articles/8284197-trading-combine-parameters)
time_limit_eval: none (monthly fee keeps billing) (https://help.topstep.com/en/articles/8284197-trading-combine-parameters)
contracts: 5 minis / 50 micros; micros allowed; futures on CME, CBOT, NYMEX, COMEX only; PL, HG, SI not tradable (https://help.topstep.com/en/articles/8284197-trading-combine-parameters)
news: no general news rule found for the standard Combine or funded account (restrictions found only on special products) (https://help.topstep.com/en/articles/18515544-topstep-limited-products)
overnight: flat before 3:10 PM CT or market close, whichever is sooner; auto-flatten about 10 seconds before; no swing trading (https://www.topstep.com/terms-of-use)
automation: allowed "with conditions" (no support, no exceptions for malfunctions); HFT, sim-fill-exploiting algorithms and coordinated trading prohibited; trade copier across own accounts allowed (https://help.topstep.com/en/articles/8284197-trading-combine-parameters)
funded_name_and_type: Express Funded Account (XFA); simulated; move to Live Funded Account has no fixed trigger (Live Team decides individually) | older blog "after five payouts" (conflict); from 2026-12-17 a called-up trader picks Live, final payout to brokerage, or cash out (https://help.topstep.com/en/articles/13747178-live-funded-account-call-up-and-call-down-process)
funded_start_balance: starts at $0 ("50K" is buying power) (https://help.topstep.com/en/articles/8284215-express-funded-account-parameters)
funded_max_loss: $2,000; end-of-day trailing from -$2,000; locks at $0 once balance reaches $2,000 (https://help.topstep.com/en/articles/8284204-what-is-the-maximum-loss-limit)
funded_daily_loss_limit: optional, only if chosen at Combine purchase (carries over), $1,000, pause | automatic per Responsible Trading Program page (conflict) (https://help.topstep.com/en/articles/8284215-express-funded-account-parameters)
funded_consistency: none on the Standard payout path; largest day <= 40% of total net profit on the Consistency payout path (https://help.topstep.com/en/articles/8284233-topstep-payout-policy)
payout_split: 90/10 (https://help.topstep.com/en/articles/8284233-topstep-payout-policy)
payout_first_eligibility: Standard path: 5 winning days of $150+ net P&L, non-consecutive; Consistency path: 3 traded days and 40% consistency (https://help.topstep.com/en/articles/8284233-topstep-payout-policy)
payout_later_eligibility: same test again; the day count restarts after each payout (https://help.topstep.com/en/articles/8284233-topstep-payout-policy)
payout_min: $125 (https://help.topstep.com/en/articles/8284233-topstep-payout-policy)
payout_max: $2,000 per request (Standard) / $3,000 (Consistency), never more than 50% of balance, for Combines bought on or after 2026-04-28 | "up to 50% of balance, up to $5,000 / $6,000" on an older rules page (conflict); caps doubled if a daily loss limit is added voluntarily (limited-time, current status unknown) (https://help.topstep.com/en/articles/8284233-topstep-payout-policy)
payout_must_keep: at least 50% of the balance stays (request can never exceed 50% of balance); no other buffer found (https://help.topstep.com/en/articles/8284233-topstep-payout-policy)
payout_count_limit: none found for the XFA; up to 5 active XFAs; failed XFA can be reactivated up to 2 times (50K price seen: $599) (https://help.topstep.com/en/articles/12060405-back2funded-rules-guidelines-and-how-it-works)
loss_limit_after_payout: set to $0 permanently after each payout (https://help.topstep.com/en/articles/8284233-topstep-payout-policy)
firm_claims: Jan-Dec 2025: 16.8% of Combines started were passed; 51.8% of individuals reached funded in at least one Combine; 33.3% of funded individuals received a payout; 0.71% of XFA traders moved to Live; marketing: "$2B+ paid", "99.26% approval rate for payout requests" (https://www.topstep.com/risk-disclosure)
biggest_doubts: (1) daily loss limit optional vs automatic needs a direct page read. (2) 50K payout cap $2,000/$3,000 vs older $5,000/$6,000. (3) Disclosure statistics: the search tool's page age does not fit full-year 2025 data; current XFA scaling table not found (old page: 2 lots to $1,500 profit, 3 lots from $1,500, 5 lots from $2,000).

skipped: 50K Static Trading Combine (Labs): $149 one-time, target $4,000, $2,000 static max loss fixed at $48,000, resets not available (https://help.topstep.com/en/articles/15520357-topstep-labs); "Best Trading Combine" 50K: target $6,000, no consistency rule, no minimum days, no daily loss limit, total payouts capped at $50,000 per account, price not found (https://www.topstep.com/blog/best-trading-combine); 250K Freedom, 500K, Starter/Launchpad challenges (other sizes or special products).

## Apex Trader Funding :: Intraday Trailing Drawdown 50K
fee_list: "$890.00 / $89.00 (with Coupon Code), One Pack, ONE-TIME Fee, activation FREE" for the no-activation-fee option (Tradovate); not a subscription, access 30 calendar days; whether $890.00 is a single evaluation or a bundle: not found (https://apextraderfunding.com/?picker_balance=50k&picker_fee=nofee&picker_type=intraday-trail&picker_vendor=Tradovate)
fee_promo: $89.00 with coupon code (code name not shown for this listing); banners "Evals up to 90% Off with code SAVENOW" and "All Evals ONLY $20.27"; 25K shown at $219.00 / $21.90; a coupon price beside every list price, so discounts look routine (https://apextraderfunding.com/)
reset_fee: no resets; a failed evaluation is closed and a new one must be bought (https://apextraderfunding.com/help-center/billing/evaluation-plan-fees-and-access-explained/)
activation_fee: FREE (no-activation-fee option) | $79 one-time (standard option, homepage); activate within 7 calendar days of passing (https://apextraderfunding.com/help-center/uncategorized/no-activation-fee-evaluations/)
funded_monthly_fees: none on the new products ("one time fees with no recurring billing"); monthly $85/$105 applies to legacy accounts only (https://apextraderfunding.com/)
target: $3,000 (https://apextraderfunding.com/help-center/evaluation-accounts-ea/intraday-trailing-drawdown-evaluations/)
max_loss: $2,000; intraday trailing; unrealised counted: yes (peak balance includes open gains; touching it incl. open P&L fails) (https://apextraderfunding.com/help-center/intraday-trailing-drawdown-accounts/intraday-trailing-drawdown-explained/)
max_loss_lock_eval: Rithmic/WealthCharts: threshold stops at $53,000; Tradovate: keeps trailing (https://apextraderfunding.com/help-center/evaluation-accounts-ea/intraday-trailing-drawdown-evaluations/)
daily_loss_limit_eval: none (https://apextraderfunding.com/help-center/evaluation-accounts-ea/intraday-trailing-drawdown-evaluations/)
consistency_eval: none (https://apextraderfunding.com/help-center/additional-helpful-items/50-consistency-requirement/)
min_days_eval: none (https://apextraderfunding.com/help-center/evaluation-accounts-ea/intraday-trailing-drawdown-evaluations/)
time_limit_eval: 30 calendar days, then the evaluation expires (https://apextraderfunding.com/help-center/billing/evaluation-plan-fees-and-access-explained/)
contracts: 6 minis / 60 micros combined (figure from the EOD evaluation and Position Sizing pages; not separately confirmed for intraday); micros allowed, 10 micros = 1 standard; instrument list not found (https://apextraderfunding.com/help-center/additional-helpful-items/position-sizing-evaluation/)
news: not found for the new products (a legacy page says news trading is permitted) (https://support.apextraderfunding.com/hc/en-us/articles/31519788944411-Legacy-Performance-Account-PA-Compliance)
overnight: closed before the market close; clock time for sim accounts not found (Live Prop FAQ says 4:50 PM ET) (https://apextraderfunding.com/help-center/getting-started/prohibited-activities/)
automation: fully automated trading (AI, bots, algorithms, HFT) prohibited on Performance and Live accounts | older page allows monitored semi-automated software (conflict); rule for the evaluation not found; copying only between own accounts (https://apextraderfunding.com/help-center/getting-started/prohibited-activities/)
funded_name_and_type: Performance Account (PA); simulated ("sim-funded"); a Live Prop program exists (max 5 live accounts), qualification path not found (https://apextraderfunding.com/help-center/intraday-trailing-drawdown-accounts/intraday-trailing-drawdown-performance-accounts-pa/)
funded_start_balance: $50,000 (implied: PA is "the same size as the Evaluation" and the stop level is $50,100; not stated in those words) (https://apextraderfunding.com/help-center/intraday-trailing-drawdown-accounts/intraday-trailing-drawdown-performance-accounts-pa/)
funded_max_loss: $2,000; intraday trailing incl. unrealised; stops at $50,100 once peak balance reaches $52,100; breach closes the PA permanently (https://apextraderfunding.com/help-center/intraday-trailing-drawdown-accounts/intraday-trailing-drawdown-explained/)
funded_daily_loss_limit: yes, pause for the session; $ amount for the intraday PA not found (https://apextraderfunding.com/help-center/additional-helpful-items/daily-loss-limit-explained/)
funded_consistency: no single day may be 50% or more of profit since the last approved payout; failing it only blocks the payout request (https://apextraderfunding.com/help-center/additional-helpful-items/50-consistency-requirement/)
payout_split: 100% as listed ("Payout Split None - 100%"); scope across all six payouts not found; Live Prop is 90/10 (https://apextraderfunding.com/help-center/intraday-trailing-drawdown-accounts/intraday-trailing-drawdown-payouts/)
payout_first_eligibility: 5 qualifying days each with $200+ net profit (non-consecutive, no deadline), 50% consistency, balance at least $52,600 (https://apextraderfunding.com/help-center/intraday-trailing-drawdown-accounts/intraday-trailing-drawdown-payouts/)
payout_later_eligibility: same test per payout (consistency measured since the last approved payout); details beyond that not found (https://apextraderfunding.com/help-center/intraday-trailing-drawdown-accounts/intraday-trailing-drawdown-payouts/)
payout_min: $500 (https://apextraderfunding.com/help-center/intraday-trailing-drawdown-accounts/intraday-trailing-drawdown-payouts/)
payout_max: payout #1 $1,500; payout #2 $2,000; #3 to #6 not found (https://apextraderfunding.com/help-center/intraday-trailing-drawdown-accounts/intraday-trailing-drawdown-payouts/)
payout_must_keep: safety net $52,100 (drawdown + $100) (https://apextraderfunding.com/help-center/intraday-trailing-drawdown-accounts/intraday-trailing-drawdown-payouts/)
payout_count_limit: 6 payouts per PA, then the PA is closed; inactivity: two $50 profit days needed in any 30 calendar days (https://apextraderfunding.com/help-center/intraday-trailing-drawdown-accounts/intraday-trailing-drawdown-payouts/)
loss_limit_after_payout: not found (threshold is already fixed at $50,100 by then) (https://apextraderfunding.com/help-center/intraday-trailing-drawdown-accounts/intraday-trailing-drawdown-explained/)
firm_claims: "$828M+ Total Compensation Since 2022", "$83M+ ... Last 90 Days", "NO Payout Denials"; older page: evaluation pass rate 43.13% for 2023-01-01 to 2023-09-01 (https://apextraderfunding.com/payouts/)
biggest_doubts: (1) Price: $890.00 may be one evaluation at a 90%-off coupon or a pack; legacy monthly prices ($167, $203) still appear on Apex pages. (2) Legacy pages rank high ($2,500 drawdown, 30% consistency, 7-day minimum); excluded as not current for purchases after 2026-03-01. (3) Evaluation allows 6 minis but the PA sign-up listing shows 4 minis / 40 micros.

## Apex Trader Funding :: EOD Trailing Drawdown 50K
fee_list: not found; one-time, 30 days, no rebill; the EOD picker showed an unlabeled "$5,450" that could not be identified (https://apextraderfunding.com/?picker_balance=50k&picker_fee=nofee&picker_type=trail-eod)
fee_promo: not found for EOD 50K; firm-wide coupon banners as in the intraday block, discounts look routine (https://apextraderfunding.com/)
reset_fee: no resets (https://apextraderfunding.com/?picker_balance=50k&picker_fee=nofee&picker_type=trail-eod)
activation_fee: FREE (no-activation-fee option) | $79 one-time (standard option, homepage); 7-day activation window (https://apextraderfunding.com/help-center/uncategorized/no-activation-fee-evaluations/)
funded_monthly_fees: none on the new products (https://apextraderfunding.com/)
target: $3,000 (https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-evaluations/)
max_loss: $2,000; end-of-day trailing (recalculated 4:59:59 PM ET from the closing balance); unrealised counted: yes for a breach (balance incl. open P&L may never touch the threshold), no for the trailing (https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-drawdown-explained/)
max_loss_lock_eval: Rithmic/WealthCharts: stops at $53,000 once the end-of-day balance closes above $55,000; Tradovate: not found (https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-drawdown-explained/)
daily_loss_limit_eval: $1,000; pause for the session (https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-evaluations/)
consistency_eval: none (https://apextraderfunding.com/help-center/additional-helpful-items/50-consistency-requirement/)
min_days_eval: none (https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-evaluations/)
time_limit_eval: 30 calendar days (https://apextraderfunding.com/?picker_balance=50k&picker_fee=nofee&picker_type=trail-eod)
contracts: 6 standard / 60 micros, all instruments combined; micros allowed (https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-evaluations/)
news: not found for the new products (https://support.apextraderfunding.com/hc/en-us/articles/31519788944411-Legacy-Performance-Account-PA-Compliance)
overnight: closed before the market close; clock time for sim accounts not found (https://apextraderfunding.com/help-center/getting-started/prohibited-activities/)
automation: fully automated trading prohibited on Performance and Live accounts | older page allows monitored semi-automation (conflict); evaluation rule not found (https://apextraderfunding.com/help-center/getting-started/prohibited-activities/)
funded_name_and_type: EOD Performance Account (PA); simulated; Live Prop program exists, qualification path not found (https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-performance-accounts-pa/)
funded_start_balance: $50,000 (implied by the $50,100 stop level; not stated in those words) (https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-performance-accounts-pa/)
funded_max_loss: $2,000; end-of-day trailing; stops at $50,100 once the highest end-of-day balance reaches $52,100; intraday touch incl. unrealised closes the PA permanently (https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-drawdown-explained/)
funded_daily_loss_limit: pause; by profit tier: $0-$1,499 $1,000 (2 contracts); $1,500-$2,999 $1,000 (3 contracts); $3,000-$5,999 $2,000 (4 contracts); $6,000+ $3,000 (https://apextraderfunding.com/help-center/additional-helpful-items/scaling-levels-pa-explained/)
funded_consistency: no single day 50% or more of profit since the last approved payout; blocks the payout only (https://apextraderfunding.com/help-center/additional-helpful-items/50-consistency-requirement/)
payout_split: not separately confirmed for EOD ("100%" was seen on the intraday pages) (https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-payouts/)
payout_first_eligibility: 5 trading days each with $250+ profit (non-consecutive), 50% consistency, balance at least $52,600 (https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-payouts/)
payout_later_eligibility: same test per payout; details not found (https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-payouts/)
payout_min: $500 (https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-payouts/)
payout_max: payout #1 $1,500; payout #2 $1,500 (the intraday page gives $2,000 for #2); #3 to #6 not found (https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-payouts/)
payout_must_keep: safety net $52,100 (drawdown + $100) (https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-payouts/)
payout_count_limit: 6 payouts per PA ("after the sixth payout, the account completes its payout cycle") (https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-payouts/)
loss_limit_after_payout: not found (https://apextraderfunding.com/help-center/eod-trailing-drawdown-accounts/eod-payouts/)
firm_claims: same firm-wide claims as the intraday block (https://apextraderfunding.com/payouts/)
biggest_doubts: (1) No price found for EOD 50K. (2) Whether 100K/150K EOD are sold in the no-activation-fee option is unclear. (3) Contract limit at the $6,000+ tier not stated; table maximum for the 50K PA is 4.

skipped: Instant Sim Funding 50K (limited time; one-time fee, price not found; $1,000 daily loss limit is a hard breach) (https://apextraderfunding.com/help-center/limited-time/instant-sim-funding/); "Instant PA" $179 | $149 on an older page; Legacy evaluations and PAs (retired 2026-03-01 except promotional periods) (https://apextraderfunding.com/help-center/legacy-products/legacy-products-overview/).

## My Funded Futures :: Rapid 50K
fee_list: $209 one-time, does not renew (one-time model for all new purchases since 2026-08-25); access period not found (https://myfundedfutures.com/challenge?entry_point=sidebar_start_challenge&id=71)
fee_promo: "$125 ... Based on current promotions" shown as the default homepage price; code not found; discounts look routine (https://myfundedfutures.com/)
reset_fee: resets exist "for a specific fee"; amount not found (only an outdated blog figure of $97) (https://myfundedfutures.com/plans/rapid)
activation_fee: $0 (https://help.myfundedfutures.com/en/articles/12398151-does-myfundedfutures-charge-activation-fees)
funded_monthly_fees: not found
target: $3,000 (https://help.myfundedfutures.com/en/articles/13134709-rapid-plan-50k-a-comprehensive-look)
max_loss: $2,000; end-of-day trailing in the evaluation | marketing page shows end-of-day in one table and intraday trailing in another (conflict); unrealised counted: not found (https://help.myfundedfutures.com/en/articles/13134709-rapid-plan-50k-a-comprehensive-look)
max_loss_lock_eval: not found
daily_loss_limit_eval: none (a version with a $1,000 daily loss limit is also sold) (https://help.myfundedfutures.com/en/articles/13134709-rapid-plan-50k-a-comprehensive-look)
consistency_eval: 50%, evaluation only (base, total profit or target, not stated in my notes) (https://help.myfundedfutures.com/en/articles/13134709-rapid-plan-50k-a-comprehensive-look)
min_days_eval: 2 trading days (https://help.myfundedfutures.com/en/articles/13134709-rapid-plan-50k-a-comprehensive-look)
time_limit_eval: none found; account may be closed after 7 consecutive calendar days without a trade (https://help.myfundedfutures.com/en/articles/16596524-inactivity-rule-one-time-payment-model)
contracts: 5 minis / 50 micros; micros allowed (https://help.myfundedfutures.com/en/articles/13134709-rapid-plan-50k-a-comprehensive-look)
news: evaluation unrestricted; sim funded must be flat (no positions or orders) from 2 minutes before to 2 minutes after Tier 1 events (FOMC, Employment Report, CPI) (https://help.myfundedfutures.com/en/articles/8230009-news-trading-policy)
overnight: positions closed before session end, platform auto-closes; clock time not found (https://myfundedfutures.com/how-it-works)
automation: automated strategies allowed if set to the trader's own parameters and not targeting simulated fills; HFT not allowed; copy trading "allowed across all account types" | fair-play policy bars traders copying one another (conflict) (https://help.myfundedfutures.com/en/articles/8444599-fair-play-and-prohibited-trading-practices)
funded_name_and_type: Sim Funded; simulated; moves to live on $10,000 net profit in a single session (excess forfeited) or Risk Team approval | newer article lists a $20,000 profit milestone as a review trigger (conflict) (https://help.myfundedfutures.com/en/articles/13134718-understanding-rapid-live)
funded_start_balance: not found for sim funded (the live account starts at $0) (https://help.myfundedfutures.com/en/articles/13134718-understanding-rapid-live)
funded_max_loss: $2,000; intraday trailing below the high-water mark; locks at $100 (https://help.myfundedfutures.com/en/articles/13134709-rapid-plan-50k-a-comprehensive-look)
funded_daily_loss_limit: none (https://help.myfundedfutures.com/en/articles/13134709-rapid-plan-50k-a-comprehensive-look)
funded_consistency: none (https://help.myfundedfutures.com/en/articles/13134709-rapid-plan-50k-a-comprehensive-look)
payout_split: 90/10 as of 2026-01-12 (https://help.myfundedfutures.com/en/articles/13745661-payout-policy-overview-best-and-fastest-prop-firm-payouts)
payout_first_eligibility: 24 hours after the first sim-funded trade, once a $2,100 realised-profit buffer is built, plus the $500 minimum (https://help.myfundedfutures.com/en/articles/13134709-rapid-plan-50k-a-comprehensive-look)
payout_later_eligibility: daily; minimum withdrawal after buffer $500 (https://help.myfundedfutures.com/en/articles/13745661-payout-policy-overview-best-and-fastest-prop-firm-payouts)
payout_min: $500 (https://help.myfundedfutures.com/en/articles/13745661-payout-policy-overview-best-and-fastest-prop-firm-payouts)
payout_max: not found
payout_must_keep: $2,100 buffer (withdrawals are "after buffer") (https://help.myfundedfutures.com/en/articles/13745661-payout-policy-overview-best-and-fastest-prop-firm-payouts)
payout_count_limit: not found
loss_limit_after_payout: not found (already locked at $100) (https://help.myfundedfutures.com/en/articles/13134709-rapid-plan-50k-a-comprehensive-look)
firm_claims: "$300M+ Paid to traders" (older page "$200M+"); no pass-rate figure found (https://myfundedfutures.com/)
biggest_doubts: (1) Evaluation drawdown type: help centre says end-of-day, marketing page shows both labels. (2) Price $209 vs $125 promo; reset fee and per-request payout cap not found. (3) Live trigger $10,000 in one session vs $20,000 review milestone.

## My Funded Futures :: Rapid EOD 50K
fee_list: one-time; $275 (plan page) | $165 "based on current promotions" (homepage / how-it-works) | $157 | $135 (MFFU blog) (conflict) (https://myfundedfutures.com/plans/rapid-eod)
fee_promo: $165 shown beside $275 as the promotional price; code not found; discounts look routine (https://myfundedfutures.com/how-it-works)
reset_fee: resets exist; amount not found (https://help.myfundedfutures.com/en/articles/16596406-understanding-the-difference-between-account-resets-and-renewals)
activation_fee: $0 (https://help.myfundedfutures.com/en/articles/16158363-rapid-eod-50k-a-comprehensive-look)
funded_monthly_fees: not found
target: $3,000 (https://myfundedfutures.com/plans/rapid-eod)
max_loss: $2,000; end-of-day trailing; unrealised counted: not found (https://myfundedfutures.com/plans/rapid-eod)
max_loss_lock_eval: not found
daily_loss_limit_eval: none | "No (Yes with add-on)" on the plan page; a separate "Rapid EOD with DLL" variant exists (https://help.myfundedfutures.com/en/articles/16158363-rapid-eod-50k-a-comprehensive-look)
consistency_eval: no single day more than 30% of total profit, evaluation only (https://myfundedfutures.com/plans/rapid-eod)
min_days_eval: 4 trading days (https://help.myfundedfutures.com/en/articles/13134709-rapid-plan-50k-a-comprehensive-look)
time_limit_eval: none found; 7-day inactivity rule (https://help.myfundedfutures.com/en/articles/16596524-inactivity-rule-one-time-payment-model)
contracts: 3 minis / 30 micros | 2 / 20 | 4 / 40 in other MFFU tables (conflict); micros allowed (https://myfundedfutures.com/plans/rapid-eod)
news: evaluation unrestricted; sim funded: Tier 1 news trading listed as not allowed (https://help.myfundedfutures.com/en/articles/8230009-news-trading-policy)
overnight: closed before session end; clock time not found (https://myfundedfutures.com/how-it-works)
automation: same firm-wide policy as Rapid (https://help.myfundedfutures.com/en/articles/8444599-fair-play-and-prohibited-trading-practices)
funded_name_and_type: Sim Funded; simulated; live transition for Rapid EOD not found
funded_start_balance: not found
funded_max_loss: $2,000; end-of-day trailing; locks once the trailing max loss reaches $100 (https://myfundedfutures.com/plans/rapid-eod)
funded_daily_loss_limit: none (help centre) | yes with add-on (plan page) (https://help.myfundedfutures.com/en/articles/16158363-rapid-eod-50k-a-comprehensive-look)
funded_consistency: none (https://myfundedfutures.com/plans/rapid-eod)
payout_split: 90/10 (https://myfundedfutures.com/plans/rapid-eod)
payout_first_eligibility: $2,100 buffer, then $500 net profit; waiting time not found for Rapid EOD (https://myfundedfutures.com/plans/rapid-eod)
payout_later_eligibility: $500 net profit since the last payout; daily frequency (https://myfundedfutures.com/plans/rapid-eod)
payout_min: $500 (implied by the $500 net-profit requirement; not stated as a minimum in my notes) (https://myfundedfutures.com/plans/rapid-eod)
payout_max: not found
payout_must_keep: $2,100 buffer (https://myfundedfutures.com/plans/rapid-eod)
payout_count_limit: not found
loss_limit_after_payout: not found
firm_claims: "$300M+ Paid to traders" (https://myfundedfutures.com/)
biggest_doubts: (1) Four different prices on MFFU's own pages. (2) The Rapid EOD 50k help article says it "follows the same rules as standard Rapid 50k", contradicting 4 days / 30% / 3 minis. (3) Contract cap 3/30 vs 2/20 vs 4/40.

## My Funded Futures :: Pro 50K
fee_list: $265 one-time (checkout page); access period not found (https://myfundedfutures.com/challenge?entry_point=sidebar_start_challenge&id=135)
fee_promo: "Starting at $159" on the plan page; code not found; discounts look routine (https://myfundedfutures.com/plans/pro)
reset_fee: resets exist; amount not found (https://help.myfundedfutures.com/en/articles/16596406-understanding-the-difference-between-account-resets-and-renewals)
activation_fee: $0 (https://help.myfundedfutures.com/en/articles/17573707-comprehensive-look-into-redesigned-pro-plan)
funded_monthly_fees: not found
target: $3,000 ($4,000 with the "One Day" add-on) (https://help.myfundedfutures.com/en/articles/17573707-comprehensive-look-into-redesigned-pro-plan)
max_loss: $2,000; end-of-day trailing; unrealised counted: not found (https://help.myfundedfutures.com/en/articles/17573707-comprehensive-look-into-redesigned-pro-plan)
max_loss_lock_eval: not found
daily_loss_limit_eval: none (https://help.myfundedfutures.com/en/articles/17573707-comprehensive-look-into-redesigned-pro-plan)
consistency_eval: 50%, evaluation only (https://myfundedfutures.com/plans/pro)
min_days_eval: 2 days (from one summary only); 1 day with the One-Day add-on is implied by its name, not confirmed (https://myfundedfutures.com/plans/pro)
time_limit_eval: none found; 7-day inactivity rule (https://help.myfundedfutures.com/en/articles/16596524-inactivity-rule-one-time-payment-model)
contracts: not found for Pro 50K; futures on regulated US exchanges incl. CME Group; micros allowed firm-wide (https://myfundedfutures.com/plans/pro)
news: sim funded flat 2 minutes either side of Tier 1 events | one page also lists "T1 News Trading" as allowed (conflict) (https://help.myfundedfutures.com/en/articles/8230009-news-trading-policy)
overnight: closed before session end; clock time not found (https://myfundedfutures.com/how-it-works)
automation: same firm-wide policy as Rapid (https://help.myfundedfutures.com/en/articles/8444599-fair-play-and-prohibited-trading-practices)
funded_name_and_type: Sim Funded; simulated; Risk Team review for live after 3 consecutive payouts on the same account, or payout-cap overflow, or Risk Team outreach (https://help.myfundedfutures.com/en/articles/11802674-pro-plan-sim-funded-and-live-account-highlights)
funded_start_balance: $50,000 (implied by "locks at starting balance plus $100" = $50,100) (https://help.myfundedfutures.com/en/articles/17573707-comprehensive-look-into-redesigned-pro-plan)
funded_max_loss: $2,000; end-of-day trailing until the first approved payout, then locks permanently at $50,100 (https://help.myfundedfutures.com/en/articles/17573707-comprehensive-look-into-redesigned-pro-plan)
funded_daily_loss_limit: none (https://help.myfundedfutures.com/en/articles/17573707-comprehensive-look-into-redesigned-pro-plan)
funded_consistency: none (https://myfundedfutures.com/plans/pro)
payout_split: 80/20 (https://help.myfundedfutures.com/en/articles/17573707-comprehensive-look-into-redesigned-pro-plan)
payout_first_eligibility: 14 calendar days from the first trade, once the $2,100 buffer is cleared (https://myfundedfutures.com/plans/pro)
payout_later_eligibility: not found
payout_min: $1,000 | $250 (conflict; the $250 figure is from the newer redesigned-plan article) (https://help.myfundedfutures.com/en/articles/17573707-comprehensive-look-into-redesigned-pro-plan)
payout_max: per request not found; "$100,000 in total Sim Funded payouts per user" | one summary reads "up to $100K per payout" (conflict) (https://myfundedfutures.com/plans/pro)
payout_must_keep: $2,100 buffer (https://myfundedfutures.com/plans/pro)
payout_count_limit: no count found; $100,000 total sim payouts per user; overflow to live $5,000 | $5,000/$7,500/$10,000 by size (conflict) (https://help.myfundedfutures.com/en/articles/11802674-pro-plan-sim-funded-and-live-account-highlights)
loss_limit_after_payout: locks permanently at $50,100 after the first approved payout (https://help.myfundedfutures.com/en/articles/17573707-comprehensive-look-into-redesigned-pro-plan)
firm_claims: "$300M+ Paid to traders" (https://myfundedfutures.com/)
biggest_doubts: (1) Minimum payout $1,000 vs $250. (2) $100,000 cap per user vs per payout. (3) Contract limit and later-payout rules not found; minimum days rests on one summary.

## My Funded Futures :: Builder 50K
fee_list: $153 one-time (with $2,000 max loss) | $125 one-time (with the $1,500 max-loss option); two options, not a conflict; access period not found (https://myfundedfutures.com/plans/builder)
fee_promo: "$107 / $87 (30% OFF)" and "$92 / $75 (40% off, two uses only)"; code not found; discounts look routine (https://myfundedfutures.com/plans/builder)
reset_fee: resets exist; amount not found (https://help.myfundedfutures.com/en/articles/16596406-understanding-the-difference-between-account-resets-and-renewals)
activation_fee: $0 (https://help.myfundedfutures.com/en/articles/14290805-builder-plan-50k-a-comprehensive-guide)
funded_monthly_fees: not found
target: $3,000 (https://myfundedfutures.com/plans/builder)
max_loss: $2,000 ($1,500 with the cheaper option); end-of-day trailing; unrealised counted: not found (https://myfundedfutures.com/plans/builder)
max_loss_lock_eval: not found
daily_loss_limit_eval: $1,000; pause ("soft pause") (https://myfundedfutures.com/plans/builder)
consistency_eval: not found
min_days_eval: 1 day (marketing table) (https://myfundedfutures.com/plans/builder)
time_limit_eval: none found; 7-day inactivity rule (https://help.myfundedfutures.com/en/articles/16596524-inactivity-rule-one-time-payment-model)
contracts: not found for 50K (150K evaluation: 9 minis / 90 micros); micros allowed (https://help.myfundedfutures.com/en/articles/17035331-builder-plan-150k-comprehensive-guide)
news: Tier 1 news trading allowed in evaluation and sim funded (https://help.myfundedfutures.com/en/articles/8230009-news-trading-policy)
overnight: all positions closed before the end of the session, platform auto-closes; clock time not found (https://help.myfundedfutures.com/en/articles/14290805-builder-plan-50k-a-comprehensive-guide)
automation: same firm-wide policy as Rapid (https://help.myfundedfutures.com/en/articles/8444599-fair-play-and-prohibited-trading-practices)
funded_name_and_type: Sim Funded; simulated; moves to live after 5 sim payouts (https://myfundedfutures.com/plans/builder)
funded_start_balance: not found
funded_max_loss: $2,000 or $1,500; end-of-day trailing; lock level not found (https://help.myfundedfutures.com/en/articles/14290805-builder-plan-50k-a-comprehensive-guide)
funded_daily_loss_limit: not found for sim funded (the $1,000 soft pause is stated for the plan; stage not specified in my notes) (https://myfundedfutures.com/plans/builder)
funded_consistency: best day at most 50% of the payout cycle's profit, checked at the payout request, resets after each approved payout; none on live (https://help.myfundedfutures.com/en/articles/14290805-builder-plan-50k-a-comprehensive-guide)
payout_split: 80/20 (https://help.myfundedfutures.com/en/articles/14290805-builder-plan-50k-a-comprehensive-guide)
payout_first_eligibility: at least 2 trading days in the cycle, buffer of max loss + $100 ($2,100 or $1,600) cleared, $500 net profit above the buffer, 50% consistency (https://help.myfundedfutures.com/en/articles/14290805-builder-plan-50k-a-comprehensive-guide)
payout_later_eligibility: at least 2 trading days, $500 net profit since the last approved payout, 50% consistency; marketing page says "payouts every 48 hours" (https://help.myfundedfutures.com/en/articles/14290805-builder-plan-50k-a-comprehensive-guide)
payout_min: $500 net profit required; a separate minimum request amount not found (https://help.myfundedfutures.com/en/articles/14290805-builder-plan-50k-a-comprehensive-guide)
payout_max: $2,000 per cycle (https://help.myfundedfutures.com/en/articles/13745661-payout-policy-overview-best-and-fastest-prop-firm-payouts)
payout_must_keep: buffer of max loss + $100 ($2,100 or $1,600) (https://help.myfundedfutures.com/en/articles/14290805-builder-plan-50k-a-comprehensive-guide)
payout_count_limit: 5 sim payouts, then the account moves to live (https://myfundedfutures.com/plans/builder)
loss_limit_after_payout: not found
firm_claims: "$300M+ Paid to traders" (https://myfundedfutures.com/)
biggest_doubts: (1) Evaluation consistency rule and 50K contract limit not found. (2) Minimum days "1 Day" comes from the marketing table only. (3) Reset fee not found; funded lock level not found.

skipped: Flex 50K (recent help guide, but availability not confirmed; only price is $107 labelled monthly in an old blog; target $3,000, $2,000 end-of-day max loss, 50% consistency in evaluation, 2 days, 3 minis / 30 micros; funded starts at $0, 5 winning days of $150+, 80/20, $2,000 cap per request, max loss moves to $100 after the first payout) (https://help.myfundedfutures.com/en/articles/15072271-flex-plan-50-000-a-comprehensive-guide); Signature (ex-Studio) 5K/10K/20K static-loss plans (other sizes) (https://myfundedfutures.com/plans/signature); Core and Scale (blog posts about 430-440 days old, likely retired); "Rapid EOD with DLL" variant and Pro "One Day" add-on (variants, details not collected).
