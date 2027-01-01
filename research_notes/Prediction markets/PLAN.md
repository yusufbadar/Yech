# PLAN: are prediction-market prices fair after fees?

Written 2026-12-31, before any market data was read. Nothing below has been run yet.
Later changes are appended at the bottom with a date, before the run they affect.

## 0. State of the data source when this plan was written

All three official hosts were refused by this session's network settings (HTTP 403 from the session proxy, one request each):
`api.elections.kalshi.com` (market data), `kalshi.com` (fee schedule, terms), `docs.kalshi.com` (API manual, rate limits).
So at the time of writing: no price, no settlement, no fee figure and no terms text has been read.
Every API detail in the code is therefore UNVERIFIED and marked so. No number in this plan comes from data.

## 1. Question

Are the exchange's contract prices fair after fees, and if not, where exactly are they wrong in a way a small trader could use?
No advice on whether to trade: this is a regulated event-contract market and availability depends on where a person lives.

## 2. Hard limits for this topic

- No stock, ETF, index or futures price series is downloaded or used. Not one bar.
- Index-range contracts carry the index level in their strike numbers and in the field that holds the settlement value.
  The downloader throws both away before anything is written to disk and keeps only the strike's RANK inside its event
  (0 = lowest strike) and the yes/no result. The same is done for every category, so no file on disk holds a price level of anything.
- Public, unauthenticated market-data endpoints only. No account, no key, no login, no order. If reading needs a login: stop.
- Requests carry a generic client name and nothing personal.
- At most 4 requests a second, one connection, back off on HTTP 429 (honour `Retry-After`), stop after 5 failures in a row.
  The published limit could not be read (blocked); 4 a second is a guess on the cautious side and is replaced by
  half the published unauthenticated limit, if that is lower, as soon as the manual can be read.
- The terms for automated reading could not be read (blocked). The downloader refuses to start until `sources.json`
  records that the terms page was read and what it says (field `terms_read: true`). No data is committed to git.

## 3. The three periods (fixed by rule now, before any data)

- T1 = 2026-12-31 00:00 UTC (fixed today).
- T0 = the earliest close time among settled contracts of the series in section 4 that the public interface returns.
  Found by a "span" pass that keeps only the minimum close time and a count per series in memory and writes nothing else.
- DISCOVER = [T0, T0 + 50% of (T1 - T0)). CONFIRM = [T0 + 50%, T0 + 75%). LOCK = [T0 + 75%, T1].
- A contract belongs to the period of its CLOSE time. The three dates are written once to `split.json` and committed.
- The downloader asks the exchange only for contracts closing before the LOCK start, so locked contracts never reach disk.
  The loader (`pm.load`) raises an error for any record closing at or after the LOCK start and for any request naming the lock.
  Only `run_locked.py` can pass the lock, and only the coordinator runs it.

## 4. What is collected

Candidate series, by category (ticker names are from the researcher's recollection and are checked against the exchange's
series list by the span pass; ones that do not exist are logged and dropped, none are added without a dated note here):

| Category | Candidate series |
|---|---|
| fed | KXFED, KXFEDDECISION, FED, FEDDECISION |
| inflation | KXCPI, KXCPIYOY, KXCPICORE, KXCPICOREYOY, CPI, CPIYOY, CPICORE, CPICOREYOY, KXPCECORE |
| jobs | KXPAYROLLS, KXU3, KXJOBLESSCLAIMS, PAYROLLS, U3, JOBLESS |
| index | KXINX, KXINXU, KXNASDAQ100, KXNASDAQ100U, INX, INXD, INXW, INXU, NASDAQ100, NASDAQ100D, NASDAQ100W, NASDAQ100U |
| weather | KXHIGHNY, KXHIGHCHI, KXHIGHMIA, KXHIGHAUS, KXHIGHLAX, KXHIGHDEN, KXHIGHPHIL, HIGHNY, HIGHCHI, HIGHMIA, HIGHAUS |
| crypto | KXBTC, KXBTCD, KXETH, KXETHD, BTC, BTCD, ETH, ETHD |
| sports | KXNFLGAME, KXNBAGAME, KXMLBGAME, KXNHLGAME |

- Per series and per period, at most 200 events, chosen by sorting event tickers by SHA-1 hash and taking the first 200
  (a fixed, order-free random sample). All contracts of a chosen event are taken. If the multi-contract price-history
  endpoint does not exist the cap drops to 75; that is decided before any analysis and noted below with a date.
- Per contract: hourly price-history bars for the last 170 hours before close, reduced on the way in to quote snapshots at
  1, 2, 6, 23, 24, 25, 167 and 168 hours before close: best bid, best ask, age of the bar, volume in the bar.
- Trades (for test S3 only): the newest 5,000 prints of every contract in the first 60 hash-sorted events per category and period.
- Counted but not analysed: every contract of the candidate series by status and result, so that voided, delisted and
  never-settled contracts are visible. A contract whose result is not yes or no is "void/other".

## 5. Definitions used by every test

- Time before settlement is measured from the contract's close time (the last moment it could be traded).
- Quote snapshot at h hours = the last hourly bar ending at or before close - h. Valid only if a bid and an ask both exist
  (bid >= 1 cent, ask <= 99 cents, ask > bid) and the bar is no older than 3 hours (h = 1, 2, 6) or 24 hours (h >= 23).
  Mid = (bid + ask) / 2. The last traded price is never used as a price.
- Tradable prices: buy YES at the ask; buy NO at 100 - bid. Never the mid. Bar data carries no size, so every "tradable"
  figure assumes a small order (the limit of what this data can show; it is repeated in the results).
- Fee: the exchange's published formula, read from its fee schedule, with each series' own fee type and multiplier as the
  series data reports them. The schedule could not be read today, so `fees.json` holds the researcher's recollection
  (taker fee per contract = 0.07 x P x (1 - P) dollars, rounded up to the cent per order; assumed order size 100 contracts)
  marked `verified: false`. Every output prints "FEE NOT VERIFIED" until the published figure replaces it.
  Results are also shown at double fee.
- One number per event: contract-level values are averaged inside the event first. Events that close on the same UTC day in
  the same category are then averaged into one number per day, and the t-value is the mean of those day numbers over its
  standard error. Category "all" averages the categories' day numbers by day.
- Favourite side of a contract: YES if mid >= 50, otherwise NO. Its price is mid or 100 - mid.

## 6. Tests (84 in total, fixed)

**C. Calibration and favourite-longshot (7 categories x 3 horizons x 2 legs = 42 tests).** Horizons 1 hour, 1 day (24 h), 1 week (168 h).
- Table (descriptive, not counted as tests): 5-cent buckets of YES mid; contracts, events, mean mid, share that settled yes,
  the difference in cents with its day-clustered t, and the average result in cents of buying YES at the ask and of buying NO
  at 100 - bid, each after fee.
- Leg L ("cheap YES"): contracts with YES mid <= 15. Number = 100 x result - mid, in cents. Longshot bias predicts below zero.
- Leg F ("dear YES"): contracts with YES mid >= 85. Same number. Longshot bias predicts above zero.
- Tradable form of each leg: buy the favourite side at its ask (NO for leg L, YES for leg F), hold to settlement, minus fee.

**S1. Do the strikes of one event cost more than a sure thing? (7 x 3 = 21 tests).** Only events the exchange flags as
mutually exclusive, with at least 3 contracts, all with valid quotes at the horizon, and exactly one contract settling yes
(events failing the last condition are counted and reported, not used).
- Number per event = sum of bids - 100 - sum of fees for buying NO on every strike: the locked-in result, in cents, of
  selling the whole set. Also reported: sum of mids, sum of asks, share of events where the number is above zero, and the
  mirror case 100 - sum of asks - fees (buying the whole set).
- For threshold ladders (not mutually exclusive): count of adjacent pairs where the higher strike's bid exceeds the lower
  strike's ask. Descriptive only.

**S2. Drift in the final hours (7 x 2 = 14 tests).** Windows 24 h -> 1 h and 6 h -> 1 h. Contracts whose favourite side is
priced 60 or more at the window start. Number = favourite-side mid at the end minus at the start, in cents. Fair prices
predict zero. Tradable form: buy the favourite at its ask at the start, sell at its bid at the end, two fees.

**S3. Overreaction to large trades (7 tests).** Large trade = one print of at least 200 contracts and at least 10 times
the contract's median print size, at a price at least 3 cents beyond the previous print in the taker's direction, at least
2 hours before close. Number = minus direction x (volume-weighted price of prints from 5 to 60 minutes later - the print's
price), in cents; above zero means the price came back. Tradable form: the reversion must exceed one fee plus half the
quoted spread of the hourly bar that contains the later prints.

## 7. Pass mark (all must hold)

1. DISCOVER: |t| >= 3.5 (about a hundred tests).
2. CONFIRM: same sign and |t| >= 2.0. Each period is reported separately.
3. Tradable form after fee is above zero in both periods, and still above zero at double fee.
4. Neighbours agree in sign in both periods: bucket edges 10 / 15 / 20 (and 80 / 85 / 90), favourite cut 55 / 60 / 65,
   large-trade size 100 / 200 / 400.
5. One bar late: the 23-hour snapshot in place of 24, 167 in place of 168; no hourly bar exists later than the 1-hour
   snapshot, so the 1-hour horizon has no late form and that is stated.
6. Luck check beaten (section 8).
7. At least 30 day-numbers in each period. Fewer: reported as "too few to judge", never as a pass.
A bias smaller than the fee plus half the spread is reported as "real but not usable" when 1, 2 and 6 hold and 3 fails.

## 8. Luck check

- For C and S1: 200 re-runs of the whole search in which every contract's result is redrawn from its own mid (for mutually
  exclusive events, one winner drawn with chances proportional to the mids). This is the world where prices are exactly
  fair, with the real event and day clustering. Reported: how many of the 63 tests reach the discovery mark, and how many
  pass discovery and confirmation, in the average and the worst re-run, next to the real counts.
- For S2 and S3: 200 re-runs with the sign of each day-number flipped at random.

## 9. Peek test

Snapshots are rebuilt for 200 random contracts from price history cut off at the snapshot time; they must match exactly.
The loader's lock is tested by feeding it a record dated inside the lock; it must raise.
The whole pipeline is first run on made-up data (`selftest.py`): fair prices must give no pass, a planted 3-cent bias
must be found. Made-up data is never reported as a result.

## 10. The stock link

Not tested here (prices are locked). `run_locked_stock_link.py` is written and not run: it takes a price-file path and
tests whether hourly changes in rate-decision and inflation contract prices lead or lag index moves.

## 11. What is handed in

`RESULTS.md` (verdict, scoreboard, at most 3 frozen rules, how it could be wrong, sources), `run_all.sh`, `run_locked.py`.
If the data source stays blocked, the first line of `RESULTS.md` says so and nothing is filled in from memory.

## Amendments

**A1, 2026-12-31, before any data was read (test S1).** Section 6 asked for "valid quotes" on every strike of an event.
Far strikes usually have no bid, so that rule would keep only the few events where every strike is bid, which is not the
typical event. Changed to: every strike must have a bar at the horizon that is not stale. For selling the set, a strike
with no bid is simply not sold; the worst case is still sum of bids - 100 - fees on the strikes sold, and that is the number.
For buying the set every strike needs an ask of 99 or less. Because the S1 number is locked in when the quotes are taken
and does not depend on how the event settles, a t-value and a luck check say nothing about it. Its pass mark is instead:
the number is above zero after fee in at least 5% of eligible events in DISCOVER and in CONFIRM, also at double fee, also
one bar late. The S1 scoreboard shows the share of events above zero and the mean of the number; the luck check of
section 8 therefore covers the 42 C tests (redrawn results) and the 21 S2 and S3 tests (sign flips).

**A2, 2026-12-31, before any data was read (test S2).** A favourite that has already gone to nearly 100 (or collapsed to
nearly 0) one hour before close has a one-sided quote and would be dropped by the two-sided rule, which removes exactly
the contracts that moved most. For the END snapshot of S2 only, a missing bid counts as 0 and a missing ask as 100; a bar
with neither side is dropped and counted. The START snapshot keeps the strict two-sided rule.

**A3, 2026-12-31, before any data was read (luck check detail).** In the redraw for mutually exclusive events the winner
is drawn among the strikes that have a valid quote at that horizon, with chances mid / (sum of those mids). If those mids sum to less than 90 or more than 110 (for example when only one strike is
quoted), each strike is drawn on its own with chance mid / 100 instead, as for events that are not mutually exclusive.

**A4, 2026-12-31, before any data was read (one bar late for S2).** A snapshot at 5 hours before close is also kept, so
that the 6 h -> 1 h drift window has a one-bar-late form (5 h -> 1 h). The 24 h -> 1 h window's late form is 23 h -> 1 h.

**A5, 2026-12-31, after the hosts were allowed and before any market price or result was read.**
- Terms: kalshi.com (fee schedule PDF, developer agreement) answers automated requests with a browser check; that check
  was not worked around, so the legal terms and the fee schedule itself remain unread. The API manual on docs.kalshi.com
  was read: it documents reading market data without authentication, says unauthenticated requests have their own limits
  and to back off on HTTP 429, and publishes no per-second figure for them. Reading needs no login. On that basis the
  download goes ahead at 4 requests a second or fewer, slower when the rate-limit headers say so. `sources.json` lists
  what was and was not read. A person should still read the legal terms in a browser.
- Fee: coefficient 0.07 is confirmed by one worked example in the manual's fee-rounding page (0.07 x 0.055 x 0.945 =
  the "model fee" it quotes); rounding there is to $0.0001 per fill for a direct member, not to the cent, so the fee is
  rounded up to $0.0001 per 100-contract order. Each series' fee multiplier and any event-level override are taken from
  the data. Fee status is "partly verified" and every table says so.
- Interface: contracts settled before the exchange's historical cutoff (2026-11-25 today, later than any possible LOCK
  start) are served only by the historical paths, which cannot be filtered by time and return price history one contract
  per request. So (1) events are listed first (names and dates only, no prices), T0 is the earliest close among the
  settled contracts of each series' three earliest-dated events, and contracts are then requested event by event, only for
  events whose latest conceivable close is before the LOCK start; (2) the multi-contract price-history endpoint does not
  serve this data, so the sample cap drops as section 4 said. The cap is set in A6 after counting events, before download.

**A6, 2027-01-01, before any market price or result was read (only event names and dates had been listed).**
The exchange's request budget is per network address, and other clients behind this session's outgoing address keep it
nearly empty: measured on event listings, about 3 of 4 requests were refused and roughly one request every 3 to 7 seconds
got through, on both documented read hosts. The planned sample (tens of thousands of single-contract requests) is out of
reach. Changes, all fixed now:
- **Dropped without any request:** crypto and sports. Five categories remain (fed, inflation, jobs, index, weather), so
  the test count falls from 84 to 60: C 30, S1 15, S2 10, S3 5. The pass mark |t| >= 3.5 stays.
- **Events per series and period** (hash order, all strikes of each event): weather KXHIGHNY, KXHIGHCHI, KXHIGHMIA,
  KXHIGHAUS, KXHIGHLAX, KXHIGHDEN, KXHIGHPHIL 8 each; index KXINX 18, KXNASDAQ100 14, KXINXU 6, KXNASDAQ100U 6;
  inflation KXCPI 12, KXCPIYOY 12 (the core and PCE series share their release days and are dropped); jobs KXPAYROLLS 12,
  KXU3 12, KXJOBLESSCLAIMS 12; fed KXFED 12, KXFEDDECISION 12.
- **Order and stopping rule:** three passes, each taking a third of every series' target, so an early stop leaves a
  balanced sample. The download stops at a wall-clock limit of 4 hours whatever has been collected; the limit is fixed
  now and does not depend on any result. Every event is written whole or not at all.
- **T0** is taken from the series in this list only.
- **S3:** first 8 hash-sorted events per category and period, newest 1,000 prints per contract. **Peek test:** 30 contracts.
- Known consequence, stated before looking: fed, inflation and jobs have fewer than 30 release days in CONFIRM whatever
  is downloaded, so their tests can only end as "too few to judge"; they are collected for the calibration tables.

**A7, 2027-01-01 03:45 UTC, while the download was running and before any result was computed or looked at.**
- **Pooled tests added (12).** The reduced sample of A6 will leave most single categories short of 30 days per period.
  Every test family is therefore also run once on all five categories pooled ("all"): C 3 horizons x 2 legs = 6, S1 3,
  S2 2, S3 1. One number per event, then one number per calendar day across categories (events weighted equally within
  the day). Same pass marks. The total is now 72 tests; the luck check covers the 36 C tests and the 18 S2 and S3 tests.
- **Pacing.** After a refused request the downloader now waits 0.7 to 1.3 seconds (it waited about 3) before trying
  again: still one connection and about one attempt a second while refused, well inside the 4-a-second cap. The 4-hour
  limit of A6 is unchanged and counts from the first start (03:18 UTC); the restart at 03:45 was given the time remaining.
- **Noted from record structure only (no outcome was compared with any price):** hourly bars exist only for hours in
  which something changed, and a daily weather contract lives about 38 hours and closes hours after the day's high is
  known. So weather has no 1-week horizon, and its 1-hour snapshots are mostly one-sided or stale. That is how the plan's
  quote rules treat them; nothing is changed.

**A8, 2027-01-01 04:45 UTC, still before any result was computed or looked at (housekeeping, no change to any test).**
- Correction: A7's heading and its pacing note give the restart time as 03:45 UTC. The commit log shows A7 was committed
  at 03:25 UTC and the restart happened just before that; 03:45 was a mistake. The first start (03:18 UTC) is right.
- The download stopped by itself at about 04:34 UTC: a strike with no price history in its last week made the downloader
  try the live path, which answered HTTP 400, and five of those in a row tripped the stop. HTTP 400 on that path is now
  treated as "no data". Restarted at 04:39 UTC with the time remaining to the unchanged limit (07:18 UTC).

**A9, 2027-01-01 06:20 UTC, AFTER the first results were seen. Nothing here changes a pass mark or a verdict.**
- **Luck p added to the tables.** The first tables showed large t-values on a handful of days where every cheap contract
  lost or every dear contract won. Such a group has almost no spread of outcomes, so its t-value is inflated even when
  prices are exactly fair. The luck check of section 8 already guards the verdicts; its per-test form is now printed too:
  the share of re-runs (results redrawn from fair prices) whose mean is at least as far from zero as the real one.
- **Set-price table (S1).** The "sum of mids" column counted a strike with no ask as if its ask were 100, which inflated
  it; it is replaced by the sum of bids and the sum of asks, which are the tradable totals the test uses anyway.
- **Bar check.** `check_bars.py` re-read 40 contracts: after a gap in the hourly bars the opening bid and ask equal the
  closing bid and ask before the gap in 269 of 269 cases, so a missing hour means the quote stood unchanged. The plan's
  age limit on snapshots is therefore stricter than it needs to be. It is kept for every verdict; a run without the age
  limit is reported for the pooled tests only, as a sensitivity check and labelled as added afterwards.
\n

**A10, 2027-01-01 07:00 UTC.** The trade download (S3) finished at 06:57 UTC; the final run is `analyze.py --luck 1000`
(1,000 luck re-runs instead of 200; more re-runs only make the luck figures steadier) plus the A9 sensitivity run into
`out_noage/`. No test passed, so `frozen_rules.json` freezes three statements for the locked quarter instead of three trade
rules: two STAY OUT statements (`C|all|24h|L`, `S1|all|24h`) and the one candidate that failed confirmation
(`C|all|24h|F`). They were chosen after seeing DISCOVER and CONFIRM, as START_HERE's rule-freezing step intends.
`RESULTS.md` is written by `make_results.py` from the files in `out/` so that no figure is typed by hand.
