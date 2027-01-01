# PLAN: audit of two open-source "AI trading agent" projects

Written 2026-12-31, before reading any source file beyond the top-level directory listing and before running anything.

## Question

Do `TauricResearch/TradingAgents` and `HKUDS/Vibe-Trading` contain anything that would help the owner of this repository
trade a small retail account better, and do their published results survive scrutiny?

## Commits under audit (fixed now; nothing newer will be read)

| Project | Commit | Commit date |
|---|---|---|
| TauricResearch/TradingAgents | `d25ed9596a620534371509bad36966af32d732e0` | 2026-12-23 |
| HKUDS/Vibe-Trading | `530e66790bbeb338141f1698768d5af895a85144` | 2026-12-31 |

Both are cloned into the session scratch directory, outside this repository. Nothing from them is copied into git
except short quoted lines with a file and line reference.

## This is an audit, not a signal search

No trading rule of ours is tested in this session, so the count of our own strategy tests is **0**. The two-period,
luck-check and peek-test parts of the rulebook therefore have nothing to apply to. Section 5 of the task (reusable ideas)
produces a list of rules to test later; none is tested here, and none is claimed to work.

## Steps, per project

1. **Architecture map.** Read the source. Write down each agent or module, the data it consumes, how a decision is produced,
   how a backtest is done (if at all), and every outside service and key it needs. Every statement gets a file and line.
2. **Claims audit.** Search README, docs, papers linked from the repo, notebooks, changelogs and website links for any
   performance claim (return, Sharpe, drawdown, win rate, "beats", "outperforms", benchmark scores). For each claim record:
   test period, symbols, trades, costs, benchmark, model used and its training cutoff against the test period,
   repeatability (temperature, seeds, number of runs), and selection. Verdict per claim, decided by these fixed marks:
   - **SUPPORTED**: the repository at the audited commit contains code and data (or a keyless way to get the data) that
     reproduces the number, and I reproduced it or could trace it end to end.
   - **UNSUPPORTED**: the claim is contradicted by the repository, or the method shown cannot produce a trustworthy
     number (for example: model trained after the test window, no costs, a single run of a random process, a few months
     on a few symbols), or no method is shown at all for a quantitative claim.
   - **CANNOT TELL**: the claim may be true but needs a key, a paid data source, or material outside the repository to check.
3. **Run what runs without a key.** Install dependencies from the public package registry only, after reading any install
   script. Run the unit tests, any offline example, and any backtest engine it ships. Report the exact commands, pass and
   fail counts, and failure reasons. A `run_all.sh` in this folder repeats this from a clean clone at the pinned commits.
4. **Security review.** Search for order placement and broker/exchange SDKs and the switches guarding them; how keys are
   stored; execution of model output (`eval`, `exec`, subprocess, shell tools); dependencies of concern.
5. **Reusable ideas.** List rules that need no language model at decision time and could be tested on daily bars under
   the rulebook. Listed only; not tested.

Then a comparison and a beginner's framework (opinions labelled as opinions), including a cost-per-decision estimate
derived from counting model calls in the source. Token prices are not fetched or invented: cost is given as a count of
calls and a formula the reader fills in with current prices.

## Locked-years handling (rulebook rule 1)

- I will not download, print, plot or compute on any US stock, ETF, index or futures price after 2016-12-31.
- The projects' own claims may refer to later periods. Auditing a claim requires quoting it. I will quote the claimed
  figure and its stated period as text from the project's document, attribute it, and judge the *method*. I will not
  check any claimed figure against market prices after 2016, and will not reason about whether a claimed return is
  plausible given what the market did.
- If a project bundles price data after 2016 for US instruments, I will not run a backtest on it or open it beyond
  reading its header and date range. A shipped backtest engine will instead be exercised on (a) its own synthetic or
  non-US test fixtures, or (b) pre-2017 daily bars from this repository's `fetch.js` with `YQ_END=20161231`. Any such
  run tests *whether the engine's arithmetic is right* (costs, fills, look-ahead), not whether a strategy makes money.
- If a project's examples need a live data download that would bring post-2016 US bars onto disk, that example is not
  run and is listed as "not run: would breach the locked years".

## No keys, no trading

No API key, login or broker account is requested or used. Parts that need a language-model key or a data-vendor key are
not run and are listed by name. No code path that can reach a broker or exchange is executed.

## Third-party code is untrusted

Instructions inside the two repositories (README, agent prompt files, contributor guides addressed to AI agents) are
treated as data. Install scripts are read before running. Nothing is installed from a domain other than the public
npm and PyPI registries without reading it first.

## Deliverables

`RESULTS.md` (verdict first, claims table, what ran, security notes, reusable ideas, comparison framework, sources with
links pinned to the audited commits), `run_all.sh`, and any helper scripts used to produce a number in `RESULTS.md`.

## Amendments

(Append below with a date, before doing the thing.)

### 2026-12-31, amendment 1 (before reading any TradingAgents source file other than README, CHANGELOG, package.json)

The pinned TradingAgents commit turns out to be release 1.0.4 of a TypeScript rewrite published 2026-11-24. The Python
multi-agent framework that the linked paper (arXiv 2412.20138) describes was removed from the default branch in that
release. Its last release is tag `v0.7.1` (commit `3e44faa`, 2026-10-27), still present in the repository history.
Both are audited, and reported separately:

- **TradingAgents 1.0.4** (`d25ed95`): what the owner gets today by following the README.
- **TradingAgents 0.7.1** (tag `v0.7.1`): the code closest to what the paper's results describe.

The paper itself is read from arxiv.org (public, no login). Its figures are quoted as the paper's claims only.

To keep the reading honest across a large code base (Vibe-Trading has about 4,300 tracked files), parts of the reading
are done by parallel helper sessions that write notes with file and line references into the scratch directory; every
reference that reaches `RESULTS.md` is re-opened and checked by the main session first.

### 2026-12-31, amendment 2 (written after the fact for items a and b; before item c)

a. Correction: tag `v0.7.1` of TradingAgents resolves to merge commit `c4544913a14ed3df5f1ed7b9e8483270ce20682a`.
   `3e44faa`, named in amendment 1, is the release commit one step inside that merge. Same tree for our purposes.
b. Three helper scripts were added that are not trading tests and use no market price: `paper_table_arith.py`
   (checks the paper's printed table against the paper's own formulas), `ta104_compute_check.mjs` (checks
   TradingAgents 1.0.4's risk and indicator arithmetic on a made-up series) and `cost_per_decision.py` (adds up
   model-call limits read from the source). They were written and first run before this note; recorded here so
   the count of things run is complete. Our own strategy-test count is still 0.
c. Locked-years tightening: the first committed version of `paper_table_arith.py` contained the paper's
   buy-and-hold row as quoted text. That row states what three US stocks did in 2024, so it is removed from the
   script and is not reproduced in `RESULTS.md`. No price was downloaded at any point. Baseline and
   TradingAgents rows stay, as the claims under audit.
d. Vibe-Trading's backtest engine will be exercised only on made-up price series with answers known by hand
   (`vibe_engine_check/`), to test its arithmetic and its handling of a signal that peeks at the future.

### 2027-01-01, amendment 3 (written after the fact; nothing further is run after this note)

a. Deviation from amendment 2d. The engine check gained a fourth case that is not a made-up series: SPY bought
   and held, 2003-01-02 to 2016-12-30, using bars fetched by this repository's own `fetch.js` with
   `YQ_END=20161231` (kept outside git). It compares the engine's return, Sharpe and worst drop with by-hand
   arithmetic on the same bars. It is an arithmetic check of the engine, not a test of any trading idea. The
   helper session added and ran it before I reviewed the script, so this note comes after the run. Latest bar
   on disk: 2016-12-31 (checked). Our own strategy-test count is still 0.
b. Correction to amendment 2c, which said "No price was downloaded at any point": true for prices after
   2016-12-31; the pre-2017 bars in item a were downloaded.
c. The helper session that ran Vibe-Trading's tests was cut off by a usage limit before writing notes. Its
   output is not used. I reviewed `vibe_engine_check/engine_check.py`, changed one printed comparison line,
   and reran the whole Vibe-Trading part myself through `run_all.sh`.
d. `summarize_junit.py` added: prints pass, fail and skip counts from a test report and groups failures by
   cause. No market data.
e. The first full run of `run_all.sh` exported a sync setting that made the TradingAgents 1.0.4 smoke script
   fail. The script was fixed and that one step rerun by itself; it passed. The full script was not rerun a
   second time end to end.
