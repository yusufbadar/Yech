# Pine script audit: does anything make the backtests look better than live trading?

Scripts read: `scripts/Yech_v3.pine`, `scripts/Yech_NQ.pine`, `scripts/Yech_Gann.pine`, with `HOW_TO_USE.md` for the claimed results.

## Verdict

**No look-ahead was found in the trading rules of any of the three scripts.** Every buy and sell is decided on a closed
candle and filled at the next candle's open, and every higher-timeframe value that feeds a rule is one that was already
final at that moment.

**What does flatter the results is smaller and mostly about costs and comparisons.** Yech v3 and Yech Gann charge 0.02% per
side where the rulebook asks for 0.03% (ETFs) or 0.05% (stocks). Yech NQ's headline "+27% a year against +17% for
holding" compares a strategy that holds up to twice the account with a holder at one times the account. The alerts reach
the user only at the moment the backtest has already bought.

**How sure:** sure about what the code does, because every CERTAIN finding below can be read off the quoted lines. Less
sure about three things that depend on how TradingView lines up data from other symbols and on shortened sessions. Those
are marked SUSPECTED and each has an exact chart check at the end. The most important one is check K1.

## How this was done, and what it cannot show

- This is a **reading audit**. TradingView cannot be run from here. Nothing in this folder is a backtest, and no price
  data was used.
- **CERTAIN** means provable from the quoted code, or from the code plus a sentence of the official Pine Script
  documentation that `checks/doc_quotes.js` downloads and checks word for word (ids D1 to D13 in
  `checks/pine_doc_quotes.md`).
- **SUSPECTED** means the code depends on engine behaviour the documentation does not settle. It needs a chart check.
- Every quoted line in this file is checked against the scripts by `checks/verify_quotes.js`. Every figure comes from a
  script in `checks/`. One command reruns all of it: `./run_all.sh`.
- The corrected copies in `fixed/` **have not been compiled**. Each change is small and marked `Audit fix` in the code.
- Locked years: no price after 2016-12-31 was downloaded or looked at. The published totals in `HOW_TO_USE.md` include
  later years. They are used here only for cost arithmetic, as the brief allows.

## Scoreboard

Ranked by how much each item could inflate a backtest or its comparison with holding **if it is real**.

| Rank | Id | Script | Finding | Status | Size |
|---|---|---|---|---|---|
| 1 | S1 | NQ | Daily values (VIX, the ETF's range and ATR) are requested with look-ahead on and no offset. A date test then picks the safe one. Reading says the test is sound. | SUSPECTED | Large if the test ever fails, zero if it holds. Check K1 |
| 2 | C1 | v3, Gann | Cost is 0.02% per side with no slippage. The rulebook standard is 0.03% for ETFs and 0.05% for stocks. | CERTAIN | v3 SPY +241% becomes +225%. v3 AAPL +233% becomes +207%. Gann MSFT +1% becomes -8% |
| 3 | C2 | NQ | "Stay long + day trade" adds a long day trade on top of a full holding: up to 2 times the account. It is compared with holding at 1 times. | CERTAIN | Not measurable by reading. Check K2 |
| 4 | C3 | all three | The only alerts are order alerts. They fire when the order fills, which is the moment the backtest has already traded. | CERTAIN | No backtest figure changes. A live trader is always later than the test |
| 5 | S2 | v3 | SPY's same-day close and low feed the rules. On a symbol whose market closes before New York does, that may be a value from later in the day. | SUSPECTED | US symbols are not affected. Check K5 |
| 6 | C4 | NQ | The box's day-trade win rate, "won per $1 lost" and luck score leave out fees and slippage. | CERTAIN | 0.725 points per round trip on NQ, 2.75 on MNQ |
| 7 | C5 | NQ | The box shows a typed-in "+27% a year" row whatever the chart computed. | CERTAIN | A display claim, not a calculation |
| 8 | C7 | v3, NQ | "Could it be luck?" tests the average trade against zero, not against what holding made over the same time. | CERTAIN | Flatters the verdict on anything that rose |
| 9 | C6 | NQ, v3 Scalp | Limit targets count as filled the moment price touches them. | CERTAIN | Small with default settings |
| 10 | C8 | Gann, NQ | The box's "Worst drop" is measured on candle closes. The Strategy Tester's is measured inside candles. | CERTAIN | The box shows the smaller figure |
| 11 | C9 | v3, Gann | "Just holding" leaves out dividends. | CERTAIN | Makes holding look worse. Check K10 |
| 12 | S5 | NQ | The published NQ figures are only right if the chart had B-ADJ on. | SUSPECTED | A setup question. Check K8 |
| 13 | S3 | v3 intraday | On 13:00-close days the "just before the close" check may never fire. | SUSPECTED | About three days a year. Check K9 |
| 14 | S4 | v3 | Five single-stock volatility indexes are used without a freshness test. | SUSPECTED | AAPL, AMZN, GOOGL, GOOG, GS, IBM only. Check K11 |
| 15 | C10 | NQ | If the last candle of the session never prints, the day trade stays open overnight. | CERTAIN | Rare |
| 16 | S6, S7, S8, C11 | v3, NQ | Four small items: Scalp's same-bar close, delayed data feeds live, extended-hours charts, a moving test window. | mixed | Small |

## Findings in detail

### 1. S1 (SUSPECTED): Yech NQ asks for today's daily values with look-ahead on, then relies on a date test

`scripts/Yech_NQ.pine:87`
```pine
    [time, ib, rv, at, ib[1], rv[1], at[1]]
```
`scripts/Yech_NQ.pine:88`
```pine
[qT, ib0, rv0, at0, ib1, rv1, at1] = request.security(etf == "" ? syminfo.tickerid : etf, "1D", f_dd(), lookahead = barmerge.lookahead_on, ignore_invalid_symbol = true)
[vT, vx0, vx1] = request.security("CBOE:VIX", "1D", [time, close, close[1]], lookahead = barmerge.lookahead_on, ignore_invalid_symbol = true)
[wT, wx0, wx1] = request.security(volx, "1D", [time, close, close[1]], lookahead = barmerge.lookahead_on, ignore_invalid_symbol = true)
bool qNow = f_ymd(qT) == dNow
float pIb = qNow ? ib1 : ib0
float pRv = qNow ? rv1 : rv0
float pAt = qNow ? at1 : at0
float pVx = f_ymd(vT) == dNow ? vx1 : vx0
```

**What it does.** `ib0`, `rv0`, `at0`, `vx0` and `wx0` are not offset. On historical candles, with look-ahead on, they hold the
**finished** value of whatever daily bar is in force (documentation D7, D10). During today's session that is today's VIX
close and today's high, low and close of the ETF, hours before they exist. The script then looks at the date of that
daily bar. If it is today's date it uses the `[1]` copy (yesterday). If it is an older date it uses the unoffset copy,
which is then a finished earlier day.

**Why it matters.** These values drive the whole "Stay long" rule (`stress`, line 394) and the size of every stop and
target (`aD`, line 182). If the date test ever chose wrong, the backtest would know today's VIX close at 9:30.

**What reading shows.** The test is logically sound. A daily bar dated before today's New York date is always finished.
A daily bar dated today is never used unoffset. Reading found one way it could fail: a daily bar whose `time` falls on a
different New York calendar date than its session. That does not seem likely for QQQ, SPY, IWM, DIA, VIX or VXN, whose
sessions open in the morning, but the documentation fetched does not say how the bars of another symbol are stamped and
lined up on a 24-hour futures chart. So this cannot be called CERTAIN either way. It is ranked first only because of
what is at stake.

The 30-minute request for the "normal first half hour" has the same shape and passes the same reading:

`scripts/Yech_NQ.pine:113`
```pine
[mD, mAv, mAv1] = request.security(etf == "" ? syminfo.tickerid : etf, "30", f_m60(), ignore_invalid_symbol = true)
float mNorm = mD == dNow ? mAv1 : mAv
```

**Fix.** None applied to the rules. `fixed/Yech_NQ.pine` adds an "Audit" switch that shows `pVx`, `vx0`, `vx1`, `pIb`, `pAt`,
`qNow`, `mNorm` and `rth` in the Data Window, so check K1 takes minutes. If K1 fails: build the date inside the request
(return `year(time) * 10000 + month(time) * 100 + dayofmonth(time)` from `f_dd()`, which is then in the requested symbol's
own time zone) and compare that with the chart's date, instead of converting `qT` with the New York zone.

### 2. C1 (CERTAIN): Yech v3 and Yech Gann charge less than the rulebook's cost

`scripts/Yech_v3.pine:11`
```pine
     commission_type = strategy.commission.percent, commission_value = 0.02, slippage = 0,
```
`scripts/Yech_Gann.pine:12`
```pine
     commission_type = strategy.commission.percent, commission_value = 0.02, slippage = 0,
```
`research_notes/START_HERE.md:49`
```text
- COSTS. Per side: ETFs 0.03%, stocks 0.05%, crypto 0.10% unless your plan argues for more. Show results at double cost too.
```

**Why it matters.** Both scripts use the whole account on every trade, so every extra 0.01% per side comes straight off
every trade, twice. The same flat rate is also used for every year of history and every symbol, including bitcoin
(rulebook: 0.10%).

**How much.** Arithmetic on the totals published in `HOW_TO_USE.md` (`node checks/cost_sensitivity.js` prints all 23 rows).
It assumes the same trades at the new cost and the whole account in each trade.

| Script, symbol | Trades | Published | Average trade | At 0.03% | At 0.05% | At 0.10% | Cost per side that takes it to zero |
|---|---|---|---|---|---|---|---|
| v3, SPY | 239 | +241% | 0.51% | +225% | +195% | +133% | 0.28% |
| v3, QQQ | 162 | +135% | 0.53% | +128% | +113% | +81% | 0.28% |
| v3, AAPL | 137 | +233% | 0.88% | +224% | +207% | +167% | 0.46% |
| v3, JPM | 134 | +49% | 0.30% | +45% | +37% | +20% | 0.17% |
| Gann, SPY | 108 | +63% | 0.45% | +60% | +53% | +37% | 0.25% |
| Gann, QQQ | 108 | +30% | 0.24% | +27% | +22% | +9% | 0.14% |
| Gann, MSFT | 151 | +1% | 0.01% | -2% | -8% | -21% | 0.02% |
| Gann, JPM | 230 | +42% | 0.15% | +36% | +24% | -2% | 0.10% |

**Reading of the table.** The rulebook cost trims the v3 results and does not break them. Gann's thinner results are more
exposed: at the stock rate MSFT turns negative, and at double the stock rate JPM does too.

**Fix.** `fixed/Yech_v3.pine` and `fixed/Yech_Gann.pine` declare `commission_value = 0.05`. A script cannot set a different
rate per symbol, so for ETFs the user sets 0.03 in the Properties tab. The original comment is right that a fixed tick
slippage would distort old split-adjusted prices, so the cost stays a percentage.

### 3. C2 (CERTAIN): "Stay long + day trade" holds up to twice the account and is compared with holding once

`scripts/Yech_NQ.pine:398`
```pine
    hWant := stress and pIb >= 0.5 ? 0 : hQ > 0 ? hQ : f_q(1)
```
`scripts/Yech_NQ.pine:421`
```pine
    float q = f_q(inSize)
```
`scripts/Yech_NQ.pine:431`
```pine
        strategy.order(sg > 0 ? "Long" : "Short", sg > 0 ? strategy.long : strategy.short, qty = q,
```
`scripts/Yech_NQ.pine:557`
```pine
    hC := f_q(1)
```
`HOW_TO_USE.md:174`
```text
| **Stay long + day trade** | **+27%** | -28% | 1,586 | 56% |
| In and out only, size 1 | +10% | **-13%** | 1,340 | 59% |
| In and out only, size 2 (borrowed) | +20% | -25% | 1,340 | 59% |
| Holding | +17% | -36% | 1 | |
```

**What it does.** The holding is `f_q(1)`: contracts worth one times the account. A day trade is `f_q(inSize)`, one times the
account by default, sent as a separate order in the same direction as the signal. On a strong morning the long day
trade is added to the holding, so the position is twice the account from 10:00 to 16:00. On a weak morning the short
day trade cancels the holding. The benchmark `hC` is one times the account, bought once.

**Why it matters.** Part of the gap between +27% and +17% a year is paid for with borrowed size on the days the rule
likes. The guide labels "In and out only, size 2" as borrowed. It does not say the same of the default style. This is
not an error in the backtest's arithmetic. It is a comparison that is not like with like.

**Fix.** `fixed/Yech_NQ.pine` tracks the largest position as a multiple of the account and shows it in the box as "Largest
position", next to the holding column. The guide should say "up to 2 times the account on push days". Check K2 measures
how much of the result the day trade adds.

### 4. C3 (CERTAIN): the alert arrives when the backtest has already traded

`scripts/Yech_v3.pine:731`
```pine
    strategy.entry(id, go > 0 ? strategy.long : strategy.short, qty = goQty, comment = go > 0 ? "BUY" : "SHORT", alert_message = msg)
```
`HOW_TO_USE.md:129`
```text
Create an alert, pick **Yech v3** as the condition, and put this in the message box: `{{strategy.order.alert_message}}`
```

**What it does.** None of the three scripts calls `alert()` (checked by `checks/verify_quotes.js`). The only alert text rides
on the orders. Order alerts fire when the order fills (D1), and with these settings an order made at a candle's close
fills at the next candle's open (D2).

**Why it matters.** On a daily chart the signal exists at today's close, but the alert comes at tomorrow's open, the
exact instant the backtest assumes the purchase is done. A person acting on the alert buys seconds or minutes after the
opening price the test used. A person who read the box the evening before could have placed an order for the open. The
backtest numbers do not change. Live results differ from them on every trade, by an amount and direction this audit
cannot measure.

**Fix.** All three copies in `fixed/` call `alert(..., alert.freq_once_per_bar_close)` on the signal candle, for entries and
for the close-based exits (D3). When creating the alert the user ticks "alert() function calls". Ticking order fills as
well gives two messages per trade.

### 5. S2 (SUSPECTED): SPY's same-day close and low on symbols that close before New York

`scripts/Yech_v3.pine:172`
```pine
[sC, sL, sH, sVw] = request.security(SPY, timeframe.period, f_idx())
```
`scripts/Yech_v3.pine:262`
```pine
bool  sSwL  = sL < sLL
```
`scripts/Yech_v3.pine:283`
```pine
bool  mktUp = not useIdx or sC > sTidx
```
`scripts/Yech_v3.pine:84`
```pine
bool   eqLike  = typ == "stock" or typ == "fund" or typ == "dr" or typ == "index" or idxFut
bool   useIdx  = inIdx and eqLike
```

**What it does.** `sC` and `sL` are SPY's close and low for the same chart candle. They decide the market filter and one of
the seven dip checks. Any stock, fund or index counts as `eqLike`, whatever its exchange.

**Why it matters.** For a New York symbol the SPY candle ends at the same moment, so this is clean. For a London or Tokyo
stock on a daily chart, the candle of a given date ends hours before SPY's candle of that date. If TradingView lines up
daily candles by date, the script would see SPY's close before it happens. The documentation fetched does not say.

**Scope.** The guide recommends US stocks and ETFs. The published tables are all US symbols. They are not affected.

**Fix.** Not applied, because it is not confirmed. `fixed/Yech_v3.pine` shows `sC` and `sL` in the Data Window for check K5.
If K5 fails: set `useIdx` to false unless `syminfo.timezone == "America/New_York"` or `idxFut`.

### 6. C4 (CERTAIN): the NQ box counts day trades before fees and slippage

`scripts/Yech_NQ.pine:382`
```pine
    float r = dDir * (xP - dEp) / ref
```
`scripts/Yech_NQ.pine:622`
```pine
", before fees. The chart only holds a few months of small candles.
```

**What it does.** `dEp` is the open of the entry candle and `xP` is the stop price, the target price or the 16:00 close.
None includes the commission or the tick of slippage that the strategy declares. "% won", "won per $1 lost" and the
"Could it be luck?" score are all built from `r`.

**Why it matters.** The box and the Strategy Tester disagree, and the box is the kinder one. The tooltip says "before
fees" for one row, and says nothing on the luck row.

**How much.** `node checks/nq_cost_points.js`: the declared costs come to 0.725 index points per round trip on NQ ($14.50)
and 2.75 points on MNQ ($5.50). The repository's own contract notes say to model 0.75 and 1.25 points, so the declared
NQ cost is in line with them and the MNQ cost is on the heavy side. The declared costs themselves are fine. The box
just does not use them.

**Fix.** `fixed/Yech_NQ.pine` subtracts the declared costs from `r` and changes the tooltip. The two constants `FEE` and `SLIP`
must be kept equal to the `strategy()` line, because a script cannot read its own commission setting.

### 7. C5 (CERTAIN): a typed-in result in the NQ box

`scripts/Yech_NQ.pine:630`
```pine
f_row(r, "15-year test", stay ? "+27% a year" : "+10% a year", cUp,
```

**Why it matters.** This row is text, not a calculation. It appears whenever the settings are the defaults on NQ or MNQ,
on any chart, any date range, any future version of the rules. It also sits right under rows that are computed, in the
same style.

**Fix.** Removed in `fixed/Yech_NQ.pine`. The figure belongs in the guide, with its date range.

### 8. C7 (CERTAIN): "Could it be luck?" measures against zero

`scripts/Yech_v3.pine:1215`
```pine
        float r = strategy.closedtrades.profit_percent(j)
        sR += nz(r)
        sR2 += nz(r) * nz(r)
```
`scripts/Yech_v3.pine:1299`
```pine
    float mR = nT > 1 ? sR / nT : na
    float vR = nT > 1 ? (sR2 - nT * mR * mR) / (nT - 1) : na
    float tS = nz(vR) > 0 ? mR / math.sqrt(vR / nT) : na
```
`scripts/Yech_NQ.pine:624`
```pine
        float mR = nDay > 1 ? sR / nDay : na
```

**Why it matters.** The score asks "is the average trade above zero?". On a stock that rose for thirty years, a few days
of holding has an average above zero by itself. The rulebook's LIKE WITH LIKE rule asks for the trade to be measured
against the same market's normal return over the same kind of window. So "Unlikely" in the box is a weaker statement
than it reads. For Yech NQ the trades last hours, so the effect is smaller, but the score there is also before costs
(C4).

**Fix.** `fixed/Yech_v3.pine` subtracts from each trade what holding made per bar over the box's period, times the bars the
trade lasted, before computing the score. `fixed/Yech_NQ.pine` gets the cost fix from C4 only.

### 9. C6 (CERTAIN): limit targets fill at a touch

`scripts/Yech_NQ.pine:433`
```pine
        strategy.order("TP", sg > 0 ? strategy.short : strategy.long, qty = q, limit = dTp,
```
`scripts/Yech_v3.pine:689`
```pine
        strategy.exit("Exit", d > 0 ? "+YB" : "-YB", stop = tStop, limit = tTp,
```

**What it does.** No `strategy()` call sets `backtest_fill_limits_assumption` (checked by `checks/verify_quotes.js`). The default
is 0: a limit order fills as soon as price reaches it (D4). A real limit order at the exact high of a move is often not
filled.

**How much.** Small with default settings. Yech NQ's target is 1.5 daily ATRs away and its own tooltip says it is rarely
reached. Yech v3 uses a limit only in Scalp, which is off. Yech Gann has no limit orders.

**Fix.** `backtest_fill_limits_assumption = 1` in `fixed/Yech_NQ.pine` and `fixed/Yech_v3.pine`.

### 10. C8 (CERTAIN): the box's worst drop is measured on closes

`scripts/Yech_Gann.pine:182`
```pine
    eDd := math.max(eDd, 1 - strategy.equity / eP)
```
`scripts/Yech_Gann.pine:238`
```pine
"Largest fall from a peak, measured on candle closes."
```
`scripts/Yech_NQ.pine:565`
```pine
    eDd := math.max(eDd, 1 - strategy.equity / eP)
```
`scripts/Yech_v3.pine:1295`
```pine
    f_row(r, "Worst drop", "-" + str.tostring(strategy.max_drawdown_percent, "0") + "%", cDn,
```

**Why it matters.** Yech Gann and Yech NQ compute their own drawdown once per candle, at the close. The Strategy Tester's
figure looks inside candles. On a daily chart with a stop four ATRs away, the low of a bad day can be well under its
close, so the box shows a smaller drop than the tester. Yech v3 uses the tester's own figure. The tooltip is honest
about this, and holding is measured the same way, so the comparison inside the box is fair. The risk is in the guide:
if its "Worst drop" columns were copied from the box, they are the smaller of the two figures. Check K7.

**Fix.** None in code. The guide should say which figure it quotes.

### 11. C9 (CERTAIN): "Just holding" leaves out dividends

`scripts/Yech_v3.pine:1297`
```pine
"Buying once and holding over the same period.
```
`scripts/Yech_Gann.pine:236`
```pine
Dividends are not counted on either side.
```

**Why it matters.** Holding is `last close / first close`. A holder collects every dividend. A strategy that is in the
market 5% to 15% of the time collects few. So leaving dividends out makes holding look worse by more than it makes the
strategy look worse. On the other side, a real account earns interest on idle cash and the backtest does not count
that, which hurts the strategy. Both scripts already show holding far ahead, so neither changes the conclusion.

**Fix.** None in code. Check K10 shows the size.

### 12. S5 (SUSPECTED): the published NQ figures need B-ADJ on

`scripts/Yech_NQ.pine:561`
```pine
    hE += hC * syminfo.pointvalue * (close - close[1] - roll)
```
`scripts/Yech_NQ.pine:632`
```pine
        if stay and needAdj and isFut
            f_row(r, "Report", "Turn on B-ADJ", cAc,
```
`HOW_TO_USE.md:141`
```text
3. At the bottom right of the chart click **TRD** and turn on **Adjusted for contract changes**.
```

**What it does.** The script handles contract changes carefully: stored levels are shifted, sizes use the unadjusted
price, and the box's "Holding" removes the jump. But the Strategy Tester's own equity cannot be corrected by a script.
With B-ADJ off, an overnight position books the price jump at each contract change as profit or loss, while the box's
"Holding" does not. The script warns about it.

**Why it is listed.** The guide tells the user to turn B-ADJ on. Whether the published tables were made that way cannot
be known from the code. Check K8.

### 13. S3 (SUSPECTED): shortened sessions on intraday Yech v3 charts

`scripts/Yech_v3.pine:197`
```pine
bool dayEnd  = not isIntra or (is24 ? session.islastbar : session.islastbar_regular)
```
`scripts/Yech_v3.pine:204`
```pine
float remMin = isIntra ? (time_close("1D") - time_close) / 60000.0 : na
```

**Why it matters.** On a day that closes at 13:00, the last candle ends three hours before the normal close. If
`time_close("1D")` and `session.islastbar_regular` follow the normal timetable, neither the "just before the close" check
nor the end-of-day check fires that day. The script has a catch-up for a missed day end (`missedEnd`, line 209), so exits
are handled the next morning, one candle late. Entries for that day are skipped. This affects intraday charts only, on
about three days a year, and can cut either way. The documentation fetched does not describe shortened sessions (D11 is
the nearest statement).

**Fix.** Not applied. `fixed/Yech_v3.pine` shows `swEval` and `dayEnd` in the Data Window for check K9.

### 14. S4 (SUSPECTED): single-stock volatility indexes with no freshness test

`scripts/Yech_v3.pine:112`
```pine
        "AAPL"   => "CBOE:VXAPL"
        "AMZN"   => "CBOE:VXAZN"
        "GOOGL"  => "CBOE:VXGOG"
        "GOOG"   => "CBOE:VXGOG"
        "GS"     => "CBOE:VXGS"
        "IBM"    => "CBOE:VXIBM"
```
`scripts/Yech_v3.pine:179`
```pine
    ownIv != "" and nz(own) > 0 ? own : eqLike and nz(vx) > 0 and nz(sr) > 0 ? mix * math.sqrt(vx / sr) : mix
```

**Why it matters.** The script uses the symbol's own volatility index whenever it returns a number above zero. If one of
these feeds has stopped updating, a request keeps returning its last value, and the two "IV wall" dip checks for that
stock would run on a frozen number. Whether any of them has stopped cannot be checked from here.

**Fix.** Not applied. Check K11. If a feed is stale: request the index's `time` as well and fall back to the VIX-scaled
estimate when it is more than a few days older than the chart candle.

### 15. C10 (CERTAIN): no fallback if the session's last candle never prints

`scripts/Yech_NQ.pine:194`
```pine
bool dayEnd = rth and mE >= sEnd
```
`scripts/Yech_NQ.pine:374`
```pine
if dDir != 0 and dayEnd and not closed
```

**Why it matters.** The 16:00 exit and the cancelling of the stop and target happen only on a candle that ends at or
after the session end. If trading stops before that candle on some day, the day trade stays open overnight with its
stop and target live, and the rule "always closed by 16:00" is silently broken for that day. Yech v3 has a catch-up for
exactly this case. Yech NQ does not. Rare, and it can cut either way.

**Fix.** `fixed/Yech_NQ.pine` also closes the day trade on the first candle outside the session.

### 16. Four small items

**S6 (SUSPECTED), Yech v3 Scalp only.**

`scripts/Yech_v3.pine:691`
```pine
            strategy.close_all(comment = "Close", alert_message = "Yech flat " + syminfo.ticker, immediately = true)
```
`immediately = true` is the one place where an order may fill on the candle that created it, at that candle's close. It is
an unconditional end-of-day exit, so nothing is learned from the future. Scalp is off by default. Check K12.

**S7 (SUSPECTED), Yech NQ live.**

`scripts/Yech_NQ.pine:128`
```pine
bool rth = run and mS >= 570 and mS < sEnd and wd >= dayofweek.monday and wd <= dayofweek.friday and qNow
```
The session only counts as open once the ETF's daily candle for today exists (`qNow`). In history it exists from 9:30.
Live, on an account whose QQQ or SPY data is delayed, it appears late, and the day's open, the 10:00 push and the 9:30
levels would all be taken from the wrong candle. Check K13.

**S8 (SUSPECTED), Yech v3 on intraday charts with extended hours shown.**

`scripts/Yech_v3.pine:704`
```pine
            else if d * (close - s5) > 0
                strategy.close_all(comment = d > 0 ? "SELL" : "COVER", alert_message = "Yech target " + syminfo.ticker)
```
The exit is decided on the last candle of the regular session and fills at the next candle's open. With extended hours
shown, the next candle is the first after-hours candle, not the next morning's open, so the result is a different test
from the one in the guide. Check K14.

**C11 (CERTAIN), Yech v3.**

`scripts/Yech_v3.pine:73`
```pine
var int loadT  = timenow
int    perFrom = inPer == "My dates" ? inFrom : perDays > 0 ? loadT - perDays * 86400000 : 0
```
"Last 30 days" and the other short test periods start from the clock at the moment the chart loads. The same setting
gives a different window each day, so a figure quoted for "last year" cannot be reproduced later. The other two scripts
use `last_bar_time`, which has the same property. Use "My dates" for anything that will be quoted. No fix applied.

## What is clean

Each line below was checked and found sound. Quotes are verified by `checks/verify_quotes.js`.

**Peeking ahead**

- **Yech v3, every daily and higher-timeframe value is offset.** Look-ahead is on, and each value is the previous
  candle's, which is the pattern the documentation calls acceptable (D8, D9).

  `scripts/Yech_v3.pine:137`
  ```pine
      [high[off1], low[off1], close[off1], r20[off1], r60[off1], r20[off5], r60[off5], a[off1]]
  ```
  `scripts/Yech_v3.pine:148`
  ```pine
      [close[1], close[5], lo[1], hi[1], st[1], sf[1], s4[1], ru[1], rd[1], at[1]]
  ```
  Above 1D the offset is zero and look-ahead is off, and the script then uses the previous candle's result:

  `scripts/Yech_v3.pine:181`
  ```pine
  float iv1   = big ? ivN[1] : ivN
  ```
- **Yech v3, the option walls.** The one request with look-ahead on and no offset (line 969) runs only on the newest
  candle or live, and its results go only to drawings and the dashboard, never to an order.

  `scripts/Yech_v3.pine:1035`
  ```pine
  if opts.size() > 0 and (newest or barstate.isrealtime)
  ```
- **Pivots.** Yech v3's trendlines place each pivot six candles back, after its six right-side candles exist, and are
  drawings only. Yech Gann's swings are confirmed the same way, and these do feed the rules.

  `scripts/Yech_v3.pine:868`
  ```pine
      phX.push(bar_index - 6)
  ```
  `scripts/Yech_Gann.pine:62`
  ```pine
      if bar_index >= 2 * n and low[n] == lo
          q := Pt.new(low[n], bar_index - n, a50[n])
  ```
- **No same-bar fills in the default rules.** All three scripts declare `calc_on_every_tick = false` and
  `process_orders_on_close = false`. None sets `calc_on_order_fills`, `use_bar_magnifier` or uses `varip` (checked by
  `checks/verify_quotes.js`). Every signal entry tests `barstate.isconfirmed`. Yech NQ's holding orders have no such test,
  but with `calc_on_every_tick = false` the scripts run on closed candles only.

  `scripts/Yech_v3.pine:712`
  ```pine
  int go = flat and inPeriod and barstate.isconfirmed ? scalp ? (justOut ? 0 : scDir) : swL ? 1 : swS ? -1 : 0 : 0
  ```
- **`timenow`** appears only in the test-period start (C11) and the live option panel.
- **Repainting.** Trade boxes are drawn from actual fills (Yech NQ draws them from its own record of the same orders).
  Levels, fans, walls and the order map are redrawn on the newest candle only and never feed an order. There are no
  `alertcondition` calls.

**Fill realism**

- **Stops.** A stop that price gaps through fills at the open after the gap, not at the stop price (D5). The swing
  stop is measured from the real fill price.

  `scripts/Yech_v3.pine:737`
  ```pine
          strategy.exit("Exit", id, loss = tDist / syminfo.mintick, comment_loss = "SL", alert_message = xmsg)
  ```
- **Stop and target in one candle.** The default rules of Yech v3 and Yech Gann have a stop and no price target (the
  exit is a close above the 5-candle average, filled at the next open), so the emulator's assumed path inside a candle
  (D6) decides nothing. Yech NQ's stop and target are 2.5 daily ATRs apart on candles of 30 minutes or less. **The bar
  magnifier is not needed for the default settings.** It would matter for Yech v3's Scalp style.
- **Sizing.** Size is computed from the account's value on the signal candle, never from profit not yet earned.
  Pyramiding is 0 in Yech v3 and Yech Gann. In Yech NQ it is 10, but that setting limits `strategy.entry` only (D12) and
  the script uses `strategy.order`. The real position limit is the one described in C2.
- **Yech NQ costs.** $2.25 per contract per side and one tick of slippage match the repository's own contract notes for
  NQ and are heavier than them for MNQ (`node checks/nq_cost_points.js`).
- **Margin.** All three declare 5%. At the sizes the default settings reach (1 times the account, or 2 times in Yech NQ)
  this never triggers a margin event, so it changes no result. The repository's notes put real overnight margin for NQ
  at about 7.5% to 8.3%.

**Session and clock**

- **Yech NQ** does every clock test in `America/New_York`, so daylight saving is handled. Early closes are a calendar
  rule (the day after Thanksgiving, Christmas Eve, July 3). Other holidays are caught because the ETF has no daily
  candle that day. Contract changes: stored levels are shifted and sizes use the unadjusted price.
- **Yech v3** uses TradingView's session flags for stocks and New York hours for 24-hour markets.

**Robustness**

- No division can hit zero in the default rules: ranges are floored at one tick, divisors are tested first.
- History offsets stay under `max_bars_back = 500` (largest: the order map at 450, the trendline scan at 400).
- Table rows stay inside the declared sizes (Yech Gann fills at most 14 of its 14 rows, Yech NQ 15 of 16, Yech v3 24 of 26).
- Nothing trades before its inputs exist (`ready`, `not na(aD)`).
- **Defaults match the guide** for every rule setting the guide states: 4 of 7 checks, stop 4 ATRs, 10 bars, 0.02% (v3);
  $2.25 and one tick, stop 1 and target 1.5 daily ATRs, VIX 20, push 2.5 (NQ); 4x1, 30 and 5 candles, stop 4 ATRs, 10
  bars (Gann). One wording gap: the guide says "same settings on 1W", and the script's automatic score threshold on
  weekly charts is 3, not 4 (line 90).

**The box against the Strategy Tester**

- **Yech v3:** total return, worst drop, win rate and "won per $1 lost" are the tester's own figures. "Just holding"
  starts on the first candle on which the strategy could trade, so both cover the same dates.
- **Yech Gann:** strategy and holding both start on the same candle and both use closes.
- **Yech NQ:** strategy and holding start on the same candle with the same account. Differences are C2, C4, C5 and C8.

## The corrected copies

In `fixed/`, with `fixed/DIFF_SUMMARY.md`. `checks/diff_summary.sh` prints the exact differences. In short:

| File | Changes | Changes a trade? |
|---|---|---|
| `fixed/Yech_v3.pine` | C1 cost 0.05%. C3 alerts on the signal candle. C6 limit rule (Scalp only). C7 luck score against holding. Audit values in the Data Window. | Only through the cost |
| `fixed/Yech_Gann.pine` | C1 cost 0.05%. C3 alerts on the signal candle. | Only through the cost |
| `fixed/Yech_NQ.pine` | C2 "Largest position" row. C3 alerts. C4 box counts costs. C5 typed-in row removed. C6 limit rule. C10 fallback close. Audit values in the Data Window. | Only C6 (targets) and C10 (missing last candle) |

Not compiled. Check K15 is the test that the copies behave.

## Chart checks for the coordinator

Use normal candles. "Audit on" means: load the copy from `fixed/`, open Inputs, tick **Audit: show check values in the Data
Window**, and read the values in TradingView's Data Window while hovering a candle.

| Check | For | What to do | Clear if | Confirmed if |
|---|---|---|---|---|
| **K1** | S1 | `fixed/Yech_NQ.pine` on NQ1!, 5m, Audit on. Open CBOE:VIX and QQQ on 1D in a second tab. Pick three ordinary days, one of them a Monday and one the day after a market holiday. On each, hover the 9:25, 9:30, 9:55 and 15:55 candles. Then repeat one day in Bar Replay, stepping candle by candle. | `pVx` equals the VIX close of the **previous** session on all four candles. `qNow` is 0 at 9:25 and 1 from 9:30. `pIb` equals (close - low) / (high - low) of QQQ's previous day. `mNorm` is the same number on every candle from 9:30 to 16:00. Replay shows the same values as the loaded chart. | `pVx` equals that day's own VIX close on any candle, or `mNorm` changes at 9:55, or Replay differs. Then every Yech NQ result is void until fixed. |
| **K2** | C2 | Original `Yech_NQ.pine`, NQ1!, 5m, B-ADJ on, defaults, Entire history. Note return per year and worst drop. Untick **10:00 push** and note them again. On the fixed copy read "Largest position". | Not a pass or fail. The gap between the two runs is what the extra day trade adds. Report it next to "Largest position". | |
| **K3** | C1 | Original v3 and Gann on SPY, QQQ, AAPL, JPM, MSFT, 1D. In Properties set commission to 0.03 (ETFs) or 0.05 (stocks), then 0.10. | The totals land near `node checks/cost_sensitivity.js`. | They land well below it. Then cost matters more than the arithmetic says, for example because trades change. |
| **K4** | C3 | Original v3 on a 1D chart, alert on order fills as the guide says. Wait for a signal and note the time the alert arrives. Repeat with the fixed copy and "alert() function calls". | | The original's alert arrives at the next candle's open. The fixed copy's arrives at the signal candle's close. |
| **K5** | S2 | `fixed/Yech_v3.pine` on a Tokyo stock and a London stock, 1D, Audit on. Hover a candle dated D and compare `sC` with SPY's daily closes. | `sC` equals SPY's close of the session **before** D. | `sC` equals SPY's close of D. Then results on non-US symbols are inflated and the fix in finding 5 is needed. |
| **K6** | C4, C5 | Original `Yech_NQ.pine`, In and out only. Compare the box's "Day trades" win rate and its tooltip's "won per $1 lost" with the Strategy Tester's percent profitable and profit factor. | | The box is the higher of the two. The fixed copy should be close to the tester. |
| **K7** | C8 | Yech Gann on SPY 1D and Yech NQ on NQ1! 5m. Compare the box's "Worst drop" with the tester's max drawdown. Then compare both with the guide's tables. | The guide quotes the tester's figure. | The guide quotes the box's smaller figure. |
| **K8** | S5 | Yech NQ, defaults, Entire history. Confirm the box has no "Report: Turn on B-ADJ" row and the figures match the guide. Turn B-ADJ off and note the tester's net profit again. With Audit on, `roll` is 0 everywhere when B-ADJ is on. | The guide's figures are reproduced with B-ADJ on. | They are reproduced only with B-ADJ off. |
| **K9** | S3 | `fixed/Yech_v3.pine` on SPY, 5m, Audit on. Go to the most recent day after Thanksgiving the chart holds. | `swEval` is 1 on a candle shortly before 13:00 and `dayEnd` is 1 on the last candle. | Both stay 0 all day. Then entries are skipped and exits are one candle late on shortened days. |
| **K10** | C9 | Yech v3 on SPY 1D. Note "Just holding". Turn on dividend adjustment (ADJ, bottom right) and note it again. | | The second figure is higher. Quote that one. |
| **K11** | S4 | Open CBOE:VXAPL, VXAZN, VXGOG, VXGS and VXIBM on 1D. Read the date of the last candle. | Each has a candle from the latest session. | Any stopped earlier. Then with Audit on, `ow1` on AAPL (and the others) is frozen. |
| **K12** | S6 | Yech v3, Trading style Scalp, 5m. In the List of trades find exits named "Close". | | They fill on the same candle that ends the session, at its close. That is expected. Just confirm it is an end-of-day exit and nothing else. |
| **K13** | S7 | Live, Yech NQ on a 5m chart, Style "In and out only", at 9:35 New York. | The box says WAIT. | It still says CLOSED. Then the account's QQQ data is delayed and live signals will differ from the test. |
| **K14** | S8 | Yech v3 on SPY, 15m, last 5 years. Run once with extended hours off and once on. | Same trades. | Different exit prices. Then keep extended hours off. |
| **K15** | fixed copies | Compile the three copies. In Properties set commission back to 0.02 (v3, Gann) and the limit-order setting back to "fill at a touch", 0 ticks (v3, NQ). Compare the List of trades with the originals. | Identical trades. | Any difference, apart from a Yech NQ day whose last session candle is missing. |

## How this could be wrong

1. **It is a reading.** The conclusion "no look-ahead" for Yech NQ rests on the date test in finding 1 doing what the code
   says on TradingView's data. Reading found no flaw, but the documentation does not describe how another symbol's
   daily candles are stamped on a futures chart. Until K1 is run, treat Yech NQ's figures as unconfirmed.
2. **The cost arithmetic is a first-order estimate.** It assumes the same trades at any cost and the whole account in
   every trade. It also uses the guide's totals as published, and this audit cannot know which settings, date range or
   chart options produced them.
3. **The fixed copies are not compiled.** Each edit is small and marked, but a typing error is possible, and the new
   luck score in `fixed/Yech_v3.pine` is new statistics that nobody has run. K15 is there for that.
