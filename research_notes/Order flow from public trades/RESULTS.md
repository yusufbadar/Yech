# RESULTS: order flow from public trades

Data was reachable: Binance's public archive of every BTCUSDT and ETHUSDT perpetual-futures trade (4.0 billion trades, 18 months), after the data host was allowed for this session. The six LOCK months were never downloaded.

## Verdict

1. **What is real:** after a burst of one-sided aggressive trading (a jump in the number of trades, a bar dominated by large orders, an extreme 15-minute delta) the price drifts *back* over the next 1 to 15 minutes, the opposite of the "follow the delta" folklore; 4 of 150 base tests passed every mark, in both periods, against 0 or 1 lucky hits in 20 time-slid reruns.
2. **What is not:** the effect is worth 0.003% to 0.014% per trade against a cheapest possible round-trip cost of 0.10%, so **it is real and useless to a retail trader**; absorption, delta divergence, sweep-and-flip, every volume-profile level, VWAP bands, VWAP crosses and volume bursts did not pass, and nothing at all passed at 60 or 240 minutes.
3. **How sure:** very sure that none of these 15 signals, as written, pays a taker fee on Binance futures (the best one would need costs more than 7 times lower than the cheapest retail fee); fairly sure the small fade effect itself is real (same sign in 16 of 18 months for the best rule); not sure at all about anything a resting order book would show, because that was not tested.

## Scoreboard

One row per signal and bar size. "Gross" is the average return per trade in the direction the folklore says (see `PLAN.md`), minus the normal return for that time of day, before costs; **a negative number means the opposite direction is what happened**. The row shows the horizon with the largest DISCOVER t (or, where a row has a REAL horizon, the strongest REAL one). "Luck" is the largest t the same test reached in 20 reruns with the signals slid by whole days. "Break-even cost per side" is the fee plus half-spread at which the CONFIRM effect would be exactly zero. "Left after cheap cost" trades the direction DISCOVER found and pays 2 x (0.05% fee + 0.0002% half spread) = 0.100%.

DISCOVER = 12 months 2021-02 to 2023-11, CONFIRM = 6 months 2024-02 to 2025-05, both symbols pooled, t-values clustered by day. The complete grid (5 horizons x 2 bar sizes x 47 settings = 470 tests, with BTC and ETH separately, buy and sell signals separately, and one-bar-late) is in `results/full_grid.md`.

| Signal | Bar | Horizon shown | Events DISC / CONF | Gross DISC | t DISC | Gross CONF | t CONF | Luck: largest slid t | Break-even cost per side | Left after cheap cost | Verdict | REAL at |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| delta | 1m | 5m | 30214 / 14303 | -0.0020% | -1.5 | +0.0023% | +1.5 | 2.2 | 0.0011% | -0.103% | NOT REAL (fails 1,2,4,5) | - |
| delta | 5m | 1m | 7811 / 3920 | -0.0069% | -4.8 | +0.0011% | +0.8 | 3.2 | 0.0006% | -0.102% | NOT REAL (fails 2,4) | - |
| cvd15 | 1m | 5m | 43771 / 21831 | -0.0095% | -4.2 | -0.0010% | -0.4 | 2.3 | 0.0005% | -0.099% | NOT REAL (fails 2,4) | - |
| cvd15 | 5m | 1m | 8862 / 4372 | -0.0082% | -4.9 | -0.0037% | -2.6 | 2.9 | 0.0018% | -0.097% | REAL BUT USELESS TO A RETAIL TRADER | 1m |
| cvd60 | 1m | 5m | 50237 / 26670 | -0.0074% | -3.0 | -0.0010% | -0.4 | 2.7 | 0.0005% | -0.099% | NOT REAL (fails 1,2) | - |
| cvd60 | 5m | 1m | 10156 / 5393 | -0.0117% | -5.5 | -0.0029% | -1.7 | 2.9 | 0.0015% | -0.097% | NOT REAL (fails 2) | - |
| large | 1m | 5m | 87912 / 73180 | -0.0038% | -4.3 | -0.0028% | -3.6 | 2.2 | 0.0014% | -0.098% | REAL BUT USELESS TO A RETAIL TRADER | 5m, 15m |
| large | 5m | 1m | 7972 / 10100 | -0.0027% | -2.0 | +0.0012% | +1.1 | 2.2 | 0.0006% | -0.102% | NOT REAL (fails 1,2,4,5) | - |
| count | 1m | 5m | 43287 / 20335 | -0.0140% | -4.5 | -0.0134% | -4.3 | 1.7 | 0.0067% | -0.087% | REAL BUT USELESS TO A RETAIL TRADER | 5m |
| count | 5m | 15m | 9530 / 4630 | -0.0165% | -1.9 | +0.0028% | +0.3 | 1.8 | 0.0014% | -0.103% | NOT REAL (fails 1,2,4) | - |
| avgsize | 1m | 5m | 22842 / 13121 | -0.0039% | -1.3 | -0.0063% | -2.0 | 1.4 | 0.0031% | -0.094% | NOT REAL (fails 1,4,5) | - |
| avgsize | 5m | 240m | 4835 / 2560 | -0.0368% | -1.1 | +0.0521% | +1.5 | 2.3 | 0.0260% | -0.153% | NOT REAL (fails 1,2,4,5) | - |
| absorb | 1m | 1m | 290 / 276 | +0.0078% | +1.1 | +0.0016% | +0.2 | 2.2 | 0.0008% | -0.099% | NOT REAL (fails 1,2,4,5) | - |
| absorb | 5m | 1m | 6 / 8 | +0.0136% | n/a | -0.0181% | n/a | n/a | 0.0091% | -0.119% | TOO FEW EVENTS | - |
| diverg | 1m | 5m | 78191 / 42456 | +0.0061% | +4.1 | +0.0017% | +1.2 | 1.4 | 0.0008% | -0.099% | NOT REAL (fails 2) | - |
| diverg | 5m | 1m | 14586 / 8515 | +0.0072% | +4.3 | -0.0011% | -0.9 | 2.6 | 0.0006% | -0.102% | NOT REAL (fails 2) | - |
| sweep | 1m | 1m | 7131 / 3864 | -0.0041% | -1.5 | -0.0016% | -0.7 | 2.2 | 0.0008% | -0.099% | NOT REAL (fails 1,2,3,4,5) | - |
| sweep | 5m | 60m | 1157 / 793 | +0.0398% | +1.4 | -0.0399% | -1.1 | 2.8 | 0.0200% | -0.140% | NOT REAL (fails 1,2,4,5) | - |
| va_dev | 1m | 1m | 16934 / 8943 | -0.0017% | -1.4 | +0.0019% | +1.2 | 2.0 | 0.0009% | -0.102% | NOT REAL (fails 1,2,4,5) | - |
| va_dev | 5m | 1m | 7695 / 3987 | +0.0060% | +2.5 | -0.0040% | -2.2 | 2.5 | 0.0020% | -0.104% | NOT REAL (fails 1,2,4) | - |
| va_prior | 1m | 240m | 7832 / 3911 | -0.0629% | -1.4 | -0.1304% | -2.7 | 2.1 | 0.0652% | +0.030% | NOT REAL (fails 1,4,5) | - |
| va_prior | 5m | 5m | 3461 / 1713 | -0.0092% | -2.0 | -0.0037% | -0.6 | 1.8 | 0.0018% | -0.097% | NOT REAL (fails 1,2,4,7) | - |
| poc_prior | 1m | 5m | 6879 / 3361 | +0.0092% | +2.4 | -0.0013% | -0.4 | 2.0 | 0.0006% | -0.102% | NOT REAL (fails 1,2,4) | - |
| poc_prior | 5m | 1m | 3927 / 2043 | -0.0028% | -1.4 | -0.0041% | -2.0 | 2.1 | 0.0021% | -0.096% | NOT REAL (fails 1,4,5) | - |
| vwap_band | 1m | 60m | 8207 / 4435 | -0.0311% | -1.2 | +0.0085% | +0.3 | 2.2 | 0.0043% | -0.109% | NOT REAL (fails 1,2,3,4,5) | - |
| vwap_band | 5m | 1m | 3353 / 1798 | +0.0089% | +1.6 | -0.0034% | -0.6 | 2.6 | 0.0017% | -0.104% | NOT REAL (fails 1,2,5) | - |
| vwap_cross | 1m | 1m | 22058 / 11245 | -0.0010% | -1.3 | +0.0001% | +0.1 | 2.4 | 0.0000% | -0.100% | NOT REAL (fails 1,2,4,5) | - |
| vwap_cross | 5m | 1m | 10290 / 4958 | -0.0030% | -2.1 | -0.0001% | -0.1 | 2.0 | 0.0000% | -0.100% | NOT REAL (fails 1,2,4) | - |
| burst | 1m | 5m | 37631 / 19166 | -0.0089% | -2.5 | -0.0111% | -4.0 | 2.1 | 0.0055% | -0.089% | NOT REAL (fails 1,4) | - |
| burst | 5m | 1m | 8702 / 4299 | -0.0061% | -1.5 | +0.0075% | +1.7 | 2.4 | 0.0037% | -0.108% | NOT REAL (fails 1,2,4,5) | - |

Fail codes: 1 = DISCOVER |t| below 4.0; 2 = CONFIRM wrong sign or |t| below 2; 3 = BTC and ETH disagree; 4 = a neighbour setting has the other sign or |t| below 2; 5 = a time-slid rerun scored higher; 7 = sign flips when entered one bar late. (6 is the peek test: 0 mismatches in 80,911,111 rebuilt signal values, all signals.)

**Count of tests: 470** (150 base + 320 neighbours), all fixed in `PLAN.md` before the data was downloaded. Pass mark for that many: |t| of 4.0.

**Luck check.** Tests at |t| >= 4.0 in DISCOVER: **26 real** (10 of them base tests) against **0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1** in the 20 slid reruns. The real count is clearly above luck. Of the 10 base tests, 8 point *against* the folklore direction and only 4 also hold in CONFIRM.

### The four that are real

| Signal (1-minute or 5-minute bar) | Then | DISCOVER | CONFIRM | Break-even cost per side | Cheapest retail cost per side | Verdict |
|---|---|---|---|---|---|---|
| Trade-count burst, 1m bar | price moves against the burst over the next 5 min | 0.0140% per trade, t 4.5 | 0.0134%, t 4.3 | 0.0067% | 0.0502% | real and useless to a retail trader |
| Large orders are half the bar's volume, 1m bar | against them over 15 min | 0.0057%, t 4.0 | 0.0049%, t 3.8 | 0.0024% | 0.0502% | real and useless to a retail trader |
| same | against them over 5 min | 0.0038%, t 4.3 | 0.0028%, t 3.6 | 0.0014% | 0.0502% | real and useless to a retail trader |
| 15-minute delta extreme, 5m bar | against it over 1 min | 0.0082%, t 4.9 | 0.0037%, t 2.6 | 0.0018% | 0.0502% | real and useless to a retail trader |

A signal worth 0.02% per trade is real and useless to a retail trader. These are worth 0.003% to 0.014%.

### What the chart shows versus what you can trade (the peek trap)

The bar that fires the signal has already moved. A 1-minute bar with a delta extreme moves 0.106% in the direction of the delta *during that bar*; a trade-count burst bar moves 0.184% (0.412% on 5-minute bars). That is what makes these tools look powerful on a replay. From the first trade of the *next* bar the average is 0.001% to 0.014% the **other** way. Measuring a signal at the close of a bar and filling at that bar's price turns nothing into a fortune; every number here starts at the next bar's first trade.

### Traded one position at a time, against holding

The search counts every signal, including the tenth in a row during one burst. A trader holds one position at a time, so the frozen rules were also run that way (`results/frozen_open_parts.csv`). Returns are sums of log returns per year, average of BTC and ETH.

| Rule | Part | Trades | Gross per trade (t) | After cheap cost, per trade | Winners after cost | Per year, no cost at all | Per year, cheap cost | Time in market | Alpha vs holding, no cost (t) | Holding, per year |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 fade count burst, 5 min | DISCOVER | 19,430 | +0.0049% (1.1) | -0.0955% | 36% | +51%, Sharpe 1.2, worst drop -30% | -988% (account gone) | 10% | +55% (1.3) | -41%, vol 83%, worst drop -92% |
| 1 | CONFIRM | 8,946 | +0.0059% (1.3) | -0.0945% | 34% | +55%, Sharpe 1.9, worst drop -11% | -887% | 9% | +68% (1.6) | +144%, vol 61%, worst drop -27% |
| 2 fade large orders, 15 min | DISCOVER | 34,730 | +0.0066% (3.0) | -0.0938% | 32% | +125%, Sharpe 3.2, worst drop -21% | -1731% | 53% | +127% (3.1) | as above |
| 2 | CONFIRM | 22,335 | +0.0033% (1.4) | -0.0971% | 32% | +77%, Sharpe 2.0, worst drop -20% | -2275% | 67% | +91% (1.7) | as above |
| 3 fade 15-min delta extreme, 1 min | DISCOVER | 8,862 | +0.0081% (4.9) | -0.0923% | 14% | +39%, Sharpe 5.0, worst drop -3% | -435% | 1% | +38% (4.8) | as above |
| 3 | CONFIRM | 4,372 | +0.0036% (2.5) | -0.0968% | 8% | +17%, Sharpe 3.6, worst drop -1% | -444% | 1% | +18% (2.8) | as above |

Read the "no cost at all" column as what a firm with zero fees and no spread would see, not as something available to you. At the standard 0.10% fee and at double cost the losses roughly double and quadruple (same file). Note that rule 1 loses most of its edge when traded one position at a time (0.0049% instead of 0.0140%): much of the average came from repeated signals inside the same burst.

## Frozen rules

Frozen after CONFIRM and before any LOCK month was fetched, by the rule in `PLAN.md` (the REAL signals with the largest CONFIRM effect, one per family). **All three are STAY OUT signals**: the claim being locked in is "the fade is real and far too small to trade", not "trade this".

Symbols: Binance USD-margined perpetuals BTCUSDT and ETHUSDT. `z(x)` = (x - average of x over the previous 1440 minutes of bars) / its standard deviation over the same bars, current bar excluded. "Net buying" = aggressive buy volume > aggressive sell volume in the bar.

1. **Count burst (STAY OUT; on paper a SELL after net buying, a BUY after net selling).** 1-minute chart. When `z(ln(number of trades in the bar)) >= 2`: if the bar was net buying, sell; if net selling, buy. Enter at the first trade of the next 1-minute bar, exit at the first trade 5 minutes after entry.
2. **Large-order bar (STAY OUT; same directions).** 1-minute chart. A "large order" is a run of trades in the same millisecond on the same side whose dollar value is at or above the 99th percentile of yesterday's (UTC) orders. When large orders make up at least 50% of the bar's volume: if large buys exceed large sells, sell; otherwise buy. Enter at the next bar's first trade, exit 15 minutes later.
3. **15-minute delta extreme (STAY OUT; same directions).** 5-minute chart. `imb = (sum of delta over the last 3 bars) / (sum of volume over the last 3 bars)`. When `z(imb) >= 2` sell, when `z(imb) <= -2` buy (z over the previous 288 bars). Enter at the first trade of the next minute, exit 1 minute later.

Pine Script v6 notes: TradingView bars carry neither trade counts nor order sizes, so rules 1 and 2 cannot be coded exactly. The nearest chart proxy for rule 1 is a volume burst (`z(ln(volume)) >= 2`, direction by close versus open), which is the "burst" row above: same sign, but it did not reach the DISCOVER bar. Rule 3 can be approximated with a lower-timeframe volume delta (`ta.requestVolumeDelta` from the TradingView `ta` library), which guesses the aggressor from price moves rather than reading the exchange's flag. Since all three are STAY OUT, the useful Pine translation is: **do not add any of these as an entry trigger expecting it to pay for itself.**

Claims for the locked months, written before opening them:
- A. each rule's fade is still there (all events, minus normal: positive, t >= 2);
- B. each is still below the cheap round-trip cost of 0.10% per trade.

I expect B to hold for all three and A to hold for rules 1 and 2; rule 3 is the shakiest (CONFIRM t of only 2.6, and it already fails claim A on the last two CONFIRM months alone: `python3 run_locked.py 2025-02 2025-05` gives t 1.3).

Open the lock with one command (downloads 12 files of about 0.5 GB each, deletes them after use, prints both claims as HOLDS or FAILS):

    ./run_locked.sh 2025-08 2026-11

Add `--every` to use every calendar month in the range instead of the six sampled ones.

## How it could be wrong

1. **"Nothing works" only covers these 15 definitions, and the rare ones were weakly tested.** Absorption fired only 290 times on 1-minute bars in DISCOVER and 6 times on 5-minute bars (too few to test at all). At 240 minutes, 17 of 29 testable base tests could not have detected even a cost-sized effect (their 4-standard-error threshold is above 0.10%; median 0.127%, worst 0.329% for absorption). So a different definition, or a long-horizon edge of about 0.1% to 0.3% in a rare signal, could exist and be missed. At 1 to 15 minutes the test was sharp enough: every signal but absorption would have shown a 0.10% edge at t = 4.
2. **One cost-sized number was thrown out by the rules.** Re-entering yesterday's value area on 1-minute bars was followed by a move *against* the "80% rule" of 0.130% over 240 minutes in CONFIRM (t 2.7), more than the cheap cost. It is not counted because DISCOVER showed only 0.063% (t 1.4), neighbours disagree and slid reruns scored higher. With 150 base tests one such CONFIRM number is expected by chance, but it is the first thing I would attack.
3. **The fade may be a Binance-perpetuals thing and is smaller than the headline suggests.** It is about three times larger in the wild half of months than the calm half (rule 1: 0.021% against 0.0067%) and larger after selling bursts than buying bursts (0.024% against 0.003% in DISCOVER), which smells like forced liquidations bouncing, a mechanism stock-index futures do not have. Traded one position at a time, rule 1 falls to 0.005% per trade with t 1.1. The sample is every third month of one exchange; funding payments (about 0.01% per 8 hours) were ignored; aggressor flags were taken as given.

## Details

### Data

- Binance USD-margined perpetual futures, BTCUSDT and ETHUSDT, `aggTrades` monthly files from `data.binance.vision`, every file checked against its published SHA-256. 36 month-files, 4,038 million trades, 1,555,200 minutes.
- DISCOVER: 2021-02, 05, 08, 11; 2022-02, 05, 08, 11; 2023-02, 05, 08, 11. CONFIRM: 2024-02, 05, 08, 11; 2025-02, 05. LOCK (never downloaded): 2025-08, 11; 2026-02, 05, 08, 11. The download script refuses LOCK months.
- Calm and wild are both in there: 1-minute volatility ranges from 0.05% (2025-05, 2023-05) to 0.20% BTC / 0.33% ETH (2021-05). Per-month table: `results/data_quality.csv`.
- **Holes in the archive**, found by the bad-minute rule and confirmed against Binance's own klines: 24 to 25 minutes on 2021-05-19 (the crash-day outage; trading shows in klines but the trades are absent from the archive), 29 minutes in 2021-02, 64 in 2022-05, three whole days 2022-08-28 to 30, and two whole days 2022-11-07 and 2022-11-14. All dropped with a margin of 5 minutes before and 60 after: 15,812 minutes, 1.02% of the sample. The two missing November 2022 days sit around the FTX collapse, so the wildest stretch of that month is under-represented.
- **Cross-check against Binance's 1-minute klines** (8 month-files, `results/klines_check.txt`): total volume and total taker-buy volume agree to within 0.003%; the per-minute delta share correlates 0.9998 to 0.9999; 0.01% to 0.02% of volume sits in the neighbouring minute (trades stamped in the last milliseconds of a minute). Practical note: Binance klines already contain taker-buy volume, so per-bar delta needs no trade files; only order sizes, the volume profile and trade counts do.
- Builder checks: bars from made-up trades equal a slow pandas rebuild (`test_synthetic.py`); in every month one day was rebuilt from only its first 700 minutes of trades and matched (0 mismatches in 36 files).

### Costs

- Taker fee: 0.05% per side (Binance futures base tier, the cheapest a retail account gets without volume discounts) and 0.10% per side (the rulebook's crypto default, also the spot fee). Double: 0.20%.
- Half spread, estimated from trades (price change between two trades under 100 ms apart whose aggressor side flips, median per hour): 0.00009% for BTC and 0.00021% for ETH. One tick, in other words. Even measured as a mean in the minute right after a rule-1 signal (which includes price movement, so it overstates) it is 0.0016% in DISCOVER and 0.0008% in CONFIRM. **The fee is the whole cost; the spread is a rounding error on these two contracts.**
- Round trip: cheap 0.100%, standard 0.200%, double 0.400%. The best real effect is 0.013% to 0.014%.

### The traps named in the brief

- **Outage minutes:** dropped, see Data.
- **Same-bar peek:** entry is the first trade of the next bar; the size of the illusion is quantified above; the rebuilt-on-shortened-data test shows 0 mismatches.
- **One-minute effects belong to market makers:** confirmed. Every real effect lives at 1 to 15 minutes and is 7 to 36 times smaller than a taker's cheapest cost per side. Whether a resting (maker) order could collect it cannot be tested with trades: a maker fill happens exactly when the flow runs against you, and you need the order book and queue position to simulate that.
- **One exchange:** these are Binance futures trades only. Spot, other venues and options flow are invisible here. A burst on Binance that is matched by opposite flow elsewhere looks one-sided in this data.

### What this says about heatmaps, footprint charts and stock-index futures

What was tested: the *trade-based* tools (delta, cumulative delta, footprint-style absorption and large-trade detection, volume profile, VWAP). What was **not** tested: anything about resting orders, which is the whole content of a heatmap such as Bookmap (size sitting in the book, pulling and stacking, icebergs, spoofing). No conclusion here applies to those.

Plausibly carries over to stock-index futures:
- The method and the peek warning. On any market, the signal bar's own move is not yours; measure from the next trade.
- The direction of the surprise: aggressive bursts tend to be followed by a small give-back, not continuation. Short-term reversal after liquidity-taking is a general market-making effect, so the sign probably transfers. The size does not.
- Profile levels, VWAP bands and divergence carrying no measurable information at fixed thresholds. There is no crypto-specific reason for that, but it is an expectation, not a result.

Does not carry over:
- **The cost arithmetic.** A crypto taker pays 0.05% to 0.10% of the position per side. On an index future the cost is one tick of spread plus a few dollars of commission per contract, which is a much smaller share of the contract's value. So "0.01% is useless" is a statement about crypto fees. On index futures an effect of that size would be around the size of the cost, and the question has to be measured there, not inferred from here.
- **The mechanism.** Crypto perpetuals have high leverage and automatic liquidations that dump market orders into the book; the fade after selling bursts looks like that. Index futures have margin calls, not an automatic liquidation engine, a cash-session open and close with auctions, and far more professional market makers, so any leftover is likely smaller and faster.
- **The session definition.** Here a "session" is a UTC day because crypto never closes. On index futures the volume profile and VWAP are anchored to the cash session, which is a real event. The profile results here are the weakest to transfer.

What someone would have to buy to test it properly on index futures:
- CME Globex historical **market-by-order (MBO)** data, or at least trades with the exchange's aggressor flag plus full depth (MDP 3.0), for ES and NQ. Sold by CME DataMine and by resellers such as Databento. Trades with the aggressor flag are enough for everything in this study; the order-by-order book is needed for the heatmap questions (resting size, cancels, queue position, maker fills).
- Under this repository's rules only data up to 2016-12-31 may be opened, with later years locked, so the purchase has to reach back before 2017 to leave a discovery and a confirmation period.

### Rerun

    ./run_all.sh                           # everything on DISCOVER + CONFIRM, about 19 GB of downloads, deleted as it goes
    python3 summary.py                     # prints the headline numbers quoted above from results/
    ./run_locked.sh 2025-08 2026-11        # the coordinator's one command for the locked months

Files: `PLAN.md` (written first), `config.py` (months, costs, pass marks), `build_bars.py` (trades to 1-minute bars), `signals.py` (the 15 signals), `study.py` (outcomes, t-values, search, luck check, verdicts), `leak_test.py` (peek test), `frozen.py` (frozen rules against holding), `extras.py` (calm/wild, legs, same-bar move), `validate_klines.py`, `test_synthetic.py`. Needs Python 3 with numpy, pandas and pyarrow. No price data is committed.
