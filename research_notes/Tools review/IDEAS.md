# IDEAS: 128 further research questions, with the top 15 ranked

Written 2026-12-31 by the Tools review session. Nothing here has been tested. No price data was opened to write it.

**The short version.** The most valuable next work is not another search for signals. Most of the top 15 are checks on
things the project already relies on: can the search find an edge we plant ourselves, do the Pine scripts trade what the
JavaScript engine tested, what the rules earn after tax, what a panic-day fill really costs, how much the "survivors" list
inflates results. After those come company-event questions, which the repository has not touched at all. The ranked list is in section 3.

## 1. How this list was made (the superpowers method, on paper)

The task was to apply the brainstorming and planning method of `obra/superpowers` without installing it. Its steps, and what was done for each:

| Step in the skill | Where it says so | What was done here |
|---|---|---|
| Look before you ask: read the project until you can say what exists | `skills/brainstorming/SKILL.md:52-60` | Every folder in `research_notes/`, both READMEs, `START_HERE.md`, `HOW_TO_USE.md`, `reports/` and the three Pine scripts were inventoried first. Section 5 lists what was found, so duplicates can be checked. |
| Say the why, the goals, the non-goals and the anti-goals | `skills/brainstorming/SKILL.md:165-174`, `:266-274` | Section 2. |
| Lay out two or three ways of doing it, pick one, say why | `skills/brainstorming/SKILL.md:190-201` | Section 2, "Approaches". |
| Size the work; if it is really several projects, split and order them | `skills/brainstorming/SKILL.md:243-262` | Each question is sized to be one research session with its own folder and `PLAN.md`. Section 3 gives the order. |
| A plan is "the set of decisions the implementer cannot make alone"; no lines that decide nothing | `skills/writing-plans/SKILL.md:157-161` | Each row fixes the three things a session cannot safely decide for itself after seeing data: the question, the data source, and the trap to guard against. |
| Global constraints copied verbatim into the plan; a "Review Focus" list of failure modes | `skills/writing-plans/SKILL.md:70-87` | Section 4: the rulebook is the global constraint; the review focus is five ways this list itself could mislead. |
| Self-review against the spec | `skills/writing-plans/SKILL.md:163-177` | Section 6: count, duplicates and coverage, re-checkable with `verify_sources.sh`. |

One step was deliberately not followed: the skill's gate that nothing proceeds until a human approves the design
(`skills/brainstorming/SKILL.md:306-312`). This session runs unattended, so the list is offered for the owner and coordinator to approve or cut, not treated as approved.

## 2. Intent, goals, non-goals, approaches

**Why.** `START_HERE.md` says that of 125 hand-written daily ideas and 76,000 machine-made pairs only two families beat luck.
More ideas of the same kind (price and volume patterns on the same 184 markets) are therefore the least promising place to look.

**Goals.** Questions that (a) use information the repository has never used, or (b) test the project's own tools and
assumptions, and (c) could be run by one session under the existing rulebook.

**Non-goals.** Recommending any trade. Estimating any return. Repeating families already searched.

**Anti-goals** (would make the list a failure even if it has 100 rows). Rows that differ only by a setting. Rows that can
only be tested on locked years. Priors dressed up as measurements.

**Approaches considered.**

1. *More settings of what exists* (new lookbacks, new markets for the same signals). Cheap, but the miner already ran every pairing of about 50 features; rejected.
2. *A list of published anomalies from the academic literature.* Broad, but most need paid data, and quoting their published sizes from memory would break the rule against inventing numbers; used only as a source of mechanisms, with no figures quoted.
3. *Gap analysis against the inventory, grouped by the kind of information used.* **Chosen.** Start from what the repository has never looked at (company events, ownership and short-selling data, macro releases, taxes, fills, its own tooling) and write one question per distinct source of information.

**Reading the table.**

- **Data**: *free* means public with no key or login. *owner key* means free but needs an account or key, which rule 3 forbids a session to use, so the owner or coordinator would have to fetch it. *paid* means a subscription. Where availability is from general knowledge and was not checked today, it says "check first".
- **Prior** has two meanings, marked by the first letter of the question's type:
  - **E** (edge): the chance, as a judgement, that the rule passes the rulebook: same sign in both periods, above the luck check, after costs.
  - **C** (check or measurement): the chance that the answer changes a decision the owner or coordinator would otherwise make.
- Priors are judgements from the mechanism and from this project's own record. They are not estimates from data, and none rests on US prices after 2016-12-31.
- **Locked-years flag**: where the needed US data only exists after 2016, the row says so. Such a topic needs the coordinator to set a split before anyone starts, as rule 1 requires.

## 3. Top 15 by expected value

Expected value here is a judgement of three things together: the prior, how much the answer would change what the owner
does, and how cheap the test is (free data, existing engine). No number is attached because none has been measured.

| Rank | # | Question in brief | Why it ranks here | First thing to write in its `PLAN.md` |
|---|---|---|---|---|
| T1 | 1 | Can the search find an edge we plant ourselves? | Everything else rests on the search being able to see a real effect of realistic size. If it cannot, "nothing beat luck" means less than it seems. Free, uses only existing data and `miner.js`. | The sizes of planted edge, how often they fire, and the detection rate that counts as adequate. |
| T2 | 2 | Do the three Pine scripts trade what the JavaScript engine tested? | The owner trades from TradingView. A result proven in JavaScript and traded from Pine with different fills is an untested rule. | One frozen rule, one symbol, one date range before 2017; the tolerance for trade-date mismatches. |
| T3 | 15 | After tax, do the in-and-out rules still beat holding? | In-and-out rules turn long-term gains into short-term ones. `NQ futures in and out trading/swing_timing_vs_holding.md:174` says US tax "can change the after-tax ranking. Not researched here". Could reverse a verdict. Free. | The tax assumptions as inputs (rates left as parameters the owner fills in), not as advice. |
| T4 | 16 | What does a market order cost on a washout day? | The one confirmed signal fires on panic days, exactly when spreads are widest. The flat 0.03% cost may be too kind there. Free estimate from daily highs and lows. | The spread estimator, validated first on calm days against the rulebook's own cost figure. |
| T5 | 4 | How much do the "survivors" inflate the stock results? | The rulebook itself says raw returns on the stock list are inflated. Measuring the size turns a caveat into a number. | Which free or low-cost source of delisted prices; if none is reachable, stop. |
| T6 | 27 | Are "lagging stock pops, then sags" and stock washouts really earnings days? | Both known stock effects involve one-day jumps, and jumps cluster on earnings dates. If the effect lives only there, the rule and its risks are different. Free dates from SEC filings. | The earnings-date source and the exclusion window, before looking at any split result. |
| T7 | 3 | Do the Pine scripts repaint? | A signal that changes after the bar closes cannot be traded as tested. A code reading plus a bar-replay check; no data needed. | The list of `request.security` calls and intrabar conditions to audit. |
| T8 | 5 | A stop rule for live trading: after how many trades do we call a rule broken? | The README says the NQ rule is "behind holding since 2024". Without a rule written in advance, the decision to stop is made by mood. | The stopping statistic and its false-alarm rate, fixed before any live trade is counted. |
| T9 | 26 | Post-earnings drift on the large-stock list | The best-documented company-event effect, never tested here, free dates, daily data, fits a daily Pine rule. | Surprise defined from the price gap alone (no paid estimates); earnings timestamps before or after the close. |
| T10 | 17 | Real leveraged funds against the synthetic leverage in the NQ notes | The NQ notes test 1.5x to 3x built by formula. Real leveraged funds existed before 2017 and include fees and financing. The owner can buy them on Robinhood. | Which funds, from which first date; comparison at equal volatility. |
| T11 | 114 | Combining the two surviving signals, and how big to bet | Two signals that survive are worth more together if they do not lose at the same time. Sizing has never been studied here (no Kelly anywhere in the repository). | The combination rule and size rule fixed on the discovery period only. |
| T12 | 18 | Day-trade limits: what is left of 5-minute rules under the account's real limits? | A small margin account cannot day-trade freely. If the intraday search finds anything, this decides whether the owner can use it. | The account limits as inputs the owner confirms; the rule for choosing which signals to take when limited. |
| T13 | 19 | What do the brokers' public execution reports imply about real costs? | Brokers and wholesalers must publish execution-quality reports. They are free and bear directly on the cost figures in the rulebook. | Which reports, which order sizes, which symbols. |
| T14 | 44 | Daily short-sale volume as a signal | Free daily files, a different kind of information from price, long enough history before 2017. | Lag between the trading day and the file's publication time. |
| T15 | 6 | Do bars from TradingView, Yahoo and a third free source agree? | Signals such as "closed in the bottom 20% of its range" flip on small differences in the high and low. Disagreement rate is cheap to measure. | The third source (must need no key), the symbols, and what counts as a mismatch. |

## 4. Global constraints and review focus

**Global constraints.** Every question below is to be run under `research_notes/START_HERE.md` unchanged: locked years, plan first,
no keys, own folder, no data in git, no invented numbers, two periods, luck check, like with like, one number per day,
survivors, costs at single and double, neighbours, one bar late, counted tests, peek test.

**Review focus: five ways this list could mislead.**

1. *Hidden duplicates.* A question may restate, in other words, something inside the 7,762 logged trials. The inventory in section 5 was made from the idea lists and family files, not from every trial.
2. *Data that is not really free.* "Free" was judged from general knowledge for several sources and marked "check first". A session must confirm reach before planning around it.
3. *Thin samples.* Event questions (index changes, tender offers, elections) have few events. Rule "one number per day" cuts them further.
4. *The small stock list.* Stock-selection questions need hundreds of stocks without survivor bias; the present list has 83 survivors.
5. *The priors.* They are one reviewer's judgement. Treat a "medium" as "worth one session", not as a probability.

## 5. What already exists (so that none of it is repeated)

From the inventory of the repository on 2026-12-31:

- **Daily families in `Quant ideas backtest/fam/`**: mean reversion (IBS, RSI, streaks, lows, dip scores), calendar (turn of month, day of week, January, Santa, Halloween, holidays, option expiry, FOMC, month-end rebalancing, night against day), trend, rotation (canary, VAA, DAA, PAA, GEM, GTAA), cross-section (momentum, reversal, low volatility, 52-week high), volatility and credit regimes, intermarket (yields, curve, dollar, copper, gold, oil, leadership ratios, foreign indexes), portfolio mixes.
- **Hand-written ideas** N1 to N15, M1 to M5, and A01 to G06 (washouts, breadth, VIX family states, cross-asset shocks, price and volume patterns, conditioned calendar, single-stock gaps and jumps).
- **Miner**: about 50 features in every pair, 1 to 10 day holds.
- **NQ notes**: opening range, noise area, VWAP, last half hour, overnight drift, gaps, initial balance, session levels, sweeps and fair-value gaps, killzones, CPI and FOMC days, expected-move bands, dealer gamma, option walls, order-flow delta, leverage with the 200-day rule, roll and financing, contract costs, and a literature review of test methods (deflated Sharpe, PBO, SPA, bootstrap, walk-forward).
- **Gann angles**, with placebo angles.
- **Intraday signal search**: planned, on 5-minute bars.
- **Already known** (`START_HERE.md` section 4): washout bounce, lagging stock pops then sags, volatility targeting, simple trend rules.
- **Named in the rulebook as possible other-data topics**: crypto and prediction markets. Questions on those are kept apart in section 8 and are not counted in the 128.

## 6. Self-review

- 128 numbered questions, no number used twice, each with data, trap and prior. `verify_sources.sh` prints the count, the duplicate check and the spread of priors.
- Spread of priors: 93 low, 23 medium, 12 high. Of the 97 edge questions, 91 are low and 6 medium, as the project's record says they should be. All 12 "high" are checks or measurements, not edges.
- Not covered by design: anything needing a broker login, any order placement, any question answerable only on locked years.

## 7. The questions

Type: **E** edge, **C** check or measurement.

### A. Checks on our own machinery

| # | Question | Data | Main trap | Prior: reason |
|---|---|---|---|---|
| 1 | C. If we plant a small, known edge into the real daily data, does `miner.js` with its luck check find it, and at what size does it stop finding it? | free: existing data | Planting an edge that is easier to find than a real one (too regular, too frequent). Plant it with realistic noise and rarity. | high: the answer sets how much "nothing beat luck" is worth, whichever way it comes out. |
| 2 | C. For one frozen rule on one symbol, do TradingView's Strategy Tester and `yq.js` produce the same trades on the same dates? | free: TradingView chart export by the owner, existing engine | TradingView fills on the next bar's open by default and handles dividends differently; a mismatch may be settings, not a bug. | high: two independent engines rarely agree at first; each difference found is a real finding. |
| 3 | C. Do any signals in the three Pine scripts change after the bar has closed (repainting), in particular through `request.security`? | free: code reading and bar replay | Repainting only shows in live or replay mode, never in a finished backtest. | medium: the scripts read other symbols and timeframes, which is where repainting usually comes from. |
| 4 | C. How much of the stock results is survivor inflation? Rebuild a list of the largest stocks as known at each date and rerun the two stock findings. | paid, low cost, or free with gaps: delisted prices are the hard part; check first | Free sources drop delisted companies, which silently rebuilds the same bias. | high: the direction is known; the size is not, and it decides how far to trust every stock result. |
| 5 | C. What stopping rule, written in advance, tells us a live rule has stopped working, and how many trades does it need? | free: existing trade lists before 2017 | Tuning the stop rule on the same history that produced the rule. | high: without it the decision to stop the NQ rule is a judgement call. |
| 6 | C. How often do daily bars from TradingView, Yahoo and one other no-key source disagree enough to flip a signal such as the washout? | free: check first for the third source | Comparing adjusted with unadjusted prices and calling that a disagreement. | medium: range-position signals are sensitive to small differences in the day's high and low. |
| 7 | C. Do dividend and split adjustments in Yahoo's prices create false signals near ex-dividend dates (for example a fake "closed near the low")? | free: existing data plus Yahoo event dates | The adjustment changes the open, high, low and close by the same factor, so most signals should be immune; the test is whether all are. | low: likely clean, but one hour's work removes a doubt. |
| 8 | C. Is the "open" in our daily data the official opening auction price, and does it differ between ETFs and single stocks? | owner key or paid for auction prints; free partial check against a second source | Treating the first trade of the day as the price at which a market-on-open order fills. | medium: every result buys at the next open, so a biased open biases everything the same way. |
| 9 | C. How many of the most extreme days in the data are data errors (bad ticks, missed splits, spin-offs)? | free: existing data, cross-checked on a second source | Deleting real crashes as errors. | medium: mean-reversion signals feed on extreme days, where errors also live. |
| 10 | C. Does the luck check (sliding signals by hundreds of days) give the same answer as a block bootstrap of returns on the same search? | free: existing data | The slide keeps the signal's clustering but breaks its link to market regimes; the two methods test slightly different things. | medium: agreement would strengthen every past verdict; disagreement would be important. |
| 11 | C. Run deliberately meaningless signals (a random-number rule, digits of pi) through the whole pipeline. Does the share of false "winners" match what the method claims? | free: existing data | Choosing nonsense signals that accidentally correlate with the calendar. | medium: a direct test of the false-alarm rate, never done here. |
| 12 | C. Apply a false-discovery-rate procedure to the 7,762 trials already in `trials.log`. Does it pass the same two families? | free: existing log | The logged trials are not independent; many share data and differ by a setting. | medium: a second opinion on the project's main result at almost no cost. |
| 13 | C. How long a history does a rule that fires N times a year need before a t of 3.5 is reachable at all? | free: arithmetic and simulation | Assuming trades are independent when signals cluster. | high: it tells sessions in advance which ideas cannot be decided with 23 years of data. |
| 14 | C. Does averaging a rule over its neighbouring settings do better out of sample than picking the best setting? | free: existing data | Choosing the neighbourhood after seeing results. | medium: a general result in forecasting; cheap to check on the two surviving families. |

### B. Costs, fills, taxes and account limits

| # | Question | Data | Main trap | Prior: reason |
|---|---|---|---|---|
| 15 | C. After US taxes on short-term gains and the wash-sale rule, do the in-and-out rules still beat holding, and does the futures version change the answer? | free: existing trade lists, published tax rules | Tax depends on the owner's own situation; rates must stay inputs. This is arithmetic, not advice. | high: frequent trading and holding are taxed very differently, and nothing here has measured it. |
| 16 | C. On washout days, how wide is the spread? Estimate it from daily highs and lows and compare with the flat cost in the rulebook. | free: existing data | High-low spread estimators are noisy on single days; average over events and validate on calm days first. | high: panics widen spreads, and the best signal trades only in panics. |
| 17 | C. Do real leveraged index funds, before 2017, behave like the formula-built leverage used in the NQ notes? | free: Yahoo, funds that existed before 2017 | Short history for the 3x funds; compare at equal volatility. | high: fees and financing are known to exist; the open point is their size next to the edge. |
| 18 | C. Under the day-trade limits of a small margin account, how much of a 5-minute rule's result remains? | free: any intraday result, limits confirmed by the owner | Choosing which trades to keep with hindsight. | high: a binding limit must remove trades; how many is the question. |
| 19 | C. What do the public execution-quality reports of the owner's broker and its wholesalers imply for the true cost of a market order in our symbols? | free: public regulatory reports; check first | Reports average over order sizes and times; they say nothing about panic days. | medium: may confirm the cost assumption or show it is off by a multiple. |
| 20 | C. Is the Alpaca paper account's fill a fair stand-in for a real fill? | owner key: owner would log paper fills against quotes | Paper systems often fill at the quote with no queue; a good paper result proves little. | medium: needed before paper trading is used as evidence. |
| 21 | C. From TradingView alert to order at the broker, how long is the delay, and what does the "one bar late" test say that delay costs? | owner key: owner-run timing log | Measuring on a quiet day only. | medium: for daily rules probably nothing; for 5-minute rules possibly everything. |
| 22 | E. Does entering with a limit order below the open, instead of at the open, improve results after counting the trades that never fill? | free: existing data (a limit fills only if the low goes through it) | The trades that fill are the ones that kept falling. Missed winners must be counted as zero, not dropped. | low: the saving is usually paid back by the missed trades. |
| 23 | E. Do stop-loss or trailing-stop overlays improve the surviving rules or plain holding at equal risk? | free: existing data | A stop does not fill at its price when the market gaps through it; daily bars hide this unless the open is used. | low: stops cut both tails and add costs; the mean-reversion family buys weakness, which stops sell. |
| 24 | C. How often does a stop order on our stocks fill far through its price because of an overnight gap? | free: existing data | Counting only the gaps that hurt. | medium: sets how much protection a stop really gives. |
| 25 | C. For an account that receives regular deposits, does investing at once, spreading over months, or waiting for a washout day do best? | free: existing data | Comparing strategies with different average time in the market without matching risk. | medium: a practical question every saver faces; the washout version is new. |

### C. Company events

| # | Question | Data | Main trap | Prior: reason |
|---|---|---|---|---|
| 26 | E. After an earnings report that moves a large stock sharply, does the stock keep drifting the same way over the next days and weeks? | free: SEC filing dates for earnings; Yahoo prices | Reports come out before the open or after the close; one day's error in the date creates a fake edge. Survivors. | medium: the most replicated company-event effect, though weaker in large stocks. |
| 27 | C. Do the two known stock effects (washout bounce in single stocks, "lagging stock pops then sags") survive when earnings days are removed? | free: as 26 | Removing days after seeing which removal helps. | high: one-day jumps cluster on earnings dates, so the split must show something either way. |
| 28 | E. Do stocks rise in the days before a scheduled earnings report? | free: as 26 | The date must be the one known in advance, not the date it finally happened; delays are themselves bad news. | low: needs expected dates, which free sources do not record well. |
| 29 | E. On an earnings-gap day, does the first half hour continue or reverse over the rest of the day? | owner key: 5-minute bars from 2016; locked-years flag | Like with like: compare with other gap days of equal size, not with normal days. | low: heavily traded and widely watched. |
| 30 | E. When the first company in an industry reports and jumps, do its peers that have not yet reported move the same way over the next days? | free: as 26, with an industry map | Peers often move the same day; the tradable part is only what is left after the close. | low: a known effect, mostly immediate. |
| 31 | E. Is the market's return different in the weeks when most companies report? | free: as 26 | Four clusters a year: few independent observations. | low: thin sample. |
| 32 | E. Around the ex-dividend date, does a stock fall by less than the dividend, enough to matter after tax? | free: Yahoo dividend events | Tax on the dividend usually eats the gap; must be done after tax (see 15). | low: well known and largely explained by tax. |
| 33 | E. Do stocks do better in the months they are expected to pay a dividend? | free: Yahoo dividend events | Expected month must come from past payments only. | low: small effect, costs matter. |
| 34 | E. After a stock-split announcement, does the stock drift up? | free: Yahoo split events for the split date; announcement dates need SEC filings | Yahoo gives the effective date, not the announcement; the two are weeks apart. | low: few events in a list of 83 stocks. |
| 35 | E. When a stock is announced as joining a major index, does it rise into the change date and fall back after? | free with gaps: public change lists; check first | Announcement time is after the close; the first tradable price already holds most of the move. | low: heavily arbitraged; few events per year. |
| 36 | E. Do stocks near the cut-off between the two main small- and large-company indexes move predictably around the yearly June reshuffle? | paid for membership lists; free for the calendar | Guessing members with hindsight. | low: crowded trade, needs paid data. |
| 37 | E. After a company announces a share buyback, does it outperform over the following months? | free: SEC filings, text search | Announced is not executed; many programmes are never completed. | low: needs careful hand-checked dates. |
| 38 | E. After several insiders buy shares within a short time, does the stock outperform? | free: SEC insider filings | The filing date, not the trade date, is when the public knows. | low: mostly a small-company effect; our list is large companies. |
| 39 | E. Does copying the published holdings of well-known fund managers, with the reporting delay, beat holding the index? | free: SEC quarterly holdings filings | Choosing the "well-known" managers with hindsight is survivor bias in people. | low: the delay is long and the manager list is biased. |
| 40 | E. After an IPO's lock-up period ends, does the stock fall around that date? | free with gaps: IPO dates public; lock-up dates hand-collected | Small sample; needs stocks outside our list. | low: known and anticipated. |
| 41 | E. Do newly listed companies underperform in their first year, and is avoiding them a useful filter? | free: public IPO lists; check first | Needs prices for companies that later failed (survivors again). | low: a filter, not a rule to trade. |
| 42 | E. Do spun-off companies outperform in their first two years? | free with gaps: SEC filings | Few events; prices for the small ones are hard to get free. | low: thin and data-poor. |
| 43 | E. In a tender offer where holders of fewer than 100 shares are bought in full, is there a repeatable small profit for a small account? | free: SEC tender-offer filings, hand-collected | The terms change deal by deal and the offer can be cancelled; one bad deal can erase many good ones. | medium: the edge exists because it is too small for large investors, which suits this owner; events are rare. |

### D. Ownership, short selling and positioning

| # | Question | Data | Main trap | Prior: reason |
|---|---|---|---|---|
| 44 | E. Does unusually heavy short selling in a stock on one day predict its return over the next days? | free: daily short-sale volume files; check first for history before 2017 | The files appear after the close; a rule may only use them the next day. Much "short volume" is market makers, not bets. | low: free and different from price, but noisy. |
| 45 | E. Do the most heavily shorted stocks underperform, and do they squeeze upward after sharp rises? | free with gaps: twice-monthly short-interest files; long history may be paid | Published with a delay of about two weeks. | low: mostly small companies. |
| 46 | E. Do spikes in failed share deliveries predict returns? | free: SEC files | Published with a lag of weeks. | low: stale by the time it is public. |
| 47 | E. When speculators in a futures market hold an extreme position, does the market reverse over the next weeks? | free: weekly regulator reports with long history | Data is for Tuesday and published Friday; use it from Monday. "Extreme" must be defined on past data only. | low: widely followed; weekly data gives few independent extremes. |
| 48 | E. Does a small-investor sentiment survey at an extreme predict the market over the next month? | free: weekly survey history; check first | Publication day and time; overlapping monthly returns counted as independent. | low: many past tests, weak results. |
| 49 | E. Does a survey of active managers' stock exposure at an extreme predict returns? | free: weekly history; check first | Short history before 2017. | low: thin sample. |
| 50 | E. Do weekly flows into and out of stock funds predict the market in the opposite direction? | free: industry weekly statistics; check first | Flows follow returns; the test must be of flows predicting, not echoing. | low: flows mostly chase. |
| 51 | E. Does a fast rise or fall in borrowing against shares predict the market? | free: monthly statistics | Monthly and published late: a few hundred observations at most. | low: too few points. |
| 52 | E. Does the daily put-to-call volume ratio published by the options exchange, at an extreme, predict the next days? | free: exchange archive; check first | The ratio is driven by hedging as much as by fear. Related states of the VIX family are already tested here. | low: close cousin of the VIX states that failed. |
| 53 | E. Does the options exchange's "tail risk" index predict large falls? | free: exchange history | Very few large falls to predict. | low: thin sample, known weak. |
| 54 | E. Do stocks with unusually high option volume relative to share volume underperform? | free: clearing-house volume by symbol; check first | Earnings weeks lift option volume for everyone. | low: published effect is small. |
| 55 | E. Do stocks bought by members of Congress, as disclosed, outperform after the disclosure date? | free: public disclosures from 2012; locked-years flag for most of the history | Disclosure comes up to 45 days after the trade; the history before 2017 is short. | low: short sample, long delay. |

### E. Macro calendar and regimes

| # | Question | Data | Main trap | Prior: reason |
|---|---|---|---|---|
| 56 | E. Do stocks earn more on days of major scheduled releases (jobs, inflation, growth) than on other days? | free: official release calendars | The NQ notes cover CPI days from the literature; this is the daily test across all releases. Dates must be the scheduled ones. | medium: a documented premium for bearing announcement risk; FOMC days, already tested here, are its best-known case. |
| 57 | E. Is there a drift in the hours or day before the monthly jobs report, as reported for FOMC? | free: release calendar, existing daily data | One event a month, so few events against the pass mark. | low: the FOMC version is the special case; others are weaker. |
| 58 | E. Do bonds or stocks behave differently on Treasury auction days? | free: auction calendar | Auctions are frequent and overlap with everything else. | low: small effect in bonds, unclear in stocks. |
| 59 | E. Do stocks follow the four-year presidential cycle (weak mid-term year, strong third year)? | free: existing data | Five or six cycles in a 23-year history: it cannot reach the pass mark. | low: undecidable with this much data (see 13). |
| 60 | E. Do stocks that fell most during the year rebound in early January after tax-loss selling? | free: existing data | Survivors: the worst losers that later vanished are missing. | low: known, and concentrated in small companies. |
| 61 | E. Do the quarter's best-performing stocks get an extra push in the last days of the quarter as funds tidy their books? | free: existing data | Overlaps with turn-of-month, which is already tested; must be measured against it. | low: mostly explained by turn of month. |
| 62 | E. Does a rising trend in weekly jobless claims work as a "stay out" filter for stocks? | free: public economic database, first-release values | Later revisions leak the future; only first-release values may be used. | low: few recessions; one filter fitted to three or four events. |
| 63 | E. Does the level or direction of a business-survey index decide whether cyclical or defensive sectors lead? | free: check first (some survey series are now licensed) | Revised data; publication lag. | low: slow signal, few turns. |
| 64 | E. Does the inflation trend (rising or falling) change which of stocks, bonds, gold and commodities to hold? | free: public database, first-release values | Four or five inflation regimes in the sample. | low: too few regimes to test. |
| 65 | E. Does a weekly index of financial stress add anything to the credit and volatility signals already tested? | free: public database; vintages needed | The index is rebuilt with hindsight; only archived vintages are honest. | low: built from inputs already tested here. |
| 66 | E. Does a long-run valuation measure (price over ten-year earnings) help time the stock market at horizons of years? | free: public long-history dataset | Returns over ten years overlap almost completely: a century holds about ten independent observations. | low: real but untestable to our pass mark, and useless for timing within a year. |
| 67 | E. Does the change in the central bank's balance sheet predict stock returns over the next weeks? | free: public database | Almost all the variation is after 2008, one regime. | low: one episode. |

### F. Folklore, used as a control family

These are worth running mainly as a group whose expected result is "nothing". If the pipeline passes several of them, the pipeline is the finding (see 11).

| # | Question | Data | Main trap | Prior: reason |
|---|---|---|---|---|
| 68 | E. Do returns differ around the new and full moon? | free: computed dates | Many ways to define the window; fix one in advance. | low: no mechanism. |
| 69 | E. Do returns differ on the Monday after the clocks change? | free: calendar | Two events a year. | low: thin sample. |
| 70 | E. Are returns higher on sunny days in New York? | free: public weather records | Weather is known at the open; the return must be open to close. | low: no tradable mechanism. |
| 71 | E. Does the winner of a major sports final predict the year's market? | free: public records | One observation a year. | low: a joke with a famous back-fit. |
| 72 | E. Do returns differ between two autumn religious holidays ("sell on the first, buy on the second")? | free: calendar | One event a year; overlaps September seasonality. | low: thin sample. |
| 73 | E. Is Friday the 13th different from other Fridays? | free: calendar | A couple of events a year. | low: no mechanism. |
| 74 | E. Do stocks trade differently on days when the bond market is closed and stocks are open? | free: calendars | A handful of days a year. | low: thin; some mechanism through thin trading. |
| 75 | E. Do returns depend on the day's date number (for example days ending in 7)? | free: calendar | Pure noise by construction. | low: intended as a control. |

### G. Stock selection with company accounts

All of these need a list of several hundred stocks without survivor bias. The present 83-stock list cannot support them (review focus 4).

| # | Question | Data | Main trap | Prior: reason |
|---|---|---|---|---|
| 76 | C. Using the free academic library of factor portfolios, do the cross-section results in `fam/xsec.js` hold on a universe without survivor bias? | free: public academic data library, daily, long history | Those portfolios are paper returns with no costs and include tiny companies. | high: the library exists precisely to remove the bias our list has; the comparison must teach something. |
| 77 | E. Do cheap stocks (low price to book or earnings) beat expensive ones among large companies? | free: SEC structured accounts, which start only a few years before 2017; check first | Accounts must be used from the filing date, not the period end. | low: weak in large companies over that short window. |
| 78 | E. Do highly profitable companies beat unprofitable ones? | free: as 77 | Same filing-date trap. | low: short testable history. |
| 79 | E. Do companies that shrink their share count beat those that issue shares? | free: as 77 | Share counts in filings need split adjustment. | low: short history, small list. |
| 80 | E. Do companies with large non-cash earnings (accruals) underperform? | free: as 77 | Definition varies by industry. | low: effect reported as fading. |
| 81 | E. Does each year's group of highest-yielding large index members beat the index? | free: public membership history, Yahoo | The famous version was found by looking; test only the plain rule. | low: a classic that faded after publication. |
| 82 | E. Does a stock tend to do well in the same calendar month in which it did well in past years? | free: existing data | Twelve tests per stock; one number per day. Survivors. | low: published, small, costly to trade. |
| 83 | E. Do stocks that had one extreme up-day last month underperform next month? | free: existing data | Overlaps "lagging stock pops then sags", already known; must be measured net of it. | low: likely the same effect seen from another side. |

### H. Pairs and relative value

| # | Question | Data | Main trap | Prior: reason |
|---|---|---|---|---|
| 84 | E. Do pairs of close competitors that drift apart come back together? | free: existing stock data | Pairs chosen with hindsight; choose on the discovery period only, by a rule. Needs short selling. | low: crowded since the 2000s; the owner's broker limits shorting. |
| 85 | E. Do two share classes of the same company, or two funds tracking the same index, diverge enough to trade? | free: Yahoo | The gap is usually smaller than the spread. | low: arbitraged by machines. |
| 86 | E. Does a US-listed share of a foreign company open predictably after its home market has moved overnight? | free: Yahoo | The move is in the opening price already; the tradable part is after the open. | low: priced at the open. |
| 87 | E. Does the ratio of gold-mining shares to gold revert? | free: existing data | One pair, one ratio, long trends. | low: single series, regime-prone. |
| 88 | E. Do closed-end funds trading at an unusually wide discount to their assets outperform as the discount narrows? | free with gaps: fund asset values; check first | Discounts can stay wide for years; thin trading and wide spreads. | medium: a structural effect in a corner of the market large investors avoid; a small account can trade it. |
| 89 | E. Does a bond fund trading below the value of its holdings signal stress, and does the gap close? | free: issuer files of daily asset values; check first | The stated asset value is itself stale in a panic; the "discount" may be the truer price. | low: the fund is usually right and the stated value wrong. |
| 90 | E. Within an industry, do the largest companies' weekly returns lead the smaller ones'? | free: existing data with an industry map | Our list is all large companies; the effect needs small ones. | low: wrong universe. |

### I. Options-derived measures and volatility products

Several of these need option prices, which are paid. The ones marked free use published indexes.

| # | Question | Data | Main trap | Prior: reason |
|---|---|---|---|---|
| 91 | E. Does a published index of systematically selling puts on the stock index beat holding the index at equal risk? | free: exchange index history; check first | The index assumes fills at mid-price; a small account will not get them. | medium: a paid insurance premium is a real mechanism, but the cost of the rare large loss must be shown at equal risk. |
| 92 | E. Does the published covered-call index beat holding at equal risk? | free: as 91 | Same fill assumption; gives up the upside in strong years. | low: lower risk rather than extra return, like volatility targeting. |
| 93 | E. Does a published index of holding stocks with protective puts beat volatility targeting as crash insurance? | free: as 91 | Compares two insurance methods; must match the cost paid. | low: insurance costs money in both forms. |
| 94 | E. Does the slope of volatility futures make holding short-volatility funds profitable after their crashes are counted? | free: fund prices from 2009; short history before 2017 | The loss that matters happens rarely and all at once; a short sample may not contain it. | low: looks excellent until the day it loses nearly everything; cannot be judged on eight years. |
| 95 | E. Do the exchange's volatility indexes for single large stocks, at extremes, time those stocks? | free: exchange history; check first | A handful of stocks and a short history before 2017: very thin. | low: thin, and the index version already failed. |
| 96 | E. Does the options market's implied correlation between index members predict returns? | free: exchange history; check first | Short history; rebuilt methodology. | low: thin sample. |
| 97 | E. Is the move implied by options before earnings larger than the move that happens, so that selling it pays? | paid: option prices | Fill prices for options around earnings are far from mid. | low: paid data and hard fills. |
| 98 | E. Is buying a call option on a washout day better than buying the shares? | paid: option prices | Options are dearest exactly on panic days. | low: the signal fires when options cost most. |
| 99 | E. Do stocks pin to prices with heavy open option positions on expiry day? | paid: open-interest history | Display of such levels exists in `Yech_v3.pine`; nothing has tested them on stocks. | low: needs paid data; the NQ notes list the index version as untested. |

### J. Commodities, currencies and bond wrappers

| # | Question | Data | Main trap | Prior: reason |
|---|---|---|---|---|
| 100 | E. Do commodities whose near contracts cost more than far ones outperform those in the opposite state? | paid or hard to get free: individual contract months | The repository's futures series are not roll-adjusted (noted in `Quant ideas backtest/universe.js:10`); naive use gives fake jumps. | medium: carry is one of the better-supported effects in futures, but the data work is the whole job. |
| 101 | E. Do natural gas, gasoline and grains follow their well-known seasons after roll costs? | paid or hard to get free: as 100 | A fund tracking the commodity loses to roll costs what the season gives. | low: the season is in the futures curve already. |
| 102 | E. Do oil and gas prices behave differently on weekly inventory-report days? | free: report calendar, existing daily data | The move happens within minutes; daily bars see only the net. | low: intraday effect. |
| 103 | E. Does buying high-interest currencies against low-interest ones pay? | free: existing currency series, public rates | Our currency bars carry a known date-stamp problem (`fam/intermarket.js:4`); the owner's broker offers little currency trading. | low: real but not usable by this owner. |
| 104 | E. Do funds of smaller, riskier bonds lag the stock market by a day because their holdings trade rarely? | free: existing data | Credit-against-Treasury signals are already tested; this is specifically the one-day lag of the fund's own price. | low: probably inside what `volreg` covered. |
| 105 | E. Do gold or silver show a demand season tied to festival and wedding calendars abroad? | free: existing data, calendar | One event a year each. | low: thin sample. |
| 106 | E. Do real-estate funds react to interest-rate moves with a delay? | free: existing data | Lead-lag matrix already run across assets; this adds little. | low: likely already covered by the lead-lag family. |

### K. Chart-reading methods popular on TradingView

Each should be run the way the Gann test was: against made-up levels or random entries of the same frequency.

| # | Question | Data | Main trap | Prior: reason |
|---|---|---|---|---|
| 107 | E. Do Fibonacci retracement levels hold better than random levels placed the same distance away? | free: existing data | Choosing the swing high and low with hindsight; fix the swing rule first. | low: no mechanism; the Gann placebo test is the model. |
| 108 | E. Do round-number prices act as support or resistance more than neighbouring prices? | free: existing data, unadjusted prices | Adjusted prices move the round numbers; unadjusted prices are needed. | low: some evidence of clustering, little of profit. |
| 109 | E. Do breaks of automatically drawn trendlines (as displayed in `Yech_v3.pine`) predict continuation? | free: existing data | The line is redrawn as new bars arrive; only the line as it stood may be used. | low: closely related to breakout rules already tested. |
| 110 | E. Do popular indicator signals (MACD cross, Supertrend flip, cloud break, band squeeze) beat random entries of the same frequency and holding time? | free: existing data | Each has several settings; the count of tests grows fast. | low: variations of trend following, whose small edge is already known. |
| 111 | E. Does a divergence between price and an oscillator predict a turn? | free: existing data | "Divergence" needs swing points, which are only known later. | low: usually repaints. |
| 112 | E. Do algorithmically detected chart patterns (double bottoms, head and shoulders) predict returns? | free: existing data | Detection uses future bars unless written with great care; run the peek test. | low: weak in published tests. |
| 113 | C. Do alternative bar types (range bars, smoothed candles) change a rule's result, or only delay it? | free: existing data | Smoothed candles show prices that never traded; backtests on them are fictitious. | medium: likely to show that results on such bars cannot be trusted, which is useful to know. |

### L. Sizing, combining and method

| # | Question | Data | Main trap | Prior: reason |
|---|---|---|---|---|
| 114 | C. Do the two surviving signals lose at the same times, and what bet size maximises long-run growth without unacceptable drops? | free: existing data | Growth-optimal sizing assumes the edge is known exactly; with an estimated edge it over-bets. Use a fraction. | high: sizing changes outcomes more than most signal tweaks, and has never been studied here. |
| 115 | C. Estimate the washout effect market by market with pooling across markets. In which markets is it really present? | free: existing data | Picking the markets with the best raw numbers is selection; pooling is the guard against it. | medium: decides which symbols the Pine rule should run on. |
| 116 | C. Has the washout effect weakened over the discovery and confirmation periods? | free: existing data up to 2016 | Rolling windows on a rare signal are mostly noise. | medium: a fading effect should be sized smaller. |
| 117 | E. Does trading a rule only when its own recent results are above their average improve it? | free: existing data | Adds a second layer of fitting on a small number of trades. | low: usually removes the recovery along with the slump. |
| 118 | E. Does a simple machine-learning model on the miner's 50 features beat the pair search out of sample? | free: existing data | The number of tests becomes uncountable; the luck check must wrap the whole fitting process. | low: more flexible fitting on the same weak features. |
| 119 | E. Does a second model that decides whether to take each washout signal improve it? | free: existing data | Few signals to learn from. | low: too few events. |
| 120 | E. Does a two-state regime model improve on the simple trend filter for exposure? | free: existing data | States are estimated with the whole sample unless refitted each day. | low: tends to rediscover volatility targeting. |
| 121 | C. Does grouping similar markets before sizing beat plain inverse-volatility weights? | free: existing data | Differences between weighting schemes are small against noise. | low: small expected difference. |
| 122 | C. How many of the 184 markets are effectively the same bet? | free: existing data | Correlations rise in crashes. | medium: "one number per day" matters more if the true count of independent markets is small. |

### M. Intraday questions not in the NQ notes

All need 5-minute bars. The repository's planned source needs a key and starts in 2016: locked-years flag on every row.

| # | Question | Data | Main trap | Prior: reason |
|---|---|---|---|---|
| 123 | E. Does a stock's return in a given half hour tend to repeat in the same half hour on following days? | owner key | Bid-ask bounce at the open and close imitates the effect. | low: published, small, cost-bound. |
| 124 | E. Is the midday lull a better time for mean-reversion entries than the first and last hours? | owner key | Spreads are also widest relative to movement at midday. | low: lower volatility cuts both edge and cost. |
| 125 | E. After a trading halt, does a stock continue in the direction of its reopening? | free halt lists, owner key for bars | Reopening prices are auction prices a small order may not get. | low: fast and thin. |
| 126 | E. Does the previous day's most-traded price level act as support the next day more than a level the same distance away? | owner key | Same design as the option-wall question the NQ notes leave open: must be distance-matched. | low: no clear mechanism. |
| 127 | E. Do online attention measures (search interest, page views) for a stock predict its next week? | free: public tools; history before 2017 is short for page views | Search-interest data is resampled each time it is downloaded, so the result cannot be rerun exactly. | low: fails the rerun rule by construction. |
| 128 | E. Do counts of mentions on social forums predict returns? | free with gaps; locked-years flag | Almost all the history is after 2016. | low: cannot be tested under the present split. |

## 8. Extra: crypto and prediction markets (not counted in the 128)

`START_HERE.md` names these as possible topics with their own split. They are listed in case no session has them. Each needs
its own three-way split in `PLAN.md` with the newest quarter locked.

| Ref | Question | Data | Main trap | Prior: reason |
|---|---|---|---|---|
| X1 | E. Are weekend returns or volatility in the largest coins different from weekdays? | free: exchange archives | The exchange and the time zone define the "day". | low: no persistent mechanism. |
| X2 | E. When the funding rate on perpetual contracts is extreme, does the price reverse? | free: exchange archives | Funding history is short and regime-bound. | medium: a direct measure of crowded leverage with a clear mechanism. |
| X3 | E. Is holding the coin and selling the future (cash and carry) profitable after costs and exchange risk? | free: exchange archives | Exchange failure is the risk being paid for and does not appear in prices. | medium: a real premium for a real risk. |
| X4 | E. Does the largest coin lead the others by hours? | free: exchange archives | Non-synchronous prints across exchanges. | low: arbitraged by machines. |
| X5 | E. Does growth in stablecoin supply predict returns? | free: public dashboards; check first | Supply responds to price as well as leading it. | low: likely an echo. |
| X6 | E. Do coins jump and then fade after a listing announcement on a large exchange? | free: announcement archives | The jump happens in seconds. | low: not capturable by hand. |
| X7 | E. Do gaps in the regulated bitcoin future over the weekend get filled? | free: existing futures data | A gap in a market that never closes elsewhere is not a gap. | low: folklore. |
| X8 | C. Are prediction-market prices well calibrated (do events priced at 70% happen about 70% of the time)? | free: public market archives | Thin markets; fees; resolution disputes. | medium: a well-defined measurement with public data, and the topic the rulebook already names. |
| X9 | E. Do prediction-market prices drift toward the final outcome in a predictable way near expiry? | free: as X8 | Fees and spreads exceed small drifts. | low: cost-bound. |
| X10 | E. Do prediction-market odds on central-bank decisions lead bond or stock moves? | free: as X8, existing data | Futures markets already price the same decision with far more money. | low: the larger market leads. |
