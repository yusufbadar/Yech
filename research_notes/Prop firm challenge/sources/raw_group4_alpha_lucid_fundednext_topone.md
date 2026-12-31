# Group 4 firm rules: Alpha Futures, Lucid Trading, FundedNext Futures, Top One Futures

Read date for everything below: **2026-12-31 (UTC)**, via web-search result summaries only. No page was opened directly
(one direct fetch of `https://lucidtrading.com/` was tried and failed with a network block, `getaddrinfo ENOTFOUND`; not retried).

## How to read this file (limits of the method)
- Every value comes from a search-result summary of the firm's own pages unless the last column says `third-party`.
  Nothing was filled in from memory. Where the results were silent the cell says `not found`.
- "Wording" is the text the search tool returned. Text in "double quotes" is wording the search tool itself presented as
  taken from the page; everything else is the search tool's paraphrase. I could not check either against the live page.
- **Attribution caveat.** The search tool returns one summary for a set of pages. Where the summary tied a fact to one named
  page, that address is given plainly. Where it did not, the address is the most relevant own-page in that result set and is
  marked **(set)**: the fact came from that result set, but the exact page within it is my best match, not confirmed.
- The search tool reported page "ages" (for example "843 days old", "71 days old"); they are repeated where given because
  they are the only freshness signal available.
- All four firms publish several plans and change prices often. Every price below should be re-read at checkout before use.

---

## Alpha Futures
Own domains searched: `alpha-futures.com`, `help.alpha-futures.com` (also seen: `app.alpha-futures.com`)
Read date: 2026-12-31 (via web search summaries; pages not opened directly)

Plan line-up per the firm's own December-2026-dated pages (search summary of
`https://alpha-futures.com/posts/alpha-futures-plans-compared-zero-vs-advanced-vs-premium-2026` and
`https://alpha-futures.com/resources/prop-firms-with-no-activation-fee-2026`): **Zero, Standard, Advanced** (monthly
evaluations), **Direct** (pay once, no evaluation), **Static (OPS 003)** (limited release, 5K/10K/15K only, no 50K).
**Premium is discontinued**: "Premium was discontinued in July 2026"; "all active Premium accounts are being refunded
automatically". The firm's `llms.txt` says the help centre is the source of truth where blog posts differ.

### Plan: Standard, 50K
| # | Field | Value | Source address | Wording from the search result | own-page / third-party |
|---|---|---|---|---|---|
| 1 | Account sizes | 50K, 100K, 150K | https://alpha-futures.com/posts/alpha-futures-standard-plan-is-back-rules-fees-what-s-new (set) | "Standard evaluation monthly fees at $149 ($50K) · $249 ($100K) · $349 ($150K)" | own-page |
| 2 | Evaluation fee | $149 per month (monthly subscription). Launch promo code ALPHA50 (50% off) seen in an article "about 157 days old", may be expired; no current December 2026 discount found for Standard | https://alpha-futures.com/posts/cheapest-futures-prop-firm-2026 (set); promo: https://alpha-futures.com/posts/alpha-futures-standard-plan-is-back-rules-fees-what-s-new (set) | "At 50K, Standard ($149 a month, no activation fee) is now cheaper than Zero ($169 a month)."; paraphrase: Standard launch promo of 50% off with code ALPHA50 in an article about 157 days old | own-page |
| 3 | Reset fee | $129 (50K) | https://alpha-futures.com/product/standard | paraphrase: "The Standard product page gives a flat reset fee of $129 on 50K"; "The 50K Standard reset is $129, not $149, which is a common mix-up." | own-page |
| 4 | Activation fee / funded monthly fee | Activation: none. Monthly fee on the Qualified account: not found | https://alpha-futures.com/resources/prop-firms-with-no-activation-fee-2026 (set) | paraphrase: "Zero, Standard and Advanced charge $0 activation on top of the monthly evaluation fee." | own-page |
| 5 | Profit target | $3,000 | https://help.alpha-futures.com/en/articles/11632512-standard-account-overview | paraphrase: profit target $3,000, shown on the help-centre plan table | own-page |
| 6 | Maximum loss | $2,000, end-of-day trailing from the highest end-of-day balance; breach is checked in real time on equity; stops trailing at the starting balance (see the Zero example: floor becomes $50,000 once an end-of-day balance reaches $52,000). The summary states the same rule applies "on every account" | https://help.alpha-futures.com/en/articles/9491999-maximum-loss-limit-mll ; https://alpha-futures.com/posts/intraday-trailing-drawdown-50k-zero-example | "The Maximum Loss Limit is end-of-day trailing on every account, calculated from the end-of-day balance high, not the intraday equity high."; paraphrase: if floating equity or the closed balance touches the limit, the account is liquidated | own-page |
| 7 | Daily loss limit | None in the evaluation. $1,000 "Daily Loss Guard" on the Qualified 50K. Hitting the guard flattens and locks until the next session (6 pm ET); it does not fail the account | https://alpha-futures.com/posts/what-is-a-daily-loss-limit-daily-loss-guard-2026 (set) | paraphrase: "Standard: No guard on the evaluation. Once qualified, the guard is $1,000 on $50K, $2,000 on $100K, and $3,000 on $150K."; "Hitting it flattens positions and locks trading until the next session at 6pm US Eastern, without failing the account." | own-page |
| 8 | Consistency | Evaluation: 50% (best day at most half of net profit; suggested best day $1,500 or less). Qualified: 40% on performance-fee requests (a paid "no consistency" add-on exists; it does not change evaluation rules) | https://help.alpha-futures.com/en/articles/9492048-consistency-rule ; https://alpha-futures.com/posts/alpha-futures-no-consistency-add-on-2026 | paraphrase: "The help centre says the Consistency Rule on Standard Evaluations is 50%."; "Zero and Standard (40%): profit from any single trading day cannot be greater than or equal to 40% of net profit made since your last withdrawal request." | own-page |
| 9 | Minimum days / time limit | Minimum 2 trading days. Time limit: not found (monthly subscription; inactivity rule: at least one trade every 10 trading days or the account is closed) | https://alpha-futures.com/product/standard ; https://help.alpha-futures.com/en/articles/12757982-inactivity-rule | paraphrase: product page confirms the two-day minimum; "At 10 consecutive inactive trading days, the platform closes the account" | own-page |
| 10 | Contracts / instruments | 5 minis or 50 micros on 50K (Qualified account scales: 2 minis / 20 micros below $1,500 profit, 5 minis / 50 micros at $2,000-3,000 profit and above). CME, CBOT, NYMEX, COMEX products including micros; no full instrument list found | https://alpha-futures.com/posts/can-you-copy-trade-on-alpha-futures-2026 (set) ; https://alpha-futures.com/posts/alpha-futures-scaling-plan-explained-2026 | "On a 50K account, Alpha Futures allows 3 minis or 30 micros on Zero, 4 minis on Direct, and 5 minis or 50 micros on Standard and Advanced." | own-page |
| 11 | News / overnight | Evaluation: no news restriction. Qualified Standard: can hold through news but no orders from 2 minutes before to 2 minutes after high-impact news. No overnight: all trades closed before 4:20 pm ET (auto-closed otherwise). No trading within 2% of a CME price limit | https://alpha-futures.com/resources/alpha-futures-vs-myfundedfutures-2026 (set) ; https://alpha-futures.com/terms-and-conditions | "All trades must be closed before 4:20pm ET each day on both Analyst Accounts and Qualified Analyst Accounts. Our system will automatically close them for you if you forget."; "you can't place orders from 2 minutes before to 2 minutes after high-impact news." | own-page |
| 12 | Automation / copy trading | Bots, AI and fully automated trading NOT allowed on any account type. Indicator signals fine if each trade is placed and managed manually. 100+ trades a day unwanted. Copy trading only across the trader's own accounts, placed by that one person | https://alpha-futures.com/posts/can-you-copy-trade-on-alpha-futures-2026 ; https://help.alpha-futures.com/en/articles/10573989-copy-trading | "AI, bots and other automated trading are not allowed on any account type. A tool that only gives you signals, such as an indicator, is fine as long as you place, monitor and manage each trade yourself." | own-page |
| 13 | Funded phase | "Qualified Account", simulated. A separate live program exists "for selected traders following a performance review" (no fixed trigger found). MLL: same $2,000 end-of-day trailing rule. Daily Loss Guard $1,000. Scaling plan applies | https://alpha-futures.com/resources/are-prop-firm-accounts-simulated-2026 | paraphrase: "Alpha Futures evaluations and Qualified Accounts use simulated funds. The firm also offers a separate live trading program for selected traders following a performance review." | own-page |
| 14 | Payouts | 90% split. A request after every 5 winning days of $200 or more (not necessarily consecutive); up to 50% of profit per request; up to 4 requests a month; minimum $500; maximum $3,000 per request (50K). Effect of a payout on the loss limit: not found. Cap on number of payouts: not found. Processing: conflicting (see below) | https://alpha-futures.com/posts/alpha-futures-payout-rules-2026 ; https://help.alpha-futures.com/en/articles/9492051-payout-policy ; https://help.alpha-futures.com/en/articles/10491202-maximum-withdrawal-request (set) | paraphrase: "Payouts become available after every 5 winning days of $200 or more ... each request can take up to 50% of profit"; "The minimum payout is $200 on Zero, $500 on Standard, $1,000 on Advanced, $500 on Direct"; "Standard: $3,000 (50K), $4,000 (100K), $5,000 (150K)" | own-page |
| 15 | Marketing claims | See "Claims" under Conflicts | | | own-page |

### Plan: Zero, 50K
| # | Field | Value | Source address | Wording from the search result | own-page / third-party |
|---|---|---|---|---|---|
| 1 | Account sizes | 25K, 50K, 100K | https://help.alpha-futures.com/en/articles/11771813-zero-account-overview | "25K $89/month, 50K $169/month, 100K $279/month" | own-page |
| 2 | Evaluation fee | $169 per month at full price (help article). CONFLICT: another snapshot shows $139 per month | https://help.alpha-futures.com/en/articles/11771813-zero-account-overview ; conflicting snapshot: https://alpha-futures.com/how-it-works (set) | paraphrase: "help article lists the 50K Zero at $169/month at full price, with a $0 activation fee. A different snapshot of the site shows 50K Zero Eval $139/month"; the $139 figure is described as "an older snapshot dated 12 October 2026" | own-page |
| 3 | Reset fee | $149 (50K) | https://alpha-futures.com/product/zero | paraphrase: "The Zero product page lists $149 on 50K" | own-page |
| 4 | Activation fee | None ($0) | https://help.alpha-futures.com/en/articles/11771813-zero-account-overview | "Zero has no activation fee." | own-page |
| 5 | Profit target | $3,000 | https://help.alpha-futures.com/en/articles/11771813-zero-account-overview (set) | "Zero targets are $1,500 (25K), $3,000 (50K), and $6,000 (100K)." | own-page |
| 6 | Maximum loss | $2,000 end-of-day trailing. Starts at $48,000; stops trailing when an end-of-day balance reaches $52,000; floor then stays at $50,000. Breach counted in real time on equity | https://alpha-futures.com/posts/intraday-trailing-drawdown-50k-zero-example ; https://help.alpha-futures.com/en/articles/9491999-maximum-loss-limit-mll | "It stops trailing when an end-of-day balance reaches $52,000. The Maximum Loss Limit is then $50,000, the starting balance, and it stays there." | own-page |
| 7 | Daily loss limit | $1,000 Daily Loss Guard (2% of start) in evaluation and Qualified; locks the account for the day, does not fail it. Optional paid "No DLL" add-on (from 2 Dec 2026) removes it | https://alpha-futures.com/posts/zero-no-dll-add-on-2026 ; https://alpha-futures.com/posts/what-is-a-daily-loss-limit-daily-loss-guard-2026 (set) | "Hit it and you do not lose the account. The account locks until the next trading day, 6:00 p.m. Eastern."; "Update — December 2, 2026: Zero now has an optional No DLL add-on." | own-page |
| 8 | Consistency | Evaluation: none. Qualified: 40% (best day under 40% of net profit since the last withdrawal request) | https://alpha-futures.com/posts/futures-prop-firms-with-no-consistency-rule-2026 (set) ; https://alpha-futures.com/posts/alpha-futures-payout-rules-2026 | "Alpha Futures Zero has no evaluation consistency rule and can be passed in one day." | own-page |
| 9 | Minimum days / time limit | 1 trading day in the evaluation. Summary also says "The Qualified stage requires 5 trading days" (matches the 5-winning-day payout rule). Time limit: not found; 10-trading-day inactivity rule | https://help.alpha-futures.com/en/articles/11771813-zero-account-overview (set) | paraphrase: "Minimum trading days: 1 on the evaluation." | own-page |
| 10 | Contracts | 3 minis or 30 micros (50K). Scaling plan applies on Zero except Zero 25K | https://alpha-futures.com/posts/can-you-copy-trade-on-alpha-futures-2026 (set) ; https://alpha-futures.com/posts/alpha-futures-scaling-plan-explained-2026 | (as Standard row 10); "It does not apply on Zero 25K, Advanced or Direct." | own-page |
| 11 | News / overnight | As Standard: no restriction in evaluation; Qualified Zero has the 2-minute news window; flat by 4:20 pm ET | (as Standard row 11) | paraphrase: "On Zero, Standard, and Direct Qualified accounts, you can hold through news but cannot place orders within 2 minutes before or after high-impact events" | own-page |
| 12 | Automation | Not allowed (as Standard) | (as Standard row 12) | (as Standard row 12) | own-page |
| 13 | Funded phase | Qualified Account, simulated; same end-of-day trailing $2,000 limit; $1,000 Daily Loss Guard | (as Standard row 13) | (as Standard row 13) | own-page |
| 14 | Payouts | 90%; after every 5 winning days of $200+; up to 50% of profit; up to 4 a month; minimum $200; maximum $1,500 per request (50K) | https://alpha-futures.com/posts/alpha-futures-payout-rules-2026 | "Zero: $1,000 (25K), $1,500 (50K), $2,500 (100K)" | own-page |

### Plan: Advanced, 50K
| # | Field | Value | Source address | Wording from the search result | own-page / third-party |
|---|---|---|---|---|---|
| 1 | Account sizes | 50K, 100K, 150K | https://alpha-futures.com/posts/cheapest-futures-prop-firm-2026 (set) | "50K $209, 100K $349, 150K $489" | own-page |
| 2 | Evaluation fee | $209 per month | https://alpha-futures.com/product/advanced (set) | paraphrase: "The reset is $189 and the monthly price is $209" | own-page |
| 3 | Reset fee | $189 | https://alpha-futures.com/product/advanced (set) | "Maximum Drawdown $1750, Resets $189, Daily Loss Guard None, Consistency Rule 40%" | own-page |
| 4 | Activation fee | None for purchases after 8 July 2026 (older purchases: $149) | https://alpha-futures.com/resources/prop-firms-with-no-activation-fee-2026 (set) | "Advanced accounts bought after 8 July 2026 have no activation fee. The older $149 activation fee applies only to earlier purchases." | own-page |
| 5 | Profit target | $4,000 | https://help.alpha-futures.com/en/articles/11634907-advanced-account-overview (set) | paraphrase: "The Advanced 50K evaluation has a $4,000 profit target and a $1,750 maximum loss limit" | own-page |
| 6 | Maximum loss | $1,750, end-of-day trailing (same mechanics as other plans) | https://help.alpha-futures.com/en/articles/11634907-advanced-account-overview (set) | paraphrase: "trailing from the end-of-day high, not tick-by-tick intraday"; "Equity can still close the account during the session." | own-page |
| 7 | Daily loss limit | None, in the evaluation and in the Qualified account | https://alpha-futures.com/resources/futures-prop-firms-with-no-daily-loss-limit-2026 | "Advanced has no preset Daily Loss Guard on the evaluation or the Qualified Account. The Maximum Loss Limit still applies and can close the account." | own-page |
| 8 | Consistency | Evaluation: 40% per the product listing (see conflict note: one help-centre header and the old Terms page differ). Qualified: none | https://alpha-futures.com/product/advanced (set) ; https://help.alpha-futures.com/en/articles/9492048-consistency-rule | paraphrase: "Advanced evaluations use 40%, and Zero evaluations have no consistency rule." | own-page |
| 9 | Minimum days / time limit | 3 trading days. Time limit: not found | https://alpha-futures.com/posts/how-to-pass-a-futures-prop-evaluation-2026 (set) | "hit the profit target in at least 3 trading days while staying inside your Maximum Loss Limit" | own-page |
| 10 | Contracts | 5 minis or 50 micros; no scaling plan on Advanced | (as Standard row 10) | (as Standard row 10) | own-page |
| 11 | News / overnight | No news restriction in the evaluation or on Advanced Qualified; flat by 4:20 pm ET | https://alpha-futures.com/posts/can-you-copy-trade-on-alpha-futures-2026 (set) | paraphrase: "Evaluation accounts and Advanced Qualified accounts have no news restriction." | own-page |
| 12 | Automation | Not allowed (as Standard) | (as Standard row 12) | | own-page |
| 13 | Funded phase | Qualified Account, simulated; $1,750 end-of-day trailing; no Daily Loss Guard | (as rows 6, 7) | | own-page |
| 14 | Payouts | 90%; after every 5 winning days of $200+; up to 50% of profit; up to 4 a month; minimum $1,000; maximum $15,000 per request (all sizes) | https://alpha-futures.com/posts/alpha-futures-payout-rules-2026 | "Advanced: $15,000 on all sizes" | own-page |

### Plan: Direct, 50K (no evaluation; pay once, start on a Qualified account)
| # | Field | Value | Source address | Wording from the search result | own-page / third-party |
|---|---|---|---|---|---|
| 1 | Sizes | 25K to 150K | https://alpha-futures.com/posts/introducing-alpha-futures-direct-qualified-2026 | title: "Introducing Alpha Futures Direct Qualified: 25K to 150K Plans" | own-page |
| 2 | Fee | $519 one-time (50K); code ALPHA50 for 50% off shown on the same page | https://alpha-futures.com/direct | paraphrase: "The site lists a one-time fee of $519 for 50K Direct Qualified, and a code ALPHA50 for 50% off appears on the same page." | own-page |
| 3 | Reset fee | not found | | | |
| 5 | Target | No pass target; a "Withdrawal Profit Target" of $3,000 before the first payout and $2,000 before later ones | https://alpha-futures.com/direct (set) | "$3,000 first target and $2,000 for later ones" | own-page |
| 6 | Maximum loss | $2,000 end-of-day | https://alpha-futures.com/direct (set) | "EOD MLL $2,000 ... Daily Loss Limit $1,000" | own-page |
| 7 | Daily loss limit | $1,000 | (same) | (same) | own-page |
| 8 | Consistency | 20%, applied to each payout request | https://alpha-futures.com/posts/alpha-futures-payout-rules-2026 | "Direct (20%): the same rule at 20%, applied to each payout request." | own-page |
| 10 | Contracts | 4 minis, fixed (no scaling plan) | https://alpha-futures.com/posts/straight-to-funded-futures-prop-firm-2026 (set) | "There is no Scaling Plan on Direct, so your limit does not change as profit builds." | own-page |
| 14 | Payouts | 90%; no winning-day requirement; minimum $500; maximum $2,000 per request (50K) | https://alpha-futures.com/direct (set) ; https://alpha-futures.com/posts/alpha-futures-payout-rules-2026 | paraphrase: "Payout cap: $2,000 per request on 50K."; "Direct has no winning-day requirement. Instead, it uses a Withdrawal Profit Target that resets after each payout." | own-page |

### Other sizes (brief)
- Zero: 25K $89/month (target $1,500, Daily Loss Guard $500, max payout $1,000); 100K $279/month (target $6,000, guard $2,000, max payout $2,500). Source: `help.alpha-futures.com/en/articles/11771813-zero-account-overview`, `alpha-futures.com/posts/alpha-futures-payout-rules-2026`.
- Standard: 100K $249/month, 150K $349/month; Qualified guard $2,000 / $3,000; max payout $4,000 / $5,000.
- Advanced: 100K $349/month, 150K $489/month.
- Static (OPS 003): 5K/10K/15K only; "$70 one-time for 5K"; targets $400/$800/$1,200; static floor $200/$400/$600 that does not trail; no consistency rule; payouts after every 5 winning days of $100+, up to 50% of profit, 90% split. Source: `alpha-futures.com/posts/alpha-futures-plans-compared-zero-vs-advanced-vs-premium-2026` (set).

### Conflicts and doubts
- **Zero 50K monthly price: $169 (help article, "full price") vs $139 (another site snapshot, said to be dated 12 October 2026).** Both recorded.
- **Standard 50K:** one summary said another page "lists $129 at 50K"; a later summary resolved this as the $129 *reset* fee being confused with the $149 monthly fee. Treat $149/month and $129 reset as most likely, not certain.
- **Advanced evaluation consistency:** product listing and one summary say 40%; a help-centre page "carries a conflicting 40% figure in its header" while stating 50% for Standard; the Terms page ("about 843 days old") gives percentages for an older structure (3.5% loss limit, 8% target, and a 4% loss limit for a "Qualified Analyst"). The old Terms page should not be used for numbers.
- **Old third-party figures for a "50K" ($4,000 target / $3,000 drawdown / $1,500 daily loss, $399)** appear on `blog.traderspost.io` and `luxalgo.com`; they match none of the current own-page plans (third-party, looks outdated).
- **Qualified daily loss on Advanced:** plan pages say none; an older interview/guide page (`alpha-futures.com/interviews/trading-guide-futures-prop-firms-a-to-z-beginner-guide`) says 2% on Standard and Advanced Qualified. Plan pages preferred, both recorded.
- **Payout processing time:** "processed in 48 hours or less, then paid within 3 business days" (payout policy) vs "five business days or less" once approved (September 2026 update, `alpha-futures.com/posts/alpha-futures-payout-update-five-business-days-or-less`).
- **Close time:** 4:20 pm ET per the firm's own comparison table and Terms wording. I searched for 4:10 pm and found no Alpha source for it.
- **Not found:** evaluation time limit; what a payout does to the loss limit; any cap on the number of payouts; any fixed trigger for the live program; monthly fees on the Qualified account; Direct reset fee; a full instrument list.
- **Claims (marketing, unverified, and inconsistent with each other):** "$50M: Payouts Paid" (`https://app.alpha-futures.com/payouts`); "$120M Approved Payouts" and "62,882 Qualified Traders" (`https://alpha-futures.com/`); "$70M+ in performance fees paid" (`https://alpha-futures.com/posts/alpha-futures-review-2026-honest-trader-verdict`); "175,000+ Qualified Analysts" (another own page, address not isolated). Pass rate: "Alpha Futures does not publish a universal pass rate for evaluations" (`https://alpha-futures.com/posts/how-to-pass-a-futures-prop-evaluation-2026`).

### Hosts seen
`alpha-futures.com`, `help.alpha-futures.com`, `app.alpha-futures.com`

---

## Lucid Trading
Own domains searched: `lucidtrading.com`, `support.lucidtrading.com` (the guessed `help.lucidtrading.com` returned nothing)
Read date: 2026-12-31 (via web search summaries; pages not opened directly)

Plan line-up seen on own pages: **LucidPro**, **LucidFlex**, **LucidDaily** (one-step evaluations leading to a simulated
funded account), **LucidDirect** (pay a premium, skip the evaluation). Also named in help-centre titles but not researched:
LucidBlack, LucidMaxx ("New LucidMaxx Program"), and "LucidXPro / LucidXDirect" product names on a `sb1.` host.

**Prices are the weak point for this firm.** The own-page price information returned by search is fragmentary and
contradictory; see every row 2 and the Conflicts list. Common to all plans (own pages): one-time fees, no monthly
subscription, no activation fee, resets only for evaluations.

### Plan: LucidPro, 50K
| # | Field | Value | Source address | Wording from the search result | own-page / third-party |
|---|---|---|---|---|---|
| 1 | Account sizes | 25K, 50K, 100K, 150K | https://support.lucidtrading.com/en/articles/12890092-lucidpro-payouts | paraphrase: profit goals "$250 for a $25k account, $500 for $50k, $750 for $100k, and $1,000 for $150k" | own-page |
| 2 | Evaluation fee | One-time. **Price not confirmed.** Homepage pricing table (plan not named in the summary): 50K one-time fee "$181.43", "$127 with a coupon at checkout", described as promotional. Product page `/product/lucidtest-50k/` showed no price. Third-party: $129.50. Price differs by option: daily loss limit ON is the cheapest, OFF costs more | https://lucidtrading.com/ ; https://support.lucidtrading.com/en/articles/16226068-lucidpro-customization ; third-party: https://programminginsider.com/what-a-lucid-trading-account-costs-at-every-size/ and https://proptradingvibes.com/blog/lucid-pro-vs-lucid-flex-vs-lucid-direct | paraphrase: "Lucid's pricing page lists the 50K evaluation with a one-time fee shown as $181.43, reduced to $127 with a coupon at checkout, and a reset fee of $127"; "LucidPro 50K: $129.50 in two sources" | own-page (homepage, plan unclear) / third-party ($129.50) |
| 3 | Reset fee | Not confirmed. Homepage table: $127. Reset category page: "LucidReset 50k | 40% Off Promo at $54.00, down from $90.00" (plan unclear). Resets exist for evaluations only | https://lucidtrading.com/ ; https://lucidtrading.com/product-category/reset/ ; https://support.lucidtrading.com/en/articles/11404620-simulated-account-fees | "resets are available for evaluation accounts, but not funded accounts. Pricing depends on the product." | own-page |
| 4 | Activation fee | None. No monthly fee | https://support.lucidtrading.com/en/articles/11404620-simulated-account-fees ; https://lucidtrading.com/ | "one-time fees with no monthly rebilling and no activation fees"; "Account Activation Fee: FREE" | own-page |
| 5 | Profit target | $3,000 | https://lucidtrading.com/product/lucidtest-50k/ | "$50,000 · $3,000 · $2,000 · $1,200 · 4 mini or 40 micros" | own-page |
| 6 | Maximum loss | $2,000, end-of-day trailing from the highest end-of-session closing balance; for 50K the trail balance is $52,100 and the limit then locks at $50,100 | https://support.lucidtrading.com/en/articles/12890136-lucidpro-drawdown | paraphrase: "For the 50K, the trail starts at $52,100 and the max loss limit locks at $50,100"; "the MLL increases as your balance grows, up to a defined point" | own-page |
| 7 | Daily loss limit | $1,200, **optional** (chosen at purchase, cannot be changed later). Hitting it pauses trading until the next trading day (soft breach wording is explicit for LucidDirect and LucidDaily; for LucidPro the summary says "trading pauses until the next trading day") | https://support.lucidtrading.com/en/articles/16226068-lucidpro-customization ; https://support.lucidtrading.com/en/articles/12890122-lucidpro-daily-loss-limit (set) | paraphrase: "The only customizable setting is the daily loss limit, which can be on or off"; "With it on, you can request payouts intraday from that session's profit, but trading pauses until the next trading day. With it off, payouts follow the regular end-of-day schedule, and the evaluation costs more." | own-page |
| 8 | Consistency | Evaluation: none per the product page. Funded: 40% per payout cycle (largest day at most 40% of cycle profit; resets after each payout) | https://lucidtrading.com/product/lucidtest-50k/ ; https://support.lucidtrading.com/en/articles/12890092-lucidpro-payouts | "Consistency Rule: None EOD Drawdown"; paraphrase: "payout-cycle objectives including minimum profit goal, consistency (≤40%), and buffer requirements" | own-page |
| 9 | Minimum days / time limit | No minimum found; can be passed in one trading day. Time limit: not found. Inactivity: accounts not traded in 30 calendar days "may be considered abandoned and permanently deleted" (FAQ page "about 210 days" old) | https://lucidtrading.com/about-us/ ; https://lucidtrading.com/general-faq/ | "Pass the evaluation in one trading day" | own-page |
| 10 | Contracts | 4 minis or 40 micros | https://lucidtrading.com/product/lucidtest-50k/ | (row 5 wording) | own-page |
| 11 | News / overnight | News trading allowed on Pro/Flex/Direct. No overnight holding on simulated accounts (daily maintenance window); older LucidDirect agreement mentions auto-flatten about ten seconds before the 4:45 pm ET close (exact cutoff per plan not confirmed) | https://support.lucidtrading.com/en/articles/11404728-other-trading-activities (set) ; https://lucidtrading.com/general-faq/ | paraphrase: "On Flex, Pro and Direct, traders may enter or exit positions around news events without it being a breach."; "overnight holding is not permitted on sim accounts (Pro/Flex/Direct) due to the daily maintenance window" | own-page |
| 12 | Automation / copy trading | **Allowed**: automated systems and trade copiers are permitted if they follow the rules; trader bears software errors. Prohibited: high-frequency trading; "microscalping" (flag when more than 50% of profit comes from trades held 5 seconds or less); hedging across accounts | https://support.lucidtrading.com/en/articles/11404728-other-trading-activities ; https://lucidtrading.com/terms-of-use/ ; https://support.lucidtrading.com/en/articles/11404742-prohibited-microscalping | "Automated trading systems and trade copiers are permitted, and all automated activity must comply with Lucid Trading rules." | own-page |
| 13 | Funded phase | "LucidPro Funded", simulated. Maximum loss: not stated separately for the funded account in the results (the payout buffer of $52,100 = start + initial limit + $100 implies the same $2,000 / lock at $50,100, but that is an inference). Daily loss limit optional as chosen at purchase. Move to live: "after Payout 5" under the new structure, at the risk team's discretion; legacy accounts (bought or reset on or before 27 Feb 2026): after the sixth payout | https://support.lucidtrading.com/en/articles/12890069-lucidpro-funded-account ; https://support.lucidtrading.com/en/articles/16558826-new-live-structure ; https://support.lucidtrading.com/en/articles/13432107-lucidpro-live-legacy | "Payout 5 represents the maximum payout level, not a guaranteed minimum for live eligibility. All live transitions occur at the discretion of the Lucid risk team." | own-page |
| 14 | Payouts | 90/10 (accounts bought or reset before 28 Nov 2025 3:00 pm EST: 100% of the first $10k). No fixed payout window: request any day once eligible. Per cycle: minimum profit goal $500 (50K), 40% consistency, balance above the buffer ($52,100). Minimum request $500. Maximum: $2,000 first payout, $2,500 for payouts 2 and later; balance needed for the maximum first payout $54,100. Paid within 2 business days | https://support.lucidtrading.com/en/articles/12890092-lucidpro-payouts | "The buffer is equal to: Initial Max Loss Limit + $100"; "This profit goal resets after each payout."; "Minimum payout request: $500" (page reported as "71 days old") | own-page |

### Plan: LucidFlex, 50K
| # | Field | Value | Source address | Wording from the search result | own-page / third-party |
|---|---|---|---|---|---|
| 1 | Account sizes | 25K? not confirmed; 50K, 100K, 150K product pages seen | https://lucidtrading.com/product/lucidflex-50k-copy/ ; https://lucidtrading.com/product/lucidflex-100k/ ; https://lucidtrading.com/product/lucidflex-150k-nt_tdv/ | page titles only | own-page |
| 2 | Evaluation fee | One-time. **Not confirmed.** Category page: "LucidFlex 50K $130.00". Four configurations (daily loss limit on/off × 40%/50% consistency): limit ON + 40% is cheapest, limit OFF + 50% most expensive; add-on amounts not stated. Third-party: $130 (proptradingvibes) and $175 (phidiaspropfirm, a competitor's site) | https://lucidtrading.com/product-category/lucidflex/ ; https://support.lucidtrading.com/en/articles/16226050-lucidflex-customization | "LucidFlex 50K $130.00"; paraphrase: "The 50% add-on is bought at checkout for a small fee, but the page doesn't state the amount." | own-page; third-party for $175 |
| 3 | Reset fee | Category page: "LucidFlex 50k Reset Rithmic $80.75" (not confirmed as the current reset fee) | https://lucidtrading.com/product-category/lucidflex/ | "LucidFlex 50k Reset Rithmic $80.75" | own-page |
| 4 | Activation fee | None | https://support.lucidtrading.com/en/articles/12945790-lucidflex-evaluation-account | "No activation fees to upgrade to funded account" | own-page |
| 5 | Profit target | $3,000 | https://support.lucidtrading.com/en/articles/12945790-lucidflex-evaluation-account | paraphrase: "$3,000 profit target and a $2,000 max loss limit" | own-page |
| 6 | Maximum loss | $2,000 end-of-day trailing; locks at $50,100 once the account exceeds the $52,100 trail balance; on the funded account it also locks as soon as a payout is requested | https://support.lucidtrading.com/en/articles/12945815-lucidflex-drawdown | "Once your account exceeds the Initial Trail Balance, the MLL locks and no longer moves."; "Once you request a payout from LucidFlex, your MLL automatically adjusts to the Locked MLL Balance." | own-page |
| 7 | Daily loss limit | Optional (chosen at checkout); if hit, locked out until the next session. Amount for LucidFlex 50K not stated in the results (the $1,200 figure was given for Pro/Direct/Daily) | https://support.lucidtrading.com/en/articles/16226050-lucidflex-customization (set) | paraphrase: "The daily loss limit is optional. Traders choose it at checkout ... If it is hit, the trader is locked out until the next session." | own-page |
| 8 | Consistency | Evaluation: 40% by default, 50% with a paid add-on (largest day / evaluation profit); exceeding it does not fail, the trader keeps trading until back within it. Funded: none | https://support.lucidtrading.com/en/articles/12945790-lucidflex-evaluation-account ; https://support.lucidtrading.com/en/articles/12945805-lucidflex-consistency-percentage | "Max Loss Limit: $2,000, Consistency: 40% (50% with add-on), Max Size: 4 mini or 40 micros"; "Largest Single Day Profit / Account Profit = Consistency Percentage" | own-page |
| 9 | Minimum days / time limit | No stated minimum found; the firm says it can be passed "in as few as 3 days with 40% consistency, or 2 days with the 50% consistency add-on" (a consequence of the consistency rule). Time limit: not found. 30-day inactivity rule as LucidPro | https://support.lucidtrading.com/en/articles/12945790-lucidflex-evaluation-account (set) | paraphrase as given | own-page |
| 10 | Contracts | 4 minis or 40 micros maximum; funded account uses a scaling plan (size rises and falls with simulated profit, updated at end of session; tiers not found) | https://support.lucidtrading.com/en/articles/12945808-lucidflex-scaling-plan | paraphrase: "the 50K account tops out at 4 minis or 40 micros" | own-page |
| 11 | News / overnight | As LucidPro | (as LucidPro row 11) | | own-page |
| 12 | Automation | Allowed with conditions (as LucidPro) | (as LucidPro row 12) | | own-page |
| 13 | Funded phase | "LucidFlex Funded", simulated; $2,000 end-of-day trailing, lock at $50,100; daily loss limit optional; scaling plan; moved live after up to 5 payouts (legacy page says sixth payout) | https://support.lucidtrading.com/en/articles/12945795-lucidflex-funded-account ; https://support.lucidtrading.com/en/articles/12945796-lucidflex-payouts | "traders may take up to 5 payouts from each LucidFlex account after which they will be moved live" | own-page |
| 14 | Payouts | 90/10. Per cycle: 5 separate days with at least $150 profit each (50K); no consistency rule, no buffer. Payout limited to 50% of profit, up to $2,000 (50K); cap does not rise on later payouts. Up to 5 payouts per account. Paid within 2 business days. Minimum payout: not found | https://support.lucidtrading.com/en/articles/12945796-lucidflex-payouts ; https://support.lucidtrading.com/en/articles/12945795-lucidflex-funded-account | paraphrase: "Traders must earn the minimum daily profit on 5 separate days in each payout cycle. For $50K, that minimum is $150"; "limited to 50% of profit, up to $2,000 for the $50K account" | own-page |

### Plan: LucidDaily, 50K
| # | Field | Value | Source address | Wording from the search result | own-page / third-party |
|---|---|---|---|---|---|
| 2 | Evaluation fee | not found (price depends on options; enabling the daily loss limit lowers it) | https://support.lucidtrading.com/en/articles/16033858-luciddaily-customization | paraphrase: "Turning it on lowers the purchase price." | own-page |
| 3 | Reset fee | not found | | | |
| 4 | Activation fee | None | https://support.lucidtrading.com/en/articles/15996664-luciddaily-evaluation | "No activation fees to upgrade to funded account" | own-page |
| 5 | Profit target | $3,000 | https://support.lucidtrading.com/en/articles/15996664-luciddaily-evaluation | paraphrase: "$3,000 profit target and a $2,000 max loss limit" | own-page |
| 6 | Maximum loss | $2,000; the buyer chooses **intraday or end-of-day** drawdown at purchase. Lock point: not found | https://support.lucidtrading.com/en/articles/15996664-luciddaily-evaluation (set) | paraphrase: "Traders can choose intraday or end-of-day drawdown when they buy." | own-page |
| 7 | Daily loss limit | Optional; $1,200 fixed when enabled (50K); soft breach | https://support.lucidtrading.com/en/articles/16085900-luciddaily-daily-loss-limit | "you do not lose your account for hitting DLL as long as the Max Loss Limit (MLL) has not been reached" | own-page |
| 8 | Consistency | Evaluation: CONFLICT. One page: must be "50% or less to be eligible to upgrade"; customization page: 30%, 40% or 50% options, 40% standard, 50% a paid add-on, and 50% unavailable if the funded stage uses end-of-day drawdown. Funded: none | https://support.lucidtrading.com/en/articles/15998336-luciddaily-consistency ; https://support.lucidtrading.com/en/articles/16033858-luciddaily-customization | "Consistency Percentage of 50% or less to be eligible to upgrade" | own-page |
| 9 | Minimum days / time limit | not found | | | |
| 10 | Contracts | 4 minis or 40 micros | https://support.lucidtrading.com/en/articles/15997244-luciddaily-funded-account | paraphrase | own-page |
| 11 | News / overnight | News trading NOT allowed: must be flat from 1 minute before to 1 minute after high-impact USD news; described as a hard breach | https://support.lucidtrading.com/en/articles/15997244-luciddaily-funded-account (set) | paraphrase: "News trading is not allowed on Daily, where trading red folder news is a hard breach." | own-page |
| 12 | Automation | Allowed with conditions (firm-wide rule) | (as LucidPro row 12) | | own-page |
| 13 | Funded phase | Simulated; $2,000 maximum loss; daily loss limit optional | https://support.lucidtrading.com/en/articles/15997244-luciddaily-funded-account | paraphrase | own-page |
| 14 | Payouts | 90/10; daily payout requests (several per session allowed); no consistency rule; profit must be above the buffer = initial maximum loss limit + $100 ($2,100 on 50K); minimum request $500; "Maximum Daily Profit" $8,000 on 50K (meaning not clear from the summary); paid within 2 business days | https://support.lucidtrading.com/en/articles/15997266-luciddaily-payouts | "The buffer is equal to: Initial Max Loss Limit + $100"; "you can submit multiple payout requests from the same account within a single session, provided all payout requirements are met for each request" | own-page |

### Plan: LucidDirect, 50K (no evaluation)
| # | Field | Value | Source address | Wording from the search result | own-page / third-party |
|---|---|---|---|---|---|
| 2 | Fee | One-time. **Not confirmed.** "$489.00" on a `sb1.lucidtrading.com` NinjaTrader listing (a non-main host, possibly a staging copy); "$490.00" for "LucidXDirect 50k" on the same host. Third-party: $364 and $520 (same source), range "$197 to $760+" (another) | https://sb1.lucidtrading.com/product/luciddirect-50k-ninjatrader/ ; third-party: https://programminginsider.com/what-a-lucid-trading-account-costs-at-every-size/ | "LucidDirect 50k NinjaTrader listing at $489.00" | own host (doubtful) / third-party |
| 5 | Targets | "Initial Profit Target: $3,000"; payout profit goal $3,000 per cycle | https://lucidtrading.com/product/luciddirect-50k/ | "Initial Profit Target: $3,000 Daily Loss Limit: $1,200 Max Loss Limit: $2,000" | own-page |
| 6 | Maximum loss | $2,000, trails the highest end-of-day balance; trail balance $52,100 | https://support.lucidtrading.com/en/articles/12890148-luciddirect-funded-account (set) | paraphrase | own-page |
| 7 | Daily loss limit | $1,200 fixed, soft breach (lock-out until next session); above the trail balance it becomes "Highest end-of-day account profit × 60%" and does not decrease | https://support.lucidtrading.com/en/articles/12890185-luciddirect-daily-loss-limit | "you do not lose your account for hitting DLL as long as the Max Loss Limit (MLL) has not been reached" | own-page |
| 8 | Consistency | 20% per payout cycle | https://lucidtrading.com/general-faq/ | "profit goal + consistency (≤20%) for the payout cycle" | own-page |
| 9 | Minimum days | "Minimum trading days: 10" (context not clear: likely per payout cycle) | https://lucidtrading.com/product/luciddirect-50k/ (set) | paraphrase | own-page |
| 10 | Contracts | 4 minis or 40 micros | (same) | | own-page |
| 14 | Payouts | 90/10 per FAQ and help page; the May-2025 account agreement says 100% of the first $10,000 then 90/10 | https://lucidtrading.com/general-faq/ ; https://lucidtrading.com/wp-content/uploads/2025/05/LucidDirect-Account-Agreement-5-19.pdf | "Funded payouts on LucidPro/LucidFlex/LucidDirect are 90% to the trader / 10% to Lucid Trading" | own-page |

### Other sizes (brief)
- LucidPro: 25K (target from $1,250; first payout max $1,000, buffer balance $26,100), 100K, 150K (payouts 2+ max $3,500, buffer $154,600). Source: `support.lucidtrading.com/en/articles/12890092-lucidpro-payouts`, `.../12890029-lucidpro-evaluation-account`.
- Prices for other sizes: not found on own pages.

### Conflicts and doubts
- **Prices (all plans) are not reliably sourced.** Own-page fragments: homepage table "$181.43 → $127 with coupon, reset $127" (plan not identified); category page "LucidFlex 50K $130.00" and "Reset $80.75"; reset category "$90.00 → $54.00 (40% off promo)". Third-party figures: LucidPro $129.50; LucidFlex $130 or $175; LucidDirect $364 or $520. The coordinator should treat the 50K evaluation price as "roughly $127 to $181, exact figure unverified" and LucidDirect as "roughly $364 to $520, unverified".
- A coupon price is shown on the homepage itself, so **discounting looks routine** (inference from the homepage showing a struck list price next to a coupon price; no own-page statement that it is permanent).
- **LucidPro daily loss limit:** the product page lists $1,200 as if fixed; the homepage shows it as a toggle and the customization article says it is optional. Recorded as optional.
- **LucidPro consistency:** none in the evaluation (product page), but 40% per payout cycle on the funded account. Third-party reviews blur the two.
- **LucidDaily evaluation consistency:** "50% or less" vs a 30/40/50% option menu with 40% standard.
- **Payouts before live:** new structure "Payout 5" vs legacy "sixth payout" (accounts bought or reset on or before 27 Feb 2026).
- **Profit split history:** 90/10 now; 100% of the first $10k for accounts bought before 28 Nov 2025 (LucidPro) and in the May-2025 LucidDirect agreement.
- **Overnight cutoff:** "not permitted" is clear; the exact flat-by time (4:45 pm ET auto-flatten) comes only from the May-2025 LucidDirect agreement.
- **Not found:** LucidDaily price, reset fee, minimum days, drawdown lock point; LucidFlex minimum payout and daily-loss-limit amount; LucidFlex scaling tiers; any evaluation time limit; LucidPro funded maximum-loss rule stated directly.
- **Claims (marketing, unverified, inconsistent):** homepage "$1B+ earned by traders" and "700K+ traders" (`https://lucidtrading.com/`); "$850M paid to traders" (`https://lucidtrading.com/fancy/`); "over $800 million paid out" (`https://lucidtrading.com/ufc/`); "$400M+" and "$20M+ with 24,000+ traders" on referral-landing pages (`https://lucidtrading.com/ref/...`); "$500,000,000 paid to traders" in support articles. Speed claim "15ish min from request to bank" / "15Min Avg Payout Time" vs the firm's own support articles saying payouts are disbursed "within 2 business days". No pass rate found.

### Hosts seen
`lucidtrading.com`, `support.lucidtrading.com`, `sb1.lucidtrading.com` (looks like a secondary/staging shop host; prices from it are doubtful)

---

## FundedNext Futures
Own domains searched: `fundednext.com`, `helpfutures.fundednext.com` (also seen: `help.fundednext.com`)
Read date: 2026-12-31 (via web search summaries; pages not opened directly)

Plan line-up on current own pages: **Flex** (50K/100K/150K), **Rapid Pro** and **Rapid Daily** (25K/50K/100K),
**Direct** (50K/100K/150K, no challenge). **Legacy**: help article says "Legacy Accounts are no longer available for
purchase as of October 11" (year not given) and existing ones cannot be reset; recorded for reference only.
Also seen: "FNL" Labs limited releases (FNL:001, FNL:003 50K Instant, FNL:006) and an older "Bolt" model; not researched.
All challenge fees are one-time with no activation fee.

### Plan: Flex, 50K
| # | Field | Value | Source address | Wording from the search result | own-page / third-party |
|---|---|---|---|---|---|
| 1 | Account sizes | 50K, 100K, 150K | https://fundednext.com/futures/flex | paraphrase | own-page |
| 2 | Challenge fee | One-time. Base $141.99; "47% first-purchase discount" price $74.99 (first two purchases per a help article). CONFLICT: an older explainer gives base $133.99 and a first-purchase price of $69.99; the Futures homepage FAQ also cites $69.99 | https://fundednext.com/futures/flex ; https://helpfutures.fundednext.com/en/articles/17228899-what-are-the-available-account-sizes-and-their-prices-in-fundednext-futures ; older: https://fundednext.com/blog/fundednext-futures-flex-explained ; https://fundednext.com/futures | paraphrase: "the 50K at $74.99 (base $141.99), the 100K at $144.99 (base $273.99), and the 150K at $259.99 (base $490.99)"; "From $74.99" | own-page |
| 3 | Reset fee | $82.99 (newer help table) vs $77.99 (older explainer). Reset only during the Challenge phase | https://helpfutures.fundednext.com/en/articles/17228852-what-are-the-reset-conditions-and-fees-at-fundednext-futures ; https://fundednext.com/blog/fundednext-futures-flex-explained | "once it progresses to a Flex FundedNext Account, the reset option is no longer available" | own-page |
| 4 | Activation fee | None | https://fundednext.com/futures/flex (set) | paraphrase: "no activation fee. You only pay a one-time fee to enter the Challenge." | own-page |
| 5 | Profit target | $2,500 | https://helpfutures.fundednext.com/en/articles/17229829-fundednext-futures-flex-challenge-all-rules | paraphrase: "Profit target: $2,500 for the 50K, with no time limit." | own-page |
| 6 | Maximum loss | $1,500, trailing end-of-day; trails until the floor equals starting balance + $100 (locks at $50,100); a floating breach during a trade ends the account. On the funded account the limit is set to $50,100 after the first withdrawal | https://helpfutures.fundednext.com/en/articles/17229829-fundednext-futures-flex-challenge-all-rules ; https://fundednext.com/futures-challenge-terms ; https://helpfutures.fundednext.com/en/articles/17229848-fundednext-futures-flex-fundednext-account-all-rules | "Maximum loss limit (EOD trailing) · $1,500 / $2,500 / $4,000"; "will only trail till the threshold amount equals the starting account balance plus $100"; "the maximum loss limit will be set to $50,100, $100,100 & $150,100 after the first withdrawal of the Performance Reward" | own-page |
| 7 | Daily loss limit | None | https://fundednext.com/futures/flex | "The EOD trailing maximum loss limit is the only drawdown control. No daily loss limit and no buffer rule." | own-page |
| 8 | Consistency | Challenge: 40% of the profit target; exceeding it does not fail the account, it raises the target to (highest daily profit ÷ 0.40), e.g. a $1,500 day raises $2,500 to $3,750. Funded: none | https://helpfutures.fundednext.com/en/articles/17230245-is-there-any-consistency-rule-to-be-followed-in-the-fundednext-futures-challenge-fundednext-account | "Unlike the Challenge Phase, there is no Consistency Rule on the Flex FundedNext Account." | own-page |
| 9 | Minimum days / time limit | Minimum days: not found (the 40% rule implies at least 3 days: my inference, not stated). No time limit | https://helpfutures.fundednext.com/en/articles/17229829-fundednext-futures-flex-challenge-all-rules | paraphrase: "there is no time limit to pass" | own-page |
| 10 | Contracts | 3 e-mini or 30 micro e-mini (50K). Instruments described only generally (index, energy, currency, metals, agricultural futures) | https://helpfutures.fundednext.com/en/articles/17229829-fundednext-futures-flex-challenge-all-rules | "$50,000 · 3 e-mini / 30 micro e-mini" | own-page |
| 11 | News / overnight | News trading not restricted. No overnight: all positions closed by 3:10 pm CT (auto-closed) | https://helpfutures.fundednext.com/en/articles/17225788-fundednext-futures-most-frequently-asked-questions (set) ; https://fundednext.com/futures-challenge-terms | paraphrase: "all positions must be closed by 3:10 PM CT each trading day, and any open positions are closed automatically at that time" | own-page |
| 12 | Automation / copy trading | Futures help centre: EAs and bots **allowed** on Challenge and funded accounts with conditions (own customised settings, distinct strategy, no Telegram/WhatsApp-linked EAs, no latency abuse or order flooding). Copying your own accounts allowed; copying others / signals / groups prohibited. CONFLICT: the general Terms of Service forbid bots "not expressly authorised" | https://helpfutures.fundednext.com/en/articles/14298337-what-are-the-prohibited-trading-strategies-of-fundednext-futures ; https://helpfutures.fundednext.com/en/articles/17230319-what-is-copy-group-trading-policy-at-fundednext-futures ; https://fundednext.com/terms-of-service | ToS: "bots, scripts, algorithms, software, AI agents, or automated methods not expressly authorised by the Provider" | own-page |
| 13 | Funded phase | "Flex FundedNext Account", simulated; $1,500 end-of-day trailing, set to $50,100 after first withdrawal; no daily loss limit; account "concluded" after 5 withdrawals; live program by review (see Conflicts) | https://helpfutures.fundednext.com/en/articles/17229848-fundednext-futures-flex-fundednext-account-all-rules | "After 5 withdrawal the account gets concluded." | own-page |
| 14 | Payouts | Reward share listed as 95% on the Flex rules page (the withdrawal guide gives no split; one summary line says 90% for Rapid only). Eligibility: 5 "Benchmark Days" of $200 each plus $500 profit in the cycle. Minimum withdrawal $250. Up to 50% of accumulated profit per cycle, capped at $1,500 (50K). 5 withdrawals maximum. Micro-scalping deduction can cancel a cycle's reward | https://helpfutures.fundednext.com/en/articles/17229848-fundednext-futures-flex-fundednext-account-all-rules | "Minimum Withdrawal · $250"; "You can withdraw up to 50% of your accumulated profit per cycle" (page reported "about 67 days old") | own-page |

### Plan: Rapid Pro, 50K
| # | Field | Value | Source address | Wording from the search result | own-page / third-party |
|---|---|---|---|---|---|
| 1 | Account sizes | 25K, 50K, 100K | https://fundednext.com/futures/rapid | paraphrase | own-page |
| 2 | Challenge fee | One-time. Base $299.99; first purchase 47% off = $149.99; recurring purchases 40% off = $174.99. With the Daily Loss Limit add-on the price is LOWER: $109.99 (first purchase). CONFLICT: older table "Rapid Pro 50K · $169.99"; landing page "Start Rapid from $79.99" (likely the 25K) | https://helpfutures.fundednext.com/en/articles/17228899-what-are-the-available-account-sizes-and-their-prices-in-fundednext-futures ; https://fundednext.com/futures/rapid ; https://helpfutures.fundednext.com/en/articles/16295692-fundednext-futures-rapid-daily-rapid-pro-up-discount-offer | paraphrase: "Base prices are $125.99 (25K), $299.99 (50K), and $483.99 (100K). The first-purchase discount is 47%, which gives $64.99, $149.99, and $249.99. Recurring purchases are 40% off." | own-page |
| 3 | Reset fee | $172.99 (newer table) vs $174.99 (older table) | https://helpfutures.fundednext.com/en/articles/17228852-what-are-the-reset-conditions-and-fees-at-fundednext-futures ; older: https://helpfutures.fundednext.com/en/articles/14260538-what-are-the-reset-conditions-and-fees-at-fundednext-futures | "Rapid Pro 50K · $169.99 · $174.99" (older) | own-page |
| 4 | Activation fee | None | (as Flex row 4) | | own-page |
| 5 | Profit target | $3,000 | https://fundednext.com/general-rules/futures/trading-objectives ; https://helpfutures.fundednext.com/en/articles/17229677-fundednext-futures-rapid-pro-challenge-all-rules | "Rapid Pro: 50K: $3,000" | own-page |
| 6 | Maximum loss | $2,000 trailing end-of-day; floating breach ends the account; locks at $50,100 (set to $50,100 after the first withdrawal on the funded account) | https://helpfutures.fundednext.com/en/articles/17229677-fundednext-futures-rapid-pro-challenge-all-rules ; https://helpfutures.fundednext.com/en/articles/18568699-fundednext-futures-rapid-pro | "If your floating loss breaches the MLL during a live trade, your account is breached instantly."; paraphrase: "MLL is $1,000 (25K), $2,000 (50K), $2,500 (100K)" | own-page |
| 7 | Daily loss limit | None by default. Optional add-on chosen at purchase: $1,000 (50K); hitting it pauses trading until the next trading day, does not terminate | https://helpfutures.fundednext.com/en/articles/17229677-fundednext-futures-rapid-pro-challenge-all-rules | paraphrase: "trading is paused until the next trading day without terminating the account" | own-page |
| 8 | Consistency | Challenge: none. Funded: 40% (if the best day exceeds 40% of total profit, keep trading before withdrawing) | https://helpfutures.fundednext.com/en/articles/17230245-is-there-any-consistency-rule-to-be-followed-in-the-fundednext-futures-challenge-fundednext-account | "if your highest profit in a single day is more than 40% of your total profit, you'll need to keep trading" | own-page |
| 9 | Minimum days / time limit | No minimum (can pass in 1 day). No time limit | https://fundednext.com/futures/rapid (set) | "you can qualify for a FundedNext Account in as little as 1 day with our Rapid Challenge, thanks to the flexibility of no minimum trading day requirement" | own-page |
| 10 | Contracts | 4 minis or 40 micros (50K), mixable 1:10; excess contracts: profit from them deducted, losses still count | https://helpfutures.fundednext.com/en/articles/17230194-contract-limits-and-contract-types-at-fundednext-futures (set) | paraphrase: "2/4/6 Mini or 20/40/60 Micro across the three sizes" | own-page |
| 11 | News / overnight | As Flex | (as Flex row 11) | | own-page |
| 12 | Automation | As Flex. Micro-scalping rule: share of profit from trades closed within 10 seconds; warning at 30%, at 40%+ progress is put on hold (challenge) or that profit deducted (funded) | https://helpfutures.fundednext.com/en/articles/17229677-fundednext-futures-rapid-pro-challenge-all-rules | paraphrase | own-page |
| 13 | Funded phase | "Rapid Pro FundedNext Account", simulated; $2,000 limit, locks at $50,100; concluded after the 5th reward; live review after 15 Performance Rewards (selection not guaranteed) | https://helpfutures.fundednext.com/en/articles/18568699-fundednext-futures-rapid-pro ; https://helpfutures.fundednext.com/en/articles/16522296-road-to-live-trading-rapid-flex-direct | "After your 5th Performance Reward, the Rapid Pro FundedNext Account is concluded." | own-page |
| 14 | Payouts | 90% share. Eligibility: 40% consistency met and $500 profit in the cycle; no buffer. Minimum withdrawal $250. Cap (50K): $1,000 for withdrawals 1-3, $1,250 for withdrawals 4-5. Requests "every 3 days". 5 rewards maximum | https://helpfutures.fundednext.com/en/articles/18568699-fundednext-futures-rapid-pro ; https://fundednext.com/futures/rapid | "$1,000 → $1,250" | own-page |

### Plan: Rapid Daily, 50K
| # | Field | Value | Source address | Wording from the search result | own-page / third-party |
|---|---|---|---|---|---|
| 2 | Challenge fee | Same table as Rapid Pro per the summary ("Rapid Pro and Daily": base $299.99, first purchase $149.99) | https://helpfutures.fundednext.com/en/articles/17228899-what-are-the-available-account-sizes-and-their-prices-in-fundednext-futures | (as Rapid Pro row 2) | own-page |
| 3 | Reset fee | $177.99 | https://helpfutures.fundednext.com/en/articles/17228852-what-are-the-reset-conditions-and-fees-at-fundednext-futures | "$50,000 · $177.99" | own-page |
| 5 | Profit target | $3,000 | https://helpfutures.fundednext.com/en/articles/17229762-fundednext-futures-rapid-daily-challenge-all-rules (set) | paraphrase | own-page |
| 6 | Maximum loss | $2,000 (trailing end-of-day; set to $50,100 after the first withdrawal on the funded account) | https://helpfutures.fundednext.com/en/articles/17229779-fundednext-futures-rapid-daily-fundednext-account-all-rules (set) | "For Rapid Pro and Daily FundedNext Account, the maximum loss limit will be set to $25,100, $50,100 & $100,100 after the first withdrawal of the Performance Reward." | own-page |
| 7 | Daily loss limit | $1,000 by default. Consequence of a breach on Rapid Daily: not found (for the Rapid Pro add-on it is a pause) | https://helpfutures.fundednext.com/en/articles/18568768-fundednext-futures-rapid-daily (set) | paraphrase: "A $1,000 daily loss limit applies by default" | own-page |
| 8 | Consistency | None in challenge or funded; a buffer rule instead | (same) | paraphrase | own-page |
| 9 | Minimum days / time limit | No minimum; no time limit | (same) | | own-page |
| 10 | Contracts | 4 minis or 40 micros (same Rapid table) | (as Rapid Pro row 10) | | own-page |
| 14 | Payouts | 90% share. Buffer: end-of-day balance at least start + maximum loss limit + $100 = $52,100; at least $500 profit in the cycle (one page says "above the buffer", another says total cycle profit); profit above the buffer is withdrawable; can request every day. Minimum $250. Cap (50K): $1,000 for withdrawals 1-3, $1,250 for 4-5 (current pages) vs flat $1,200 (older FAQ and blog). 5 rewards, then "Concluded" | https://helpfutures.fundednext.com/en/articles/15878210-what-are-the-performance-reward-eligibility-criteria-for-fundednext-futures-rapid-daily-fundednext-account ; https://helpfutures.fundednext.com/en/articles/17229779-fundednext-futures-rapid-daily-fundednext-account-all-rules ; older: https://fundednext.com/blog/futures-rapid-pro-rapid-daily-explained | "After your 5th Performance Reward, the Rapid Daily FundedNext Account is closed with the status "Concluded" following final settlement." | own-page |

### Plan: Legacy, 50K (no longer sold; reference only)
| # | Field | Value | Source address | Wording from the search result | own-page / third-party |
|---|---|---|---|---|---|
| 2 | Fee | Was "$199.99" with reset "$183.99" (older table) | https://helpfutures.fundednext.com/en/articles/14260538-what-are-the-reset-conditions-and-fees-at-fundednext-futures | "Legacy 50K · $199.99 · $183.99" | own-page |
| 5 | Profit target | $3,000 | https://helpfutures.fundednext.com/en/articles/17229536-fundednext-futures-legacy-challenge-all-rules | paraphrase | own-page |
| 6 | Maximum loss | $2,000, end-of-day trailing; trails until the floor equals the starting balance ($50,000) | https://fundednext.com/futures-challenge-terms | "will only trail till the threshold amount equals the starting account balance" | own-page |
| 7 | Daily loss limit | None | https://helpfutures.fundednext.com/en/articles/17229536-fundednext-futures-legacy-challenge-all-rules | paraphrase | own-page |
| 8 | Consistency | Challenge: 40% of target ($1,200), raises the target if exceeded. Funded: none (third-party wording) | (same) | paraphrase | own-page |
| 10 | Contracts | 3 e-mini or 30 micro | (same) | | own-page |
| 14 | Payouts | 80% share; 5 Benchmark Days of $200 plus $500 cycle profit; up to 50%, max $6,000 before 30 Benchmark Days (the summary's size mapping of $3,000/$6,000/$6,000 is ambiguous) | https://helpfutures.fundednext.com/en/articles/17229581-fundednext-futures-legacy-fundednext-account-all-rules | "Maximum Withdrawal (before 30 Benchmark Days) · Up to 50% (max $3,000) · Up to 50% (max $6,000) · Up to 50% (max $6,000)" | own-page |

### Plan: Direct, 50K (no challenge; brief)
One-time $249.99 base, $129.99 first purchase (`https://fundednext.com/futures/direct`); end-of-day trailing loss limit;
"20% perpetual Consistency across withdrawal"; buffer-based payouts, 90% split, "$800–$1,200 per-cycle payouts"
(`https://helpfutures.fundednext.com/en/articles/17430065-fundednext-futures-direct-account-all-rules`, set). Other fields: not found.

### Other sizes (brief)
- Flex: 100K base $273.99 ($144.99 first purchase), loss limit $2,500; 150K base $490.99 ($259.99), loss limit $4,000.
- Rapid Pro/Daily: 25K base $125.99 ($64.99 first purchase), target $1,500, loss limit $1,000, daily-loss add-on $500;
  100K base $483.99 ($249.99). **100K target and loss limit conflict:** one summary gives target $5,000 and loss limit $2,500, another gives a $6,000 target (third-party). Not resolved.

### Conflicts and doubts
- **Prices change by purchase count** (first two purchases 47% off, later 40% off): the "list" price is rarely what is paid; discounting is built into the firm's own price table and is therefore routine. Different own pages give Flex 50K as $74.99 or $69.99 (discounted) and $141.99 or $133.99 (base).
- **Rapid naming:** a help article says "Rapid and Bolt accounts will no longer be available for new purchases or account resets after 10 July 2026". The current pages sell "Rapid Pro" and "Rapid Daily", which appear to be the successors; the old plain "Rapid" should not be confused with them. Not fully confirmed.
- **Homepage vs help centre:** the Futures homepage snippet shows "Rapid" figures of $2,500 target, $1,500 maximum loss and a 3-mini cap, which match Flex, not the Rapid Pro/Daily help pages ($3,000 / $2,000 / 4 minis). Probably a mislabelled snippet; recorded.
- **Legacy 50K maximum loss:** $2,000 (help centre, terms) vs $2,500 (a FundedNext blog). Legacy target: $3,000 (help centre) vs $2,500 (a third-party summary).
- **Flex reward share:** 95% on the Flex rules page; not repeated on the withdrawal guide.
- **Rapid Daily cap:** $1,000/$1,250 stepped (current) vs $1,200 flat (older).
- **Bots:** Futures help pages allow EAs with conditions; the general Terms of Service prohibit unauthorised automation.
- **Road to live:** three different descriptions: (a) $100,000 total active profits or 5 withdrawals from a single Flex account; (b) 15 Performance Rewards to enter the live review pool, up to 5 accounts moved, selection not guaranteed (Rapid/Flex/Direct page); (c) live deposit cap $10,000 (Flex page) vs $50,000 (general page). Live account: 80% share, $100 minimum, processed by NinjaTrader Brokerage. Because every simulated funded account "concludes" after 5 rewards, total simulated payouts per account are capped (for 50K: Flex 5 × $1,500; Rapid 3 × $1,000 + 2 × $1,250: arithmetic from the stated caps, not a firm statement).
- **Not found:** Flex minimum trading days; Rapid Daily daily-loss breach consequence; full instrument list; inactivity rule.
- **Claims (marketing, unverified, inconsistent):** "since inception, 99.99% rewards were processed within 24 hours"; median request-to-payment "about 4.7 hours" (`https://fundednext.com/reward`); a promise of an extra $1,000 if a reward is late, with exclusions (`https://help.fundednext.com/en/articles/8569796-what-is-fundednext-s-brand-promise`); cumulative rewards variously "$295.6M", "$306.9M", "over $440.5M" (whole firm, mostly CFD business) and "over $130 million" for Futures (blog). Firm's own account of a July 2024 outage: $176,000 extra compensation across 176 withdrawal requests. No pass rate found.

### Hosts seen
`fundednext.com`, `helpfutures.fundednext.com`, `help.fundednext.com`

---

## Top One Futures (fourth firm, done with spare searches; thinner than the other three)
Own domains searched: `toponefutures.com`, `help.toponefutures.com`, `faq.toponefutures.com`
Read date: 2026-12-31 (via web search summaries; pages not opened directly)

Plan line-up on own pages: **Elite** (evaluation, apparently monthly-billed), **Elite ACCESS Intraday** (and an
"Elite ACCESS Static" variant, not researched), **Elite DAILY V2**, **Instant Sim Funded**, **Ignite**. Third-party pages
use other names ("Elite Challenge", "S2F PRO"). Many of this firm's help tables were returned only for the 25K size.

### Plan: Elite ACCESS Intraday, 50K
| # | Field | Value | Source address | Wording from the search result | own-page / third-party |
|---|---|---|---|---|---|
| 1 | Sizes | up to 150K | https://www.toponefutures.com/elite-access | title: "Trade Up to $150K for $39" | own-page |
| 2 | Evaluation fee | $39 one-time (whether $39 is the 50K price or the entry price for all sizes is not clear) | https://help.toponefutures.com/en/articles/17059267-elite-access-intraday-accounts-overview | "a one-time entry fee of $39, no daily loss limit during the evaluation, lower activation fees" | own-page |
| 3 | Reset fee | $35 (evaluation); funded-account reset $149 to $649 by size | https://help.toponefutures.com/en/articles/17059891-elite-access-intraday-reset-fees (set) | paraphrase | own-page |
| 4 | Activation fee | **$189 for 50K per the homepage** (the help centre showed only the 25K figure, $90) | https://www.toponefutures.com/ ; https://faq.toponefutures.com/plans/elite-access-intraday | paraphrase: "The homepage lists a $189 activation fee for the $50K account, while the help center's 25K table lists a $90 activation fee." | own-page |
| 5 | Profit target | $3,000 (6%), realised profits only | https://help.toponefutures.com/en/articles/17059492-elite-access-intraday-evaluation-profit-target | paraphrase | own-page |
| 6 | Maximum loss | Evaluation: $2,000 end-of-day trailing, locks at $50,100 once the highest end-of-day balance reaches $52,100. **Funded: intraday trailing on highest intraday equity including open trades** | https://help.toponefutures.com/en/articles/17059654-elite-access-intraday-maximum-loss-limit-evaluation-phase-eod ; https://help.toponefutures.com/en/articles/17059267-elite-access-intraday-accounts-overview | "an intraday trailing drawdown that tracks your highest intraday equity, including open trades, live" | own-page |
| 7 | Daily loss limit | Evaluation: none. Funded: $1,000 (50K), soft breach | https://help.toponefutures.com/en/articles/14595138-elite-access-daily-loss-limit-dll | paraphrase | own-page |
| 8 | Consistency | Evaluation: none. Funded: 40% | https://help.toponefutures.com/en/articles/17059267-elite-access-intraday-accounts-overview | paraphrase | own-page |
| 9 | Minimum days / time limit | 1 profitable trading day. **30 days to qualify** | (same) | paraphrase: "30 days to qualify for a funded account" | own-page |
| 10 | Contracts | 3 minis or 30 micros when fully scaled | https://help.toponefutures.com/en/articles/17059431-elite-access-intraday-contract-scaling-plan | "$50,000 · 3 minis or 30 micros" | own-page |
| 11 | News / overnight | Funded: no trading 2 minutes before to 2 minutes after high-impact news. Close all positions by 4:10 pm EST | (overview) | "close all positions by 4:10 PM EST" | own-page |
| 12 | Automation | Bots, EAs, scripts and automated systems banned; manual or semi-manual entry only; trades must stay open more than 10 seconds; copy trading limited to own accounts of the same type and size | https://help.toponefutures.com/en/articles/10907920-can-i-use-ea-s-bots ; https://help.toponefutures.com/en/articles/11021584-prohibited-trading-practices | paraphrase: "bans any automated system, script, bot, Expert Advisor, or high-frequency execution tool" | own-page |
| 13 | Funded phase | Simulated funded; intraday trailing; live review after 3 payouts | https://faq.toponefutures.com/plans/elite-access-intraday (set) | paraphrase: "The Elite and Elite ACCESS Intraday plans list 3 payouts before Live review." | own-page |
| 14 | Payouts | 90/10. 5 profitable days per payout, each at least $250 (50K). Minimum request $500. Payout buffer $2,000. Maximum $1,500 per request. After the first, at least 50% of each request must be new profit | https://help.toponefutures.com/en/articles/17059750-elite-access-intraday-minimum-profitable-days-funded-only ; overview | paraphrase | own-page |

### Plan: Elite DAILY V2, 50K
| # | Field | Value | Source address | Wording from the search result | own-page / third-party |
|---|---|---|---|---|---|
| 2 | Evaluation fee | Not confirmed: a coupon page shows $218 with a discounted $109 for 50K; billing period not found | https://www.toponefutures.com/coupon-code-pricing | paraphrase | own-page |
| 3 | Reset fee | Conflicting: $115 (homepage), also $93 and $214 on other own pages | https://www.toponefutures.com/ ; https://help.toponefutures.com/en/articles/15069348-elite-daily-v2-reset-fees | paraphrase | own-page |
| 4 | Activation fee | None | https://help.toponefutures.com/en/articles/15056075-elite-daily-v2-overview | paraphrase | own-page |
| 5 | Profit target | $3,000 (6%), closed profit only | https://help.toponefutures.com/en/articles/13904734-elite-daily-v2-profit-target-evaluation | paraphrase | own-page |
| 6 | Maximum loss | $2,000 end-of-day trailing; locks at $50,100 (evaluation and funded) | https://help.toponefutures.com/en/articles/15056446-elite-daily-v2-daily-payout-rules | "Trailing Drawdown · $1,000 · $2,000 · $2,500 · $3,500"; "Drawdown Locks At · $25,100 · $50,100 · $100,100 · $150,100" | own-page |
| 7 | Daily loss limit | $1,000 in evaluation and funded; fail-or-pause not stated for this plan | (same) | "Daily Loss Limit · $500 · $1,000 · $1,250 · $1,850" | own-page |
| 8 | Consistency | Evaluation: 40%. Funded: none | https://help.toponefutures.com/en/articles/15056075-elite-daily-v2-overview | "There is no consistency target on Elite Daily funded accounts." | own-page |
| 10 | Contracts | 3 minis (30 micros); up to 5 accounts | https://www.toponefutures.com/ | paraphrase | own-page |
| 11 | News / overnight | Funded: 2-minute high-impact news window; flat by 4:10 pm EST | https://faq.toponefutures.com/plans/elite-daily | paraphrase | own-page |
| 14 | Payouts | 90/10; a request every 24 hours if conditions are met; minimum $500; maximum $1,000 per request (50K); buffer $2,500 (minimum balance after payout $52,500); after the first payout at least 50% of each request must be new profit; live after 5 payouts | https://help.toponefutures.com/en/articles/15056446-elite-daily-v2-daily-payout-rules | "$50K · $1,000 · $2,500 · $52,500" | own-page |

### Plan: Elite (evaluation), 50K
| # | Field | Value | Source address | Wording from the search result | own-page / third-party |
|---|---|---|---|---|---|
| 2 | Evaluation fee | not found (appears monthly: a breached account "will be paused until your anniversary billing date") | https://help.toponefutures.com/en/articles/10907208-evaluation-account-reset-fee (set) | as quoted | own-page |
| 3 | Reset fee | $39 (50K), within 14 days of the breach | (same) | "a reset can only be used within 14 days of the account being breached" | own-page |
| 4 | Activation fee | $149 one-time, all sizes | https://help.toponefutures.com/en/articles/11020730-overview-of-the-elite-evaluation | paraphrase | own-page |
| 5 | Profit target | $3,000 (6%) | (same) | paraphrase | own-page |
| 6 | Maximum loss | $2,000 trailing; locks at $50,100 (trail balance $52,100) | https://help.toponefutures.com/en/articles/10907134-understanding-the-drawdown-in-elite-accounts | "$50k · $2,000 · $52,100 · $50,100" | own-page |
| 7 | Daily loss | "Daily Drawdown" 2.5% of the end-of-day balance; breach pauses trading for the day | https://help.toponefutures.com/en/articles/11020730-overview-of-the-elite-evaluation | "If this is breached, trading will pause for the day, but you can resume the following day." | own-page |
| 8 | Consistency | Evaluation: none. Funded: 25% best-day rule at payout | https://faq.toponefutures.com/plans/elite | "your single best trading day's profit cannot account for more than 25% of your total accumulated profit" | own-page |
| 9 | Minimum days / time limit | No minimum; time limit not found | (same) | paraphrase | own-page |
| 14 | Payouts | 90/10; profit target before each payout: 6% of the starting balance for the first ($3,000), 5% for the second, 4% afterwards; maximum $2,500 per request (50K) until live; minimum $500 shown for 25K; live review after 3 payouts | https://help.toponefutures.com/en/articles/12717928-elite-sim-funded-account-payout-requirements ; https://help.toponefutures.com/en/articles/10907367-maximum-payout-until-live-explained | "$50,000 · $2,500" | own-page |

### Conflicts and doubts
- Prices for Elite and Elite DAILY V2 at 50K are not confirmed; reset fees conflict between own pages.
- Elite ACCESS activation fee for 50K ($189) comes from the homepage only.
- Weekend/overnight holding: third-party pages disagree with each other; own pages say flat by 4:10 pm ET.
- Third-party summary gives evaluation contract limits "as of April 2026" of 3 minis at 50K (matches own pages).
- Not researched: Instant Sim Funded (20% consistency), Ignite (15% consistency per third-party), Elite ACCESS Static.
- Claims (marketing): homepage "Average Payout for Elite Access account: $1,515", "Average Payout for Instant Funding account: $2,714" (`https://www.toponefutures.com/`); no period or sample size; no pass rate found.

### Hosts seen
`www.toponefutures.com`, `toponefutures.com`, `help.toponefutures.com`, `faq.toponefutures.com`, `competition.toponefutures.com`
