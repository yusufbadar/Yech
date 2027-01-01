**IN PROGRESS, NOTHING MEASURED YET (status at 2027-01-01 03:30 UTC).** The three hosts were allowed after this file was first written. The terms and fee pages were read as far as an automated reader is let in, the three periods are fixed (`split.json`), and a rate-limited download of a reduced sample is running (plan amendment A6). Every test below is still "not run"; this file is replaced when the download and the tests finish. If you are reading this line, they did not finish.

Earlier state, kept for the record: on 2026-12-31 the session's network settings refused `api.elections.kalshi.com`, `kalshi.com` and `docs.kalshi.com` (HTTP 403 from the session proxy). No stock, index or futures price was downloaded or used at any point.

# Prediction markets: are the prices fair after fees?

## Verdict

1. Unknown: no contract price, settlement, fee figure or terms text could be read, so there is no evidence here for or against any edge.
2. What exists is the plan (written and committed before anything else), the downloader, the tests, the lock on the newest quarter and the two coordinator scripts; they pass a self-check on made-up data only, and the downloader has never met a real response.
3. Certainty about the market: none. Nothing in this folder should be read as a finding, and nothing here is advice on whether to trade (this is a regulated event-contract market and availability depends on where a person lives).

## Scoreboard

| Idea (from `PLAN.md`) | Tests planned | Discovery t | Confirmation t | Luck-check count | After-cost result | Pass or fail |
|---|---|---|---|---|---|---|
| C. Calibration by 5-cent bucket; cheap contracts overpriced / near-certain ones underpriced, by category, 1 hour / 1 day / 1 week before close | 42 | not run | not run | not run | not run | not run (source blocked) |
| S1. Do the range contracts of one event cost more than 100 cents, by enough to beat fee and spread | 21 | not run | not run | does not apply (see plan, A1) | not run | not run (source blocked) |
| S2. Drift in the final hours (24 h to 1 h, 6 h to 1 h) | 14 | not run | not run | not run | not run | not run (source blocked) |
| S3. Overreaction to large trades, then reversion | 7 | not run | not run | not run | not run | not run (source blocked) |
| Stock link (contract prices leading or lagging index moves) | 24 | locked | locked | locked | locked | not testable here: prices are locked. Script written, not run |

Tests run on market data: 0 of 84. Counted contracts, voided or delisted markets: not counted (needs the data).

The only things that were run, both on made-up data and both saying nothing about any real market:

| Check | Command | Outcome |
|---|---|---|
| Lock refuses the newest quarter; a fair made-up world gives no pass; a planted 5-cent bias is found | `python3 selftest.py` | passed |
| Lead-lag arithmetic finds a planted 2-hour lead and nothing else | `python3 run_locked_stock_link.py --selftest` | passed |

## Frozen rules

None. No test was run, so there is nothing to freeze, and no BUY, SELL or STAY OUT signal is offered.

For the coordinator, two scripts are ready and were never run by this session:

- `python3 run_locked.py START END` (UTC dates, for example the locked quarter's first and last day). Downloads the contracts closing in
  that range into `data_locked/` and runs the rules listed in `frozen_rules.json` with the same code as the open periods. That list is
  empty today, so it reports "no rule was frozen" and writes every planned test for the range to `out_locked/locked_results.json`.
- `python3 run_locked_stock_link.py PRICES.csv [--bar-time start|end]`. Takes an hourly (or finer) index price file and tests whether
  hourly changes in rate-decision and inflation contract quotes lead or lag index moves, lags -6 to +6 hours, first half against second
  half of the range, with a slid-in-time luck check. It keeps no price level and no strike level.

A note for anyone coding this in TradingView later: these contracts are not chart symbols there, so a rule from this topic could only be
a "STAY OUT / context" note on a chart, never an order signal, until someone shows a link to a chart symbol. That link is exactly what the
second script would test.

## How it could be wrong

There is no result to attack yet. The three weakest points of the work as it stands:

1. **The downloader is unverified.** Every path, parameter and field name in `fetch.py` was written from recollection because the manual
   was unreadable. It will need a `probe` run and probably fixes before the first real request counts. In particular I do not know
   whether hourly bars exist for hours with no trade, whether old contracts sit behind a separate "historical" path, or whether the
   multi-contract price-history endpoint exists (if not, the sample drops from 200 to 75 events per series and period, as planned).
2. **The fee is a placeholder.** `fees.json` holds a recollected formula marked `verified: false`; every after-fee column prints
   "FEE NOT VERIFIED" until the published schedule replaces it. Hourly bars also carry no order size, so even a verified "after fee"
   figure will only describe a small order at the best quote, and a quote on a thin contract can be stale.
3. **The design has limits that data will not fix.** The split is by calendar time, and this market grew quickly, so DISCOVER may hold
   few events in some categories (rate decisions happen about eight times a year): several of the 84 tests may end as "too few to
   judge". Sampling events and reading only the newest 5,000 prints per contract also means rare, large mispricings can be missed.

## Sources

Nothing below could be opened from this session; these are the pages that must be read before the first download, and `fetch.py`
refuses to start until `sources.json` records that they were.

| What | Where | Status |
|---|---|---|
| Fee schedule (the published fee formula) | `https://kalshi.com/docs/kalshi-fee-schedule.pdf` | NOT READ (host blocked) |
| Terms for automated reading of market data | `https://kalshi.com/developer-agreement` and the data terms linked from the site footer | NOT READ (host blocked) |
| Interface manual and rate limits | `https://docs.kalshi.com/` (`/getting_started/rate_limits`) | NOT READ (host blocked) |
| Market data | `https://api.elections.kalshi.com/trade-api/v2` (public market-data paths) | NOT REACHED (host blocked) |

The page addresses themselves are from recollection and may have moved.

## How to finish this

1. Allow the three hosts above for the session (or run on a machine that can reach them).
2. Read the terms and the rate limits; write what they say into `sources.json` and set `terms_read` to true. If reading needs a login, stop.
3. Put the published fee formula into `fees.json` with its address and date and set `verified` to true.
4. `./run_all.sh`. It runs the self-check, a 4-request `probe` (field names only), fixes the three periods in `split.json`, downloads
   contracts closing before the LOCK start, runs the peek test and writes `out/scoreboard.md` and `out/calibration.md`.
5. Replace this file's Verdict and Scoreboard with those outputs, freeze at most 3 rules in `frozen_rules.json`, and only then hand
   `run_locked.py` to the coordinator.

## Files

`PLAN.md` (written first, amendments A1 to A4 dated before any data), `pm.py` (periods, lock, fee, loader), `fetch.py` (downloader),
`analyze.py` (all tests, luck check, tables), `selftest.py`, `run_all.sh`, `run_locked.py`, `run_locked_stock_link.py`,
`fees.json`, `sources.json`, `frozen_rules.json`. No data is in git.
