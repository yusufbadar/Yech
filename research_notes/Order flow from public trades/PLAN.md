# PLAN: order flow from public trades

Written 2026-12-31, before any data was downloaded and before any test was run.

## Question

Do trade-based order-flow signals (delta, cumulative delta, large trades, absorption, divergence, sweeps, volume profile,
VWAP bands, volume bursts) predict the next 1 to 240 minutes by more than a retail trader's costs?

## Data

- Source: Binance public archive, `https://data.binance.vision/data/futures/um/monthly/aggTrades/<SYMBOL>/<SYMBOL>-aggTrades-<YYYY-MM>.zip`.
  No key, no login. Every file is checked against its published SHA-256 checksum.
- Market: USD-margined perpetual futures, **BTCUSDT** and **ETHUSDT** (the two most traded crypto contracts on the largest exchange).
  Perpetual futures, not spot, because (a) they are the most liquid, (b) the taker fee is the lowest a retail account gets
  (0.05% a side), (c) they are the closest crypto relative of a stock-index future, and (d) spot BTCUSDT had a zero-fee
  period (2022-23) that distorts volume.
- Each row: price, size, time (ms), and `is_buyer_maker` (true = the aggressor was the seller).
- Sample rule (mechanical, no hand-picking): the newest complete month (2026-11) and every third month before it, 24 months.

| Part | Months | Use |
|---|---|---|
| DISCOVER (first half, 12) | 2021-02, 2021-05, 2021-08, 2021-11, 2022-02, 2022-05, 2022-08, 2022-11, 2023-02, 2023-05, 2023-08, 2023-11 | search |
| CONFIRM (next quarter, 6) | 2024-02, 2024-05, 2024-08, 2024-11, 2025-02, 2025-05 | one confirmation pass |
| LOCK (newest quarter, 6) | 2025-08, 2025-11, 2026-02, 2026-05, 2026-08, 2026-11 | never downloaded by me; only `run_locked.sh` may fetch them |

- The download script refuses LOCK months unless `OF_UNLOCK=1` is set, and only `run_locked.sh` sets it.
- If the archive is unreachable: say so in line 1 of `RESULTS.md`, open the pull request, stop. Nothing is filled in from memory.
- If a month is missing or fails its checksum it is skipped and named in the results. It is not replaced.

## Bars (built from trades, 1-minute; 5-minute bars are sums of five 1-minute bars on the clock)

Per minute: first/high/low/last trade price, volume, taker-buy volume, taker-sell volume, notional, number of trades,
number of "orders" (consecutive trades with the same millisecond and the same aggressor side count as one market order),
large-order buy and sell volume, session VWAP and its volume-weighted standard deviation, developing volume profile.

- **Session** = one UTC day (crypto has no close; this is the convention on most crypto charts).
- **Large order** = order notional at or above the 99th percentile of the *previous* UTC day's orders (so it is known in advance).
- **Volume profile**: volume by price in bins of 0.05% of price, built minute by minute from real trades.
  Point of control (POC) = the bin with most volume so far. Value area = start at the POC and keep adding the larger
  neighbouring bin until 70% of the volume is covered (60% and 80% as neighbours).
- **Spread** is not in the data. It is estimated from trades: the size of the price change between two consecutive trades
  less than 100 ms apart whose aggressor side flips (a buy at the ask followed by a sell at the bid), median per hour.
- **Bad minutes** (dropped): a minute with no trade, or a break in the trade-ID sequence (missing data), plus the 5 minutes
  before and 60 minutes after. No signal is taken in them and any trade whose holding window touches one is dropped.
- The first UTC day of every month is warm-up only (no previous-day threshold, no previous-day profile).

## Signals

`B` = bar size (1 or 5 minutes). `z(x)` = (x minus its mean over the previous 1440 minutes of bars) / its standard deviation
over the same bars; the current bar is never inside its own window. `D` = buy minus sell volume, `V` = volume, `dr = D/V`.
`zV = z(ln V)`. Each signal has a direction `s` (+1 buy, -1 sell) taken from the trading folklore. A significantly negative
result means the opposite direction is the real one; both count (two-sided).

| # | Name | Fires when | Direction s | Base | Neighbours |
|---|---|---|---|---|---|
| 1 | delta | `abs(z(dr)) >= k` | sign of z (follow the flow) | k=2 | 1.5, 2.5 |
| 2 | cvd15 | imbalance of the last 15 min `sum D / sum V`, `abs(z) >= k` | sign of z | k=2 | 1.5, 2.5 |
| 3 | cvd60 | same over the last 60 min | sign of z | k=2 | 1.5, 2.5 |
| 4 | large | large-order volume / V `>= q` | sign of (large buys - large sells) | q=0.5 | 0.35, 0.65 |
| 5 | count | `z(ln trades) >= k` | sign of D | k=2 | 1.5, 2.5 |
| 6 | avgsize | `z(ln(V / orders)) >= k` | sign of D | k=2 | 1.5, 2.5 |
| 7 | absorb | `zV >= k` and `abs(dr) >= 0.3` and `abs(ln(close/open)) <= m` x (std of that over the previous 1440 min) | against the flow: -sign(D) | k=2, m=0.25 | k=1.5; k=2.5; m=0.5; dr>=0.2 |
| 8 | diverg | close is the highest of the last n closes and cumulative delta is not the highest of its last n values: sell. Mirror for lows: buy | as stated | n=30 | 20, 45 |
| 9 | sweep | a bar's low is below the lowest low of the previous 60 min, with `zV >= 2` and `dr <= -0.2`; then the next k bars together are net buying: buy at the close of the k-th. Mirror for highs: sell | as stated | k=2 | 1, 3 |
| 10 | va_dev | at least 120 min into the session, close crosses out of the developing value area | back toward value (fade) | 70% | 60%, 80% |
| 11 | va_prior | previous close outside yesterday's value area, this close back inside ("80% rule") | toward the far side of the value area | 70% | 60%, 80% |
| 12 | poc_prior | bar touches yesterday's POC from one side and closes back on that side | bounce away from the POC | rejection | any touch; first rejection of the session only |
| 13 | vwap_band | at least 60 min into the session, close crosses outside session VWAP +/- k standard deviations | back toward VWAP (fade) | k=2 | 1.5, 2.5 |
| 14 | vwap_cross | at least 60 min into the session, close crosses the session VWAP and `dr` agrees with the cross | with the cross | delta agrees | no delta filter; delta agrees and `zV >= 1` |
| 15 | burst | `zV >= k` and close != open | sign of (close - open) | k=2 | 1.5, 2.5 |

## Outcome

- Entry = first trade of the 1-minute bar after the signal bar has closed. Exit = first trade of the 1-minute bar
  1, 5, 15, 60 and 240 minutes later. Log return, times `s`.
- Minus the normal return: the mean return over the same horizon of *all* valid minutes of the same symbol, same part
  (DISCOVER / CONFIRM / LOCK) and same 15-minute time-of-day slot. Same window, same clock time: like with like.
- One number per day: t-values are clustered by UTC day, with BTC and ETH on the same day in the same cluster
  (they move together). A signal that fires 500 times in one wild day is one observation.

## Test count and pass marks

- Base tests: 15 signals x 2 bar sizes x 5 horizons = **150**. Neighbour tests: 32 neighbour settings x 2 x 5 = **320**. Total **470**.
- **REAL** needs all of:
  1. DISCOVER `|t| >= 4.0` at the base setting (the bar for hundreds of tests; Bonferroni for 470 two-sided tests at 5% is 3.9);
  2. CONFIRM same sign and `|t| >= 2.0`;
  3. same sign in BTC alone and ETH alone in DISCOVER;
  4. every neighbour setting has the same sign in DISCOVER with `|t| >= 2`;
  5. luck check: the whole 470-test search is rerun 20 times with all signals slid by 7, 11, 17, 23, 31, 41, 53, 61, 73, 89 days
     forward and backward (whole days, so time of day is kept); the test's real `|t|` must beat its largest slid `|t|`,
     and the real count of `|t| >= 4` must be clearly above the slid counts (reported side by side);
  6. peek test: signals rebuilt on data cut off at random minutes must equal the full-data signals; zero mismatches;
  7. still the same sign when the entry is one signal bar late.
- **Costs** (per round trip = 2 sides): cheap = 2 x (0.05% taker fee + half spread); standard = 2 x (0.10% + half spread);
  double = 2 x (0.20% + half spread). Break-even cost per side = gross effect per trade / 2.
- **USABLE** = REAL and CONFIRM gross per trade above the cheap round-trip cost. Otherwise **REAL BUT USELESS TO A RETAIL TRADER**
  (those words). Everything else: **NOT REAL**.
- Scoreboard: one row per signal and bar size showing the horizon with the largest DISCOVER `|t|`; the full 150 + 320 grid goes in `results/`.

## Frozen rules

At most 3, chosen after CONFIRM and before LOCK: the REAL signals with the largest CONFIRM gross effect per trade, one per
signal family. If none beats costs they are frozen anyway and labelled STAY OUT, so the locked months test the claim
"real but below costs" rather than nothing. For each: non-overlapping trades, net of cost, return per year, volatility,
Sharpe, worst drop, share of time invested, alpha against holding with t-value.
`run_locked.sh <first YYYY-MM> <last YYYY-MM>` downloads those months and runs exactly the frozen rules.

## Descriptive extras (reported for REAL signals only, not part of the search)

Long and short legs separately; calm half versus wild half of months (by realised volatility); spread in the minute
after the signal; t-value with 5-day clusters for the 60 and 240 minute horizons.

## Known limits, stated up front

- Trades only. No resting order book, so nothing a heatmap shows (resting size, pulling, spoofing) is tested.
- One exchange. Binance futures flow is a fraction of all BTC/ETH flow (spot, other venues, options).
- Crypto perpetuals are not Nasdaq futures: 24 hours, no auction, funding payments (ignored here; about 0.01% per 8 hours).
- Aggressor flags come from the exchange and are taken as given outside bad minutes.

## Amendments

(Append below with a date, before running anything new.)
