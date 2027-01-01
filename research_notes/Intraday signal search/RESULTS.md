# Intraday signal search: results (run 2026-12-31)

## Verdict

**Nothing survived.** The machine tried 40,416 day-trade ideas on 5-minute data and not one passed the bars set in PLAN.md.
Only 3 ideas looked strong in the first period (2016-2019), all 3 faded in the second period (2020-2022), and even the best of them earns less than the cost of trading it.
There is no rule to freeze, so the locked years (2023-2026) were not opened and stay unused.

## The counts

All numbers in this section come from `node mine_intraday.js` (saved in `run_log.txt`).

| | Funds (16) | Stocks (28) | Both |
|---|---|---|---|
| Rules tested | 10,104 | 10,104 | 20,208 |
| Ideas (each rule read both ways: long or short) | 20,208 | 20,208 | **40,416** |
| Rules with at least 150 signal days in 2016-2019 | 4,492 | 5,658 | 10,150 |
| Passed discovery (t of 4 or more) | 0 | 3 | 3 |
| Also passed confirm (same direction, t of 2.5 or more) | 0 | 0 | 0 |
| Also cleared double costs = **real winners** | 0 | 0 | **0** |
| **Luck winners** (7 slides: 100, 200, ... 700 days) | 0 in every slide | 0 in every slide | **0** |

"t" is a score for how far an average is from zero compared with its day-to-day noise. Around 2 happens by luck all the time when you test thousands of ideas; 4 is rare.

A "rule" is: a clock time + one or two conditions + an exit. Long and short are mirror images (the short result is the long result with the sign flipped), so each rule counts as two ideas but is one test.

### Real versus luck, looked at more loosely

Since nothing passed, here is a weaker count to show how close real and luck are: rules with t of 3 or more in 2016-2019.

| | Real | Luck, average of 7 slides | Luck, worst slide |
|---|---|---|---|
| Funds | 7 | 7.1 | 17 |
| Stocks | 28 | 7.9 | 19 |

Funds look exactly like luck. Stocks show a bit more than luck, which hints at a small real effect (see the 3 rules below), but it is far too small to pay for trading.

"Luck slide" means: keep every signal exactly as it was, but move it 100 to 700 days away from the prices it belonged to, and rerun everything. Any winner found that way is luck by construction.

## Scoreboard of survivors

None.

### The 3 that passed discovery and then failed (stocks panel, all long)

Averages are per signal day (all stocks in the signal that day averaged into one number), after taking away each stock's normal return over the same clock window in the same period. Stock cost = 0.04% per side = 0.08% in and out. Double costs = 0.16%.

| Rule (in words) | Days 2016-19 / 2020-22 | t 2016-19 / 2020-22 | Average before costs | After costs (0.08%) | After double costs (0.16%) | Why it failed |
|---|---|---|---|---|---|---|
| 11:00: stock is unusually far above its average traded price of the day AND SPY is above yesterday's high. Hold 60 minutes. | 266 / 212 | 4.38 / 1.57 | 0.069% / 0.045% | -0.011% / -0.035% | -0.091% / -0.115% | confirm t below 2.5; loses after costs |
| 15:30: stock had a low overnight gap AND SPY is in the top 20% of its day's range. Hold to 16:00. | 210 / 207 | 4.11 / 1.03 | 0.073% / 0.032% | -0.007% / -0.048% | -0.087% / -0.128% | confirm t below 2.5; loses after costs |
| 11:00: stock had a high overnight gap AND is in the top 20% of its day's range. Hold 60 minutes. | 456 / 338 | 4.10 / 2.47 | 0.087% / 0.108% | 0.007% / 0.028% | -0.073% / -0.052% | confirm t 2.47, just under 2.5; and it does not clear double costs anyway |

The third one is the closest miss. Even if its confirm score had been 2.5, it would have failed the cost bar: it makes about 0.09% to 0.11% per trade and double costs are 0.16%. These are NOT frozen rules and must not be tested on the locked years as if they were.

## Frozen rules to test once on 2023-2026

None. There is nothing to test.

## What was searched

Decision times: 10:00, 11:00, 13:00, 15:00, 15:30 New York (decided at the close of a 5-minute bar).
Entry: the open of the next 5-minute bar. Exits: 30 minutes later, 60 minutes later, or the 16:00 close (where two of these are the same moment they are counted once). Never held overnight.

Conditions (42 in all: 20 about the market itself, the same 20 about SPY as a read on the whole market, 2 about the sector funds):

- Overnight gap low / high (today's open against yesterday's close)
- First-30-minute return low / high
- Return since the open low / high
- Price in the bottom 20% / top 20% of today's range so far
- Price unusually far below / above VWAP (VWAP = the average price paid today, weighted by volume)
- Volume so far under 0.7x / over 1.5x the average of the same clock window on the prior 20 full days
- Price below the pre-market low / above the pre-market high
- Price below yesterday's low / above yesterday's high
- Yesterday's return low / high
- Yesterday closed in the bottom 20% / top 20% of its range
- At least 6 of the 9 SPDR sector funds in the bottom 20% / top 20% of their day's range

"Low" and "high" for gap, returns and VWAP distance mean: below the 12th lowest / above the 12th highest of that same market's previous 60 full days (roughly its lowest / highest fifth). Every cut-off uses only the past or a fixed number, never the whole sample.

Tested: every single condition and every pair (a low and a high of the same thing are not paired; at 10:00 the first-30-minute return is the same thing as the return since the open, so it is counted once).

## How it was scored (exactly as PLAN.md)

- Result of a trade = its return minus that same market's average return over the same clock window in the same period (like with like).
- One number per day: all markets in a signal that day are averaged, so a crowded day counts once.
- Discovery (2016-2019): t of 4 or more and at least 150 signal days. Confirm (2020-2022): same direction and t of 2.5 or more.
- Costs: funds 0.02% per side, stocks 0.04% per side. A rule must beat double the in-and-out cost (funds 0.08%, stocks 0.16%) in both periods.
- Funds and stocks were run as two separate panels.

## Self-checks (from `node mine_intraday.js`, top of `run_log.txt`)

- **Leaked feature lights up.** A cheating condition ("the 16:00 close ends above the price now") scored t between 31.6 and 52.2 in discovery and between 20.5 and 36.9 in confirm, in all 10 panel-and-time slots, and was counted as a winner every time. So the machine can see a real edge when one exists.
- **Random features do not.** 5 sets of coin-flip conditions, each put through the full search (10,104 rules per panel each): 0 passed discovery, 0 winners. Biggest t seen was 3.82.
- **Always-on rule earns nothing.** Trading every market every day scores t between -0.00 and 0.01, which is what the like-with-like baseline should give.
- **One rule recomputed from scratch.** `node check_one.js` rebuilds the first rule in the table above with separately written code and gets the same answer: 266 days, 0.069%, t 4.38 and 212 days, 0.045%, t 1.57.

## Data used (from `node check_data.js` and the first lines of `run_log.txt`)

- 44 markets, 1,762 days loaded, 2016-01-04 to 2022-12-30. The loader (`yi.js`) reads only the bytes for days before 2023-01-01; later days never enter memory unless `YI_SET=lock` is set. It was never set.
- Dropped for every market: 13 half days, and 5 days where SPY has a missing bar (2016-02-02 and the four trading-halt days of March 2020: 9, 12, 16, 18).
- 1,744 usable days, 76,712 usable market-days. 24 market-days dropped because that one market had a missing bar.
- XLF is dropped on 2016-09-19 and 2016-09-20: the data shows a -17.7% overnight gap that is the real-estate spin-off, not a real price move (seen with `node check_outliers.js`).

## How this could be wrong

1. **The bars are strict, on purpose.** With about 20,000 rules, a small true edge (t of 3 in four years) is thrown away with the noise. "Nothing survived" means "nothing strong enough to trust", not "markets are perfectly random".
2. **Only simple rules were tried.** One or two conditions, five clock times, three exits, fixed cut-offs. No stops, no targets, no three-way mixes, no scaling by size of move. An edge of a different shape would not be found here.
3. **Costs are a guess.** 0.02% and 0.04% per side are assumptions. Real costs at the open of a 5-minute bar could be lower for SPY or QQQ and higher for a thin sector fund. Nothing passed even before costs, so this did not change the verdict this time.
4. **The two periods are very different.** 2020-2022 has the Covid crash and the 2022 bear market. A rule that worked in calm 2016-2019 could fail in confirm for that reason alone, and the other way round.
5. **Survivor stocks.** The 28 stocks are large companies that lasted the whole period. That tilts the stock panel toward winners.
6. **Data quirks.** A few bad prints exist (for example a GLD low of 110.03 on 2017-04-19 when the price was 122). They touch highs and lows on a handful of days out of 76,712. Pre-market data is missing on many days for some sector funds (for example XLB on 539 of 1,762 days); on those days the pre-market conditions simply do not fire.
7. **Funds panel mixes unlike things.** Stock funds, a bond fund (TLT) and gold (GLD) are averaged together. A rule that works only for stock funds would be watered down.
8. **The luck check is not perfect.** Sliding signals in time keeps their clumping but a slide can land calm signals on wild days. Seven slides is a small sample; it shows "about zero", not an exact rate.
9. **Short side.** Shorts are scored as the mirror of longs. Borrow fees and short-sale limits are ignored (small for day trades in these names, but not zero).

## Commands to reproduce

Run inside this folder. Plain Node.js, no packages, no network. Do not set `YI_SET`.

```
node check_data.js        # data overview (saved copy: out/check_data.txt)
node check_outliers.js    # extreme bars and gaps (saved copy: out/check_outliers.txt)
node mine_intraday.js     # self-checks, real search, 7 luck slides (saved copy: run_log.txt; about 15 seconds)
node check_one.js         # one rule recomputed by separate code
```

Files written by the miner: `out/summary.json` (all counts and the strongest rules) and `out/singles.tsv` (every single condition with its days and t in both periods).
