# Freqtrade lab: plan (written 2026-12-31, before any backtest)

Question: is freqtrade a sound tool for testing and later running crypto rules for the owner, and what do honest backtests in it show?

Nothing below has been tested yet. So far only this was done: freqtrade was installed, its documentation was read, and one
connection test was made per exchange to see which one serves public candles to this machine (see "What happened before this plan").

## 1. Tool and data

- Tool: freqtrade 2026.12 from PyPI (`pip install freqtrade`), Python 3.12, CCXT 4.6.0, in `.venv/` (not in git).
- Exchange: OKX spot, USDT pairs. Binance (freqtrade's default) answers HTTP 451 "restricted location" from this machine,
  Bybit answers 403, Kraken has no candle history in freqtrade (trades only). OKX is on freqtrade's "Supported" list and answers.
- Candles: freqtrade's own `download-data`, public endpoints, no key. Daily (`1d`, UTC midnight) and 1-hour (`1h`).
- No trading mode is ever started. Only `download-data`, `list-data`, `backtesting`, `hyperopt`, `hyperopt-show`,
  `lookahead-analysis`, `recursive-analysis`, `new-strategy`, `create-userdir`, `list-exchanges`.

## 2. The split (fixed now)

| Name | Dates | Use |
|---|---|---|
| DISCOVER | first candle (2018-01-11 on OKX) to 2020-12-31 | every idea, neighbour, luck check and all of hyperopt |
| CONFIRM | 2021-01-01 to 2023-12-31 | one run per setting already fixed in discovery; nothing is chosen here |
| LOCKED | 2024-01-01 onward | never downloaded to disk, never passed to any command, never looked at |

The locked part is 3 of about 9 years, more than the newest quarter START_HERE asks for.

Keeping locked candles off the disk. `download-data` does not cut at the end of `--timerange`: it fetches whole pages and
keeps them (seen in the connection test, see below). So:

1. Downloads go to a folder in memory (`/dev/shm`), not to disk.
2. The start date is chosen so that a page boundary falls exactly on 2024-01-01 (OKX history pages are 100 candles:
   daily from 2017-06-06 = 2400 days before, hourly from 2017-12-23 = 52,800 hours before), with end `20231231`.
3. `trim_guard.py` then reads only the date column, drops any row dated 2024-01-01 or later without printing it, writes the
   result to `user_data/data/`, and reports how many rows it dropped (0 expected). The memory folder is deleted.

## 3. Markets

Rule, mechanical, fixed before looking at any return: BTC/USDT and ETH/USDT, plus the 10 other OKX spot USDT pairs with the
largest traded value (close x volume, summed over 2018-04-01 to 2018-06-30) among pairs that (i) are listed on OKX today,
(ii) have daily candles from 2018-03-31 or earlier, (iii) have candles through 2023-12-31, (iv) are not stablecoins or
fiat-pegged tokens (USDC, TUSD, DAI, PAX/USDP, USDK, FDUSD, EUR-type tokens). `pick_universe.py` prints the list.

SURVIVORS: a coin that died or was delisted since 2018 is not on today's exchange list, so it cannot be picked. Raw returns
on this list are flattered. Every rule is therefore judged against holding the same 12 pairs, not on its raw return.

## 4. The rules (long-only, spot, daily candles, signal on the closed candle, order at the next candle's open)

| Id | Class | Rule |
|---|---|---|
| a | `TrendSma` | Hold a pair while its close is above its 200-day simple average. Sell when the close is below. |
| b | `DipTrade` | Buy when the close is in the bottom 20% of the day's range ((close-low)/(high-low) < 0.20) and 2-day RSI < 20. Sell after the first close above the prior day's high. |
| c | `TrendOrDip` | (a), plus (b) while the close is below the 200-day average. |
| d | `Washout` | A washout day is a day when at least 70% of the 12 pairs close in the bottom 20% of their own range. Buy every pair at the next open and hold 3 days (a new washout day restarts the 3 days). |
| e1 | `SampleStrategy` | The file `create-userdir` puts in `user_data/strategies/`, byte for byte. |
| e2 | `GeneratedMinimal` | The file `freqtrade new-strategy --template minimal` writes, byte for byte. |
| hold | `HoldAll` | Buy all 12 pairs on the first tradable day, never sell. The benchmark. |

Settings common to all: wallet 1,000 USDT, at most 12 open trades (one per pair), each new trade takes an equal share of the
free cash (`stake_amount: unlimited`), market orders, no stop-loss and no profit target on a-d (the two shipped strategies
keep their own stop-loss and profit table). e1 and e2 ship with a 5-minute timeframe; the brief asks for daily and hourly
data, so they run with `--timeframe 1h` on the command line and the files stay untouched. a-d and hold use a 200-candle
warm-up, so discovery effectively starts about 2018-07-30 for all of them.

## 5. Tests and their count

1. Main table: 6 strategies x 2 fees (0.1% and 0.5% per side) x 2 periods = 24 backtests, plus `HoldAll` 2 x 2 = 4 (daily)
   and its hourly-window twin for e1/e2.
2. Neighbours, fee 0.1%, both periods (15 settings x 2 = 30): (a) average of 100, 150, 250, 300 days; (b) range cut 0.10 and
   0.30, RSI level 10 and 30, RSI length 3; (c) average 150 and 250; (d) share of pairs 60% and 80%, holding 2 and 5 days.
   Neighbours are shown, never promoted: the setting in section 4 is the one judged.
3. One bar late, fee 0.1%, both periods: a-d with every signal delayed one day (8 backtests).
4. Luck check, discovery only, fee 0.1%: a-d with their signals slid in time by 97, 193, 293, 397 and 499 days, wrapping
   around inside the period (20 backtests). The period is under 900 tradable days, so slides cannot be longer.
5. `lookahead-analysis` and `recursive-analysis` on all six strategies, discovery dates.
6. Hyperopt honesty test on (b), discovery only, fee 0.1%, loss `SharpeHyperOptLossDaily`, `--random-state 42`:
   H1 = 300 epochs over the three entry settings (range cut 0.05-0.50, RSI length 2-6, RSI level 5-40);
   H2 = 300 epochs over the same plus freqtrade's stop-loss and profit-target table, the way its documentation tunes.
   The best epoch of each is then run once on CONFIRM. Shrinkage = confirmation figure next to discovery figure.
7. Longer-history cross-check (secondary, cannot pass a rule on its own): (a), (b), (c) on Bitfinex BTC/USD and LTC/USD,
   which go back to 2013, same split dates, fee 0.1%, both periods (6 backtests + hold). Bitfinex is not on freqtrade's
   "Supported" list; if its daily file has more than 1% missing days the check is dropped and that is said.

Total looks at discovery data: about 75 hand-set backtests and 600 hyperopt epochs. Looks at confirmation data: about 50,
all with settings fixed beforehand.

## 6. How a result is measured

`analyze.py` rebuilds a daily account value from freqtrade's exported trades (cash plus open positions marked at each
day's 00:00 UTC open, net of the exit fee) and must reproduce freqtrade's own final balance to the cent. From the daily
returns, per period: return per year, volatility, Sharpe (no interest on cash), worst drop, share of money invested, and

    strategy daily return = alpha + beta x HoldAll daily return + noise

with the t-value of alpha (Newey-West, 5 lags). One number per day, so 12 pairs signalling together count once.
For (b) and (d) an entry-day study is added, like with like: each trade's open-to-open return minus the same pair's average
open-to-open return over the same number of days in that period, averaged across pairs per entry day, t over entry days.

## 7. Pass marks (fixed now)

A rule a-d is called real only if all hold at the 0.1% fee, with the setting in section 4:

1. alpha t of +3.0 or more in DISCOVER (about 75 hand-set tests: the "handful to a hundred" bar; I use 3.0 and say so);
2. alpha t of +2.0 or more in CONFIRM, same sign;
3. alpha still positive in both periods at the 0.5% fee;
4. no slid run reaches the real t, and no slid run reaches 3.0;
5. every neighbour has the same sign of alpha in both periods;
6. one bar late keeps the sign in both periods;
7. `lookahead-analysis` reports no bias.

A hyperopt winner cannot pass by itself (600 trials: the bar would be t 4 and it is tuned on the same data).
"Fails" is an acceptable and expected outcome. Tool verdict is separate: freqtrade is judged on whether its numbers can be
reproduced by hand from its trade list, what its checks catch, and what its documentation says it assumes.

## 8. What happened before this plan (full disclosure)

- Connection tests on 2026-12-31, one `download-data` call per exchange for BTC/USDT with `--timerange 20180101-20180301`:
  Binance 451, Bybit 403, Kraken "no klines", Gate "too long ago" for hourly, OKX / KuCoin / Bitfinex answered.
- That test showed the overshoot: the Bitfinex daily file ran to 2026-12-30, i.e. locked candles for ONE pair (BTC/USDT on
  Bitfinex) were written to a scratch folder outside the repository. Only the file's first and last date were printed
  (`list-data --show-timerange`); no price was printed, read, plotted or used. The folder was deleted at once. The method in
  section 2 exists because of this.
- A `list-pairs` call tried to fetch live tickers and failed with a network error. It is not used again: live tickers are
  today's prices, which are locked.

## 9. Amendment 1, 2027-01-01 (UTC), after the download, still before any backtest

What the download showed (dates and volumes only; no return, no backtest, no chart was looked at):

- OKX's public candle archive starts 2018-01-11 for BTC/USDT and ETH/USDT only. OKB starts 2018-03-23, DOGE 2019-07-18,
  and about 35 other pairs start on 2020-01-01. So the rule in section 3 ("candles from 2018-03-31 or earlier") gives
  3 pairs, not 12. KuCoin is no better (5 pairs by 2018-01, with missing days). Bitfinex rate-limited the bulk download
  and returned 18 of its USD pairs, 4 of them older than 2018.
- `download-data` kept no candle dated 2023-12-31 for OKX: the page ended where planned and freqtrade drops the last
  candle of a download as possibly unfinished. CONFIRM therefore ends 2023-12-30. The guard dropped 0 rows for OKX.
- Bitfinex serves 10,000 candles per page counted from the start date, so its daily download cannot be stopped at a date.
  It was held in memory only; the guard dropped 21,743 locked rows unseen before anything was written to disk.

Changes, each forced by the above:

1. Markets (replaces section 3): BTC/USDT and ETH/USDT, plus the 10 other OKX spot USDT pairs with the largest traded
   value (close x volume) summed over 2020-01-01 to 2020-03-31, among pairs that have daily candles from 2020-01-01 or
   earlier and through 2023-12-30 and are not stablecoins. Still survivors: judged against holding the same pairs only.
2. Consequence, stated up front: DISCOVER is thin. BTC and ETH cover 2018-2020; the other ten have one year (2020).
   A t of 3 there is hard to reach. That is the honest state of the data, not a reason to lower the bar.
3. Warm-up: (a), (c) and their benchmark keep 200 candles (they need the 200-day average). (b) and (d) need only a few
   days, so they and their own benchmark (`HoldAll` with `FTLAB_STARTUP=30`) use 30 candles. Otherwise the ten 2020 pairs
   would have 165 days of discovery instead of 335. Each rule is compared with holding over its own window.
4. Washout (d): "at least 70% of the pairs that have a candle that day", and at least 5 such pairs. On OKX that means
   washout days can only exist from 2020-01-01.
5. Section 5 item 7 (Bitfinex BTC/USD and LTC/USD from 2013) stays as planned, secondary.
6. Hourly candles (for e1, e2 and their benchmark): OKX, same 12 pairs, as far back as each goes.

Everything else in sections 4 to 7 stands.

## 10. Amendment 2, 2027-01-01 (UTC), after the hourly download

State of work when this was written: the daily backtests of amendment 1 (main table, neighbours, one bar late, luck
check: 81 runs on OKX's own daily candles) had been run. I had looked at ONE of them, the console report of rule (a),
discovery, 0.1% fee (it made +57.65% where freqtrade's "market change" line said +78.34%). No other result had been opened,
and `analyze.py` had not been run.

What the hourly download showed (dates only): OKX's hourly candles start 2018-01-11 for 8 of the 12 pairs (BTC, ETH, ETC,
MANA, NEO, TRX, XRP, and from March 2018 OKB and ONT; BCH 2018-11, XTZ 2019-03, CRO 2019-06), although its daily candles
for most of them start only on 2020-01-01. The exchange simply keeps less daily history than hourly history.

Change: the daily rules are run a second time on daily candles built from the hourly ones (`build_daily.py`: UTC days,
first open, highest high, lowest low, last close, summed volume; the unfinished first and last day of each pair dropped).
This is called data set "H" (hourly-built); OKX's own daily candles are set "N" (native).

- Set H is the one the pass marks of section 7 are applied to, decided now, before any set-H run: it has about three
  years of discovery for 9 pairs where set N has one year for 10 pairs. Set N stays in the tables as run.
- If a rule's alpha has opposite signs in N and H over CONFIRM (where both sets cover the same days), that is reported
  as a data problem and the rule cannot pass.
- `build_daily.py` also prints how far the built candles are from OKX's own daily candles where both exist.
- Same 12 pairs, same rules, same settings, same neighbours, slides, fees and pass marks. Hyperopt (section 5 item 6),
  `lookahead-analysis` and `recursive-analysis` use set H. The hourly reference strategies (e1, e2) are unaffected.
- Test count roughly doubles for the daily rules: about 150 hand-set discovery backtests in all. The bar stays at t 3.0
  for the judged setting; the duplicates are the same rules on two versions of the same prices, not new ideas.

## 11. Amendment 3, 2027-01-01 (UTC): dead candles in the exchange's hourly archive

State of work: all of amendment 2 had been run and `analyze.py` had printed the main table for both data sets. So this
change comes AFTER seeing results, and is written down for exactly that reason. The first-pass table is kept unchanged
in `results/first_pass_before_cleaning.csv`.

What gave it away: in set H, plain holding on hourly candles showed a yearly volatility of 459% and 14 trades where 12
are possible, and rule (b) showed +579% in discovery. Those are not market results. The cause, found by listing
zero-volume days (volumes only):

- XTZ/USDT on OKX has candles from 2019-03-24 but almost no trading until January 2020: 223 days with zero volume or
  high = low, prices printed anywhere between 0.03 and 5.00 on a few coins of volume.
- CRO, MANA, NEO and ONT have a block of 92 frozen zero-volume days, 2019-10-02 to 2020-01-01: a hole in OKX's hourly
  archive, after which the price jumps to where the market really was.
- BTC, ETH, ETC, TRX, XRP, OKB and BCH have no such stretch. OKX's own daily candles (set N) have none either, which is
  probably why OKX's daily archive for those pairs starts on 2020-01-01. Nothing of the kind exists in 2021-2023.

Freqtrade's backtester believes every candle, so it bought and sold at those prices.

Change (set H only), a rule about volume and nothing else: a pair's candles are used only from the day after its LAST
run of 7 or more consecutive dead days (volume zero, or high equal to low). `build_daily.py` applies it to the built
daily candles and to the hourly candles the reference strategies use, and prints what it cut. Effect: CRO, MANA, NEO, ONT
and XTZ start on 2020-01-02 in set H; the other seven pairs are untouched (five from January 2018, OKB from March 2018,
BCH from November 2018).

Everything run on set H or on hourly candles is rerun from scratch. Set N and the Bitfinex check are not touched.
Pass marks, rules, settings and the judged data set (H) stay as fixed in section 7 and amendment 2.

## 12. Note, 2027-01-01 (UTC): two control strategies for the tool review

To see whether `lookahead-analysis` catches cheating, two deliberately wrong strategies are added: `PeekControl` (buys
when TOMORROW's close is higher, via `shift(-1)`) and `WholeSampleControl` (buys when the close is below the average of
the WHOLE file, past and future). They are tests of the tool. Their returns are not results and are not in the scoreboard.

## 13. Note, 2027-01-01 (UTC), before any hyperopt run: a luck check for the tuner itself

Added to section 5 item 6: hyperopt H1 (entry settings only, 300 epochs, same command) is also run five times on rule (b)
with its signals slid by 97, 193, 293, 397 and 499 days, i.e. on signals that cannot mean anything. The best tuned
"strategy" from each meaningless run is then run on CONFIRM like the real one. This shows how good a result the tuner
manufactures from noise, which is the yardstick for the real tuned result. Nothing from these runs can pass anything.
Hyperopt uses data set H, 4 worker processes, `--min-trades 20`.

## 14. Note, 2027-01-01 (after all runs, before the write-up): one fix and one extra check, no new ideas

- **Fix.** Freqtrade requires a profit-target table. The "no target" placeholder was +10,000% (`minimal_roi = {"0": 100}`). On the
  Bitfinex long-history check Bitcoin really did rise that much from 2013 to 2017, so the `HoldAll` benchmark sold and rebought once.
  Found by comparing my drawdown figures with freqtrade's wallet figures. Placeholder raised to +100,000,000% in all lab strategies and
  EVERYTHING rerun from scratch with `run_all.sh`. Only the Bitfinex discovery rows changed (holding +80.3% to +89.7% a year; trend t
  +1.38 to +1.47; dip -0.72 to -0.88; trend-or-dip +0.92 to +0.88). No OKX figure changed. No pass mark is affected.
- **Extra check of the tool, not of a rule.** `verify_trades.py` rebuilds the trade lists of rules (a) and (b) on CONFIRM in plain
  pandas and compares them with freqtrade's, trade by trade. Adds no backtest to the count.
- `run_locked.py` was tested only on unlocked dates: the CONFIRM range on local candles, and a download test on 2023-03-01 to 2023-11-15.
