**DATA REACHED AFTER A DELAY, SAMPLE MUCH SMALLER THAN PLANNED.** The exchange's hosts were blocked when this session started (2026-12-31) and were allowed later. The exchange then refused most requests, because its request budget is per network address and other clients behind this session's address were using it up, so only 5949 contracts from 322 events could be read (the plan allowed up to 200 events per series and period). The fee schedule PDF and the legal terms sit behind a browser check on the main site and were NOT read; the fee used is confirmed only by a worked example in the API manual. No stock, index or futures price was downloaded or used.

# Prediction markets: are the prices fair after fees?

Nothing here is advice on whether to trade. This is a regulated event-contract market and whether a person may use it depends on where they live.

## Verdict

1. **Nothing usable was found.** Of 72 planned tests, 0 passed; 8 failed and 64 had too few days to judge. In this sample the quoted prices were about right: contracts quoted at 15 cents or less one day before close settled within 0.12 cents of their quote (DISCOVER) and 0.38 cents (CONFIRM), and a small order on either side of them lost money after the spread and the fee.
2. **The one lead did not hold up.** Near-certain contracts (quoted at 85 or more one day before close) won more often than priced in DISCOVER (+6.16 cents), but only +2.78 in CONFIRM (t 1.78, below the mark of 2), and results redrawn from exactly fair prices were that lopsided 8.6% of the time in DISCOVER and 34.5% in CONFIRM. The sets of range contracts did not offer a sure thing, and there was no usable drift in the final hours.
3. **How sure:** sure that this sample shows no edge a small trader could use at quoted prices; NOT sure that none exists, because the sample is small (71 and 98 days with usable quotes in the two periods for the biggest pooled test), two categories (crypto, sports) were never read, and the rate-decision, inflation and jobs categories have too few release days to judge on their own.

## What was collected

- Periods, fixed before any price was read (`split.json`): DISCOVER 2021-07-12 to 2024-04-06, CONFIRM 2024-04-06 to 2025-08-18, LOCK from 2025-08-18 (never requested; the loader refuses it).
- 5949 contracts in 322 events, every strike of each sampled event, chosen by a fixed hash order: 143 of 4102 events in the DISCOVER window of the listed series and 179 of 5736 in CONFIRM. Requests that got through: 4084; refused by the rate limit: 2612.
- Voided or unsettled contracts among the sampled events: 0. Sampled events that came back empty: 0. (The archive the old contracts are read from lists settled contracts; a market that was delisted before settling would not appear in it, so this count cannot rule such markets out.)
- A price here is always a quote: the best bid and best ask at the end of the last hourly bar before the snapshot time. Most contracts are strikes far from the action with no two-sided quote, so the usable sample is much smaller than the contract count:

| Category | Contracts D / C | Events D / C | Days D / C | Usable quotes 1 hour before close D / C | 1 day D / C | 1 week D / C |
|---|---|---|---|---|---|---|
| fed | 153 / 156 | 20 / 22 | 16 / 11 | 16 / 24 | 17 / 26 | 16 / 34 |
| inflation | 331 / 217 | 24 / 24 | 17 / 14 | 17 / 7 | 111 / 107 | 2 / 31 |
| jobs | 178 / 256 | 23 / 33 | 17 / 23 | 7 / 39 | 98 / 188 | 5 / 30 |
| index | 502 / 3646 | 44 / 44 | 44 / 39 | 126 / 157 | 111 / 145 | 0 / 0 |
| weather | 174 / 336 | 32 / 56 | 31 / 54 | 6 / 5 | 125 / 281 | 0 / 0 |
| all | 1338 / 4611 | 143 / 179 | 113 / 133 | 172 / 232 | 462 / 747 | 23 / 95 |

D = DISCOVER, C = CONFIRM. Median time a contract was open: weather 38 hours (510 contracts), index daily ranges 24 hours (1211 contracts), index hourly above/below ladders 1 hour (2937 contracts). So neither category has a 1-week snapshot, the hourly ladders add almost nothing to any snapshot, weather contracts have almost no two-sided quotes 1 hour before close, and for the index daily ranges the "1 day before close" snapshot is the quote soon after the contract opened, when spreads are at their widest.

## Scoreboard

Test count: 72, fixed in `PLAN.md` before any result (60 by category plus 12 pooled). Pass mark: |t| of 3.5 in DISCOVER, same sign and |t| of 2 in CONFIRM, at least 30 days in each, positive after fee and at double fee, neighbours and one-bar-late agree, luck check beaten.

Test names: C = calibration leg (L: YES quoted at 15 cents or less; F: YES quoted at 85 or more), by category and time before close. S2 = drift of the favourite between two times before close. S3 = price coming back after a large trade. Mean = cents per contract, one number per event, then one per day. t = day-clustered. After fee = the tradable form (buy at the ask, pay the taker fee), cents per contract; x2 = at double fee. Cost = average fee plus half the quoted spread for that leg in DISCOVER.

Luck p = for calibration legs only, the share of re-runs with results redrawn from exactly fair prices whose mean was at least as far from zero as the real one (D / C). A t-value is not trustworthy when nearly every contract in a leg ended the same way (cheap ones all losing, dear ones all winning); the luck p is.

| Test | Discover mean | t | days | Confirm mean | t | days | Luck p D / C | After fee D / C | x2 fee D / C | Cost | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|
| C\|fed\|1h\|L | -4.50 | -4.74 | 8 | -2.19 | -12.49 | 9 | 0.98 / 1.00 | 3.50 / 1.40 | 3.25 / 1.29 | 1.00 | too few to judge |
| C\|fed\|1h\|F | 3.00 | 4.29 | 7 | 2.58 | 9.52 | 6 | 1.00 / 1.00 | 2.13 / 1.94 | 1.98 / 1.80 | 0.87 | too few to judge |
| C\|fed\|24h\|L | -4.72 | -4.19 | 9 | -2.83 | -11.46 | 6 | 0.98 / 0.96 | 3.95 / 1.90 | 3.67 / 1.76 | 0.78 | too few to judge |
| C\|fed\|24h\|F | 3.21 | 3.60 | 7 | 2.47 | 9.47 | 8 | 1.00 / 1.00 | 2.53 / 1.75 | 2.35 / 1.62 | 0.68 | too few to judge |
| C\|fed\|168h\|L | -6.44 | -3.29 | 8 | 1.75 | 0.27 | 8 | 0.66 / 0.87 | 5.15 / -2.72 | 4.81 / -2.96 | 1.28 | too few to judge |
| C\|fed\|168h\|F | 4.45 | 2.06 | 5 | -4.88 | -0.49 | 10 | 1.00 / 0.70 | 3.46 / -5.84 | 3.23 / -6.13 | 0.99 | too few to judge |
| S2\|fed\|24-1h | 0.44 | 1.35 | 9 | 0.49 | 2.66 | 8 | n/a | -1.29 / -1.17 | -1.80 / -1.49 | n/a | too few to judge |
| S2\|fed\|6-1h | n/a | n/a | 0 | 0.08 | 0.38 | 3 | n/a | n/a / -1.65 | n/a / -1.97 | n/a | too few to judge |
| S3\|fed | -2.92 | -0.75 | 2 | -0.66 | -0.42 | 6 | n/a | -8.44 / -0.81 | -10.19 / -1.04 | n/a | too few to judge |
| C\|inflation\|1h\|L | -6.33 | -3.80 | 2 | -6.00 | n/a | 1 | 1.00 / 1.00 | 4.05 / 4.67 | 3.76 / 4.35 | 2.29 | too few to judge |
| C\|inflation\|1h\|F | 5.25 | 4.20 | 2 | n/a | n/a | 0 | 1.00 / n/a | 4.20 / n/a | 3.90 / n/a | 1.05 | too few to judge |
| C\|inflation\|24h\|L | -6.98 | -9.25 | 14 | -1.56 | -0.38 | 12 | 0.29 / 0.85 | 4.48 / -0.91 | 4.17 / -1.14 | 2.50 | too few to judge |
| C\|inflation\|24h\|F | 5.57 | 2.94 | 15 | 2.18 | 0.54 | 13 | 0.32 / 0.75 | 3.40 / -0.57 | 3.05 / -0.80 | 2.18 | too few to judge |
| C\|inflation\|168h\|L | n/a | n/a | 0 | -3.81 | -31.59 | 2 | n/a | n/a / 2.12 | n/a / 1.97 | n/a | too few to judge |
| C\|inflation\|168h\|F | n/a | n/a | 0 | 8.50 | 17.00 | 2 | n/a | n/a / 3.73 | n/a / 3.47 | n/a | too few to judge |
| S2\|inflation\|24-1h | 1.04 | 0.42 | 4 | 1.38 | 1.66 | 4 | n/a | -10.71 / -6.59 | -12.74 / -8.69 | n/a | too few to judge |
| S2\|inflation\|6-1h | -3.33 | -0.57 | 3 | -0.38 | -0.52 | 4 | n/a | -14.47 / -9.78 | -16.72 / -12.07 | n/a | too few to judge |
| S3\|inflation | -1.64 | -1.54 | 4 | -1.38 | -2.05 | 6 | n/a | -4.96 / -8.60 | -6.35 / -9.94 | n/a | too few to judge |
| C\|jobs\|1h\|L | 41.00 | n/a | 1 | -6.12 | -4.80 | 5 | 0.17 / 0.80 | -42.98 / 3.43 | -43.47 / 3.18 | 1.98 | too few to judge |
| C\|jobs\|1h\|F | 3.00 | n/a | 1 | -12.30 | -0.59 | 5 | 1.00 / 0.21 | 1.86 / -15.26 | 1.73 / -15.59 | 1.14 | too few to judge |
| C\|jobs\|24h\|L | 6.72 | 0.85 | 14 | 4.04 | 0.67 | 21 | 0.24 / 0.40 | -8.86 / -6.73 | -9.23 / -7.08 | 2.13 | too few to judge |
| C\|jobs\|24h\|F | 7.92 | 7.30 | 12 | 3.37 | 2.11 | 17 | 0.41 / 0.45 | 5.71 / 1.45 | 5.32 / 1.18 | 2.21 | too few to judge |
| C\|jobs\|168h\|L | n/a | n/a | 0 | -6.69 | -5.72 | 3 | n/a | n/a / 3.16 | n/a / 2.94 | n/a | too few to judge |
| C\|jobs\|168h\|F | 15.00 | n/a | 1 | -20.75 | -0.86 | 2 | 1.00 / 0.13 | 7.48 / -22.36 | 6.97 / -22.55 | 7.52 | too few to judge |
| S2\|jobs\|24-1h | -4.32 | -1.49 | 3 | -0.75 | -0.43 | 9 | n/a | -12.08 / -11.10 | -14.43 / -12.84 | n/a | too few to judge |
| S2\|jobs\|6-1h | -7.00 | n/a | 1 | -1.43 | -0.98 | 4 | n/a | -12.39 / -8.64 | -15.79 / -10.34 | n/a | too few to judge |
| S3\|jobs | 1.93 | 0.93 | 2 | 0.23 | 0.19 | 5 | n/a | -1.09 / -4.16 | -2.35 / -5.49 | n/a | too few to judge |
| C\|index\|1h\|L | 0.16 | 0.05 | 28 | 1.39 | 0.39 | 32 | 1.00 / 0.67 | -1.40 / -2.91 | -1.67 / -3.18 | 1.24 | too few to judge |
| C\|index\|1h\|F | -4.72 | -0.46 | 9 | -21.12 | -0.89 | 4 | 1.00 / 0.09 | -6.33 / -22.26 | -6.66 / -22.46 | 1.61 | too few to judge |
| C\|index\|24h\|L | 3.71 | 0.92 | 16 | -3.92 | -1.38 | 9 | 0.31 / 0.38 | -7.14 / 1.35 | -7.42 / 1.07 | 3.43 | too few to judge |
| C\|index\|24h\|F | 10.38 | 3.32 | 2 | n/a | n/a | 0 | 1.00 / n/a | 6.32 / n/a | 5.89 / n/a | 4.06 | too few to judge |
| C\|index\|168h\|L | n/a | n/a | 0 | n/a | n/a | 0 | n/a | n/a / n/a | n/a / n/a | n/a | too few to judge |
| C\|index\|168h\|F | n/a | n/a | 0 | n/a | n/a | 0 | n/a | n/a / n/a | n/a / n/a | n/a | too few to judge |
| S2\|index\|24-1h | 0.36 | 0.20 | 18 | 2.14 | 1.18 | 9 | n/a | -6.26 / -4.60 | -7.43 / -5.56 | n/a | too few to judge |
| S2\|index\|6-1h | -2.27 | -1.32 | 44 | -1.23 | -0.97 | 32 | n/a | -6.44 / -7.47 | -7.69 / -8.54 | n/a | fail |
| S3\|index | -1.47 | -0.46 | 5 | -2.96 | -1.41 | 2 | n/a | -3.23 / -10.87 | -4.09 / -11.92 | n/a | too few to judge |
| C\|weather\|1h\|L | -3.50 | n/a | 1 | -4.00 | n/a | 2 | 1.00 / 1.00 | 1.86 / 1.86 | 1.73 / 1.73 | 1.64 | too few to judge |
| C\|weather\|1h\|F | 6.00 | 2.00 | 2 | 3.33 | 4.59 | 3 | 1.00 / 1.00 | 0.93 / 2.17 | 0.86 / 2.02 | 5.07 | too few to judge |
| C\|weather\|24h\|L | 1.38 | 0.25 | 21 | -1.24 | -0.49 | 52 | 0.81 / 0.62 | -5.64 / -2.24 | -6.01 / -2.50 | 4.26 | too few to judge |
| C\|weather\|24h\|F | n/a | n/a | 0 | n/a | n/a | 0 | n/a | n/a / n/a | n/a / n/a | n/a | too few to judge |
| C\|weather\|168h\|L | n/a | n/a | 0 | n/a | n/a | 0 | n/a | n/a / n/a | n/a / n/a | n/a | too few to judge |
| C\|weather\|168h\|F | n/a | n/a | 0 | n/a | n/a | 0 | n/a | n/a / n/a | n/a / n/a | n/a | too few to judge |
| S2\|weather\|24-1h | -15.06 | -1.92 | 20 | -3.14 | -0.88 | 51 | n/a | -26.68 / -8.88 | -27.84 / -9.79 | n/a | too few to judge |
| S2\|weather\|6-1h | 1.86 | 0.19 | 10 | 5.29 | 1.30 | 26 | n/a | -9.42 / -8.12 | -9.93 / -8.56 | n/a | too few to judge |
| S3\|weather | -0.88 | -1.00 | 2 | -0.18 | -0.04 | 4 | n/a | -3.03 / -6.87 | -3.69 / -8.19 | n/a | too few to judge |
| C\|all\|1h\|L | -0.36 | -0.13 | 38 | -0.41 | -0.17 | 49 | 0.90 / 0.87 | -0.91 / -1.12 | -1.19 / -1.36 | 1.27 | fail |
| C\|all\|1h\|F | 0.19 | 0.04 | 21 | -6.69 | -0.89 | 18 | 1.00 / 0.06 | -1.42 / -8.18 | -1.66 / -8.39 | 1.61 | too few to judge |
| C\|all\|24h\|L | -0.12 | -0.05 | 71 | -0.38 | -0.20 | 98 | 0.96 / 0.82 | -2.79 / -2.57 | -3.12 / -2.84 | 2.91 | fail |
| C\|all\|24h\|F | 6.16 | 6.60 | 36 | 2.78 | 1.78 | 37 | 0.09 / 0.34 | 4.16 / 0.81 | 3.83 / 0.58 | 2.00 | fail (not confirmed) |
| C\|all\|168h\|L | -6.44 | -3.29 | 8 | -1.05 | -0.27 | 13 | 0.66 / 0.85 | 5.15 / -0.61 | 4.81 / -0.84 | 1.28 | too few to judge |
| C\|all\|168h\|F | 6.21 | 2.49 | 6 | -5.23 | -0.67 | 14 | 0.96 / 0.47 | 4.13 / -6.83 | 3.85 / -7.10 | 2.07 | too few to judge |
| S2\|all\|24-1h | -6.09 | -1.89 | 51 | -1.96 | -0.85 | 79 | n/a | -14.13 / -7.89 | -15.31 / -8.89 | n/a | fail |
| S2\|all\|6-1h | -1.90 | -0.87 | 56 | 1.36 | 0.81 | 68 | n/a | -7.65 / -7.34 | -8.88 / -8.23 | n/a | fail |
| S3\|all | -1.18 | -1.01 | 15 | -0.77 | -0.90 | 23 | n/a | -3.76 / -6.49 | -4.87 / -7.67 | n/a | too few to judge |

## S1: does the whole set of an event's strikes cost more (or less) than a sure thing?

Events = mutually exclusive events with 3 or more strikes, every strike with a fresh bar, exactly one winner. Sum of bids = what selling one of every strike would bring in (a sure thing pays out 100). Sum of asks = what buying one of every strike would cost (only events where every strike has an ask). Sell-set = sum of bids - 100 - fees; buy-set = 100 - sum of asks - fees. '> 0' = share of events where that locked-in number is above zero.

| Test | Events D / C | Sum of bids D / C | Sell-set > 0, D / C | same at x2 fee | Events with all asks D / C | Sum of asks D / C | Buy-set > 0, D / C | Verdict |
|---|---|---|---|---|---|---|---|---|
| S1\|fed\|1h | 0 / 3 | n/a / 98.3 | n/a / 0.0% | n/a / 0.0% | 0 / 3 | n/a / 104.0 | n/a / 0.0% | too few to judge |
| S1\|fed\|24h | 0 / 4 | n/a / 98.5 | n/a / 0.0% | n/a / 0.0% | 0 / 3 | n/a / 104.3 | n/a / 0.0% | too few to judge |
| S1\|fed\|168h | 0 / 3 | n/a / 99.0 | n/a / 0.0% | n/a / 0.0% | 0 / 3 | n/a / 104.0 | n/a / 0.0% | too few to judge |
| S1\|inflation\|1h | 0 / 0 | n/a / n/a | n/a / n/a | n/a / n/a | 0 / 0 | n/a / n/a | n/a / n/a | too few to judge |
| S1\|inflation\|24h | 0 / 0 | n/a / n/a | n/a / n/a | n/a / n/a | 0 / 0 | n/a / n/a | n/a / n/a | too few to judge |
| S1\|inflation\|168h | 0 / 0 | n/a / n/a | n/a / n/a | n/a / n/a | 0 / 0 | n/a / n/a | n/a / n/a | too few to judge |
| S1\|jobs\|1h | 0 / 0 | n/a / n/a | n/a / n/a | n/a / n/a | 0 / 0 | n/a / n/a | n/a / n/a | too few to judge |
| S1\|jobs\|24h | 0 / 0 | n/a / n/a | n/a / n/a | n/a / n/a | 0 / 0 | n/a / n/a | n/a / n/a | too few to judge |
| S1\|jobs\|168h | 0 / 0 | n/a / n/a | n/a / n/a | n/a / n/a | 0 / 0 | n/a / n/a | n/a / n/a | too few to judge |
| S1\|index\|1h | 8 / 17 | 97.2 / 87.0 | 0.0% / 0.0% | 0.0% / 0.0% | 6 / 15 | 117.0 / 151.3 | 0.0% / 0.0% | too few to judge |
| S1\|index\|24h | 8 / 8 | 82.4 / 97.0 | 0.0% / 25.0% | 0.0% / 0.0% | 8 / 8 | 145.4 / 158.4 | 0.0% / 0.0% | too few to judge |
| S1\|index\|168h | 0 / 0 | n/a / n/a | n/a / n/a | n/a / n/a | 0 / 0 | n/a / n/a | n/a / n/a | too few to judge |
| S1\|weather\|1h | 1 / 15 | 99.0 / 98.9 | 0.0% / 0.0% | 0.0% / 0.0% | 0 / 0 | n/a / n/a | n/a / n/a | too few to judge |
| S1\|weather\|24h | 30 / 56 | 79.6 / 88.3 | 0.0% / 0.0% | 0.0% / 0.0% | 24 / 56 | 194.0 / 132.0 | 0.0% / 0.0% | fail |
| S1\|weather\|168h | 0 / 0 | n/a / n/a | n/a / n/a | n/a / n/a | 0 / 0 | n/a / n/a | n/a / n/a | too few to judge |
| S1\|all\|1h | 9 / 35 | 97.4 / 93.1 | 0.0% / 0.0% | 0.0% / 0.0% | 6 / 18 | 117.0 / 143.4 | 0.0% / 0.0% | too few to judge |
| S1\|all\|24h | 38 / 68 | 80.2 / 89.9 | 0.0% / 2.9% | 0.0% / 0.0% | 32 / 67 | 181.8 / 133.9 | 0.0% / 0.0% | fail |
| S1\|all\|168h | 0 / 3 | n/a / 99.0 | n/a / 0.0% | n/a / 0.0% | 0 / 3 | n/a / 104.0 | n/a / 0.0% | too few to judge |

## Luck check (1000 re-runs)

| Family | Tests | Real: reach discovery mark | Real: also confirmed | Luck: discovery, average (worst) | Luck: confirmed, average (worst) |
|---|---|---|---|---|---|
| Calibration legs (results redrawn from fair prices) | 36 | 1 | 0 | 0.14 (2) | 0.02 (1) |
| Drift and large trades (signs flipped) | 18 | 0 | 0 | 0.00 (0) | 0.00 (0) |

Reading the luck table: with results redrawn from exactly fair prices, 0.14 of the 36 calibration tests reach the discovery mark on average and 0.02 are also confirmed (worst re-runs: 2 and 1). The real data has 1 at the discovery mark and 0 confirmed, which is inside what luck alone produces.

## Calibration after fees (all five categories pooled)

Do contracts priced at 5 cents win 5% of the time? Within this sample's noise, yes. The tables for each category are in `out/calibration.md`; most of their buckets hold a handful of contracts.

**DISCOVER, 1 day before close**

| Mid bucket | Contracts | Events | Days | Mean mid | Win % | Diff | t | Luck p | Buy YES after fee | Buy NO after fee |
|---|---|---|---|---|---|---|---|---|---|---|
| 0-5 | 51 | 41 | 36 | 3.0 | 3.5 | 0.51 | 0.18 | 0.85 | -1.02 | -1.87 |
| 5-10 | 60 | 48 | 44 | 6.9 | 7.4 | 0.49 | 0.13 | 0.89 | -2.68 | -3.35 |
| 10-15 | 50 | 39 | 38 | 11.9 | 8.6 | -3.39 | -0.84 | 0.49 | -8.26 | -1.07 |
| 15-20 | 41 | 35 | 33 | 16.7 | 25.3 | 8.53 | 1.17 | 0.14 | 3.01 | -13.65 |
| 20-25 | 25 | 20 | 19 | 22.5 | 15.8 | -6.72 | -0.87 | 0.47 | -12.16 | 1.60 |
| 25-30 | 28 | 26 | 26 | 27.2 | 30.8 | 3.57 | 0.41 | 0.72 | -2.49 | -9.34 |
| 30-35 | 26 | 23 | 21 | 32.4 | 32.1 | -0.21 | -0.02 | 1.00 | -5.54 | -4.94 |
| 35-40 | 21 | 17 | 16 | 37.0 | 18.8 | -18.26 | -2.02 | 0.13 | -27.95 | 8.86 |
| 40-45 | 9 | 9 | 9 | 41.6 | 11.1 | -30.50 | -2.75 | 0.11 | -36.84 | 24.27 |
| 45-50 | 13 | 13 | 13 | 47.5 | 38.5 | -9.00 | -0.64 | 0.63 | -16.43 | 1.63 |
| 50-55 | 15 | 11 | 11 | 52.0 | 36.4 | -15.59 | -1.15 | 0.32 | -44.57 | -13.49 |
| 55-60 | 10 | 10 | 10 | 56.5 | 50.0 | -6.55 | -0.40 | 0.79 | -22.80 | -9.98 |
| 60-65 | 15 | 15 | 14 | 62.8 | 67.9 | 5.11 | 0.41 | 0.72 | -5.22 | -15.76 |
| 65-70 | 8 | 8 | 7 | 66.6 | 71.4 | 4.82 | 0.26 | 0.88 | -2.94 | -12.91 |
| 70-75 | 10 | 10 | 10 | 72.4 | 70.0 | -2.40 | -0.16 | 1.00 | -7.37 | -2.80 |
| 75-80 | 9 | 9 | 8 | 76.8 | 75.0 | -1.78 | -0.11 | 1.00 | -5.80 | -2.47 |
| 80-85 | 8 | 8 | 8 | 81.3 | 87.5 | 6.19 | 0.49 | 1.00 | 3.63 | -8.88 |
| 85-90 | 15 | 15 | 15 | 87.4 | 93.3 | 5.97 | 0.89 | 0.76 | 2.83 | -9.36 |
| 90-95 | 22 | 21 | 17 | 92.3 | 100.0 | 7.74 | 20.54 | 0.24 | 5.47 | -10.22 |
| 95-100 | 26 | 23 | 22 | 97.2 | 100.0 | 2.80 | 13.80 | 0.62 | 1.80 | -3.90 |

**DISCOVER, 1 hour before close**

| Mid bucket | Contracts | Events | Days | Mean mid | Win % | Diff | t | Luck p | Buy YES after fee | Buy NO after fee |
|---|---|---|---|---|---|---|---|---|---|---|
| 0-5 | 39 | 30 | 29 | 2.7 | 0.0 | -2.71 | -17.30 | 0.49 | -3.83 | 1.70 |
| 5-10 | 20 | 18 | 17 | 6.6 | 11.8 | 5.16 | 0.65 | 0.50 | 3.47 | -6.71 |
| 10-15 | 7 | 7 | 7 | 12.6 | 14.3 | 1.64 | 0.12 | 1.00 | -0.41 | -3.56 |
| 15-20 | 6 | 6 | 6 | 17.1 | 16.7 | -0.42 | -0.02 | 1.00 | -2.54 | -1.61 |
| 20-25 | 5 | 5 | 5 | 21.8 | 40.0 | 18.20 | 0.74 | 0.57 | 14.73 | -21.50 |
| 25-30 | 4 | 4 | 4 | 27.5 | 0.0 | -27.50 | -28.09 | 0.32 | -33.26 | 22.03 |
| 30-35 | 8 | 8 | 8 | 33.2 | 12.5 | -20.75 | -1.68 | 0.29 | -24.09 | 17.49 |
| 35-40 | 9 | 9 | 9 | 37.2 | 44.4 | 7.22 | 0.41 | 0.75 | 4.35 | -10.06 |
| 40-45 | 4 | 4 | 4 | 43.4 | 50.0 | 6.62 | 0.23 | 1.00 | 3.52 | -9.70 |
| 45-50 | 7 | 7 | 7 | 48.7 | 42.9 | -5.86 | -0.29 | 1.00 | -15.40 | -3.65 |
| 50-55 | 9 | 9 | 9 | 52.0 | 66.7 | 14.67 | 0.87 | 0.54 | 11.26 | -18.08 |
| 55-60 | 11 | 11 | 11 | 57.1 | 72.7 | 15.64 | 1.09 | 0.38 | 9.58 | -21.78 |
| 60-65 | 4 | 4 | 4 | 62.5 | 50.0 | -12.50 | -0.43 | 1.00 | -15.37 | 9.59 |
| 65-70 | 3 | 3 | 3 | 66.7 | 33.3 | -33.33 | -1.01 | 0.53 | -46.36 | 19.79 |
| 70-75 | 4 | 4 | 4 | 72.6 | 100.0 | 27.38 | 29.01 | 0.34 | 20.37 | -34.77 |
| 75-80 | 5 | 5 | 5 | 77.6 | 80.0 | 2.40 | 0.12 | 1.00 | -0.54 | -5.48 |
| 80-85 | 6 | 6 | 6 | 82.8 | 100.0 | 17.17 | 22.27 | 0.41 | 12.71 | -21.97 |
| 85-90 | 2 | 2 | 2 | 86.8 | 50.0 | -36.75 | -0.74 | 0.18 | -38.74 | 34.63 |
| 90-95 | 4 | 4 | 4 | 92.4 | 100.0 | 7.62 | 11.60 | 1.00 | 4.44 | -11.15 |
| 95-100 | 15 | 15 | 15 | 96.9 | 100.0 | 3.13 | 10.49 | 1.00 | 1.99 | -4.41 |

**DISCOVER, 1 week before close**

| Mid bucket | Contracts | Events | Days | Mean mid | Win % | Diff | t | Luck p | Buy YES after fee | Buy NO after fee |
|---|---|---|---|---|---|---|---|---|---|---|
| 0-5 | 5 | 5 | 5 | 2.5 | 0.0 | -2.50 | -5.98 | 1.00 | -3.42 | 1.68 |
| 10-15 | 3 | 3 | 3 | 13.0 | 0.0 | -13.00 | -15.01 | 1.00 | -15.19 | 10.95 |
| 15-20 | 1 | 1 | 1 | 17.5 | 0.0 | -17.50 | n/a | 1.00 | -19.03 | 16.01 |
| 20-25 | 1 | 1 | 1 | 20.5 | 0.0 | -20.50 | n/a | 1.00 | -22.16 | 18.88 |
| 25-30 | 1 | 1 | 1 | 29.0 | 0.0 | -29.00 | n/a | 1.00 | -32.50 | 25.62 |
| 30-35 | 1 | 1 | 1 | 33.0 | 100.0 | 67.00 | n/a | 0.34 | 62.39 | -71.47 |
| 45-50 | 1 | 1 | 1 | 48.0 | 0.0 | -48.00 | n/a | 1.00 | -51.75 | 44.26 |
| 60-65 | 1 | 1 | 1 | 64.0 | 100.0 | 36.00 | n/a | 1.00 | 32.43 | -39.65 |
| 70-75 | 1 | 1 | 1 | 72.0 | 0.0 | -72.00 | n/a | 0.29 | -75.35 | 68.53 |
| 75-80 | 1 | 1 | 1 | 78.5 | 100.0 | 21.50 | n/a | 1.00 | 19.84 | -23.20 |
| 85-90 | 2 | 2 | 2 | 86.0 | 100.0 | 14.00 | 14.00 | 1.00 | 9.37 | -19.02 |
| 95-100 | 5 | 4 | 4 | 97.7 | 100.0 | 2.31 | 5.44 | 1.00 | 1.51 | -3.20 |

**CONFIRM, 1 day before close**

| Mid bucket | Contracts | Events | Days | Mean mid | Win % | Diff | t | Luck p | Buy YES after fee | Buy NO after fee |
|---|---|---|---|---|---|---|---|---|---|---|
| 0-5 | 167 | 69 | 61 | 2.9 | 1.6 | -1.22 | -0.75 | 0.54 | -2.87 | -0.25 |
| 5-10 | 93 | 72 | 68 | 7.0 | 6.6 | -0.36 | -0.13 | 0.98 | -3.77 | -2.71 |
| 10-15 | 60 | 52 | 49 | 12.4 | 10.2 | -2.17 | -0.50 | 0.63 | -6.41 | -1.72 |
| 15-20 | 47 | 42 | 41 | 17.7 | 15.9 | -1.80 | -0.34 | 0.81 | -6.46 | -2.53 |
| 20-25 | 41 | 38 | 38 | 22.6 | 14.5 | -8.09 | -1.52 | 0.21 | -14.19 | 2.34 |
| 25-30 | 42 | 37 | 37 | 27.1 | 23.9 | -3.26 | -0.50 | 0.68 | -8.29 | -1.54 |
| 30-35 | 34 | 30 | 29 | 32.2 | 29.3 | -2.93 | -0.36 | 0.80 | -8.29 | -2.24 |
| 35-40 | 36 | 31 | 30 | 37.3 | 37.5 | 0.16 | 0.02 | 1.00 | -7.08 | -7.21 |
| 40-45 | 27 | 25 | 24 | 41.9 | 41.7 | -0.28 | -0.03 | 1.00 | -10.31 | -9.56 |
| 45-50 | 25 | 25 | 22 | 47.1 | 38.6 | -8.51 | -0.83 | 0.50 | -13.30 | 3.74 |
| 50-55 | 18 | 18 | 17 | 52.1 | 32.4 | -19.74 | -1.75 | 0.12 | -32.32 | 7.09 |
| 55-60 | 11 | 11 | 11 | 57.4 | 45.5 | -11.91 | -0.75 | 0.49 | -16.93 | 6.81 |
| 60-65 | 12 | 12 | 12 | 62.8 | 75.0 | 12.25 | 0.94 | 0.55 | 8.00 | -16.59 |
| 65-70 | 12 | 12 | 12 | 66.6 | 58.3 | -8.25 | -0.55 | 0.75 | -11.84 | 4.57 |
| 70-75 | 5 | 5 | 5 | 72.2 | 40.0 | -32.20 | -1.31 | 0.13 | -35.93 | 28.33 |
| 75-80 | 12 | 12 | 12 | 77.1 | 66.7 | -10.46 | -0.74 | 0.49 | -15.48 | 5.14 |
| 80-85 | 20 | 20 | 15 | 82.8 | 80.0 | -2.85 | -0.26 | 0.88 | -7.24 | -1.87 |
| 85-90 | 12 | 12 | 10 | 87.2 | 95.0 | 7.80 | 1.56 | 0.52 | 4.80 | -11.05 |
| 90-95 | 17 | 17 | 16 | 92.9 | 93.8 | 0.86 | 0.14 | 1.00 | -1.81 | -3.82 |
| 95-100 | 56 | 47 | 31 | 96.9 | 98.4 | 1.53 | 0.97 | 0.70 | -0.07 | -3.32 |

**CONFIRM, 1 hour before close**

| Mid bucket | Contracts | Events | Days | Mean mid | Win % | Diff | t | Luck p | Buy YES after fee | Buy NO after fee |
|---|---|---|---|---|---|---|---|---|---|---|
| 0-5 | 65 | 45 | 40 | 2.7 | 0.0 | -2.66 | -20.14 | 0.30 | -3.99 | 1.47 |
| 5-10 | 23 | 17 | 16 | 7.1 | 8.3 | 1.24 | 0.19 | 0.81 | -1.07 | -3.35 |
| 10-15 | 15 | 14 | 14 | 11.4 | 17.9 | 6.43 | 0.64 | 0.44 | 3.92 | -8.76 |
| 15-20 | 9 | 9 | 9 | 18.2 | 11.1 | -7.06 | -0.64 | 0.67 | -10.36 | 3.95 |
| 20-25 | 15 | 12 | 12 | 21.7 | 0.0 | -21.69 | -62.51 | 0.06 | -25.01 | 18.53 |
| 25-30 | 12 | 12 | 12 | 26.8 | 25.0 | -1.79 | -0.14 | 1.00 | -7.04 | -3.21 |
| 30-35 | 8 | 8 | 8 | 32.3 | 37.5 | 5.19 | 0.28 | 1.00 | -5.22 | -15.15 |
| 35-40 | 5 | 5 | 5 | 36.7 | 20.0 | -16.70 | -0.84 | 0.68 | -20.06 | 13.41 |
| 40-45 | 8 | 8 | 7 | 42.7 | 71.4 | 28.71 | 1.54 | 0.12 | 24.56 | -32.83 |
| 45-50 | 6 | 4 | 4 | 47.6 | 50.0 | 2.38 | 0.12 | 1.00 | -12.49 | -17.19 |
| 50-55 | 8 | 6 | 6 | 51.9 | 55.6 | 3.64 | 0.18 | 0.92 | -7.24 | -14.52 |
| 55-60 | 5 | 5 | 4 | 57.6 | 25.0 | -32.56 | -1.33 | 0.17 | -35.94 | 29.15 |
| 60-65 | 6 | 6 | 6 | 61.6 | 50.0 | -11.58 | -0.52 | 0.72 | -15.77 | 7.31 |
| 65-70 | 6 | 6 | 5 | 67.2 | 60.0 | -7.15 | -0.29 | 0.80 | -12.62 | 1.48 |
| 70-75 | 1 | 1 | 1 | 73.0 | 100.0 | 27.00 | n/a | 1.00 | 0.93 | -54.74 |
| 75-80 | 7 | 7 | 7 | 77.3 | 57.1 | -20.14 | -0.99 | 0.35 | -22.88 | 17.29 |
| 80-85 | 4 | 4 | 4 | 82.8 | 100.0 | 17.25 | 20.20 | 0.60 | 13.87 | -20.86 |
| 85-90 | 3 | 3 | 3 | 86.3 | 100.0 | 13.67 | 82.00 | 1.00 | 7.81 | -20.07 |
| 90-95 | 4 | 4 | 4 | 92.6 | 75.0 | -17.62 | -0.71 | 0.25 | -19.86 | 15.16 |
| 95-100 | 22 | 19 | 16 | 97.1 | 93.8 | -3.36 | -0.55 | 0.25 | -4.33 | 2.28 |

**CONFIRM, 1 week before close**

| Mid bucket | Contracts | Events | Days | Mean mid | Win % | Diff | t | Luck p | Buy YES after fee | Buy NO after fee |
|---|---|---|---|---|---|---|---|---|---|---|
| 0-5 | 21 | 14 | 12 | 2.6 | 0.0 | -2.60 | -10.01 | 0.79 | -3.83 | 1.51 |
| 5-10 | 11 | 10 | 8 | 7.3 | 12.5 | 5.19 | 0.41 | 0.78 | 2.67 | -7.48 |
| 10-15 | 2 | 2 | 1 | 12.2 | 0.0 | -12.25 | n/a | 1.00 | -14.32 | 10.31 |
| 15-20 | 1 | 1 | 1 | 15.0 | 0.0 | -15.00 | n/a | 1.00 | -19.03 | 11.26 |
| 20-25 | 5 | 5 | 5 | 22.3 | 0.0 | -22.30 | -33.62 | 0.37 | -30.19 | 14.91 |
| 25-30 | 1 | 1 | 1 | 28.0 | 100.0 | 72.00 | n/a | 0.25 | 62.39 | -81.12 |
| 30-35 | 2 | 2 | 2 | 30.8 | 0.0 | -30.75 | -123.00 | 0.56 | -36.08 | 25.62 |
| 35-40 | 3 | 3 | 3 | 38.2 | 33.3 | -4.83 | -0.14 | 1.00 | -10.37 | -0.58 |
| 40-45 | 2 | 2 | 1 | 41.2 | 0.0 | -41.25 | n/a | 0.52 | -74.84 | 8.46 |
| 45-50 | 3 | 3 | 2 | 47.6 | 25.0 | -22.62 | -0.86 | 0.74 | -43.57 | 1.87 |
| 50-55 | 2 | 2 | 2 | 53.5 | 50.0 | -3.50 | -0.07 | 1.00 | -9.21 | -2.25 |
| 55-60 | 4 | 4 | 4 | 57.0 | 25.0 | -32.00 | -1.26 | 0.32 | -38.64 | 25.27 |
| 60-65 | 2 | 2 | 2 | 62.2 | 0.0 | -62.25 | -249.00 | 0.14 | -67.57 | 56.80 |
| 65-70 | 1 | 1 | 1 | 67.5 | 0.0 | -67.50 | n/a | 0.30 | -72.44 | 62.39 |
| 70-75 | 1 | 1 | 1 | 74.5 | 100.0 | 25.50 | n/a | 1.00 | 19.84 | -31.47 |
| 75-80 | 2 | 2 | 2 | 76.2 | 50.0 | -26.25 | -0.54 | 0.44 | -30.16 | 22.14 |
| 80-85 | 6 | 6 | 5 | 82.8 | 100.0 | 17.25 | 27.27 | 0.49 | 9.66 | -25.48 |
| 85-90 | 3 | 3 | 2 | 88.8 | 100.0 | 11.25 | 15.00 | 1.00 | 9.84 | -12.74 |
| 90-95 | 7 | 7 | 6 | 93.0 | 66.7 | -26.33 | -1.23 | 0.08 | -28.98 | 23.42 |
| 95-100 | 16 | 13 | 9 | 97.0 | 100.0 | 3.00 | 8.67 | 0.83 | 2.19 | -3.89 |

Win % should equal the mean mid. Diff = win % minus mid. Luck p = how often fair prices would give a Diff at least that large; small values (under 0.01) would be the interesting ones, and a t-value next to a bucket where every contract won or every contract lost means nothing. The last two columns are cents per contract for a small order after the fee.

The cheap end, one day before close, is the classic place to look for overpriced longshots:

| YES mid, cents | Contracts D / C | Mean mid D / C | Win % D / C | Buy YES at the ask, after fee D / C | Buy NO at 100 - bid, after fee D / C |
|---|---|---|---|---|---|
| 0-5 | 51 / 167 | 3.0 / 2.9 | 3.5 / 1.6 | -1.02 / -2.87 | -1.87 / -0.25 |
| 5-10 | 60 / 93 | 6.9 / 7.0 | 7.4 / 6.6 | -2.68 / -3.77 | -3.35 / -2.71 |
| 10-15 | 50 / 60 | 11.9 / 12.4 | 8.6 / 10.2 | -8.26 / -6.41 | -1.07 / -1.72 |

Both sides lose after costs in almost every cell: whatever bias exists is smaller than the fee plus half the spread (about 2.91 cents for this leg), so it is not usable.

## Structure tests

- **Do the range contracts of one event add up to more than 100 cents?** At quoted prices a small trader faces the opposite problem. One day before close, buying one of every strike cost 181.8 cents on average in DISCOVER and 133.9 in CONFIRM for a payout of 100, and selling one of every strike brought in 80.2 and 89.9. Selling the set locked in a profit after fees in 0.0% of 38 DISCOVER events and 2.9% of 68 CONFIRM events, and in 0.0% and 0.0% at double fee; buying the set never did.
- **Threshold ladders** ("above X" contracts of one event, one day before close): adjacent strikes whose quotes were out of order (the harder one bid above the easier one's ask): 0 of 118 pairs in DISCOVER, 0 of 231 in CONFIRM.
- **Drift in the final hours.** Favourites (quoted 60 or more) moved -6.09 cents from 24 hours to 1 hour before close in DISCOVER (t -1.89) and -1.96 in CONFIRM (t -0.85); from 6 hours to 1 hour, -1.90 (t -0.87) and 1.36 (t 0.81). Buying at the ask and selling at the bid over those windows lost 14.13 and 7.89 cents after fees (24 to 1 hour). No drift, and the round trip costs more than any drift could pay. (Contracts counted: 175 and 331; left out because they had no quote at all 1 hour before close: 276 and 379.)
- **Large trades.** Trade prints were read for the first 8 events per category and period. Prints that met the plan's definition of a large trade (200 contracts or more, 10 times the contract's usual print, moving the price 3 cents): 35 in DISCOVER and 156 in CONFIRM, on 15 and 23 days. Price coming back within the hour (above zero = it came back, below zero = it kept going): -1.18 cents (t -1.01) and -0.77 cents (t -0.90); trading against the large trade after costs: -3.76 and -6.49 cents. Too few to judge.

## Costs

- Fee: taker fee per contract = 0.07 x price x (1 - price) x the series' fee multiplier (1 for every contract sampled; fee types in the sample: quadratic, quadratic_with_maker_fees), so 1.75 cents at a price of 50 and 0.33 cents at 5 or 95. Source: the series data (`fee_type` quadratic, `fee_multiplier`) and one worked example in the API manual's fee-rounding page; the fee schedule PDF itself was not readable. Past fee levels may have differed; today's formula is applied to every period. Results are also shown at double fee.
- Spread: taken from the data, per contract. For the pooled one-day legs the average fee plus half the quoted spread was 2.91 cents (cheap YES) and 2.00 cents (dear YES) in DISCOVER.
- Hourly bars carry no order size. Every "after fee" figure assumes a small order filled at the best quote, which is the most favourable assumption; a larger order would do worse. Series marked `quadratic_with_maker_fees` also charge resting orders a fee that was not read; only taker orders are costed here.

## Frozen rules

No rule passed, so there is no BUY or SELL signal to trade. Three statements are frozen so the coordinator can check them on the locked quarter with one command. They cannot be coded as order signals in TradingView Pine: these contracts are not chart symbols there. At most they are a note to STAY OUT.

| # | Signal | Exact rule | Test id | What it showed here | Holds in the locked quarter if |
|---|---|---|---|---|---|
| 1 | STAY OUT | Do not sell cheap contracts: for a contract whose YES mid is 15 cents or less 24 hours before close, buying NO at 100 minus the bid and holding to settlement, after the fee. All five categories pooled. | `C\|all\|24h\|L` | -2.79 / -2.57 cents per contract (D / C) | the after-fee result is zero or negative, or its t is below 2 |
| 2 | BUY, candidate that FAILED confirmation here | For a contract whose YES mid is 85 or more 24 hours before close, buy YES at the ask and hold to settlement, after the fee. Pooled. | `C\|all\|24h\|F` | +4.16 / +0.81 cents (D / C), CONFIRM t 1.78 | the after-fee result is above zero with t of 2 or more. Expect it to fail. |
| 3 | STAY OUT | Do not trade the whole set: 24 hours before close, selling one of every strike of a mutually exclusive event at the bid (or buying one of every strike at the ask), after fees. Pooled. | `S1\|all\|24h` | locked-in profit in 0.0% / 2.9% of events (D / C) | that share stays below 5% |

`python3 run_locked.py START END` (UTC dates, start inclusive, end exclusive; the locked quarter is 2025-08-18 to 2026-12-31) downloads the same hash-ordered sample for that range into `data_locked/` and prints one line per rule. It was never run by this session. It needs the exchange's hosts to be reachable and will be slow for the same rate-limit reason.

The stock link was not tested (prices are locked). `python3 run_locked_stock_link.py PRICES.csv [--bar-time start|end]` is written and was not run on any market data: it tests whether hourly changes in rate-decision and inflation contract quotes lead or lag index moves (lags -6 to +6 hours, first half against second half, slid-in-time luck check). Its arithmetic was checked on made-up series only (`--selftest`).

## How it could be wrong

1. **The sample is small and not what was planned.** The plan wanted up to 200 events per series and period in seven categories; the rate limit left 322 events in five. A bias of one or two cents on cheap contracts, or one confined to a category that was dropped (crypto, sports) or thinly covered, would not show up here. "Nothing found" means "nothing big enough to see in 71 and 98 days", not "proven fair".
2. **Quotes without size, and a strict staleness rule.** An hourly bar's closing bid and ask say nothing about how many contracts stood there. A re-read of 40 contracts showed that after a gap in the bars the quote resumed exactly where it left off in 269 of 269 cases, so a missing hour means an unchanged quote and the plan's age limit threw away good snapshots. Without the age limit (a check added after the first results, `out_noage/`), the pooled one-day legs read -0.37 cents (cheap YES, 71 days) and +5.87 cents (dear YES, 36 days) in DISCOVER: the same picture.
3. **Fee and terms were only partly checked, and the t-values mislead.** The fee coefficient rests on one worked example, not on the schedule; maker fees, fee changes over time and any series-specific table were not read, and neither were the legal terms for data use (a person should read both in a browser). Separately, several rows above show large t-values on a few days where every cheap contract lost or every dear one won; the luck p column, added after seeing them, shows fair prices produce exactly that. Anyone quoting those t-values as evidence of a bias would be wrong.

Also worth knowing: the rate-decision, inflation and jobs categories can never reach 30 release days in CONFIRM with this split; the peek test rebuilt 32 snapshots from shortened history with 0 mismatches; the self-check (`selftest.py`) uses made-up data only.

## Sources

| What | Where | Status |
|---|---|---|
| Reading market data without an account | https://docs.kalshi.com/getting_started/quick_start_market_data.md | read 2026-12-31: the guide's requests "do not require authentication" |
| Rate limits | https://docs.kalshi.com/getting_started/rate_limits.md | read: "Unauthenticated public requests are subject to separate limits. Authenticate requests where supported and back off on 429." No figure is published for unauthenticated clients; the downloader kept to about one attempt a second while refused and never more than 4 a second |
| Hosts | https://docs.kalshi.com/getting_started/api_environments.md | read: `api.elections.kalshi.com/trade-api/v2` is the shared production host |
| Archive of old contracts | https://docs.kalshi.com/getting_started/historical_data.md | read |
| Fee formula pieces | https://docs.kalshi.com/getting_started/fee_rounding.md and https://docs.kalshi.com/api-reference/market/get-series.md | read: worked example equals 0.07 x P x (1 - P); series carry `fee_type` and `fee_multiplier` |
| Fee schedule | https://kalshi.com/docs/kalshi-fee-schedule.pdf | NOT READ: the site answers automated requests with a browser check, which was not worked around |
| Legal terms for API and data use | https://kalshi.com/developer-agreement | NOT READ: same browser check. A person should read it |

Raw data is not in git. Only aggregate tables are published here.

## Rerun

`./run_all.sh` reruns everything (self-check, periods, download, trades, peek test, bar check, tests, this file). The download takes hours because of the rate limit. Files: `PLAN.md` (written first; amendments A1 to A9 are dated, and A9 says what was added after results were seen), `pm.py`, `fetch.py`, `analyze.py`, `check_bars.py`, `make_results.py`, `selftest.py`, `run_locked.py`, `run_locked_stock_link.py`, `split.json`, `series.json`, `fees.json`, `sources.json`, `frozen_rules.json`, and the tables in `out/` and `out_noage/`.
