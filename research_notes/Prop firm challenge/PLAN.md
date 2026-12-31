# PLAN: futures prop firm challenge (rules comparison + odds)

Written 2026-12-31 (UTC), before any simulation was run and before any firm table was filled in.

## What this topic is

Not a price study. No market data is downloaded, so the locked years are never touched.
Part A is reading firms' public rules. Part B is a Monte Carlo simulator of a challenge and of the funded phase.

## Network status found before starting

- Direct downloads from this container (curl, page fetch) are refused by the session's network settings for every firm
  and regulator host tried (topstep, apextraderfunding, myfundedfutures, sec.gov, cftc.gov).
- The web search tool does work and returns result summaries with page addresses.

Consequence, fixed now:
1. Firm facts are collected with the search tool, restricted to each firm's own domain where possible. Each fact is stored
   with the page address and the read date, and is labelled `search-summary` (the search tool read the page, I did not).
2. After the simulator is finished I will ask the owner once to allow the firm hosts. If allowed, facts are re-read directly
   and relabelled `read-directly`. If not, the label stays and RESULTS.md says so in its first lines.
3. Nothing is filled in from memory. A field with no source is written `not found`.
4. Besides the firm rule sets, the simulator is always run on clearly labelled TYPICAL rule sets, so Part B stands
   even if every firm fact is later disputed.

## Part A: fields recorded per firm (8 to 12 firms)

Candidate list (final list = those whose own pages can be sourced): Topstep, Apex Trader Funding, My Funded Futures,
Take Profit Trader, Tradeify, Bulenox, Earn2Trade, Elite Trader Funding, TradeDay, Alpha Futures, Lucid Trading,
FundedNext Futures, Top One Futures.

Fields: account sizes; challenge fee (list price; are discounts routine); monthly or one-time; reset fee; activation fee;
profit target; maximum loss and whether it trails intraday or end of day; daily loss limit; consistency rules; minimum
trading days; time limit; instruments (micros?); news and overnight rules; automated trading; payout split; first-payout
waiting time; minimum payout; payout caps; funded account live or simulated.

Three rankings, each computed by a stated formula from the table, not by opinion:
- lowest total cost to a first payout = challenge fee for one attempt + activation fee (list price, the 50K-class account),
  shown next to the simulator's expected cost per funded account, which includes failed attempts;
- shortest minimum time to a first payout = minimum challenge days + minimum funded days before a payout can be requested;
- most forgiving loss rules = simulator pass probability with no edge at one fixed risk size (10% of the loss limit,
  2 trades a day), because that single number already combines target, loss limit, trailing type, daily limit and consistency.

Regulatory actions and payout disputes: searched, sourced, and marked "reported, not proven".

## Part B: simulator (`propsim.py`), fixed before the first run

Engine: vectorised over paths, steps one trade at a time inside trading days.

Rule parameters: profit target T, loss limit L, limit type (static / end-of-day trailing / intraday trailing, with an
optional lock level), daily loss limit, consistency rule (best day as a share of profit), minimum trading days, fee model
(monthly or one-time, reset fee, activation fee), funded rules (loss limit and type, payout buffer, minimum days or
winning days per payout, payout minimum and cap, consistency, profit split).

Trade models:
1. Binary: lose 1 risk unit or win b units. Edge e (average trade in risk units) sets win rate p = (1 + e) / (1 + b).
2. Streaky binary: two hidden regimes, win rate p + 0.10 and p - 0.10, each regime lasting 20 trades on average,
   same long-run win rate.
3. Repository Nasdaq rule, approximated (see below).

Trader behaviour, fixed: risk per trade = r x initial loss limit, never more than the room left to the loss limit or to the
daily loss limit; bet is shrunk when less is needed to reach the target; when the target is reached before the minimum
days, the remaining days are traded at negligible size; in the funded phase the trader requests the largest allowed payout
as soon as the rules allow it.

Intraday trailing: unrealised peaks count. Inside a losing binary trade the best point reached before the stop is sampled
from the driftless-random-walk result P(best >= m | loss) = (b - m) / (b (1 + m)).

Grid, fixed:
- risk r: 0.05, 0.10, 0.20, 0.33, 0.50, 1.00 of the loss limit
- edge e: -0.05 (no edge after costs), 0, 0.05, 0.10, 0.20
- win/loss ratio b: 1 (main), 2 (check); trades per day: 2 (main), 1 and 5 (check)
- paths: 100,000 per cell for headline tables, 20,000 for sweeps; seed fixed at 20261231
- funded phase horizon: 252 trading days (12 months); 504 shown as a check
- cap on challenge length: 2,000 trading days (counted as a fail, share reported)

Validation the simulator must pass before any firm table is produced (`validate.py`):
- V1 static limit, no edge, b = 1: pass probability = L / (T + L) within 3 standard errors.
- V2 static limit, with edge, b = 1: matches the gambler's-ruin formula (1 - q^(L/r)) / (1 - q^((L+T)/r)), q = (1-p)/p.
- V3 trailing limit with no lock, no edge, r = 0.02: pass probability within 0.01 of exp(-T / L).
- V4 funded phase, no edge: mean of (gross withdrawals + final balance - start balance) is zero within 3 standard errors.

Tables promised (question numbers from the brief):
- 4a no edge: pass probability, expected fees paid per pass, expected value after fees and resets, by risk size;
  with the limit L / (T + L) and the trailing-limit penalty shown side by side.
- 4b the same at e = 0.05, 0.10, 0.20.
- 4c risk size that maximises pass chance against the one that maximises 12-month expected net payout.
- 4d funded survival (share alive after 1, 3, 6, 12 months; median life) and expected total payout.
- 4e break-even edge: smallest e on a 0.01 grid with expected value >= 0, per firm, at the trader's best risk size.
- 5 the Nasdaq rule under each firm's rules.
- 6 streaky version of 4a/4b/4d; the "bet big" row (r = 1.00) discussed separately.

Expected value definition: per challenge attempt chain = (probability of pass) x (expected trader payout over the funded
horizon - activation fee) - expected challenge fees per attempt. Also shown per funded account. Trading costs enter only
through the edge e (e = -0.05 stands for "no edge, paying commissions and slippage").

## Nasdaq rule approximation (decided before running)

Only the figures printed in `HOW_TO_USE.md` are used. No price data.

- Variant B "In and out only, size 1" (never holds overnight, so it is the one prop rules allow): 1,340 trades and
  +10% a year over 15 years, 59% won, worst drop 13%. Trades are drawn as: win with probability 0.59; win size and loss
  size are half-normal with two scales chosen so that (i) the compounded return over 1,340 trades is +10% a year and
  (ii) the median simulated worst drop is 13%. Trades per day = 1,340 / (15 x 252).
- Variant A "Stay long + day trade" (the headline 1,586 trades, +27% a year, worst drop 28%) holds overnight most of the
  time. It is simulated in daily steps (Student-t, 4 degrees of freedom, mean and scale chosen to match +27% a year and
  a median worst drop of 28%) and shown only as "if overnight holding were allowed".
- Dollars: one MNQ is taken as $56,000 of exposure (the figure in `HOW_TO_USE.md`); sizes 1, 2, 3, 5, 10 MNQ.
- This is an approximation of a distribution from four summary numbers. It cannot reproduce real losing streaks,
  gaps, or the 2024-2026 underperformance. A half-edge version is shown next to it.

## Number of runs

No hypothesis search, so no luck check applies. Roughly 10 firms + 3 typical rule sets, x 6 risk sizes x 5 edges x 2 trade
models for the main grid (about 800 cells), plus sweeps. Every cell that is run is written to `out/`; none are dropped.

## Appended later

(dated additions go here, before the run they concern)
