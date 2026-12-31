# PLAN: related pairs (written 2026-12-31, before any price was downloaded or any test run)

## Question

When two closely related markets drift apart, does buying the one that fell behind (long-only) pay more than
buying the same market after an equal drop without looking at its partner?

The partner counts only if it beats BOTH placebos below, in BOTH periods. "Buying a laggard makes money" is not
enough, because buying any dip may make money; the question is what the partner adds.

## Data and periods

- Daily bars from `../Quant ideas backtest/fetch.js` with `YQ_END=20161231` (nothing after 2016 reaches the disk),
  read through `../Quant ideas backtest/yq.js` (not edited). Prices are adjusted for dividends and splits.
- Discovery: 1994-01-03 to 2006-12-31. Confirmation: 2007-01-01 to 2016-12-31. Pairs whose history starts late
  (GLD/SLV, GLD/GDX, LQD/HYG, V/MA, F/GM) mostly or only count in confirmation; that is stated, not patched.
- Fade check, fixed now: 1994-2002, 2003-2009, 2010-2016.
- I do not call `yq.logTrial` (it writes outside my folder); my trial count is in `RESULTS.md`.

## Pair list (fixed now)

Written `A/B`. Both directions are tested: A is bought when A lags B, B is bought when B lags A.

| Group | Pairs | Why related |
|---|---|---|
| A. Index twins (6) | SPY/DIA, SPY/QQQ, SPY/IWM, SPY/MDY, QQQ/XLK, QQQ/SMH | Broad US stock baskets with large overlap in holdings |
| B. Sector against market (9) | XLF, XLK, XLE, XLV, XLI, XLP, XLY, XLU, XLB, each against SPY | The nine original SPDR sectors are slices of SPY itself |
| C. Close competitors (20) | KO/PEP, HD/LOW, V/MA, XOM/CVX, JPM/BAC, UPS/FDX, WMT/TGT, MRK/PFE, GS/MS, T/VZ, F/GM, AMD/INTC, C/WFC, SLB/HAL, CAT/DE, MMM/HON, PG/CL, M/KSS, BMY/LLY, QCOM/TXN | Same industry, same customers, same input costs. First 12 from the brief; last 8 added by me from `universe.js` so that no stock is in two pairs |
| D. Metals (2) | GLD/SLV, GLD/GDX | Precious metals; miners' revenue is the gold price |
| E. Bonds (2) | TLT/IEF, LQD/HYG | Same yield curve at two maturities; corporate credit at two grades |
| F. Regions (2) | EFA/EEM, EFA/SPY | Non-US stock baskets against each other and against the US |
| G. Rule-chosen | For every market in classes `etf`, `sector`, `stock` except BIL and SHY (cash-like): its partner is the market in the same set with the highest correlation of daily returns over the last 250 trading days (at least 200 shared days). Chosen on the last trading day of each month from data up to that close, used for entries in the following month. A trade keeps the partner it was opened with | No hindsight in who is paired with whom |

Panels tested: A, B, C, D+E+F together ("other twins", 6 pairs: too few to stand alone), all fixed pairs A-F together, G. Six panels.

Survivors: the stocks are companies that are big today, and group C was also picked knowing which competitors
both survived. Every stock return is therefore measured against that stock's own normal return, never raw.

## Gap measures (all from closes up to and including day t)

`r(t) = ln(close X / close Y)`, X = the market that may be bought, Y = its partner.

- Z family: `gap(t) = r(t) - average of r over the last N days including t`; `z(t) = gap / standard deviation of r over the same N days`. N = 20, 60, 120.
- R family: `gap(t) = r(t) - r(t-n)` (X's n-day log return minus Y's); `z(t) = gap / standard deviation of gap over the last 250 days`. n = 5, 20.

## Rules

- LAGGARD (the deliverable): buy X when z crosses below -k (z(t) <= -k and z(t-1) > -k) and there is no open trade
  for this pair and direction. k = 1.5, 2, 2.5.
  Exit when the gap is half closed, or after 10 trading days, whichever is first.
  Half closed means: Z family, `gap(t') >= 0.5 * gap(entry)` (gap is negative, the average moves with time);
  R family, `r(t') - r(entry) >= 0.5 * |gap(entry)|`.
- LEADER (the opposite): buy X when z crosses above +k; exit when the gap is half closed the other way
  (`gap(t') <= 0.5 * gap(entry)`, or `r(t') - r(entry) <= -0.5 * gap(entry)`) or after 10 days.
- LONG-SHORT (for comparison with published pairs trading only, not a deliverable): at a LAGGARD entry buy X and
  short Y in equal dollars, same exit. Short borrow fees are ignored, which flatters it.

Settings: (3 N x 3 k) + (2 n x 3 k) = 15. Two long-only sides. 15 x 2 x 6 panels = **180 long-only tests**.
Long-short adds 15 x 6 = 90 descriptive numbers. The reference rule, reported everywhere whatever it shows:
Z family, N = 60, k = 2, LAGGARD.

## Timing (the trap named in the brief)

The signal on day t uses both closes of day t. Three execution timings, all reported for every rule:

- **T1, planned and used for every pass/fail: buy at the OPEN of day t+1; an exit seen at the close of t' is sold at the open of t'+1.** No price earlier than the last bar used is ever traded.
- T0, same close: buy at the close of day t itself (possible only with a market-on-close order sent seconds before the close). Shown as the optimistic bound, never used to pass a rule.
- T2, one bar late: entry and exit both at the open one day later than T1.

The 10-day stop: the exit is signalled at the close of day t+10, so a T1 trade lasts at most from the open of t+1 to the open of t+11.

## How each rule is scored

1. Each day a trade is open it earns one piece of return: open-to-close on its entry day, close-to-close in the middle,
   close-to-open on its exit day (T0: close-to-close only). From each piece I subtract that market's own average for
   the same kind of piece in the same period (like with like, and it removes the survivor drift).
2. One number per day: the average of these excess pieces over all trades open that day. The t-value is the mean of the
   daily numbers over its standard error, on days with at least one open trade, separately for discovery and confirmation.
3. Costs per side: ETFs 0.03%, stocks 0.05%; charged on the entry and exit piece. Shown at 1x and 2x. t-values in the
   scoreboard are before cost; the after-cost column is the mean net excess per trade at 1x and 2x cost.
4. Portfolio against holding, for the reference rule and anything frozen: ten slots of 10% of the account, one slot per
   open trade (new signals are skipped while all ten are full, earliest first, ties in list order), idle money in T-bills,
   through `yq.run`. Reported: return per year, volatility, Sharpe, worst drop, share of time invested, alpha and its t
   against (a) the panel's markets held in equal weights and (b) SPY; and the return scaled to the volatility of holding.
   Also per symbol: all-in when in a trade, against holding that symbol.

## Placebos and luck check

- **P1, same-sized drop, no partner.** For every trade, X's own gap measure on the entry day is computed with the same
  formula and the partner replaced by a constant ("own z"). Control = what the markets of the same group earned, in units
  of their own 60-day volatility, on each of the following days after any day whose own z fell in the same 0.5-wide
  bucket (ends merged at +-2.5), in the same period, without looking at any partner. The trade's daily excess over this
  control is averaged per day and t-tested like the main result. If a rule passes, the control is redone per single market as a robustness check.
  Reported next to it, P1b: the plain dip rule itself (same code, partner = constant), as a tradable alternative.
- **P2, unrelated partner.** (a) Same rules with each market paired, by the same monthly rule as group G, with the
  market of LOWEST absolute 250-day correlation. (b) The true partner's returns slid in time by 5 shifts
  (300, 700, 1100, 1500, 1900 days, circular), so the partner keeps its character but says nothing about today.
- **Luck check on the whole search.** The in-trade flags of every rule are slid in time by 300, 700, 1100, 1500, 1900
  and 2300 days (circular within each market's own history) and all 180 tests are re-counted. Real winners must clearly
  outnumber slid winners.

## Pass marks (fixed now)

- "There is an edge over a normal day": before-cost t >= 3.5 in discovery (about 180 tests) and t >= 2 with the same
  sign in confirmation, at T1.
- "The partner adds something beyond a plain dip": the above, AND excess over the P1 control has the same sign in both
  periods with t >= 2 in each and t >= 3 over 1994-2016, AND the real mean excess per trade is above the unrelated-partner
  result (P2a) and above all five slid-partner runs (P2b) in both periods.
- "Tradable": the above, AND mean net excess per trade positive at 2x cost in both periods, AND still positive at T2 in
  both periods, AND the neighbouring settings (next N or n, next k) have the same sign in both periods, AND the peek test
  (`yq.leak`) shows zero mismatches, AND portfolio alpha against holding has t >= 2.
- At most 3 rules are frozen. If none passes, the verdict is "the partner adds nothing we can use" and nothing is frozen
  except the reference rule for the coordinator's locked-year check.

## Descriptive breakdowns (fixed now, not extra tests, no pass/fail)

- By direction in group B (sector bought against SPY, SPY bought against a sector).
- By correlation at entry in group G: below 0.6, 0.6 to 0.8, 0.8 and above.
- By the three fade periods, long-only and long-short.
- By pair, for the reference rule, to list the symbols a frozen rule needs.

## Count of tests

180 long-only pass/fail tests; 90 long-short descriptive; each repeated under 3 timings, 2 cost levels, 2 placebo families
and 6 luck shifts, which are checks on the same 180, not new ideas. Anything added later is appended below with a date before it is run.

## Appendix 1, added 2026-12-31 after the first full run of the 180 tests (before running what it describes)

What I had seen when writing this: no long-only test passed (biggest discovery t 2.55), while the long-short version of
the same trades had discovery t up to 6.8. Every long-only trade carries the whole market's ups and downs, so the
long-only tests may simply be too noisy to see a small effect. To tell "no effect" from "small effect hidden by market
noise", one extra measurement, on the same 180 rules, with no new settings:

- **M, measured against the same list held equally.** Each piece of a trade's return, already net of its market's
  own normal, also has subtracted the same-day average of that same quantity over all markets that can be bought in the
  panel (panel G: the 129 markets of its universe). The P1 same-sized-drop control is rebuilt in the same relative terms.
  One number per day, two periods, T1, as before.
- This is a measurement, not a way to pass. A long-only trader cannot remove the market, so the pass marks above stay
  as they are and are judged only on the original numbers. M can only change how sure the verdict is and whether the
  partner's contribution is "nothing" or "something small".
- Because it was added after looking, its bar is |t| >= 4 in discovery and >= 2.5 in confirmation, and its luck check
  (the same six time slides) is reported next to it. Test count is now 360.
- Also added as checks on the long-short comparison numbers (no pass/fail): its result one bar late (T2), and its own
  time-slid luck runs.
