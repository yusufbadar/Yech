**Could not be run: any decision by either project's AI agent.** Every agent decision needs a language-model key, and a real run also downloads current US prices, which our rulebook locks. So no performance claim was reproduced, and nothing here says whether these agents decide well. What was run: both projects' own test suites, their offline commands, and Vibe-Trading's backtest engine on made-up prices.

# AI trading agents audit: TradingAgents and Vibe-Trading

Audited commits (nothing newer was read):

| Short name | Project and version | Commit |
|---|---|---|
| **TA 1.0.4** | TauricResearch/TradingAgents, release 1.0.4 (what the README installs today) | `d25ed9596a620534371509bad36966af32d732e0` |
| **TA 0.7.1** | Same repository, tag `v0.7.1` (last release of the Python framework the paper describes) | `c4544913a14ed3df5f1ed7b9e8483270ce20682a` |
| **VT** | HKUDS/Vibe-Trading, version 0.1.21 | `530e66790bbeb338141f1698768d5af895a85144` |

File references below are written `[TA 1.0.4] path:line` and so on. Links to each file are in [Sources](#sources).

## Verdict

1. **Neither project contains evidence that an AI agent trades profitably.** TradingAgents' only published numbers (three US stocks, about three months, one run each, no costs) cannot be regenerated from any commit of its repository and contain internal errors; Vibe-Trading publishes no profit claim at all.
2. **What is real is plumbing and method, not signals.** Vibe-Trading's backtest engine matched by-hand arithmetic in 7 of 7 checks and refused to profit from a strategy that peeks at tomorrow; TradingAgents 0.7.1 has careful "only data known on that date" guards. Both are reusable as ideas; neither is a reason to trust the agent's opinions.
3. **How sure:** high that the published results are unsupported, because the files and lines are shown below. Nothing is known about decision quality, because no decision could be run.

**For the owner, in one paragraph (opinion).** Do not connect either project to a broker. TradingAgents today is a paid-key research assistant that writes reports; it cannot backtest and does not place orders. Vibe-Trading can place real orders at eight brokers once you approve a limits file, and it runs computer code written by the language model on your machine; its own disclaimer calls the live-trading path "experimental and not verified by us against a real broker account". If you are curious, the safe use of either is reading and research with no broker keys stored. The useful output of this audit is the list of [reusable ideas](#reusable-ideas-not-tested-here), which need no language model and can go into our normal test queue.

## Scoreboard: every performance claim found

Trading ideas tested in this session: 0, so the rulebook's usual columns (discovery t, confirmation t, luck check, after-cost result) do not apply. The scoreboard here is the audit of the projects' own claims.

Verdict marks were fixed in `PLAN.md` before reading:
**SUPPORTED** = the repository reproduces it and I traced or reran it.
**UNSUPPORTED** = contradicted by the repository, or the method shown cannot give a trustworthy number, or no method is shown.
**CANNOT TELL** = may be true, but needs a key, paid data, or material that is not in the repository.

### TradingAgents

The current README (TA 1.0.4) makes **no performance claim**. It links the paper (arXiv 2412.20138), which does. Figures below are the paper's own, quoted as claims; none was checked against market prices, and the paper's buy-and-hold row is left out because it states what US stocks did after 2016.

| # | Claim | Where | How it was produced | Verdict |
|---|---|---|---|---|
| T1 | Cumulative return 26.62% / 24.36% / 23.21%, Sharpe 8.21 / 6.39 / 5.60, worst drop 0.91% / 1.69% / 2.11% on AAPL / GOOGL / AMZN | Paper v7, Table 1 | Test window "January 1st to March 29th, 2024" (section 5.1): 88 calendar days, at most 65 trading days. 3 symbols. One figure per cell, so one run. Number of trades: not reported. Costs, commission, slippage: the words do not appear in the paper. Fill price and timing: not stated. Code and data: in no commit of the repository (see T8). | **UNSUPPORTED** |
| T2 | "superiority over baseline models, with notable improvements in cumulative returns, Sharpe ratio, and maximum drawdown" | Paper abstract | Same table. On worst drop, a rule-based baseline beats TradingAgents for every one of the three symbols in the paper's own table (`paper_table_arith.py`, item 5). | **UNSUPPORTED** |
| T3 | Worst drop "not exceeding 2" [%] | Paper section 6.1.3 | The paper's own table prints 2.11 for AMZN. | **UNSUPPORTED** (contradicted by its own table) |
| T4 | "ARR%" column (annualized return), for example 30.5% for AAPL | Paper Table 1, formula in appendix 8.2.2 | The paper's formula applied to a 0.241-year window turns 26.62% into 166.3%, not 30.5%. Every row's "annualized" figure is close to its cumulative figure, so the column is not what its formula says. One row prints a negative cumulative return beside a positive annualized one (GOOGL, ZMR), and that row's Sharpe and worst drop are identical to the row below it. | **UNSUPPORTED** (`paper_table_arith.py`, items 2 and 4) |
| T5 | "Agents make decisions based solely on data available up to each trading day, ensuring no future data is used (eliminating look-ahead bias)" | Paper section 5.1 | Two separate questions. (a) Could the language model recall the test period? The models the paper names (gpt-4o, gpt-4o-mini, o1-preview) have a documented knowledge cutoff of 1 October 2023, before the window. That is in the paper's favour. But the paper does not say which model or snapshot produced Table 1, and never mentions cutoffs. (b) Could the tools leak later data? The backtest data set was private. The public code needed five look-ahead fixes during 2026 `[TA 0.7.1] CHANGELOG.md:612-613`, `:280-290`, and the first public release (June 2025) fetched social posts through a live web search guarded only by a sentence in the prompt: "Make sure you only get the data posted during that period." (`cc97cb6:tradingagents/dataflows/interface.py:705-730`). | **CANNOT TELL** |
| T6 | "significantly improves trading outcomes" / "significantly enhances trading performance" | Paper sections 6.2 and 7 | No significance test, no spread across runs, no seed or temperature is reported ("temperature", "seed" do not appear in the paper). The short sample alone gives a standard error of about 2.1 on each Sharpe figure (`paper_table_arith.py`, item 6). To be fair, that error by itself would not bring figures of 5.6 to 8.2 down to zero. The problem is everything the error does not cover: one run of a random process, no costs, and three large technology stocks over the same three months, which is closer to one test than three. | **UNSUPPORTED** |
| T7 | "highlighting its robustness in diverse market conditions" | Project website page, in the first public release and removed the same day, 2025-06-05, by commit `5f1c9c4` (`cc97cb6:index.html:387`) | Three large technology stocks over one window is one market condition. The same page gives two different test periods: "January to March 2024" (`:255`) and "June to November 2024" (`:258`). | **UNSUPPORTED** |
| T8 | "If approved, the order will be sent to the simulated exchange and executed." | `[TA 0.7.1] README.md:110` | No simulated exchange, order, fill or cash ledger exists in the code. The project's own backtest file says so: "It is not a portfolio simulator ... Turning a rating into a filled order needs a quantity, a fill price and a cash ledger, none of which the system has" `[TA 0.7.1] tradingagents/backtest.py:9-12`. No commit in the history contains code that computes Sharpe, drawdown or cumulative return. | **UNSUPPORTED** |
| T9 | "backtests that see only data published by each analysis date" | `[TA 0.7.1] README.md:44` | True of the data tools: every dated tool is clamped to the run date, and the tests for those guards pass (1,412 passed, 1 skipped). It does not and cannot cover what the model itself remembers, and the README does not mention that. | **SUPPORTED** for data tools only |
| T10 | Agents "engage in dynamic discussions to pinpoint the optimal strategy" | `[TA 0.7.1] README.md:72` | No test, in the repository or the paper, compares decisions with and without the debate. | **UNSUPPORTED** |
| T11 | "Every figure in the answer is marked with its source" | `[TA 1.0.4] README.md:77` | The citation machinery is in the code, but showing it needs a model. | **CANNOT TELL** |

Credit where due. By version 0.7.1 the maintainers had written: "Backtest results are not guaranteed to match any published figure ... Treat the framework as a research scaffold ... not as a strategy with a fixed, replicable return" `[TA 0.7.1] README.md:405`, and their backtest command prints that its figures are "indicative rather than repeatable" `[TA 0.7.1] tradingagents/backtest.py:122-126`.

### Vibe-Trading

**Vibe-Trading makes no claim that its agent, or any strategy it wrote, makes money.** Its README, changelog, guides, wiki and linked paper (arXiv 2611.24845) were searched. The paper contains no return, Sharpe or drawdown for any strategy; its experiments are software checks. These are the number-bearing claims that exist:

| # | Claim | Where | How it was produced | Verdict |
|---|---|---|---|---|
| V1 | Of 191 published short-term stock formulas, "only 8 (4%) still pass our alive filter" on the CSI 300 (Chinese stocks), 2018 to 2025; 14 reversed; 168 dead | `[VT] wiki/research-lab/posts/alpha-191-in-2026.html:267-272` | Fixed formulas from 2014, so no language model chooses anything and the "model knew the future" problem does not apply. It measures day-ahead rank correlation, not traded profit, and says so: "No t-cost adjustment" (`:369-371`), "a signal-quality scan, not a profitability claim" (`:553`). The authors compute their own luck bar and only 3 of the 8 clear it (`:590-595`). Rerunning needs a Tushare data token. The headline changed after two data errors were fixed (`:263`). | **CANNOT TELL** (method sound for what it claims; data needs a token) |
| V2 | Mock terminal on the wiki home page: a BTC 20/50 moving-average backtest for 2024 showing "return +18.6% max drawdown -7.4%" | `[VT] wiki/home/index.html:80-82` | Static page text. No run, cost, benchmark or trade count anywhere in the repository. | **UNSUPPORTED** (decoration) |
| V3 | "SPY/GLD backtests match an independent ledger on all 206/140 fills and total returns" | `[VT] README.md:257` | An engine-correctness claim. No script or result in the repository carries those counts. Not run: needs US prices after 2016. | **CANNOT TELL** (but see our own engine check below, which agrees in spirit) |
| V4 | Worked examples and release notes that quote returns for US symbols over recent months | `[VT] guides/research-2026-12-26.md:68-74`, `[VT] README.md:277` | The guide disclaims its own table: "Choosing the multiple after seeing these dates makes this a sensitivity check. The same data cannot establish predictive power" (`:74`). Figures not reproduced here (locked years). | Not evidence; the authors agree |
| V5 | Monte Carlo validation answers "is Sharpe significantly better than random?" | `[VT] agent/src/skills/strategy-generate/SKILL.md:273` (text given to the model and the user) | The code only shuffles the order of the strategy's own trades `[VT] agent/backtest/validation.py:82-83`. Total profit is the same in every shuffle, so it cannot separate skill from luck. The code's own comment is accurate ("no better than a random ordering of the same trades", `:44-45`); the label shown to users is not. | **UNSUPPORTED** (label overstates the test) |
| V6 | Calendar effects stated as fact: "Monday effect: Lower returns on Mondays", "Sell in May", "Friday effect" | `[VT] agent/src/skills/seasonal/SKILL.md:31-37` | No data, period or market. This text is fed to the model as guidance. | **UNSUPPORTED** |
| V7 | Agent efficiency: "model calls fell from 140 to 86" in 21 paired tests | `[VT] README.md:90` | No data in the repository; needs a model key. Not about trading. | **CANNOT TELL** |
| V8 | Paper: four tool-use trials "save values identical to the oracle values, with zero absolute error" | arXiv 2611.24845 section 4.2 | Four trials on made-up inputs (an option price, a risk figure), "no trial is rerun". The same paper reports only one of the four delivered its full answer. Says nothing about trading results. | **CANNOT TELL** |
| V9 | Feature counts: 86 skills, 31 team templates, 20 broker connectors | `[VT] README.md:297-298`, `[VT] agent/SKILL.md:4` | Counted in the file tree: 86, 31, 20. Counts of files say nothing about quality. | **SUPPORTED** |

Credit where due. Vibe-Trading's docs state survivorship bias where it applies (`[VT] README.md:520-521`), its factor study publishes its own corrections, and its code base contains real overfitting checks (listed under reusable ideas).

## What each project is, in plain words

### TradingAgents 1.0.4 (today)

A terminal program that answers finance questions. You type a question; a main agent plans, calls data tools, and may brief four specialist agents (Equity Research, Macro Strategy, Quant Research, Risk Analysis), each a language-model conversation with its own tool list `[TA 1.0.4] specs/agents/*.md`. Sixteen "skills" are written methods the model follows (for example a full analysis or a thesis review) `[TA 1.0.4] specs/skills/`.

- **Data.** Almost everything comes from the vendor's own paid service, "Tauric API": statements, filings, news, technicals, macro series. Without that key only quotes and daily price history (Yahoo) and event odds (Polymarket) work `[TA 1.0.4] src/data/routes.ts:12-28`.
- **How a decision is produced.** Only if the user asks: "A rating or a recommendation answers a user who asks for one" `[TA 1.0.4] src/agents/prompts.ts:57`. The model picks one of Buy, Overweight, Hold, Underweight, Sell `[TA 1.0.4] src/engine/memory.ts:39` and may record it.
- **How it is backtested.** It is not. There is no backtest engine. The nearest thing: a recorded rating is later compared with the stock's move over the next 5 sessions against SPY, entering at the first close after the decision `[TA 1.0.4] src/engine/settlement.ts:13-15`, `:61-116`, and the model writes itself a "lesson".
- **Keys and services.** A language-model key is required (Tauric, OpenAI, Anthropic, Google, DeepSeek, OpenRouter, a ChatGPT login, or your own model server) `[TA 1.0.4] docs/models.md`. A Tauric key for most data.
- **Tests.** None in the repository.

### TradingAgents 0.7.1 (the framework the paper describes)

One run = one ticker on one date, giving one rating. It is a fixed pipeline of language-model roles `[TA 0.7.1] tradingagents/graph/setup.py:142-187`:

1. Four analysts work in parallel: market (price and indicators), sentiment (Yahoo news, StockTwits, Reddit), news (plus macro series and prediction markets), fundamentals (SEC filings, statements, insider trades).
2. A Bull researcher and a Bear researcher argue, each told to take one side.
3. A Research Manager reads only the debate and writes a plan. A Trader turns it into Buy, Hold or Sell with optional entry, stop and sizing text.
4. Three "risk analysts" (aggressive, conservative, neutral) argue about the proposal. They are prose personas; no number limits anything. "Position sizing" is an optional free-text field `[TA 0.7.1] tradingagents/agents/schemas.py:180-183`.
5. A Portfolio Manager writes the final rating on the five-step scale `[TA 0.7.1] tradingagents/agents/rating.py:22-24`. Nothing is done with it: no order, no position.

- **Data.** Yahoo Finance (through the unofficial `yfinance` library), SEC EDGAR, StockTwits, Reddit, Polymarket, FRED. All keyless except FRED (free key) and the language model.
- **How it is backtested.** A `backtest` command added in September 2026 runs the whole pipeline for each ticker and date and scores each rating by the 5-day return against a benchmark. No costs, no portfolio, no Sharpe, no drawdown `[TA 0.7.1] tradingagents/backtest.py:1-15`.
- **Why it cannot be tested under our rulebook.** Indicator history is fetched as "5 years back from today" `[TA 0.7.1] tradingagents/dataflows/vendors/yahoo/ohlcv.py:183`, so it cannot run on dates before 2017, and any run puts post-2016 US prices on disk. News and social feeds are not archived, so a past-dated run is a different system from a live one; the code says so `[TA 0.7.1] tradingagents/agents/analysts/sentiment_analyst.py:10-13`.
- **Repeatability.** Temperature is unset by default and no seed exists; "no setting makes LLM output bit-identical across runs" `[TA 0.7.1] tradingagents/default_config.py:113-116`. One sample per decision.

### Vibe-Trading

A large application (about 4,300 files): command line, web server, desktop app and chat-app bridges around a language-model loop with about 100 tool modules and 86 skill prompts.

- **Strategy backtests: the model writes rules once; an ordinary program applies them.** The model writes a small Python file (`signal_engine.py`) and a settings file; a deterministic engine runs them. "a signal set on bar `t` is filled at the open of bar `t+1`" `[VT] agent/src/skills/strategy-generate/SKILL.md:139`. The model does not decide day by day. This design is much easier to trust than a model deciding each day, because the rules can be read and rerun.
- **"Desk" opinions: the model does decide, in prose.** An "investment committee" template runs data collection, a bull and bear debate, a review and a chair decision. Nothing scores these opinions against later prices.
- **Factor bench.** 478 fixed formulas can be ranked on a stock universe with no model involved.
- **Data.** 25 sources. US stocks default to Yahoo; crypto to OKX and Binance; Chinese stocks to Tencent and Eastmoney. Most are keyless. US index futures have no network source: "a global contract has no network source" `[VT] agent/backtest/loaders/registry.py:241-247`, so Nasdaq futures would need the owner's own files.
- **Costs in the engine.** US stocks default to 5 basis points of slippage per side and zero commission `[VT] agent/backtest/engines/global_equity.py:112`. That is close to our rulebook's 0.05% for stocks.
- **The "model knew the future" problem.** Not addressed for ordinary backtests. The engine stops the *code* from peeking, but the model still chooses which rule and settings to write, and the default test window is "10 years back from today" `[VT] agent/src/skills/strategy-generate/SKILL.md:90`, years the model was trained on. A model asked for "a good strategy for X" can write what it remembers worked. Only the strict factor bench has an optional training-cutoff setting.
- **Keys and services.** A language-model key (24 providers or a local model). Optional data tokens. Optional broker credentials.

## What ran, and what failed

Everything below is repeated by one command: `./run_all.sh` (about 30 minutes, most of it Vibe-Trading's tests; needs git, node, npm, python, uv; no key).

Result of my full rerun of that command on 2027-01-01 (Linux, Python 3.13, Node 22):

**TradingAgents 1.0.4**

| What | Result |
|---|---|
| Install with `npm ci --ignore-scripts` (no install scripts allowed to run) | Worked |
| Unit tests | **There are none.** 0 test files in the repository |
| Type check, lint, build | All exit 0 (lint: "Checked 220 files ... No fixes applied") |
| `--version` | Prints `1.0.4` |
| Ask a question with no model set up | Refuses, exit 2: "No model is set yet. Choose one:" |
| The project's own smoke script: one question answered by a fake local model server | Passes. (In the full rerun this step failed because my script had switched a sync setting off beforehand and the smoke script checks for "not set". I fixed `run_all.sh` and the step then passed when run again by itself.) |
| My check of its calculators on a made-up 300-day price series (`ta104_compute_check.mjs`): total return, volatility, worst drop, 20-day average, RSI | 5 of 5 match by-hand arithmetic |

**TradingAgents 0.7.1**

| What | Result |
|---|---|
| Install with `uv pip install -e ".[dev]"` | Worked |
| Unit tests (`pytest`; the suite blocks the network itself) | **1,412 passed, 1 skipped, 1 deselected**, 24 seconds. These test plumbing and the date guards. None tests whether a decision is good. |
| `tradingagents backtest` on one made-up ticker with no key | Fails as expected, exit 1: "API key for provider 'openai' is not set." Stops before any download. |

**Vibe-Trading**

| What | Result |
|---|---|
| Install with `uv pip install -e ".[dev,stats]"` | Worked (203 packages) |
| Unit tests (`pytest` with the project's own CI flags, no key, outbound web pointed at a dead address) | 29,294 collected: **28,970 passed, 8 failed, 316 skipped**, 18.5 minutes |
| The 316 skipped | Mostly broker and model libraries that are not part of a normal install (for example 62 need `nautilus_trader`, 47 a Shoonya library, 25 each Tiger and Interactive Brokers). So most broker-connector tests did not run here. |
| The 8 failed | None is an arithmetic error that I could find. 2 need a local archive of an older commit that a plain clone does not have. 1 was traced: a guard that blocks strategies from reading outside files recognises an allowed caller by counting call-stack levels, and this Python build has one more level, so it blocks a harmless read (`[VT] agent/backtest/strategy_replay.py:172-199`). 4 more fail with an error inside the same paper-trading strategy path and probably share that cause; I did not trace them. 1 ("Missing market session") I did not trace. Practical meaning: on this Python version the paper-trading strategy replay refuses to run. It fails shut, not open. |
| My engine check (`vibe_engine_check/engine_check.py`), answers worked out by hand | **7 of 7 pass**, see below |
| `vibe-trading --version` | `vibe-trading 0.1.21` |
| `vibe-trading alpha list --zoo alpha101` (no key) | Works: lists the formula catalogue |
| `vibe-trading run -p "Say hello."` (no key) | Fails as expected, exit 1: "Critical check failed - agent cannot start without a working LLM provider." |

**The engine check in detail.** It drives the backtest engine the way the product does, with local made-up price files, and compares each output with plain arithmetic.

| Case | Question | Engine | By hand | Match |
|---|---|---|---|---|
| A1 | Price rises 1% a day for 252 days, always long, zero cost: total return (as a fraction) | 11.15248 | 11.15248 | yes |
| A2 | Same with the engine's default cost (5 basis points per side) | 11.14033 | 11.14033 | yes |
| A3 | Same with the cost doubled | 11.12819 | 11.12819 | yes |
| B | A signal appears at the close of day 10. At what price is it filled? | 111.0, the next day's open | 111.0 | yes |
| C1 | A cheating rule that reads tomorrow's bar. Perfect foresight would return about 10.9. | 0.0, with 0 trades | no gain | yes |
| C2 | The honest version of the same rule (deliberately a loser on this made-up series) | −0.91751 over 126 trades | −0.91751, 126 | yes |
| D | SPY, 2003 to 2016, adjusted daily bars, buy and hold: return per year, Sharpe with no cash rate subtracted, worst drop | 8.78%, 0.542, −55.2% | same | yes |

- Case D uses only pre-2017 bars fetched by this repository's `fetch.js` and runs only if `YQ_DATA` points at them. `START_HERE.md` quotes about 8.95% a year and Sharpe 0.49 for the same holding from `check.js`; the small gap is expected because the two enter on different bars, pay different costs, and `check.js` subtracts the T-bill rate.
- What this shows: the engine's fill timing and cost arithmetic are honest on these cases, and it did not let a peeking rule profit. What it does not show: anything about 5-minute bars, futures, options, or the project's other engines.
- One caution from case A: the engine's Sharpe figure does not subtract a cash rate, so it reads higher than our rulebook's Sharpe for the same equity curve.

**Not run, and why:**

- Any agent answer, rating, debate or "desk" report in either project: needs a language-model key.
- TradingAgents 0.7.1 `backtest` on real dates: needs a key, and would download US prices after 2016.
- Any Vibe-Trading example on a US symbol with its default dates: would download US prices after 2016.
- Vibe-Trading's factor study on Chinese stocks: needs a Tushare token.
- Anything that connects to a broker: forbidden here, and not attempted.
- Vibe-Trading's web interface, desktop app and Docker image; TradingAgents' compiled single-file binary.

## Security and safety notes

Everything here is from reading source code. Nothing was attacked or exploited, and no broker was contacted.

### TradingAgents

- **Orders: none.** Neither version contains a broker or exchange library or any order call. The Tauric API description it ships has only data-reading endpoints plus session storage. One thing to notice: the sentence "it does not place trades" was removed from the README in the latest release (commit `1c4617b`, "docs(readme): remove the note on placing trades"). The code still places none; the paper's conclusion names "deploying the framework in a live trading environment" as future work.
- **Keys.** TA 1.0.4 stores keys in `~/.tauric/tradingagents/credentials.json`, a plain file readable only by the user `[TA 1.0.4] src/store/private-file.ts:55-63`. TA 0.7.1 writes a pasted key in plain text to `.env` in the current folder.
- **Running model output as code: no.** TA 1.0.4: "TradingAgents has no shell" `[TA 1.0.4] docs/usage.md:147`; the only child processes are the clipboard, the self-updater and a file lock. TA 0.7.1: one fixed command to start a login, nothing built from model text.
- **What leaves the machine.** Questions and data go to the model provider. TA 1.0.4 can copy whole sessions to the vendor's servers; this "sync" is off until turned on `[TA 1.0.4] docs/usage.md:153`.
- **Install.** The advertised installer is `curl ... | sh` from the vendor's site. The script in the repository `[TA 1.0.4] scripts/install.sh` was read: it downloads a release from GitHub, checks a SHA-256 checksum, refuses to run as root, and installs into the user's folder. The checksum file comes from the same place as the download, so it guards against a damaged download, not a compromised release. A self-update can be set to install new releases automatically.
- **Manipulation.** TA 0.7.1 pastes Reddit and StockTwits posts straight into the prompt, so a rating can be pushed by strangers' posts. Harmless while no one trades on the rating mechanically.
- **Dependencies.** TA 0.7.1 has no lock file; every dependency is "this version or newer", and all prices depend on an unofficial Yahoo scraper. TA 1.0.4 pins exact versions.

### Vibe-Trading

- **It can place real orders.** "You can also authorize a supported broker to execute live trades within a mandate you set and can halt" `[VT] README.md:303`. Live orders are declared for 8 brokers (Alpaca, Binance, eToro, Futu, MT5, OKX, Robinhood, Tiger), sandbox orders for 6 more, read-only for 6 `[VT] README.md:429-450`. No withdrawal or transfer code was found.
- **The model can call the order tool by itself.** `trading_place_order` is an ordinary tool with no human approval per order `[VT] agent/src/tools/trading_connector_tool.py:832-838`. Paper profiles go straight to the broker's sandbox; live profiles pass a gate first `[VT] agent/src/trading/service.py:867-894`.
- **The gate (the "mandate").** Off until a person commits a limits file. It checks an exact list of allowed symbols, a cap per order, total exposure, leverage, trades per day and an expiry date (default 30 days, `[VT] agent/src/live/mandate/commit.py:48`), and a kill-switch file stops everything. It refuses when anything is missing or unreadable. This is careful work, and better than most projects of this kind.
- **Weak points of the gate (my reading, not tested).**
  - Approval is one local web request with `consent_ack: true` `[VT] agent/src/api/live_routes.py:973-977`. With no API key set, which is the default, any program on the same computer is trusted `[VT] agent/src/api/security.py:492-493`.
  - Commands run by the agent keep network access by default `[VT] agent/src/tools/research_shell.py:87-89`. So in principle a program the model started could send that request. Setting `API_AUTH_KEY` closes this path.
  - An optional "live runner" wakes the model every 15 minutes, up to 26 times a day, to trade inside the mandate `[VT] agent/src/live/runtime/decision_budget.py:29-34`.
  - Chat apps (Telegram, Slack and others) feed the same agent, and `allow_from: "*"` admits anyone `[VT] agent/src/channels/base.py:239-251`.
  - The project disclaims the whole path: "experimental and not verified by us against a real broker account" `[VT] README.md:1004`.
  - Five "paper" connectors read the real account and only simulate the order locally `[VT] guides/portfolio-and-brokers.md:1190`.
- **It runs code the model wrote.** Strategy files are executed `[VT] agent/backtest/runner.py:302-311` behind a filter the authors describe honestly: "an AST denylist cannot be complete" (`:429-430`). On Linux and macOS there is an extra operating-system sandbox; the process keeps network access `[VT] SECURITY.md:27`. The command-line version also gives the model a shell by default `[VT] agent/cli/commands/execution.py:457-462`; on Windows no operating-system sandbox is enforced `[VT] agent/src/tools/research_shell.py:87`.
- **Keys.** Broker keys are plain files in `~/.vibe-trading/`; model and data keys are in a plain `.env`. Data tokens are passed into the process that runs model-written code.
- **Network.** Two entry points disagree on the default address the server listens on: `127.0.0.1` (this computer only) in `[VT] agent/src/api/server_cli.py:22` and `0.0.0.0` (all network interfaces) in `[VT] agent/cli/commands/core.py:73`. I did not run the server to see which wins. Every web page the agent reads is fetched through a third party, `r.jina.ai` `[VT] agent/src/tools/web_reader_tool.py:26`. No usage tracking was found.
- **Prompt injection.** The agent reads news and web pages in the same session that holds the order tool. The defence is a short pattern list that only adds a warning `[VT] agent/src/security/scanner.py:1-6`.
- **Dependencies.** A normal `pip install` resolves about 200 packages at "this version or newer" (203 in our test install, test tools included), including `ccxt` (an exchange trading library) as a base dependency `[VT] pyproject.toml:49`. Exact, checksummed versions are used only in the Docker build `[VT] Dockerfile:37`, which is also the best-hardened way to run it.
- **Scams around the name.** The project's own `SECURITY.md` documents a fake Discord, and the README says "Vibe-Trading has never issued a token and will not issue one" `[VT] README.md:1002`.

**Risk for a retail user on their own PC (opinion):** accidental real orders out of the box, low; real orders once a live mandate is committed, high; running model-written code, medium on Linux, macOS or Docker and high on Windows; keys at rest, medium.

**If the owner tries Vibe-Trading anyway (opinion):** run it through Docker, configure no broker at all, set `API_AUTH_KEY`, leave shell tools off, use a model key with a spending cap, and never commit a mandate.

## Reusable ideas (not tested here)

None of these needs a language model at decision time. All can be tested on daily bars under our rulebook. **None is claimed to work.** Where the source is a hint in a prompt, turning it into a rule is my translation, and settings marked "(my choice)" are not from the project. Most such rules fail; several overlap with what `START_HERE.md` already lists as known.

### A. Methods that would strengthen our own rulebook

| # | Idea, as a testable procedure | Source |
|---|---|---|
| A1 | **Shuffle control per signal.** Besides the time-slide luck check, score 5 row-shuffled copies of each signal on the same markets and dates; require the real score to beat the shuffled mean, not just zero. | `[VT] agent/src/factors/bench_runner_strict.py:1-30` |
| A2 | **Best-of-N bar.** When N rules are scored on one window, compute the best score expected from N worthless rules and report best minus expected. | `[VT] agent/src/quantlib/multipletesting.py:292`, `:339` |
| A3 | **Chance the winner is a fluke.** Split the history many ways into two halves; count how often the first-half winner lands below the middle in the second half. Above 50% means the search picks losers. | `[VT] agent/src/quantlib/multipletesting.py:463` |
| A4 | **Score every call 5 days later, one bar late, against the market.** Enter at the first close after the signal date, exit 5 sessions later, subtract the benchmark's return. A standard report line for any signal. | `[TA 0.7.1] tradingagents/memory/settlement.py:108-121`, `[TA 1.0.4] src/engine/settlement.ts:61-116` |
| A5 | **Benchmark starts when the strategy can first trade.** Buy the comparison holding at the first evaluated open, not at the last warm-up close. Check that our engine does this. | `[VT] README.md:277` |
| A6 | **Missing is not zero.** When a market has no bar that day, the signal is undefined, not "no signal". Check that our engine treats gaps this way. | `[TA 0.7.1] tradingagents/dataflows/date_window.py:45-69` |
| A7 | **Liquidity cap.** Cap each simulated order at 5% of the 20-day average daily volume. | `[VT] README.md:151` |
| A8 | **Neighbour pass mark with a number.** Move each key setting by ±10%; call the rule robust only if Sharpe moves by less than ±20%. | `[VT] agent/src/desk/roles/independent_review.yaml:40` |

### B. Rules on daily bars

| # | Rule | Kind | Source |
|---|---|---|---|
| B1 | **Indicator vote.** Each day count +1 or −1 for: close above 200-day average; close above 50-day average; 10-day exponential average above 50-day average; MACD above its signal line; MACD histogram rising. Long when the count is +3 or more (my choice), otherwise out. | BUY / STAY OUT | Indicator list in `[TA 0.7.1] tradingagents/agents/analysts/market_analyst.py:24-44` |
| B2 | **RSI only with the trend.** Buy when RSI(14) is below 30 and the close is above the 200-day average; exit when RSI is above 70 or after 3, 5 or 10 days (my choice). Compare with RSI below 30 alone. | BUY | Same file, line 35: "In strong trends, RSI may remain extreme; always cross-check with trend" |
| B3 | **Lower-band touch needs confirmation.** Close below the lower Bollinger band (20 days, 2 deviations): buy only if the next day closes back above the band (my choice). Compare with buying every touch. | BUY | Same file, lines 38-40 |
| B4 | **Three-part vote.** BUY when [(12-day exponential average above 26-day and ADX(14) above 25) or (close below lower Bollinger band and RSI(14) below 30)] and on-balance volume above its 20-day average, and not (close above upper band and RSI above 70). Mirror for SELL. | BUY / SELL | `[VT] agent/src/skills/technical-basic/example_signal_engine.py:41-51`, `:115-135` |
| B5 | **Quiet-market entry.** Volatility = 20-day standard deviation of returns. Rank it within the last 120 days. Long when the rank is below 20%, out when above 80%, unchanged in between. | BUY / STAY OUT | `[VT] agent/src/skills/volatility/SKILL.md:14-19`, `:31-34` |
| B6 | **Average stack.** Long only when 5-day > 20-day > 60-day > 250-day averages and volume is above its average on up days. | BUY | `[VT] agent/src/desk/roles/bull_bear_debate.yaml:42-45` |
| B7 | **Bull list minus bear list.** The debate as two fixed checklists: bull items (trend up, momentum up, close above volume-weighted average) and bear items (close below 200-day average, volatility in the top fifth of its 1-year range, more than X% below the 1-year high). Position follows bull count minus bear count. Also test: act on a simple majority, act only on 4 of 5, or stay out when split. | BUY / STAY OUT | Debate structure in `[TA 0.7.1] tradingagents/agents/researchers/bull_researcher.py`, `[TA 0.7.1] tradingagents/agents/managers/research_manager.py:36` |
| B8 | **Five steps instead of all-in or all-out.** Map a score to 100 / 75 / 50 / 25 / 0% exposure (my mapping) and compare with in-or-out at the same average exposure. | Sizing | `[TA 0.7.1] tradingagents/agents/rating.py:22-24` |

Expect B1, B6 and the trend half of B4 to overlap with "simple trend rules: small real edge", and B5 with "volatility targeting: crash insurance only", both already known here. Vibe-Trading's calendar table (claim V6) is not listed: our earlier search already covered calendar ideas.

### C. Position limits (a fixed risk module)

| # | Rule | Source |
|---|---|---|
| C1 | **Order and trade caps.** Three presets: largest order 5% / 15% / 30% of the account, at most 2 / 5 / 10 trades a day. Plus an allowed-symbol list, an expiry date and a kill switch. Testable: does capping trades at 2 a day change the after-cost result of an existing rule? | `[VT] agent/src/tools/propose_mandate_tool.py:32-36` |
| C2 | **Risk per trade at most 2% of the account; one stock at most 5 to 10%.** | `[VT] agent/src/desk/roles/chair_decision.yaml:57`, `[VT] agent/src/desk/roles/independent_review.yaml:137` |
| C3 | **Stop and size from recent range.** Size = risk budget ÷ (k × 14-day average true range); stop at entry − k × that range; k of 1.5, 2 or 3 (my choice). Test return per unit of risk against fixed size with no stop. | `[TA 0.7.1] tradingagents/agents/analysts/market_analyst.py:41` |
| C4 | **Rebalance only outside a band.** Resize a position only when its weight has drifted more than 5% from target. The project measured 40 fills instead of 1 without a band on a made-up series. | `[VT] agent/src/skills/strategy-generate/SKILL.md:246-250` |
| C5 | **Three risk profiles as settings.** Conservative / balanced / aggressive: volatility target 4-6% / 8-12% / 14-18%, worst-drop target −8% / −15% / −25%, stock share at most 30% / 55% / 70%. | `[VT] agent/src/desk/roles/portfolio_risk.yaml:55-64` |

### D. Checks on the owner's own trading (needs a broker export; no model; run offline)

| # | Check | Source |
|---|---|---|
| D1 | **Holding losers longer than winners:** average days held for losing trades ÷ winning trades; flagged above 1.2, high above 1.5. **Chasing:** share of buys made after the same symbol rose; flagged above 40%, high above 60%. The thresholds are the authors' choices, not validated. | `[VT] agent/src/tools/trade_journal_tool.py:426-453`, `:519-539` |

## A beginner's framework: what can an "AI agent that trades" be trusted with?

### The two designs, side by side

| | TradingAgents 1.0.4 | TradingAgents 0.7.1 | Vibe-Trading |
|---|---|---|---|
| What it is | Research assistant in a terminal | Fixed pipeline of model roles giving one rating | Large toolkit: research, backtests, paper accounts, optional live orders |
| Who makes the trade decision | The model, in prose, only if asked | The model, every time, in prose | For backtests: rules the model wrote once, applied by a program. For "desk" opinions: the model, in prose |
| Backtest engine | None | None (a 5-day scoring of ratings, no costs) | Yes; matched by-hand arithmetic in our check |
| Can it place real orders | No | No | Yes, 8 brokers, behind a limits file |
| Runs model-written code | No | No | Yes |
| Works with no key | No | No | Engine and data tools yes; the agent no |
| Published profit evidence | None in the README; the paper's table is unsupported | Same paper | None claimed |
| Project's own tests | None | 1,412 passed, 1 skipped | 28,970 passed, 8 failed, 316 skipped |
| Model calls per decision | Up to 81 steps for a full analysis (limits) | At least 12, about 15 in normal use, up to 76 | Committee opinion: up to 44. Backtest of written rules: 0 |

Counts are from `cost_per_decision.py`, which reads each limit from the source.

### What a decision costs in model calls

Nobody should quote a price without naming a model, so this gives counts and the formula.

- **TradingAgents 0.7.1, one stock on one day:** 12 calls at the very least, 15 if each data-gathering analyst makes one round of tool calls, 76 at the limits. The paper says "11 LLM calls & 20+ tool calls/prediction".
- **The same, every trading day for a year:** 3,024 to 3,780 calls for one stock, up to 19,152 at the limits.
- **Checking it honestly costs more than using it.** Scoring 3 stocks once a week for half a year with its `backtest` command is 78 runs, at least 1,170 calls, and produces only 78 data points, each one a single sample of a random process.
- **Vibe-Trading:** a committee opinion is capped at about 44 calls and 3,000,000 tokens. Once rules are written, backtesting them costs zero calls. Its own paper measured 9 to 11 calls and 116 to 149 thousand input tokens for one small calculation (their figure, not reproduced).
- **Formula:** money per decision = for each call, (input tokens × input price) + (output tokens × output price). In a debate every speaker re-reads everything before it, so input grows with each call.

### What it can and cannot be trusted with today (opinion)

**Reasonable to use it for:**

- Collecting and summarizing material you will read yourself: filings, statements, news, with sources you can click.
- Writing the first draft of a rule as code, which you then read and test with an ordinary backtest under our rulebook.
- Arguing the other side of a view you already hold, as a checklist of things to look up.
- Arithmetic done by ordinary code it calls (risk figures, indicators). In our check that arithmetic was right.

**Not reasonable to trust it with:**

- A buy or sell call that you act on without a rule you can test. No evidence in either project shows those calls are better than chance.
- Any backtest where the model itself decides inside a period it was trained on. It may be remembering, not predicting.
- Any backtest where the model picked the rule after "seeing" the same years in training. The rule may be fitted to the past even though the code does not peek.
- Unattended access to a broker account. A limits file bounds the loss; it does not make the decisions good.
- Repeatable answers. The same question can give a different rating on another run.

### Evidence that would be needed before trusting one with money (opinion)

1. **A test period that starts after the model's training cutoff**, stated with the exact model version.
2. **Many decisions:** hundreds of independent ones, over many symbols and more than one kind of market, not three stocks over three months.
3. **Several runs of every decision**, with the spread reported, because the model is random.
4. **Costs and realistic fills:** decide at the close, fill at the next open, pay commission and slippage, shown at double cost too.
5. **A fair comparison:** against holding the same stocks over the same days, at the same risk.
6. **A luck check and a count of everything tried**, as in our rulebook.
7. **Code and data published**, so someone else can rerun it.
8. **Then a long paper-trading record** written down in advance, before any money.

Neither project meets the first item today, and TradingAgents' paper meets none of items 2 to 7.

## Frozen rules

**None.** No trading rule of ours was tested in this session (test count 0), so there is nothing to freeze and no `run_locked` script. The ideas above are a queue for later sessions.

## How it could be wrong

1. **Nothing here measures whether the agents decide well.** Every verdict is about the evidence offered, not about the agents' skill. One of them could be good; we could not run a single decision.
2. **The "model knew the future" objection is weaker against the paper than expected.** The three models the paper names have a stated cutoff before the test window. Our UNSUPPORTED verdict on its table rests instead on the tiny sample, the missing costs and code, the single run and the table's internal errors. If the authors published code and data for a long window, that verdict could change. The locked-years rule also stopped any check of their figures against prices.
3. **Most of Vibe-Trading was read by parallel helper sessions.** I re-opened every line cited in this file, but areas that are not cited were not all read by me: its web routes, the inside of the order gate, and hundreds of skill prompts. Security statements come from reading code, not from attacking it; items marked "my reading" are inferences.

Process notes, for the coordinator:

- An early commit of `paper_table_arith.py` contained the paper's buy-and-hold row as quoted text (what three US stocks did in early 2024). It was removed and is not in this file. No price after 2016 was downloaded at any point; the only price data fetched was this repository's own `fetch.js` with `YQ_END=20161231`, used for one buy-and-hold arithmetic check and kept out of git.
- The helper that was running Vibe-Trading's tests was cut off by a usage limit before it wrote notes. I reviewed its one script (`vibe_engine_check/engine_check.py`), then reran its whole part myself through `run_all.sh`. Its unfinished output is not used.
- Vibe-Trading's test suite reads small bundled fixture files (made-up symbols and Chinese 5-minute bars). They were used only by the tests.
- Source links were built from the pinned clones, and every cited path and line range was checked to exist there. This sandbox cannot open github.com pages, so the links themselves were not clicked.
- The paper's HTML version 7 still opens with template placeholder authors ("Albert Einstein ... Nikola Tesla ... Isaac Newton") before the real ones. Cosmetic, but it is the current version of record.

## Sources

Papers and model pages (read 2026-12-31):

- TradingAgents paper, version 7: <https://arxiv.org/html/2412.20138v7> and version history at <https://arxiv.org/abs/2412.20138>
- Vibe-Trading paper, version 1: <https://arxiv.org/html/2611.24845v1>
- Model knowledge cutoffs ("Oct 01, 2023 knowledge cutoff" on each): <https://developers.openai.com/api/docs/models/gpt-4o>, <https://developers.openai.com/api/docs/models/gpt-4o-mini>, <https://developers.openai.com/api/docs/models/o1-preview>

TradingAgents 1.0.4, commit `d25ed95`:

- [`README.md`](https://github.com/TauricResearch/TradingAgents/blob/d25ed9596a620534371509bad36966af32d732e0/README.md): lines [77](https://github.com/TauricResearch/TradingAgents/blob/d25ed9596a620534371509bad36966af32d732e0/README.md#L77)
- [`docs/models.md`](https://github.com/TauricResearch/TradingAgents/blob/d25ed9596a620534371509bad36966af32d732e0/docs/models.md)
- [`docs/usage.md`](https://github.com/TauricResearch/TradingAgents/blob/d25ed9596a620534371509bad36966af32d732e0/docs/usage.md): lines [147](https://github.com/TauricResearch/TradingAgents/blob/d25ed9596a620534371509bad36966af32d732e0/docs/usage.md#L147), [153](https://github.com/TauricResearch/TradingAgents/blob/d25ed9596a620534371509bad36966af32d732e0/docs/usage.md#L153)
- [`scripts/install.sh`](https://github.com/TauricResearch/TradingAgents/blob/d25ed9596a620534371509bad36966af32d732e0/scripts/install.sh)
- [`specs/agents/*.md`](https://github.com/TauricResearch/TradingAgents/tree/d25ed9596a620534371509bad36966af32d732e0/specs/agents/)
- [`specs/skills/`](https://github.com/TauricResearch/TradingAgents/tree/d25ed9596a620534371509bad36966af32d732e0/specs/skills/)
- [`src/agents/prompts.ts`](https://github.com/TauricResearch/TradingAgents/blob/d25ed9596a620534371509bad36966af32d732e0/src/agents/prompts.ts): lines [57](https://github.com/TauricResearch/TradingAgents/blob/d25ed9596a620534371509bad36966af32d732e0/src/agents/prompts.ts#L57)
- [`src/data/routes.ts`](https://github.com/TauricResearch/TradingAgents/blob/d25ed9596a620534371509bad36966af32d732e0/src/data/routes.ts): lines [12-28](https://github.com/TauricResearch/TradingAgents/blob/d25ed9596a620534371509bad36966af32d732e0/src/data/routes.ts#L12-L28)
- [`src/engine/memory.ts`](https://github.com/TauricResearch/TradingAgents/blob/d25ed9596a620534371509bad36966af32d732e0/src/engine/memory.ts): lines [39](https://github.com/TauricResearch/TradingAgents/blob/d25ed9596a620534371509bad36966af32d732e0/src/engine/memory.ts#L39)
- [`src/engine/settlement.ts`](https://github.com/TauricResearch/TradingAgents/blob/d25ed9596a620534371509bad36966af32d732e0/src/engine/settlement.ts): lines [13-15](https://github.com/TauricResearch/TradingAgents/blob/d25ed9596a620534371509bad36966af32d732e0/src/engine/settlement.ts#L13-L15), [61-116](https://github.com/TauricResearch/TradingAgents/blob/d25ed9596a620534371509bad36966af32d732e0/src/engine/settlement.ts#L61-L116)
- [`src/store/private-file.ts`](https://github.com/TauricResearch/TradingAgents/blob/d25ed9596a620534371509bad36966af32d732e0/src/store/private-file.ts): lines [55-63](https://github.com/TauricResearch/TradingAgents/blob/d25ed9596a620534371509bad36966af32d732e0/src/store/private-file.ts#L55-L63)

TradingAgents 0.7.1, commit `c454491`:

- [`CHANGELOG.md`](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/CHANGELOG.md): lines [280-290](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/CHANGELOG.md#L280-L290), [612-613](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/CHANGELOG.md#L612-L613)
- [`README.md`](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/README.md): lines [44](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/README.md#L44), [72](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/README.md#L72), [110](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/README.md#L110), [405](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/README.md#L405)
- [`tradingagents/agents/analysts/market_analyst.py`](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/agents/analysts/market_analyst.py): lines [24-44](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/agents/analysts/market_analyst.py#L24-L44), [41](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/agents/analysts/market_analyst.py#L41)
- [`tradingagents/agents/analysts/sentiment_analyst.py`](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/agents/analysts/sentiment_analyst.py): lines [10-13](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/agents/analysts/sentiment_analyst.py#L10-L13)
- [`tradingagents/agents/managers/research_manager.py`](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/agents/managers/research_manager.py): lines [36](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/agents/managers/research_manager.py#L36)
- [`tradingagents/agents/rating.py`](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/agents/rating.py): lines [22-24](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/agents/rating.py#L22-L24)
- [`tradingagents/agents/researchers/bull_researcher.py`](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/agents/researchers/bull_researcher.py)
- [`tradingagents/agents/schemas.py`](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/agents/schemas.py): lines [180-183](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/agents/schemas.py#L180-L183)
- [`tradingagents/backtest.py`](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/backtest.py): lines [1-15](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/backtest.py#L1-L15), [9-12](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/backtest.py#L9-L12), [122-126](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/backtest.py#L122-L126)
- [`tradingagents/dataflows/date_window.py`](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/dataflows/date_window.py): lines [45-69](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/dataflows/date_window.py#L45-L69)
- [`tradingagents/dataflows/vendors/yahoo/ohlcv.py`](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/dataflows/vendors/yahoo/ohlcv.py): lines [183](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/dataflows/vendors/yahoo/ohlcv.py#L183)
- [`tradingagents/default_config.py`](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/default_config.py): lines [113-116](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/default_config.py#L113-L116)
- [`tradingagents/graph/setup.py`](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/graph/setup.py): lines [142-187](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/graph/setup.py#L142-L187)
- [`tradingagents/memory/settlement.py`](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/memory/settlement.py): lines [108-121](https://github.com/TauricResearch/TradingAgents/blob/c4544913a14ed3df5f1ed7b9e8483270ce20682a/tradingagents/memory/settlement.py#L108-L121)

Vibe-Trading 0.1.21, commit `530e667`:

- [`Dockerfile`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/Dockerfile): lines [37](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/Dockerfile#L37)
- [`README.md`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/README.md): lines [74](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/README.md#L74), [90](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/README.md#L90), [151](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/README.md#L151), [257](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/README.md#L257), [277](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/README.md#L277), [297-298](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/README.md#L297-L298), [303](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/README.md#L303), [429-450](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/README.md#L429-L450), [520-521](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/README.md#L520-L521), [1002](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/README.md#L1002), [1004](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/README.md#L1004)
- [`SECURITY.md`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/SECURITY.md): lines [27](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/SECURITY.md#L27)
- [`agent/SKILL.md`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/SKILL.md): lines [4](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/SKILL.md#L4)
- [`agent/backtest/engines/global_equity.py`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/backtest/engines/global_equity.py): lines [112](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/backtest/engines/global_equity.py#L112)
- [`agent/backtest/loaders/registry.py`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/backtest/loaders/registry.py): lines [241-247](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/backtest/loaders/registry.py#L241-L247)
- [`agent/backtest/runner.py`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/backtest/runner.py): lines [302-311](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/backtest/runner.py#L302-L311), [429-430](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/backtest/runner.py#L429-L430)
- [`agent/backtest/strategy_replay.py`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/backtest/strategy_replay.py): lines [172-199](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/backtest/strategy_replay.py#L172-L199)
- [`agent/backtest/validation.py`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/backtest/validation.py): lines [44-45](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/backtest/validation.py#L44-L45), [82-83](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/backtest/validation.py#L82-L83)
- [`agent/cli/commands/core.py`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/cli/commands/core.py): lines [73](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/cli/commands/core.py#L73)
- [`agent/cli/commands/execution.py`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/cli/commands/execution.py): lines [457-462](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/cli/commands/execution.py#L457-L462)
- [`agent/src/api/live_routes.py`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/api/live_routes.py): lines [973-977](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/api/live_routes.py#L973-L977)
- [`agent/src/api/security.py`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/api/security.py): lines [492-493](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/api/security.py#L492-L493)
- [`agent/src/api/server_cli.py`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/api/server_cli.py): lines [22](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/api/server_cli.py#L22)
- [`agent/src/channels/base.py`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/channels/base.py): lines [239-251](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/channels/base.py#L239-L251)
- [`agent/src/desk/roles/bull_bear_debate.yaml`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/desk/roles/bull_bear_debate.yaml): lines [42-45](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/desk/roles/bull_bear_debate.yaml#L42-L45)
- [`agent/src/desk/roles/chair_decision.yaml`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/desk/roles/chair_decision.yaml): lines [57](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/desk/roles/chair_decision.yaml#L57)
- [`agent/src/desk/roles/independent_review.yaml`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/desk/roles/independent_review.yaml): lines [40](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/desk/roles/independent_review.yaml#L40), [137](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/desk/roles/independent_review.yaml#L137)
- [`agent/src/desk/roles/portfolio_risk.yaml`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/desk/roles/portfolio_risk.yaml): lines [55-64](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/desk/roles/portfolio_risk.yaml#L55-L64)
- [`agent/src/factors/bench_runner_strict.py`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/factors/bench_runner_strict.py): lines [1-30](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/factors/bench_runner_strict.py#L1-L30)
- [`agent/src/live/mandate/commit.py`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/live/mandate/commit.py): lines [48](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/live/mandate/commit.py#L48)
- [`agent/src/live/runtime/decision_budget.py`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/live/runtime/decision_budget.py): lines [29-34](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/live/runtime/decision_budget.py#L29-L34)
- [`agent/src/quantlib/multipletesting.py`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/quantlib/multipletesting.py): lines [292](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/quantlib/multipletesting.py#L292), [339](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/quantlib/multipletesting.py#L339), [463](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/quantlib/multipletesting.py#L463)
- [`agent/src/security/scanner.py`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/security/scanner.py): lines [1-6](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/security/scanner.py#L1-L6)
- [`agent/src/skills/seasonal/SKILL.md`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/skills/seasonal/SKILL.md): lines [31-37](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/skills/seasonal/SKILL.md#L31-L37)
- [`agent/src/skills/strategy-generate/SKILL.md`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/skills/strategy-generate/SKILL.md): lines [90](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/skills/strategy-generate/SKILL.md#L90), [139](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/skills/strategy-generate/SKILL.md#L139), [246-250](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/skills/strategy-generate/SKILL.md#L246-L250), [273](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/skills/strategy-generate/SKILL.md#L273)
- [`agent/src/skills/technical-basic/example_signal_engine.py`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/skills/technical-basic/example_signal_engine.py): lines [41-51](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/skills/technical-basic/example_signal_engine.py#L41-L51), [115-135](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/skills/technical-basic/example_signal_engine.py#L115-L135)
- [`agent/src/skills/volatility/SKILL.md`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/skills/volatility/SKILL.md): lines [14-19](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/skills/volatility/SKILL.md#L14-L19), [31-34](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/skills/volatility/SKILL.md#L31-L34)
- [`agent/src/tools/propose_mandate_tool.py`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/tools/propose_mandate_tool.py): lines [32-36](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/tools/propose_mandate_tool.py#L32-L36)
- [`agent/src/tools/research_shell.py`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/tools/research_shell.py): lines [87-89](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/tools/research_shell.py#L87-L89), [87](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/tools/research_shell.py#L87)
- [`agent/src/tools/trade_journal_tool.py`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/tools/trade_journal_tool.py): lines [426-453](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/tools/trade_journal_tool.py#L426-L453), [519-539](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/tools/trade_journal_tool.py#L519-L539)
- [`agent/src/tools/trading_connector_tool.py`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/tools/trading_connector_tool.py): lines [832-838](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/tools/trading_connector_tool.py#L832-L838)
- [`agent/src/tools/web_reader_tool.py`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/tools/web_reader_tool.py): lines [26](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/tools/web_reader_tool.py#L26)
- [`agent/src/trading/service.py`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/trading/service.py): lines [867-894](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/agent/src/trading/service.py#L867-L894)
- [`guides/portfolio-and-brokers.md`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/guides/portfolio-and-brokers.md): lines [1190](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/guides/portfolio-and-brokers.md#L1190)
- [`guides/research-2026-12-26.md`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/guides/research-2026-12-26.md): lines [68-74](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/guides/research-2026-12-26.md#L68-L74)
- [`pyproject.toml`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/pyproject.toml): lines [49](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/pyproject.toml#L49)
- [`wiki/home/index.html`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/wiki/home/index.html): lines [80-82](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/wiki/home/index.html#L80-L82)
- [`wiki/research-lab/posts/alpha-191-in-2026.html`](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/wiki/research-lab/posts/alpha-191-in-2026.html): lines [263](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/wiki/research-lab/posts/alpha-191-in-2026.html#L263), [267-272](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/wiki/research-lab/posts/alpha-191-in-2026.html#L267-L272), [369-371](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/wiki/research-lab/posts/alpha-191-in-2026.html#L369-L371), [553](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/wiki/research-lab/posts/alpha-191-in-2026.html#L553), [590-595](https://github.com/HKUDS/Vibe-Trading/blob/530e66790bbeb338141f1698768d5af895a85144/wiki/research-lab/posts/alpha-191-in-2026.html#L590-L595)

TradingAgents history (older commits cited above):

- First public release, commit `cc97cb6` (2025-06-05): [`index.html`](https://github.com/TauricResearch/TradingAgents/blob/cc97cb6d5deb10eac370db0c6678e2796a62eba8/index.html) (website page: lines 255, 258, 387), [`tradingagents/dataflows/interface.py`](https://github.com/TauricResearch/TradingAgents/blob/cc97cb6d5deb10eac370db0c6678e2796a62eba8/tradingagents/dataflows/interface.py#L705-L730) (lines 705-730)
- Commit that removed the website page: [`5f1c9c4`](https://github.com/TauricResearch/TradingAgents/commit/5f1c9c4)
- Commit that removed "it does not place trades" from the README: [`1c4617b`](https://github.com/TauricResearch/TradingAgents/commit/1c4617b566db2a902e7fe4b4dcda48722e197a7a)

Files in this folder:

- `PLAN.md`: the plan, written first, with two dated amendments
- `run_all.sh`: reruns everything above from clean clones
- `paper_table_arith.py`: checks the paper's table against its own formulas (no prices used)
- `cost_per_decision.py`: counts model calls per decision from limits in the source
- `ta104_compute_check.mjs`: checks TradingAgents 1.0.4's calculators on made-up prices
- `vibe_engine_check/engine_check.py`: checks Vibe-Trading's backtest engine on made-up prices
- `summarize_junit.py`: prints test counts and groups failures by cause
