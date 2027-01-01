# Crypto signal search: plan, written before any price was downloaded (2026-12-31)

Question: does any simple long-or-cash rule on crypto beat buying and holding the same coin after realistic retail costs?

Status when this was written: no crypto price has been seen in this session. Every exchange host was refused by the
session's network settings, so this plan, the engine and all test code were written blind and checked on made-up
(synthetic) prices only.

## 1. The three-way split (set here, before the first run)

| Part | Dates (UTC days) | Use |
|---|---|---|
| DISCOVER | first bar to 2020-12-31 | all choosing of ideas and settings |
| CONFIRM | 2021-01-01 to 2023-12-31 | one pass, same settings, same sign required |
| LOCKED | 2024-01-01 onward | never downloaded, never loaded, never looked up. Opened once, by the coordinator |

Enforcement: `fetch.js` asks every source for bars ending 2023-12-31 23:59:59 UTC and drops anything later before writing.
`cq.js` throws an error if a file on disk holds a bar dated 2024-01-01 or later. Only `run_locked.sh`, given a date range
that reaches into 2024, switches this off, and I will only ever run it on dates up to 2023-12-31.
No US stock, ETF, index or futures price is loaded at all in this topic.
Honest limit: I know in broad terms that crypto rose again after 2023. That knowledge cannot be removed; it is not used to pick anything.

## 2. Data

Sources (public market-data endpoints, no key, no login). Which ones actually answered is recorded in `RESULTS.md`.
1. Primary panel: Bitfinex USD pairs, daily candles, plus 1-hour candles for the same coins (`api-pub.bitfinex.com`).
   Chosen because it has the longest history for many coins on one venue (BTC from 2013).
2. Second venue for replication of the final table only: Binance USDT pairs, daily (`data-api.binance.vision`), from 2017-08.
3. BTC long history: Bitstamp BTC/USD daily from 2011 (`www.bitstamp.net`), BTC only.
4. Fallback if Bitfinex does not answer: Coinbase Exchange USD pairs (`api.exchange.coinbase.com`), then Binance as primary.
   If the fallback is used the universe rule below is applied to that venue and the change is appended here with a date.

Universe rule (mechanical, fixed now). Candidates are coins that were large in 2017-2018, listed from my memory of the
early-2018 leaderboard, NOT coins that are large today:
BTC ETH XRP BCH LTC EOS XLM ADA TRX IOTA NEO DASH XMR ETC ZEC XEM QTUM OMG BTG LSK VET XTZ ZRX BAT.
A candidate enters the panel if its first daily bar on the primary venue is on or before 2018-06-30 and it has at least
900 real daily bars up to 2020-12-31. Performance is never used to include or drop a coin. Coins that later collapsed stay in.
What this does not fix: a coin the venue removed completely cannot be downloaded, and the candidate list itself comes
from memory. So the panel is still "survivors"; raw basket returns are never reported as something a person could have earned.
Every rule is measured against holding the same coins over the same days.

Calendar: every UTC day, 7 days a week. A day with no trade on the venue is filled flat from the last close and marked as not real
(no signal can fire on it). A coin is scored from 365 days after its first bar, so every setting uses the same days.
Hourly candles are used for three things only: a shifted daily close (08:00 and 16:00 UTC), a one-hour-late fill, and the hourly BTC-leads test.

## 3. Engine (own code, `cq.js`)

- A rule gives each coin a wanted weight between 0 and 1 using data up to the close of day t. It is traded at the open of day t+1
  (in a 24-hour market that is the same moment as the close of t). Long or cash only, no borrowing, no shorting.
- Cost per side: 0.50% of the amount traded (base). Stress: 0.25% and 1.00%. Cash earns nothing (this slightly penalises the rule, not holding).
- Holding = weight 1 always, no cost.
- Year = 365 days. Sharpe = mean daily return / standard deviation x sqrt(365).
- Headline test: regress the rule's daily return on holding's daily return over the same days; alpha per year and its t-value
  (Newey-West, 10 lags). For a panel, rule and holding are each averaged across the coins alive that day first
  (ONE NUMBER PER DAY), then regressed.
- Equal-volatility comparison: holding scaled down to the rule's volatility (a fixed coin/cash mix); report both yearly returns and both worst drops.
- Event tests (dips, weekdays, BTC leads, washout, miner): a position's daily return minus that coin's own normal return of the
  same kind in the same period (entry day open-to-close against normal open-to-close, later days close-to-close against normal
  close-to-close), averaged across coins per day, then a t-test on the days.
- Luck check: the same code with the signal slid in time (circular, inside each coin's own life) by
  211, 389, 577, 743, 919, 1103, 1297, 1481, 1663 and 1847 days. Reported as "how many settings clear the bar" real against slid.
- Peek test: every reported signal is rebuilt on prices cut short at 8 dates and compared with the full build. Mismatches must be 0.

## 4. Ideas and settings (102 hand-written tests, fixed now)

Trend, long when the condition holds, else cash (26):
- T1 close above its n-day average: n = 20, 35, 50, 70, 100, 140, 200, 280 (core: 50, 100, 200).
- T2 breakout: buy when the close is the highest close of n days, sell when it is the lowest close of n/2 days: n = 10, 14, 20, 28, 40, 50, 70, 100, 140 (core: 20, 50, 100).
- T3 momentum: long when the close is above the close m days ago: m = 20, 30, 45, 60, 90, 135, 180, 270, 365 (core: 30, 90, 180, 365).

Sizing by volatility (7):
- V1 always invested, weight = min(1, target / realised volatility), target = 40%, 60%, 80% a year, volatility from the last 20 or 60 days,
  changed only when the wanted weight moves by more than 0.10.
- V2 T1 with n = 100, sized by V1 (60%, 20 days).

Dips (30): trigger at the close, long for the next k days (k = 1, 3, 7), with no filter and with "close above the 100-day average":
- D1 close in the bottom 20% of the day's range.
- D2 RSI(2) below 10.
- D3 three lower closes in a row.
- D4 7-day return in the bottom 10% of its own last 365 values.
- D5 one-day fall bigger than 2 standard deviations (30-day).
Each is measured as an event and also traded as long-or-cash with costs.

Calendar (9):
- C1 each of the 7 weekdays (UTC close to close) against the other six.
- C2 traded: hold only Saturday and Sunday; hold only Monday to Friday.

BTC leading smaller coins (18), measured on the panel without BTC:
- L1 BTC's 1-day return in the top or bottom 20% of its last 365 days, then the other coins' next 1 and 3 days (4).
- L2 BTC's 7-day return top or bottom 20%, then the other coins' next 3 and 7 days (4).
- L3 catch-up: BTC up strongly (L1 top) and the coin's 1-day return minus BTC's in the coin's own bottom 20%; next 1 and 3 days (2).
- L4 traded: hold a coin only while BTC is above BTC's n-day average, n = 50, 100, 200; and only while both BTC and the coin are above their 100-day averages (4).
- L5 hourly: BTC's 1-hour return above +2 or below -2 standard deviations (last 720 hours), then the other coins' next 1 and 4 hours (4).

Washout (12): the share of alive coins (at least 8 alive) closing in the bottom 20% of their day's range is 70% or more.
- next 1, 3, 7 days for BTC and for the panel (6); neighbours at 3 days for the panel: share 60% and 80%, range cut 15% and 25% (4);
  the mirror "melt-up" (70% close in the top 20%) at 3 days for BTC and the panel (2). The 3-day versions are also traded with costs.

## 5. Machine search (`miner.js`, in the style of the shared `miner.js`)

About 23 own measurements per coin (close position in the range, 1/3/7/14/30-day returns scaled by volatility, 90/250-day momentum,
distance from 10/50/200-day averages, RSI(2), range, volume, streak, position in 20/250-day range, volatility, volatility burst,
up-volume share, 7/30-day return against BTC, close position against the group) and about 13 market-wide ones (BTC's 1/7/30-day return,
BTC against its 200-day average, BTC close position, BTC volume, BTC volatility, share of coins above their 10- and 200-day averages,
spread of returns across coins, ETH/BTC 30-day change, other-coins/BTC 30-day change, average close position), each turned into
"unusually low / high" (bottom or top 20% of its own last 250 days), plus flags (washout, melt-up, Saturday, Sunday, Monday, Friday,
month start, month end). Every single condition and every pair, held 1, 3, 7 and 14 days: roughly 13,000 ideas, run 11 times
(1 real + 10 slid in time).
- Stage A DISCOVER: |t| at least 4 and at least 100 days in a position.
- Stage B CONFIRM: same sign, |t| at least 2.5, at least 60 days.
- Soft bar, reported next to it: 3 in A and 2 in B.
If the real count is not clearly above the slid counts, nothing was found.

## 6. Pass marks (fixed now)

About a hundred hand-written tests, so the bar is |t| of 3.5 in DISCOVER (the rulebook's figure for "about a hundred").
- PASS, traded rule: panel alpha against holding the same coins, after 0.5% a side, positive with t at least 3.5 in DISCOVER and
  positive with t at least 2 in CONFIRM; AND all of: still positive at 1.0% a side in both periods; positive in DISCOVER without 2017 and
  in CONFIRM without 2021; neighbour settings on both sides have the same sign; one day late has the same sign; the 08:00 and 16:00 UTC
  closes have the same sign; makes more per year than holding scaled to the same volatility in both periods; BTC alone and ETH alone
  have the same sign in both periods; luck check clearly below the real count; peek test 0 mismatches.
- PASS, event (timing advice): |t| at least 3.5 in DISCOVER, same sign and |t| at least 2 in CONFIRM, survives the same year-removal,
  shifted-close and luck checks. It is called tradable only if its traded form also has positive alpha after 0.5% a side in both periods.
- WEAK: same sign in both periods and positive after-cost alpha in both, but below a t bar or failing one named robustness check.
- FAIL: everything else.

Freezing: at most 3 rules, at most one per family, ranked by DISCOVER t plus CONFIRM t among PASS, then WEAK. A WEAK rule is frozen only
with the label "not proven". If nothing reaches WEAK, nothing is recommended, and `run_locked.sh` runs the pre-named reference rule
T1 n = 100 on BTC and ETH purely so the locked years give one comparable number.
The CONFIRM years are used to rank what is frozen, so only the LOCKED years are a clean test of the frozen rules.

## 7. Traps this plan is built around

- Survivors: see the universe rule; results are always relative to holding the same coins.
- Manias: every table shows DISCOVER without 2017 and CONFIRM without 2021 (and, for the Bitstamp BTC series, without 2013).
- Arbitrary close: core tests are repeated with the day ending at 08:00 and 16:00 UTC, built from hourly candles.
- Equal volatility: holding is scaled to the rule's volatility before "better" is claimed.
- Costs: 0.5% a side base; nothing is called a winner on the 0.25% figure.

## 8. Counting

Hand-written: 102 settings. Machine search: about 13,000 ideas x 11 runs. Reruns of the same settings at other costs, delays, closes,
years and venues are robustness checks, not new ideas. Every evaluated setting is written to `results/trials.tsv` by the code.
Any idea added later is appended below with a date before it is run.

## 9. Appended notes

**2026-12-31, note 1: network.** The owner approved a new environment allowing four public market-data hosts. All four answered.
Primary = Bitfinex as planned; no fallback was needed. 19 of the 24 candidates pass the universe rule
(ADA, VET, XTZ listed too late; XEM, LSK not served).

**2026-12-31, note 2: two defects found on the first full run, fixed before any result was used.**
The first run of `run_all.sh` on real data failed the self-test line "always-in at zero cost equals holding" and printed
impossible trend figures (alpha above +200% a year with t near 1). Cause, nothing to do with any rule:
1. Engine bug. The day's return was computed as (old position x move to the fill) + (new position x move from the fill), added,
   not compounded. With made-up prices the open always equals the previous close, so the self-test could not see it.
   Fixed: the two legs are compounded. The self-test now runs on the real data, where opens differ from previous closes.
2. Data splice. Bitfinex renamed the Bitcoin Cash ticker twice. My fetcher let the new ticker take over from its first bar, and
   the first bar of the second ticker is a bogus print (open and high of 100000 on 2018-11-13). Fixed: the new ticker takes over
   the day after the old ticker's last bar. BCH files were deleted and downloaded again (same end date, 2023-12-31).
No idea, setting or pass mark was changed. Every number from the first run was discarded; `results/` holds only the rerun.
What I saw of the invalid run: the trend and volatility tables. Nothing was chosen from them.

**2027-01-01, note 3: how the WEAK mark and the freezing rule are applied (written before `robust.js` was run).**
First full results: 0 of 102 hand-written tests clear the t bars; the machine search is not above luck. So the only open
question is which rules, if any, are WEAK and get frozen as "not proven". Section 6 says WEAK = "same sign in both periods and
positive after-cost alpha in both, but below a t bar or failing one named robustness check". Applied mechanically by `robust.js`:
- Prerequisite: panel alpha after 0.5% a side positive in DISCOVER and in CONFIRM (for an event: its traded form).
- Eight named checks, each pass/fail on sign only: (a) positive at 1.0% a side in both periods; (b) positive in DISCOVER without 2017;
  (c) positive in CONFIRM without 2021; (d) the neighbour settings on both sides positive in both periods (for an event: the other
  holding periods); (e) one day late positive in both; (f) 08:00 and 16:00 UTC closes positive in both; (g) beats holding at
  equal volatility in both; (h) BTC alone and ETH alone positive in both (for the BTC-filter rules, which hold no BTC: ETH alone).
- WEAK = prerequisite met and at most ONE of the eight checks failed. Two or more failed = FAIL, whatever the t-values.
- Freeze: among WEAK rules, the highest DISCOVER t + CONFIRM t of the traded form, at most one per family (trend T, sizing V,
  dips D, calendar C, BTC leading L, washout W), at most 3 in total.
These are reruns of planned settings on other closes, costs and coins: robustness checks, not new ideas.
I had already seen the first-run tables when writing this note, so this is a stricter reading of a rule fixed earlier, not a blind one.
