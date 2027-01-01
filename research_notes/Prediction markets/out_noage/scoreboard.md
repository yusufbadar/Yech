**Fee: taker fee = 0.07 x price x (1 - price) x the series' fee multiplier, per contract. The coefficient is confirmed by one worked example in the exchange's API manual; the fee schedule PDF itself could not be read (browser check). Treat after-fee figures as 'at the fee formula as far as it could be checked'.**

# Scoreboard

Test names: C = calibration leg (L: YES quoted at 15 cents or less; F: YES quoted at 85 or more), by category and time before close. S2 = drift of the favourite between two times before close. S3 = price coming back after a large trade. Mean = cents per contract, one number per event, then one per day. t = day-clustered. After fee = the tradable form (buy at the ask, pay the taker fee), cents per contract; x2 = at double fee. Cost = average fee plus half the quoted spread for that leg in DISCOVER.

Luck p = for calibration legs only, the share of re-runs with results redrawn from exactly fair prices whose mean was at least as far from zero as the real one (D / C). A t-value is not trustworthy when nearly every contract in a leg ended the same way (cheap ones all losing, dear ones all winning); the luck p is.

| Test | Discover mean | t | days | Confirm mean | t | days | Luck p D / C | After fee D / C | x2 fee D / C | Cost | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|---|
| C\|fed\|1h\|L | -4.50 | -4.74 | 8 | -2.19 | -12.49 | 9 | 0.98 / 1.00 | 3.50 / 1.40 | 3.25 / 1.29 | 1.00 | too few to judge |
| C\|fed\|1h\|F | 3.00 | 4.29 | 7 | 2.58 | 9.52 | 6 | 1.00 / 1.00 | 2.13 / 1.94 | 1.98 / 1.80 | 0.87 | too few to judge |
| C\|fed\|24h\|L | -4.72 | -4.19 | 9 | -2.83 | -11.46 | 6 | 0.98 / 0.96 | 3.95 / 1.90 | 3.67 / 1.76 | 0.78 | too few to judge |
| C\|fed\|24h\|F | 3.21 | 3.60 | 7 | 2.47 | 9.47 | 8 | 1.00 / 1.00 | 2.53 / 1.75 | 2.35 / 1.62 | 0.68 | too few to judge |
| C\|fed\|168h\|L | -6.44 | -3.29 | 8 | 1.75 | 0.27 | 8 | 0.67 / 0.89 | 5.15 / -2.72 | 4.81 / -2.96 | 1.28 | too few to judge |
| C\|fed\|168h\|F | 4.45 | 2.06 | 5 | -4.88 | -0.49 | 10 | 1.00 / 0.67 | 3.46 / -5.84 | 3.23 / -6.13 | 0.99 | too few to judge |
| S2\|fed\|24-1h | 0.44 | 1.35 | 9 | 0.49 | 2.66 | 8 | n/a | -1.29 / -1.17 | -1.80 / -1.49 | n/a | too few to judge |
| S2\|fed\|6-1h | 0.12 | 0.56 | 10 | 0.23 | 2.53 | 8 | n/a | -1.66 / -1.61 | -2.12 / -1.92 | n/a | too few to judge |
| S3\|fed | -2.92 | -0.75 | 2 | -0.66 | -0.42 | 6 | n/a | -8.44 / -0.81 | -10.19 / -1.04 | n/a | too few to judge |
| C\|inflation\|1h\|L | -7.11 | -8.84 | 14 | -7.37 | -8.11 | 12 | 0.22 / 0.28 | 4.97 / 4.21 | 4.63 / 3.92 | 2.14 | too few to judge |
| C\|inflation\|1h\|F | 4.31 | 2.49 | 15 | -0.71 | -0.10 | 14 | 0.40 / 1.00 | 2.30 / -3.54 | 2.02 / -3.79 | 2.01 | too few to judge |
| C\|inflation\|24h\|L | -6.66 | -8.64 | 14 | -1.27 | -0.31 | 12 | 0.24 / 0.85 | 4.17 / -0.95 | 3.88 / -1.17 | 2.49 | too few to judge |
| C\|inflation\|24h\|F | 5.50 | 2.91 | 15 | 2.06 | 0.51 | 13 | 0.33 / 0.77 | 3.35 / -0.68 | 3.01 / -0.90 | 2.15 | too few to judge |
| C\|inflation\|168h\|L | n/a | n/a | 0 | -3.81 | -31.59 | 2 | n/a | n/a / 2.12 | n/a / 1.97 | n/a | too few to judge |
| C\|inflation\|168h\|F | n/a | n/a | 0 | 8.50 | 17.00 | 2 | n/a | n/a / 3.73 | n/a / 3.47 | n/a | too few to judge |
| S2\|inflation\|24-1h | 1.10 | 2.05 | 17 | -0.05 | -0.06 | 14 | n/a | -5.32 / -10.22 | -6.86 / -11.61 | n/a | too few to judge |
| S2\|inflation\|6-1h | 0.18 | 0.66 | 17 | 0.13 | 0.63 | 14 | n/a | -6.71 / -9.33 | -8.32 / -10.87 | n/a | too few to judge |
| S3\|inflation | -1.64 | -1.54 | 4 | -1.38 | -2.05 | 6 | n/a | -4.96 / -8.60 | -6.35 / -9.94 | n/a | too few to judge |
| C\|jobs\|1h\|L | 4.08 | 0.71 | 15 | 3.07 | 0.55 | 21 | 0.56 / 0.49 | -6.26 / -5.95 | -6.63 / -6.20 | 2.18 | too few to judge |
| C\|jobs\|1h\|F | 4.94 | 8.55 | 13 | 0.62 | 0.18 | 19 | 0.42 / 0.94 | 3.40 / -2.15 | 3.16 / -2.37 | 1.53 | too few to judge |
| C\|jobs\|24h\|L | 5.21 | 0.78 | 14 | 4.04 | 0.67 | 21 | 0.32 / 0.42 | -7.29 / -6.73 | -7.65 / -7.08 | 2.08 | too few to judge |
| C\|jobs\|24h\|F | 7.15 | 6.95 | 12 | 3.51 | 2.32 | 18 | 0.34 / 0.39 | 5.27 / 1.58 | 4.91 / 1.31 | 1.87 | too few to judge |
| C\|jobs\|168h\|L | n/a | n/a | 0 | -6.69 | -5.72 | 3 | n/a | n/a / 3.16 | n/a / 2.94 | n/a | too few to judge |
| C\|jobs\|168h\|F | 15.00 | n/a | 1 | -20.75 | -0.86 | 2 | 1.00 / 0.15 | 7.48 / -22.36 | 6.97 / -22.55 | 7.52 | too few to judge |
| S2\|jobs\|24-1h | -0.60 | -0.70 | 17 | -0.60 | -0.67 | 22 | n/a | -7.68 / -9.92 | -9.53 / -11.53 | n/a | too few to judge |
| S2\|jobs\|6-1h | -0.58 | -1.35 | 17 | -0.52 | -1.08 | 23 | n/a | -6.94 / -9.44 | -8.72 / -11.09 | n/a | too few to judge |
| S3\|jobs | 1.93 | 0.93 | 2 | 0.23 | 0.19 | 5 | n/a | -1.09 / -4.16 | -2.35 / -5.49 | n/a | too few to judge |
| C\|index\|1h\|L | 0.16 | 0.05 | 28 | 1.39 | 0.39 | 32 | 1.00 / 0.68 | -1.40 / -2.91 | -1.67 / -3.18 | 1.24 | too few to judge |
| C\|index\|1h\|F | -4.72 | -0.46 | 9 | -21.12 | -0.89 | 4 | 1.00 / 0.09 | -6.33 / -22.26 | -6.66 / -22.46 | 1.61 | too few to judge |
| C\|index\|24h\|L | 3.68 | 0.92 | 16 | -3.81 | -1.50 | 10 | 0.29 / 0.34 | -6.99 / 0.98 | -7.27 / 0.71 | 3.31 | too few to judge |
| C\|index\|24h\|F | 10.38 | 3.32 | 2 | n/a | n/a | 0 | 1.00 / n/a | 6.32 / n/a | 5.89 / n/a | 4.06 | too few to judge |
| C\|index\|168h\|L | n/a | n/a | 0 | n/a | n/a | 0 | n/a | n/a / n/a | n/a / n/a | n/a | too few to judge |
| C\|index\|168h\|F | n/a | n/a | 0 | n/a | n/a | 0 | n/a | n/a / n/a | n/a / n/a | n/a | too few to judge |
| S2\|index\|24-1h | -0.16 | -0.10 | 18 | 3.12 | 1.24 | 10 | n/a | -6.54 / -3.84 | -7.66 / -4.68 | n/a | too few to judge |
| S2\|index\|6-1h | -1.89 | -1.26 | 44 | -1.20 | -0.95 | 32 | n/a | -6.03 / -7.43 | -7.25 / -8.48 | n/a | fail |
| S3\|index | -1.47 | -0.46 | 5 | -2.96 | -1.41 | 2 | n/a | -3.23 / -10.87 | -4.09 / -11.92 | n/a | too few to judge |
| C\|weather\|1h\|L | -6.25 | -2.27 | 2 | -4.00 | n/a | 2 | 1.00 / 1.00 | 1.40 / 1.86 | 1.29 / 1.73 | 4.85 | too few to judge |
| C\|weather\|1h\|F | 6.00 | 2.00 | 2 | 3.33 | 4.59 | 3 | 1.00 / 1.00 | 0.93 / 2.17 | 0.86 / 2.02 | 5.07 | too few to judge |
| C\|weather\|24h\|L | 1.38 | 0.25 | 21 | -1.24 | -0.49 | 52 | 0.83 / 0.64 | -5.64 / -2.24 | -6.01 / -2.50 | 4.26 | too few to judge |
| C\|weather\|24h\|F | n/a | n/a | 0 | n/a | n/a | 0 | n/a | n/a / n/a | n/a / n/a | n/a | too few to judge |
| C\|weather\|168h\|L | n/a | n/a | 0 | n/a | n/a | 0 | n/a | n/a / n/a | n/a / n/a | n/a | too few to judge |
| C\|weather\|168h\|F | n/a | n/a | 0 | n/a | n/a | 0 | n/a | n/a / n/a | n/a / n/a | n/a | too few to judge |
| S2\|weather\|24-1h | -0.82 | -0.27 | 30 | 1.43 | 0.96 | 54 | n/a | -12.88 / -4.01 | -13.92 / -4.80 | n/a | fail |
| S2\|weather\|6-1h | -1.28 | -0.17 | 12 | 5.29 | 1.30 | 26 | n/a | -17.90 / -8.12 | -18.36 / -8.56 | n/a | too few to judge |
| S3\|weather | -0.88 | -1.00 | 2 | -0.18 | -0.04 | 4 | n/a | -3.03 / -6.87 | -3.69 / -8.19 | n/a | too few to judge |
| C\|all\|1h\|L | -1.19 | -0.57 | 62 | -0.04 | -0.02 | 75 | 0.66 / 0.99 | -0.56 / -2.05 | -0.86 / -2.30 | 1.75 | fail |
| C\|all\|1h\|F | 2.57 | 1.21 | 45 | -1.25 | -0.38 | 46 | 0.40 / 0.67 | 0.79 / -3.50 | 0.55 / -3.72 | 1.78 | fail |
| C\|all\|24h\|L | -0.37 | -0.17 | 71 | -0.37 | -0.19 | 99 | 0.88 / 0.83 | -2.50 / -2.57 | -2.83 / -2.84 | 2.87 | fail |
| C\|all\|24h\|F | 5.87 | 6.43 | 36 | 2.82 | 1.86 | 38 | 0.08 / 0.30 | 4.00 / 0.85 | 3.67 / 0.62 | 1.88 | fail (not confirmed) |
| C\|all\|168h\|L | -6.44 | -3.29 | 8 | -1.05 | -0.27 | 13 | 0.67 / 0.85 | 5.15 / -0.61 | 4.81 / -0.84 | 1.28 | too few to judge |
| C\|all\|168h\|F | 6.21 | 2.49 | 6 | -5.23 | -0.67 | 14 | 0.97 / 0.44 | 4.13 / -6.83 | 3.85 / -7.10 | 2.07 | too few to judge |
| S2\|all\|24-1h | -0.15 | -0.14 | 88 | 0.71 | 0.88 | 105 | n/a | -8.07 / -5.93 | -9.32 / -6.94 | n/a | fail |
| S2\|all\|6-1h | -0.84 | -0.75 | 91 | 0.88 | 0.78 | 101 | n/a | -7.23 / -7.70 | -8.45 / -8.73 | n/a | fail |
| S3\|all | -1.18 | -1.01 | 15 | -0.77 | -0.90 | 23 | n/a | -3.76 / -6.49 | -4.87 / -7.67 | n/a | too few to judge |

## S1: does the whole set of an event's strikes cost more (or less) than a sure thing?

Events = mutually exclusive events with 3 or more strikes, every strike with a fresh bar, exactly one winner. Sum of bids = what selling one of every strike would bring in (a sure thing pays out 100). Sum of asks = what buying one of every strike would cost (only events where every strike has an ask). Sell-set = sum of bids - 100 - fees; buy-set = 100 - sum of asks - fees. '> 0' = share of events where that locked-in number is above zero.

| Test | Events D / C | Sum of bids D / C | Sell-set > 0, D / C | same at x2 fee | Events with all asks D / C | Sum of asks D / C | Buy-set > 0, D / C | Verdict |
|---|---|---|---|---|---|---|---|---|
| S1\|fed\|1h | 1 / 8 | 99.0 / 98.6 | 0.0% / 0.0% | 0.0% / 0.0% | 0 / 6 | n/a / 104.0 | n/a / 0.0% | too few to judge |
| S1\|fed\|24h | 1 / 7 | 99.0 / 98.7 | 0.0% / 0.0% | 0.0% / 0.0% | 1 / 5 | 104.0 / 104.2 | 0.0% / 0.0% | too few to judge |
| S1\|fed\|168h | 0 / 3 | n/a / 99.0 | n/a / 0.0% | n/a / 0.0% | 0 / 3 | n/a / 104.0 | n/a / 0.0% | too few to judge |
| S1\|inflation\|1h | 0 / 0 | n/a / n/a | n/a / n/a | n/a / n/a | 0 / 0 | n/a / n/a | n/a / n/a | too few to judge |
| S1\|inflation\|24h | 0 / 0 | n/a / n/a | n/a / n/a | n/a / n/a | 0 / 0 | n/a / n/a | n/a / n/a | too few to judge |
| S1\|inflation\|168h | 0 / 0 | n/a / n/a | n/a / n/a | n/a / n/a | 0 / 0 | n/a / n/a | n/a / n/a | too few to judge |
| S1\|jobs\|1h | 0 / 0 | n/a / n/a | n/a / n/a | n/a / n/a | 0 / 0 | n/a / n/a | n/a / n/a | too few to judge |
| S1\|jobs\|24h | 0 / 0 | n/a / n/a | n/a / n/a | n/a / n/a | 0 / 0 | n/a / n/a | n/a / n/a | too few to judge |
| S1\|jobs\|168h | 0 / 0 | n/a / n/a | n/a / n/a | n/a / n/a | 0 / 0 | n/a / n/a | n/a / n/a | too few to judge |
| S1\|index\|1h | 32 / 32 | 95.7 / 90.8 | 0.0% / 0.0% | 0.0% / 0.0% | 30 / 30 | 112.8 / 143.9 | 0.0% / 0.0% | fail |
| S1\|index\|24h | 16 / 12 | 67.7 / 76.9 | 0.0% / 16.7% | 0.0% / 0.0% | 15 / 12 | 163.2 / 562.4 | 0.0% / 0.0% | too few to judge |
| S1\|index\|168h | 0 / 0 | n/a / n/a | n/a / n/a | n/a / n/a | 0 / 0 | n/a / n/a | n/a / n/a | too few to judge |
| S1\|weather\|1h | 30 / 56 | 86.4 / 97.8 | 0.0% / 0.0% | 0.0% / 0.0% | 3 / 3 | 210.0 / 106.0 | 0.0% / 0.0% | fail |
| S1\|weather\|24h | 30 / 56 | 79.6 / 88.3 | 0.0% / 0.0% | 0.0% / 0.0% | 24 / 56 | 194.0 / 132.0 | 0.0% / 0.0% | fail |
| S1\|weather\|168h | 0 / 0 | n/a / n/a | n/a / n/a | n/a / n/a | 0 / 0 | n/a / n/a | n/a / n/a | too few to judge |
| S1\|all\|1h | 63 / 96 | 91.3 / 95.5 | 0.0% / 0.0% | 0.0% / 0.0% | 33 / 39 | 121.7 / 134.8 | 0.0% / 0.0% | fail |
| S1\|all\|24h | 47 / 75 | 75.9 / 87.4 | 0.0% / 2.7% | 0.0% / 0.0% | 40 / 73 | 180.2 / 200.8 | 0.0% / 0.0% | fail |
| S1\|all\|168h | 0 / 3 | n/a / 99.0 | n/a / 0.0% | n/a / 0.0% | 0 / 3 | n/a / 104.0 | n/a / 0.0% | too few to judge |

## Luck check (1000 re-runs)

| Family | Tests | Real: reach discovery mark | Real: also confirmed | Luck: discovery, average (worst) | Luck: confirmed, average (worst) |
|---|---|---|---|---|---|
| Calibration legs (results redrawn from fair prices) | 36 | 1 | 0 | 0.19 (2) | 0.02 (2) |
| Drift and large trades (signs flipped) | 18 | 0 | 0 | 0.00 (0) | 0.00 (0) |

## Counts

```
{
 "split": {
  "t0": 1626130800,
  "confirm_start": 1712403000,
  "lock_start": 1755539100,
  "t1": 1798675200
 },
 "contracts_discover": 1338,
 "contracts_confirm": 4611,
 "events_discover": 143,
 "events_confirm": 179,
 "census": {
  "KXHIGHNY": {
   "events_without_date": 0,
   "discover|events_in_window": 968,
   "discover|finalized|no": 26,
   "discover|finalized|yes": 8,
   "discover|events_sampled": 8,
   "confirm|events_in_window": 497,
   "confirm|finalized|no": 40,
   "confirm|finalized|yes": 8,
   "confirm|events_sampled": 8
  },
  "KXHIGHCHI": {
   "events_without_date": 0,
   "discover|events_in_window": 956,
   "discover|finalized|no": 36,
   "discover|finalized|yes": 8,
   "discover|events_sampled": 8,
   "confirm|events_in_window": 497,
   "confirm|finalized|no": 40,
   "confirm|finalized|yes": 8,
   "confirm|events_sampled": 8
  },
  "KXHIGHMIA": {
   "events_without_date": 0,
   "discover|events_in_window": 328,
   "discover|finalized|no": 40,
   "discover|finalized|yes": 8,
   "discover|events_sampled": 8,
   "confirm|events_in_window": 497,
   "confirm|finalized|no": 40,
   "confirm|finalized|yes": 8,
   "confirm|events_sampled": 8
  },
  "KXHIGHAUS": {
   "events_without_date": 0,
   "discover|events_in_window": 325,
   "discover|finalized|no": 40,
   "discover|finalized|yes": 8,
   "discover|events_sampled": 8,
   "confirm|events_in_window": 497,
   "confirm|finalized|no": 40,
   "confirm|finalized|yes": 8,
   "confirm|events_sampled": 8
  },
  "KXHIGHLAX": {
   "events_without_date": 0,
   "discover|events_in_window": 0,
   "confirm|events_in_window": 224,
   "confirm|finalized|yes": 8,
   "confirm|finalized|no": 40,
   "confirm|events_sampled": 8
  },
  "KXHIGHDEN": {
   "events_without_date": 0,
   "discover|events_in_window": 0,
   "confirm|events_in_window": 270,
   "confirm|finalized|no": 40,
   "confirm|finalized|yes": 8,
   "confirm|events_sampled": 8
  },
  "KXHIGHPHIL": {
   "events_without_date": 0,
   "discover|events_in_window": 0,
   "confirm|events_in_window": 270,
   "confirm|finalized|yes": 8,
   "confirm|finalized|no": 40,
   "confirm|events_sampled": 8
  },
  "KXINX": {
   "events_without_date": 0,
   "discover|events_in_window": 498,
   "discover|finalized|no": 191,
   "discover|finalized|yes": 18,
   "discover|events_sampled": 18,
   "confirm|events_in_window": 345,
   "confirm|finalized|no": 487,
   "confirm|finalized|yes": 18,
   "confirm|events_sampled": 18
  },
  "KXNASDAQ100": {
   "events_without_date": 0,
   "discover|events_in_window": 513,
   "discover|finalized|no": 138,
   "discover|finalized|yes": 14,
   "discover|events_sampled": 14,
   "confirm|events_in_window": 345,
   "confirm|finalized|no": 331,
   "confirm|finalized|yes": 14,
   "confirm|events_sampled": 14
  },
  "KXINXU": {
   "events_without_date": 0,
   "discover|events_in_window": 198,
   "discover|finalized|yes": 44,
   "discover|finalized|no": 26,
   "discover|events_sampled": 6,
   "confirm|events_in_window": 1102,
   "confirm|finalized|yes": 801,
   "confirm|finalized|no": 690,
   "confirm|events_sampled": 6
  },
  "KXNASDAQ100U": {
   "events_without_date": 0,
   "discover|events_in_window": 199,
   "discover|finalized|yes": 49,
   "discover|finalized|no": 22,
   "discover|events_sampled": 6,
   "confirm|events_in_window": 1101,
   "confirm|finalized|no": 850,
   "confirm|events_sampled": 6,
   "confirm|finalized|yes": 455
  },
  "KXCPI": {
   "events_without_date": 0,
   "discover|events_in_window": 31,
   "discover|finalized|yes": 50,
   "discover|finalized|no": 60,
   "discover|events_sampled": 12,
   "confirm|events_in_window": 15,
   "confirm|finalized|yes": 37,
   "confirm|finalized|no": 52,
   "confirm|events_sampled": 12
  },
  "KXCPIYOY": {
   "events_without_date": 0,
   "discover|events_in_window": 15,
   "discover|finalized|yes": 113,
   "discover|finalized|no": 108,
   "discover|events_sampled": 12,
   "confirm|events_in_window": 15,
   "confirm|finalized|yes": 46,
   "confirm|finalized|no": 82,
   "confirm|events_sampled": 12
  },
  "KXPAYROLLS": {
   "events_without_date": 0,
   "discover|events_in_window": 11,
   "discover|finalized|yes": 37,
   "discover|finalized|no": 31,
   "discover|events_sampled": 11,
   "confirm|events_in_window": 15,
   "confirm|finalized|yes": 56,
   "confirm|finalized|no": 39,
   "confirm|events_sampled": 12
  },
  "KXU3": {
   "events_without_date": 0,
   "discover|events_in_window": 31,
   "discover|finalized|no": 85,
   "discover|events_sampled": 12,
   "discover|finalized|yes": 25,
   "confirm|events_in_window": 15,
   "confirm|finalized|yes": 60,
   "confirm|finalized|no": 39,
   "confirm|events_sampled": 12
  },
  "KXJOBLESSCLAIMS": {
   "events_without_date": 0,
   "discover|events_in_window": 0,
   "confirm|events_in_window": 9,
   "confirm|finalized|no": 45,
   "confirm|events_sampled": 9,
   "confirm|finalized|yes": 17
  },
  "KXFED": {
   "events_without_date": 0,
   "discover|events_in_window": 21,
   "discover|finalized|no": 32,
   "discover|events_sampled": 12,
   "discover|finalized|yes": 80,
   "confirm|events_in_window": 11,
   "confirm|finalized|yes": 65,
   "confirm|finalized|no": 37,
   "confirm|events_sampled": 11
  },
  "KXFEDDECISION": {
   "events_without_date": 0,
   "discover|events_in_window": 8,
   "discover|finalized|no": 33,
   "discover|finalized|yes": 8,
   "discover|events_sampled": 8,
   "confirm|events_in_window": 11,
   "confirm|finalized|no": 43,
   "confirm|finalized|yes": 11,
   "confirm|events_sampled": 11
  },
  "_run": {
   "stopped_at_time_limit": false,
   "passes_started": 3,
   "requests_ok": 4084,
   "refused": 2612
  }
 }
}
```
