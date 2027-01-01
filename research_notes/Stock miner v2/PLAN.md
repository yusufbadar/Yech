# Stock miner v2: plan, written before any price was downloaded or any test was run (2026-12-31)

Question: does a much larger machine search on single stocks find anything beyond the two families the first miner found
(the "washout bounce" and "lagging stock pops, then sags")?

Honest starting belief: probably not. The first miner tried about 25,000 ideas on 85 stocks and found only those two.

## 1. Data

- Price source: the same public Yahoo chart endpoint `fetch.js` uses, daily bars adjusted for splits and dividends.
  The shared 184 markets are fetched with the shared `fetch.js` and `YQ_END=20161231`.
  My stocks are fetched with `fetch2.js` (same endpoint, same bar format, same `YQ_END` filter, and the request itself
  stops at 2016-12-31, so locked bars are not even sent to this machine).
- LOCKED: every bar after 2016-12-31. Never downloaded, never looked at.
- Panel: the names in `stocks.js` (328 candidates, large and mid-size US companies, each mapped to one of the nine old
  SPDR sector funds) whose price history starts before 2005-01-01 and has at least 500 bars. Whatever number passes is the panel.
- SURVIVORS: the list is companies that still exist and are big today. Raw returns on it are flattered, and "buy after a crash"
  ideas are flattered twice, because the companies that crashed and died are not in it. Every result is measured against the
  stock's own normal return in the same period, and the strongest rules are also measured against the same list held equally.
- Before the first test I print a data check (bars per stock, first date, share of bars with no range or no open). No rule is
  changed because of it; stocks are dropped only by the written panel rule.

## 2. The search (one run = all of this)

Copy of the first miner (`../Quant ideas backtest/miner.js`), extended. The original is not edited.

Signal at the close of day t, bought at the open of day t+1, sold at the close after the hold ends.
Result of a day in a position = the stock's return that day minus that stock's own average return for the same kind of day
(open-to-close for the entry day, close-to-close for the others) in the same period. All stocks in a position on a day are
averaged into ONE number for that day. The t-value is computed on those daily numbers.

One deliberate change from the first miner: if a signal repeats while the position is already open, the position is simply
extended (the stock is not "bought again", so the day is a normal close-to-close day). The first miner treated every repeat
as a new entry; with holds of 20 and 60 days that would throw away most overnight returns.

Conditions. Each measurement becomes "unusually LOW" and "unusually HIGH" (bottom or top 20% of the stock's own previous
250 values), except where noted.

- A. The 26 own measurements of the first miner, unchanged: ibs, r1, r3, r5, r10, r20, m60, m250, d10, d50, d200, rsi2, range,
  volume, gap, intraday, streak, pos20, pos250, rvol, volburst, upvolume, nightday, vs-market 5d, vs-market 20d,
  close-position vs group.
- B. The market-wide measurements and calendar flags of the first miner, unchanged (VIX family, SPY state, yields, dollar,
  credit, small caps, Japan and Europe, sector breadth, washout, meltup, weekday, month part, winter, expiry week).
- C. New measurements, 17, every one using bars up to day t only:
  1. `hi52age`: days since the highest close of the last 250 days (0 = new high today).
  2. `gapabs`: size of today's overnight gap, up or down, against the stock's average gap size of the previous 60 days.
  3. `gapfollow`: did the day session go with the gap (high) or against it (low), in units of the stock's volatility.
  4. `voldry`: average volume of the last 5 days against the last 60 days (low = volume dry-up).
  5. `vs-sector 5d`: the stock's 5-day return minus its sector fund's.
  6. `vs-sector 20d`: the same over 20 days.
  7. `sector 20d`: the 20-day return of the stock's sector fund, in units of the fund's volatility.
  8. `sector vs-market 20d`: the sector fund's 20-day return minus SPY's.
  9. `samemonth`: the stock's average return in this same calendar month over the previous 5 years (at least 3 needed).
  10. `updays20`: share of up days in the last 20.
  11. `maxret20`: the largest one-day gain of the last 20 days, in units of volatility.
  12. `xs r20`: 20-day return ranked ACROSS the panel that day (bottom or top 20% of the list, not of its own history).
  13. `xs mom`: return from 250 to 20 days ago, ranked across the panel (classic 12-1 momentum).
  14. `xs hi52`: closeness to the 52-week high, ranked across the panel.
  15. `xs vol`: 60-day volatility, ranked across the panel.
  16. `shock`: two flags, "big up day on heavy volume within the last 10 days" and the same for a down day
      (move above 3 times the 60-day volatility, volume above 2 times its 20-day average; a stand-in for news and earnings).
  17. `new52`: two flags, "closed at a new 250-day high today" and "at a new 250-day low today".
- Two conditions built from the same measurement are never combined.

Ideas tested in one run:
- every single condition and every pair of conditions, at holds of 1, 3, 5, 10, 20 and 60 days (about 145 conditions, so about
  10,000 pairs and about 62,000 single-and-pair ideas);
- TRIPLES, only from promising pairs: a triple is tested at a hold only if at least one of its three pairs reached |t| of 2.5 with
  at least 100 days in a position at that hold in the discovery period (confirmation data is not used to choose). The number
  of triples this makes is printed by the run; I expect between 100,000 and 2,000,000 triple ideas.
- Total: thousands of thousands. So the bar is the highest one in the rulebook, |t| of 4.

## 3. Two periods and the bars

- A, discover: 1994-01-03 to 2006-12-31. B, confirm: 2007-01-01 to 2016-12-31.
- Counts are reported at |t| in A of 3, 3.5 and 4 (at least 100 days in a position in A), and next to each, how many of those
  are confirmed in B (same sign, |t| in B of 2 or more, at least 60 days in a position).
- STRICT bar, the only one a rule can pass on: |t| in A of 4 or more AND same sign in B with |t| of 2.5 or more.

## 4. Luck check

The whole run (singles, pairs, choice of promising pairs, triples, both periods) is repeated with every signal slid in time by
377, 611, 987, 1291, 1597, 2113, 2584 and 2971 trading days (8 reruns, fixed here so I cannot pick them afterwards; circular
inside 1994-2016). Sliding keeps every pattern inside the signals and inside the returns and breaks only the link between them.

"Clearly above luck" means: the real count is at least 3 times the largest of the 8 luck counts AND at least 10 more than it.

Self-test of the machinery, on made-up data only (`synth.js`, random walks, no real prices): on random walks the real count must
look like the luck counts, and an effect planted on purpose must be found with the right sign. This is run before real data exists.

## 5. The crash-day trap

With 300 stocks, hundreds of them signal together on crash days. Two defences:
- one number per day (above), always;
- the whole run AND its 8 luck reruns are repeated with the 20 biggest market-move days removed: the 20 days of 1994-2016 with
  the largest absolute S&P 500 (^GSPC) close-to-close move. Those days are dropped from the daily numbers and from each stock's
  "normal" return. For the 10 strongest rules I also show: the 20 biggest days of EACH period removed, and signals that fired
  ON one of those days ignored.

## 6. Families

A survivor is an idea that passes the STRICT bar. Survivors are grouped like this (rules fixed now):

- Known family 1, "washout bounce": the rule gains (BUY side) and at least one of its conditions says the market is washed out
  today: `mkt washout`, `mkt spy_ibs LOW`, `mkt spy_r1 LOW`, `mkt spy_r5 LOW`, `mkt sect_above10 LOW`, `mkt vix1 HIGH`,
  `mkt vixstretch HIGH`.
- Known family 2, "lagging stock pops, then sags": the rule loses (AVOID side) and has at least one "has lagged" condition
  (`own vs-market 20d LOW`, `own d50 LOW`, `own vs-sector 20d LOW`, `own xs r20 LOW`, `own r20 LOW`) and at least one "popped
  or turned jumpy" condition (`own r1 HIGH`, `own r3 HIGH`, `own ibs HIGH`, `own intraday HIGH`, `own gap HIGH`,
  `own rsi2 HIGH`, `own streak HIGH`, `own volburst HIGH`, `own range HIGH`, `own close-position vs group HIGH`).
- Then all survivors (at most the 5,000 strongest) are clustered on their daily result series: take the strongest not yet
  placed (strength = the smaller of |t| in A and |t| in B; ties go to the rule with fewer conditions), and put with it every
  survivor of the same sign whose daily series correlates 0.5 or more with it. Repeat.
- A cluster is "known" if its leader, or more than half of its members, carry a known-family tag. Otherwise it is "new".
- Answer to the question: "something new was found" only if the number of survivors in NEW clusters is clearly above the luck
  count of ALL survivors (the luck runs have no families, so this comparison is the hard one), and the same holds with the 20
  biggest market days removed.

For the 10 strongest clusters, the leader is reported with: the rule in plain words, extra return per day and per trade
(a trade = one unbroken stay in one stock), t in each period, days in a position, average length of a trade,
whether the extra return per trade is above a 0.10% round trip and above a 0.20% one in BOTH periods, and its label:
- BUY: gains, and clears the 0.10% round trip in both periods.
- BUY TIMING ONLY: gains, but less than a round trip (only useful to time a purchase you would make anyway).
- SELL: loses more per trade than a 0.10% round trip in both periods (worth leaving and coming back).
- STAY OUT: loses, but less than a round trip (do not open a new position while it is on; not worth selling).

## 7. What a rule needs before it is frozen for the locked years (at most 3)

All of: STRICT bar; its cluster is in a count that is clearly above luck; same sign in both periods with the 20 biggest days
removed (|t| at least 3 in A and 2 in B); same sign in both periods one bar late; same sign in both periods at the neighbouring
settings (holds next to its hold, bottom/top 15% and 25% instead of 20%, ranking window 200 and 300 instead of 250); same sign in
both periods when measured against the same list held equally; peek test with zero mismatches (every condition rebuilt on data
cut short at 6 dates, garbage after the cut; flags up to the cut must be identical); and for a BUY, clears the 0.10% round trip.
Frozen rules also get the against-holding table (return per year, volatility, Sharpe, worst drop, time invested, alpha and its t
against the same list held equally and against SPY, at normal and double cost: stocks 0.05% and 0.10% a side).
If nothing meets all of this, the result is "nothing new works here" and no rule is frozen beyond what is honestly labelled.

## 8. Count of tests (filled in by the runs, promised here)

One run prints its exact number of ideas. Runs planned: 1 real + 8 luck, twice (all days; 20 biggest days removed) = 18 runs.
Follow-up checks on at most 10 leaders: about 15 variants each. No other search will be run without a dated note appended below.

## 9. Not allowed

No trading, no keys, no logins. Nothing written outside this folder. No price files in git. No number that code here cannot reprint.

## Appendix 1 (2027-01-01 UTC, after the download and the data check, before the first test on real prices)

- Price source: at first the Yahoo host was blocked in this environment; the network setting was then opened and the download
  worked. No other source was used. Sanity figures match the rulebook (SPY held 2003-2016: 8.95% a year, Sharpe 0.49).
- Panel: 321 of the 328 candidates have a price file (not available from the source: BK MMC EQR AVB CTRA HOLX IPG).
  All 321 start before 2005. 244 of them already trade in January 1994.
- The data check (`out/datacheck.txt`) shows two things I did not plan for:
  1. 29 one-day moves above 50%. Most are real (banks and insurers in 2008-2009), but at least two look like data errors
     (DHR +61% on 2016-07-05, the day of its Fortive spin-off; TSCO +225% on 1994-02-18, its first days of trading).
  2. About 3% of bars since 1994 have open = close (the source has no open for them and the fetcher fills in the close),
     mostly thinly traded names in the 1990s (ODFL, MNST, TYL).
- Decision, made now: the search runs exactly as written above, on the data as it is. Nothing is cleaned, because a cleaning rule
  chosen after looking would be one more knob. Added check for the leaders only: every leader is re-measured with all stock-days
  that moved more than 50% removed, and with the years before 2000 removed from period A (where the missing opens sit).
  A leader whose sign flips in either check is not frozen.

## Appendix 2 (2027-01-01 UTC, after the 18 search runs and the leader checks, before anything below was run)

What the runs showed (all in `out/`): 321 strict survivors against 0,0,0,0,0,0,1,0 by luck; 322 against 0 with the 20 biggest
market days removed; nearly all on the losing side; one big new family around "the stock closed at a new 250-day high".

Added attacks on my own result, written before running them:
1. BIAS IN "NORMAL". A stock's normal return is its average over the whole period, and that average contains the run-up that
   produced the signal. So any signal that follows a rise is measured against a "normal" that is slightly too high, and looks
   like a loser even on pure random walks (and a signal that follows a fall looks like a winner). The luck check cannot see this.
   Two measurements:
   a. the same rules on made-up random walks (`synth.js`, no real prices): whatever they show there is pure bias;
   b. a version with NO "normal" at all: the flagged stocks' raw return minus the raw average return of the whole list on the
      same day (entry day open-to-close against the list's open-to-close). On a survivor list this leans the other way (stocks
      at new highs are the list's winners), so a losing rule that still loses here is not made by the bias.
   A losing rule is frozen only if it still loses in both periods in (b).
2. REPLICATION. The eight confirmed rules of the first miner and its best washout buys are re-measured on this 321-stock panel
   (no new ideas: they are part of the search already).
3. WHICH MEMBER IS FROZEN. The rulebook wants rules that can be coded on the chart symbol. Conditions ranked across the 321-stock
   list (`xs ...`, `close-position vs group`) cannot. So from a family I freeze its strongest member (same strength measure)
   that uses only the chart symbol plus at most a few named other symbols; and where a strict PAIR exists in the family, the
   strongest such pair is preferred over a triple, because it has one knob less. Candidates fixed now:
   - F1: `own d50 HIGH + own new52 HIGH`, hold 3 (strongest strict pair of new family 1).
   - F2: `own volburst HIGH + own shock DOWN + mkt vix LOW`, hold 1 (leader of new family 5, needs ^VIX).
   Nothing is frozen from the buy side: 3 strict buys against 0 to 1 by luck is not clearly above luck.

## Appendix 3 (2027-01-01 UTC, after appendix 2 was run, before RESULTS.md was written)

- Both candidates passed every check of section 7 and the bias attack of appendix 2 (`out/eval_named.txt`,
  `out/eval_named_randomwalk.txt`, `out/eval_named_neighbours.txt`). F1 and F2 are frozen in `frozen.json`.
- LABEL. By the wording of section 6 both would be called SELL (they lose more than 0.10% per trade against the stock's own normal).
  I do not use that label. The after-cost portfolio test (sell the flagged stock, sit in cash, buy it back) adds about 1% a year
  against the list in 1994-2006 and nothing in 2007-2016, and per trade against the LIST the loss in 2007-2016 is below a round
  trip. Both rules are therefore labelled STAY OUT (do not open a new position while the flag is on), the weaker label.
- PASS MARK FOR THE LOCKED YEARS, fixed now: a frozen rule is confirmed only if "against the list" has t of -2 or lower and
  "raw return minus the list's raw return" is negative. My own guess: F2 is more likely to hold than F1, because F1 was weak in 2012-2016.
- Extra reporting scripts added for the write-up, no new ideas: `singles.js` (every single condition), `byyear.js` (frozen
  rules by year), per-trade numbers against the list inside `run_locked.js`, `selftest.sh` (the made-up-data checks).
