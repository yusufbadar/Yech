# START HERE: rulebook for every research session

You are one of about twenty independent researchers. A coordinator will read your pull request, try to break your best result,
and only then open the locked years. Your job is not to find a winner. Your job is to tell the truth about your topic with numbers
that survive an attack. "Nothing works here, and here is the evidence" is a successful result. A winner that later breaks is a failure.

## 1. Hard rules (breaking one makes the whole session worthless)

1. LOCKED YEARS. For US stocks, ETFs, indexes and futures, every bar after 2016-12-31 is locked. Do not download, print, plot, test,
   look up or reason from prices or results after that date. Fetch with `YQ_END=20161231` so the bars never reach your disk.
   Topics with other data (crypto, prediction markets, anything else) set their own three-way split in their own `PLAN.md`
   BEFORE the first run, with the newest quarter of the history locked.
2. WRITE FIRST. Before any test, commit a `PLAN.md` in your folder: the exact list of ideas, settings, pass marks and how many
   tests you will run. Add ideas later only by appending to the plan with a date, before running them.
3. NO TRADING, NO KEYS. Never place an order anywhere, never ask for or use an API key or a login, never put personal details in a request.
4. STAY IN YOUR FOLDER. Create `research_notes/<your topic>/` and write only there. Read, never edit, anything else.
5. NO DATA IN GIT. Commit code and results, never price files.
6. NEVER INVENT A NUMBER. Every figure in your results comes from code in your folder that the coordinator can rerun with one command.
   If something could not be run (blocked network, missing data), say so in the first line of your results and stop there.

## 2. Getting data

    cd "research_notes/Quant ideas backtest"
    mkdir -p data && YQ_END=20161231 node fetch.js data      # daily bars, 184 markets, adjusted for dividends and splits
    export YQ_DATA="$PWD/data"
    node check.js                                            # sanity: SPY held 2003-2016 should print about 8.95% a year, Sharpe 0.49

First, test that the price source is reachable. If it is blocked, try one other free public source that needs no key, say which
you used, and re-run the `check.js` sanity figures against it. If nothing is reachable: write that in `RESULTS.md`, open the
pull request anyway, and stop. Do not fill the gap from memory.

WARNING, OLD FUND PRICES (found 2026-12-31 by the macro session; details and a one-command check in
`Macro data timing/FUND_DATA_WARNING.md`). The price source's "adjusted" close adds dividends back but NOT the capital-gain payouts
of the old mutual funds, so on a payout day the fund seems to fall several percent while its market does not move. `VFINX` has
8 such days, every late December from 1980 to 1986 (1.2% to 6.6% each, about 25% together): held 1980-1986 it shows 12.74% a year
against 12.53% for the index WITHOUT dividends. `NAESX`, `VTRIX` and `VWEHX` show the same pattern before 1989, larger
(`VTRIX` -39.7% on 1987-12-29; screened on quiet-market days, no reference index to prove each day); `VUSTX` has one such
day (1992-12-11) and `VFITX` one (1993-12-31). `VFINX` from 1987 on is clean. Until the owner decides otherwise `yq.js` does NOT repair this. So: holding one of these funds before 1989 is understated,
and a rule that happens to be out of the market in late December is credited with dodging a loss that never happened. Either start
fund tests in 1989 or later, or repair the days in your own code and say so in your results.

`yq.js` gives you: `load`, `cal` (trading days), `aligned` (open/high/low/close on the calendar), `cash`, `sma`, `ema`, `ret`, `std`,
`hi`, `lo`, `rsi`, `run(W, opts)` (weights decided at the close of day t, bought at the open of t+1, with costs and T-bill interest),
`hold`, `stats`, `byPeriod`, `alpha`, `leak` (rebuilds your signal on shortened data; any mismatch means it peeks ahead), `logTrial`.
`miner.js` is a worked example of a full search with a luck check. Python is fine too if you prefer it; keep the same rules.

## 3. Method every result must pass

- TWO PERIODS. Discover on 1994-2006 (or the first half of whatever history you have), confirm on 2007-2016 (the second half).
  A rule counts only with the same sign in both. Report each period separately, never just the total.
- LUCK CHECK. Run your whole search again on signals slid in time by a few hundred to a few thousand days (at least 5 runs),
  and report how many "winners" that produces next to the real count. If real is not clearly above luck, you found nothing.
- LIKE WITH LIKE. Compare a trade with the same market's normal return over the same kind of window. An entry day measured
  open-to-close must be compared with normal open-to-close days. (An earlier search here produced 35 fake winners by comparing
  open-to-close entries with close-to-close normals.)
- ONE NUMBER PER DAY. If 40 stocks signal on the same day, that is one observation, not 40. Average across markets per day, then test.
- SURVIVORS. Our stock list is companies that are big today. Raw returns on it are inflated. Always measure a stock against its own
  normal return or against the same list held equally, and say "survivors" in your results.
- COSTS. Per side: ETFs 0.03%, stocks 0.05%, crypto 0.10% unless your plan argues for more. Show results at double cost too.
- AGAINST HOLDING. For any rule meant to be traded: return per year, volatility, Sharpe, worst drop, share of time invested,
  alpha against holding with its t-value. "Smaller drops" alone is not "better": say what it makes at the same risk as holding.
- NEIGHBOURS. Show the settings next to your best one. A rule that works at 20 days and fails at 15 and 25 is noise.
- ONE BAR LATE. Show the result if the trade happens one bar later than planned.
- COUNT YOUR TESTS. State how many ideas and settings you tried in total. The bar rises with the count: |t| of 3 for a handful,
  3.5 for about a hundred, 4 for thousands.
- PEEK TEST. Run `leak` (or your own shortened-data rebuild) on every signal you report as passing. Mismatches must be zero.

## 4. What is already known (do not spend your time rediscovering it)

- "Washout": a market closing near its low bounces over the next 3 days only when most sectors close near their lows the same day
  (7 of 9 SPDR sectors in the bottom 20% of their range). SPY: +0.45% over 3 days against +0.05% normally, t 3.0, 1999-2016.
- "Lagging stock pops": a stock that trailed the market for 20 days and then jumps for a day does about 0.1% a day worse than
  normal for the next 1 to 5 days.
- Volatility targeting on stock indexes: crash insurance only; no extra return outside 2008.
- Simple trend rules on ten asset ETFs: smaller losses, small real edge.
- Of 125 hand-written daily ideas and 76,000 machine-made pairs, nothing else beat luck. Expect most of your ideas to fail.

## 5. What to hand in

On a new branch named in your brief, in your own folder:

1. `PLAN.md` (written first), your code, and a one-command way to rerun everything (`run_all.sh` or similar).
2. `RESULTS.md` in plain language a beginner can follow, in this order:
   - **Verdict** in three sentences: what is real, what is not, how sure.
   - **Scoreboard** table: every idea tested, discovery t, confirmation t, luck-check count, after-cost result, pass or fail.
   - **Frozen rules** (at most 3): exact settings, the symbols they need, entry and exit in words, and whether each is a BUY,
     a SELL or a STAY OUT signal, written so it can be coded in TradingView Pine Script v6 on the chart symbol
     (other symbols can be read with `request.security`). Include a `run_locked` script that runs exactly these rules on a
     date range given by argument, so the coordinator can open the locked years with one command and no edits.
   - **How it could be wrong**: the three weakest points of your own best result.
3. A pull request against `main` whose description is the Verdict and the Scoreboard.

Done means: the pull request exists, every number in it can be rerun, the locked years were never touched, and your verdict is
one you would defend to someone trying to prove you wrong.
