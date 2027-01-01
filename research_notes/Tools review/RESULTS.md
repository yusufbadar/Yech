# Tools review: StockSharp and superpowers

Read on 2026-12-31. This is a reading review: no price data, no backtest, no account, no key, nothing installed, nothing built or run from either project.
One thing asked for could not be established: **the price of historical order-book data** (section A3 says exactly what is and is not known).

Everything quoted below is tied to a file and line at a recorded commit. `bash "research_notes/Tools review/verify_sources.sh"` re-prints
every quoted line and every count from fresh clones, and re-checks each quoted web phrase.

## Verdict

**Part A, StockSharp: skip it, and borrow four ideas.** It is a large C# trading platform whose public repository is *not* open source
(its own licence file says so), whose graphical programs install through a Windows installer, and which has no link to TradingView or Pine.
Moving to it means rewriting 2,181 lines of Pine and 4,505 lines of JavaScript in another language to gain tick and order-book
testing that daily and 5-minute rules do not need. How sure: high on the licence, the languages and the missing TradingView link (read directly from the files); medium on macOS, where the documentation is thin and nothing was run.

**Part B, superpowers: do not install it into the research sessions as it stands; borrow five habits from it by writing them into the rulebook.**
It is a well-made, MIT-licensed set of 15 instruction files for coding agents, and three of them (check before claiming done, find the cause before fixing, have a fresh reviewer attack the work) fit this project closely.
But its default behaviour writes files outside a session's folder, waits for a human's approval that unattended sessions cannot get, and lets an agent change a plan mid-run by its own "ruling", which collides with writing the plan first. How sure: high on what the files say; untested on what it does to results, because nothing was installed.

**`IDEAS.md`** holds 128 further research questions, none tested, with the top 15 ranked. Its main message: the best next sessions are checks on the project's own tools, taxes and fills, not more signal searches.

## Scoreboard

| # | Question | Answer | Where |
|---|---|---|---|
| A1 | What is StockSharp? | C# library plus four desktop programs; proprietary licence; free tier with limits | A1 |
| A2 | Connectors | 371 listed in its README; Alpaca yes (paper supported), Robinhood yes (through an agent interface, unverified), Interactive Brokers yes, crypto many, TradingView none | A2 |
| A3 | Backtesting | Ticks, order books, candles, order log, best bid and ask; fills from a simulated order book; real book replay only if you bring the data; data price not established | A3 |
| A4 | Fit | Skip; borrow four ideas | A4 |
| B5 | Skills and commands | 15 skills, 0 commands, 1 start-up hook | B5 |
| B6 | Fit with our rulebook | Of 15 skills: 5 help, 5 irrelevant or marginal, 4 neutral, 1 is the bootstrap. 6 points of conflict with the rulebook | B6 |
| B7 | Ideas list | 128 questions (93 low, 23 medium, 12 high prior), top 15 ranked | `IDEAS.md` |
| B8 | Install | One command in Claude Code; changes listed | B8 |

Frozen rules: none. This session tested nothing, so there is nothing to freeze and no `run_locked` script.

---

## Part A: StockSharp

Commits read:

- `StockSharp/StockSharp` at `bed978256be5095a08c2267b60ad339c86c55b90` (2026-12-30).
- `StockSharp/Connectors` at `802e1ac4631dc3463ab81414c4ba38d5edb1ebd0` (2026-12-29). The main repository holds no broker connectors; its own notes say they "live in a separate sibling repo" (`AGENTS.md:9`), so that repository was read too.
- Its documentation site `doc.stocksharp.com` and its pricing and licence pages, as served on 2026-12-31.

### A1. What it is

**Components.** A programming library ("API") and four desktop programs, as its README describes them:

| Part | What the README says | Line |
|---|---|---|
| API | "a **free** C# library for programmers who use Visual Studio" | `README.md:75` |
| Designer | "a **free** universal algorithmic strategy application": visual strategy builder, C# editor, debugger | `README.md:26` |
| Hydra | "**free** software to automatically load and store market data" | `README.md:38` |
| Terminal | "a **free** trading charting application" | `README.md:51` |
| Shell | "ready-made graphical framework ... with fully open source code in C#" | `README.md:63` |

Inside the repository the engine is split into message and data types, indicators, strategies, a backtesting module (`Algo.Testing/`), an order-matching engine (`MatchingEngine/`), samples and tests (`AGENTS.md:44-50`).

**Languages.** C# throughout: 1,915 of the 3,383 tracked files are `.cs` (count printed by the verification script). It targets .NET 10 (`AGENTS.md:17`).
Strategies can also be written in Python inside Designer, but the documentation warns that "Designer uses IronPython", with "Compatibility with Python version 3.4" and no support for "pandas, scipy, etc." ([doc page](https://doc.stocksharp.com/en/topics/designer/strategies/using_code/python.html)). There is no JavaScript and no Pine.

**Platforms, and macOS in particular.** The answer differs by part:

- *The library*: the repository builds and tests it on Linux, Windows and macOS (`.github/workflows/dotnet.yml:73`: `os: [ubuntu-latest, windows-latest, macos-latest]`), and a sample note says the core can "operate across different operating systems such as Windows, Linux, and macOS" (`Samples/10_CrossPlatform/README.md:5`).
- *The graphical programs*: the same note says interfaces built with Windows Presentation Foundation "are only supported on Windows" and that "Some connectors may rely on Windows-specific libraries" (`Samples/10_CrossPlatform/README.md:16-17`). The installer is a Windows program, `stocksharp_setup.exe` ([doc page](https://doc.stocksharp.com/en/topics/installer/setup.html)). The licence agreement states: "This Software requires the Windows operating system 7 and higher" ([EULA](https://stocksharp.com/en/products/eula/)).
- *Partial exceptions*: the documentation mentions a "Designer (Avalonia)" card ([doc page](https://doc.stocksharp.com/en/topics/designer/installing_designer.html)); Avalonia is a toolkit that can run on macOS, but the page does not say that this Designer does. A command-line installer "runs on any OS where the .NET 10 runtime is available" ([doc page](https://doc.stocksharp.com/en/topics/installer/console.html)). The strategy runner is described as running "on both Windows and Linux systems" ([doc page](https://doc.stocksharp.com/en/topics/runner.html)), with macOS not named.

So on the owner's Mac: the library and command-line tools should work, the graphical programs are not promised. No page read states a memory requirement, and nothing was run on a Mac, so the 8 GB question is open.

**Licence. This is the most important finding in Part A.** The repository is public, and the README calls the platform "free" and Shell "fully open source", but the licence file says:

> "This repository is not licensed under a general-purpose open source license. Viewing, downloading, copying, building, modifying, using, distributing, or otherwise accessing any part of this repository is permitted only under the StockSharp End User License Agreement" (`LICENSE:11-14`)

The connector repository's licence is the same, adding "not licensed under the Apache License, the MIT License, or any other general-purpose open source license" (`Connectors/LICENSE:11-12`). The agreement it points to allows you to "download a copy of the Software for your personal purposes only" and forbids you to "copy the Software, Documentation or Services" or modify it ([EULA](https://stocksharp.com/en/products/eula/)). In plain words: source you can read, under a commercial licence the company can change. Code from it must not be copied into this public repository.

**What is free** (pricing page as served 2026-12-31, during a sale; these figures can change):

| Plan | Price shown | What the page lists |
|---|---|---|
| Free | "Free Forever" | "API — free"; "1 connector of your choice out of 389 — in the programs: Designer, Terminal, Hydra, Runner"; cloud backtester; "$20 of AI and cloud balance when you sign up" |
| Premium | "$796" a year list price (sale price shown beside it) | Everything in Free, plus Shell, "4 connectors in the programs", technical support |
| Ultimate | "$1,596" a year list price | "Connectors — no limit", "HFT/DMA", and "Free strategy porting — we convert one strategy from MQL or Pine to C# ourselves" |

Note that Shell, called "fully open source" in the README, is listed under the paid Premium plan. The page does not say whether the one-connector limit applies when using the library directly; it limits connectors "in the programs" and says only "API — free".

### A2. Connectors

**How many.** The README lists 371 connectors with a documentation link: 165 under "Stock, Futures and Options", 34 under "Crypto exchanges", 155 under "DEX exchanges" (a section that also holds many ordinary crypto exchanges and data vendors), 17 under "Forex" (counts printed by the verification script). The connector repository has 387 connector classes carrying category tags; the pricing page says 389.

The full list is too long to repeat usefully; it is `README.md:107-493` at the recorded commit. The names an owner in the US would recognise:

- **Brokers**: Alpaca, Interactive Brokers, Charles Schwab, Tradovate, TradeStation, tastytrade, Webull, E*TRADE, Tradier, Robinhood, Public.com, Moomoo, NinjaTrader, Rithmic, CQG (`README.md:148-250`).
- **Data vendors**: Polygon.io, Databento, dxFeed, IQFeed, AlgoSeek, ThetaData, ORATS, Tiingo, Finnhub, AlphaVantage, Yahoo, Nasdaq Data Link, SEC EDGAR, FINRA, Cboe DataShop.
- **Prediction markets**: Kalshi (`README.md:236`) and Polymarket (`README.md:427`).
- **Crypto**: Binance, Coinbase, Kraken, Bybit, OKX, Bitfinex, Deribit and about 180 more rows, which include on-chain exchanges, custody services and data services.

**What it says about each one asked for.**

| Asked about | What the documentation and code say | Source |
|---|---|---|
| **Alpaca** | Listed. The documentation page says only "Alpaca - financial broker." The connector's own README says: "Take a US stock strategy from an idea to a paper order with Alpaca" and "Set up Alpaca paper trading ... Connect the demo keys in StockSharp". The code has a demo switch that points at `https://paper-api.alpaca.markets` and, when on, sets the stock data feed to `iex`. It covers stocks, crypto and options; an order book is offered for crypto only ("Only the crypto feed publishes a book here"). | `README.md:158`; `Connectors/Alpaca/README.md:4,17`; `Alpaca/AlpacaMessageAdapter_Settings.cs:11-39,58-63,119-131`; `Alpaca/AlpacaMessageAdapter_MarketData.cs:361-366` |
| **Robinhood** | Listed. Documentation: "Robinhood integrates StockSharp with Robinhood Agentic Trading for market data and trading", with "REST polling for subscriptions". The code describes itself as "The message adapter for the Robinhood Agentic Trading MCP API", takes a token, and talks to `https://agent.robinhood.com/mcp/trading`, polling every 2 seconds. It calls tools for stocks only (quotes, positions, orders, place, review and cancel an equity order) and maps market, limit, stop and stop-limit orders. | `README.md:248`; [doc page](https://doc.stocksharp.com/en/topics/api/connectors/stock_market/robinhood.html); `Robinhood/RobinhoodMessageAdapter_Settings.cs:5-17,41,53`; `Robinhood/RobinhoodMessageAdapter_Transaction.cs:219-222` |
| **Interactive Brokers** | Listed. Works through the broker's own desktop program: "Connect Trader Workstation or IB Gateway"; you must switch on "Enable ActiveX and Socket Clients". Default addresses are this computer on ports 7497 and 4001. Tagged for stocks, futures, options and currencies. | `README.md:159`; `InteractiveBrokers/README.md:4`; `InteractiveBrokers/InteractiveBrokersMessageAdapter_Settings.cs:45-48,54,59`; [doc page](https://doc.stocksharp.com/en/topics/api/connectors/stock_market/interactive_brokers.html) |
| **Crypto exchanges** | The largest group: 211 of the 387 connector classes carry the `Crypto` tag. | `README.md:107-143,336-493`; tally in the verification script |
| **TradingView** | **Nothing.** No connector, no import of Pine, no mention in either README. The word "tradingview" appears in five files, all of them the names of other exchanges' own chart-data web addresses (Deribit, Indodax). "Pine Script" appears in no file. The only link is commercial: the top paid plan offers to convert one Pine strategy to C# by hand. | search in the verification script; [pricing page](https://stocksharp.com/en/pricing/) |

Two cautions. First, this review did not check that Robinhood itself offers the service that connector targets, or on what terms; that claim is StockSharp's code, not Robinhood's documentation. It is also the owner's real-money account, and a token for it is exactly what rule 3 keeps out of research sessions. Second, "listed" means a documentation page and source code exist. Nothing here tested whether any connector works.

### A3. Backtesting

**Data it can test on.** The documentation lists: "Tick trades", "Order books", "Candles of different timeframes", "OrderLog" (every order message from the exchange), "Level1 (best bid and ask prices)", and combinations ([doc page](https://doc.stocksharp.com/en/topics/api/testing/historical_data.html)). Data "must be downloaded and saved in a special S# format in advance", by code or with Hydra.

**How fills are modelled.** Orders are not filled by a formula; they are matched against a simulated order book (`MatchingEngine/README.md:3`: "Simulate how incoming orders interact with an order book"). What feeds that book depends on the data:

- *With stored order books*: your order meets the recorded book.
- *With trades only*: a book is built around each trade. The settings give a spread of 2 price steps and 5 levels by default (`Algo.Testing/MarketEmulatorSettings.cs:206-210,231-234`).
- *With candles only* (the owner's case): each bar is replayed as up to four trades. A bar that closed up is walked open, low, high, close; one that closed down is walked open, high, low, close; the bar's volume is split evenly across them (`Algo.Testing/Emulation/MarketEmulator.cs:438-453`). A book is invented around each of those prices (`:1047-1058`).

Other switches: a minimum delay before an order is accepted (default zero), a percentage of orders that randomly fail (default off), commission rules, and "match on touch".

**A discrepancy worth knowing.** The documentation says of match-on-touch (filling a limit order when price merely touches it): "this assumption is sometimes too 'optimistic' ... It's disabled by default" ([doc page](https://doc.stocksharp.com/en/topics/api/testing/extended_settings.html)). The code at the recorded commit sets it to `true` and its comment says "Is On by default (optimistic scenario)" (`Algo.Testing/MarketEmulatorSettings.cs:90-93`). Documentation and code disagree about a default that flatters results. This was read, not run.

**Is order-book replay possible?** Yes, if you have the books: subscribe to market depth and the emulator uses it; or rebuild the book from an order log. If you have neither, "they can be generated based on trades using MarketDepthGenerator" ([doc page](https://doc.stocksharp.com/en/topics/api/testing/historical_data.html)), which is a made-up book, not a replay. For live prices there is a paper mode in which orders are intercepted and "their execution is emulated based on market order books" ([doc page](https://doc.stocksharp.com/en/topics/api/testing/simulator.html)).

**Where the data would come from.** The connector code tags 18 connectors as able to supply an order log: Binance, BinanceHistory, BitStamp, Bitexbook, Bitfinex, Bitmex, Bmll, ByBit, Coinbase, Databento, DxFeed, Exegy, Fix, IQFeed, Kucoin, MoexISS, MoexLchi, PrizmBit (tally in the verification script).

- *Crypto*: the exchange connectors (Binance, BinanceHistory, ByBit, Coinbase) are tagged `Free` in the code, and the connector README refers to "Public Binance and Bybit archives" (`Connectors/README.md:48`).
- *US stocks and futures*: Databento, DxFeed, IQFeed and AlgoSeek, all tagged `Paid` in the code. Alpaca supplies no stock order book through this connector.

**At what cost: not established.** Neither repository nor the documentation states what those vendors charge. One vendor's public price page was tried and returned no readable prices from this sandbox. No figure is given here rather than one from memory. What can be said from the files: for crypto the code marks the sources free; for US stocks and futures it marks them paid; and the owner's daily and 5-minute rules do not use an order book at all.

### A4. Fit for this owner

**What moving would cost.**

- Rewrite three Pine scripts (2,181 lines) and the research code (4,505 lines of JavaScript, of which the test engine `yq.js` is 75) in C#, or in a Python dialect without pandas. Counts are printed by the verification script.
- Rebuild the method rules (luck check, peek test, two periods, one number per day) on a different engine, then prove the new engine reproduces `check.js`.
- Convert price history into its own storage format.
- Accept a proprietary licence for the core of a public repository, and a Windows-first set of programs on a Mac.
- Keep TradingView anyway, since nothing here replaces the charts, or pay for the plan that ports one Pine strategy.

**What it would give that TradingView plus a small Alpaca paper script does not.**

- One strategy file used unchanged for backtest, paper and live trading. Real, and the best idea in it.
- A simulated exchange with delays, failed orders and partial fills. Useful for rules that rest on limit orders or fast fills; the owner's rules trade at the next bar's open.
- Tick and order-book testing. Not relevant to daily and 5-minute bars.
- Hundreds of connectors. The owner uses two brokers.

**Recommendation: skip. Borrow these four ideas into the existing JavaScript.**

1. **Name the fill assumptions and make them switches.** `yq.js` buys at the next open with a cost. Add, as explicit options a plan must state: strict limit fills (price must trade *through* the limit, not touch it), an order delay, and a share of orders that fail. StockSharp's own documentation calls touch-fills "too optimistic".
2. **Fix a convention for the path inside a bar.** For any rule with a stop or limit inside a daily or 5-minute bar, decide once which of the high or low came first. StockSharp's rule (an up bar goes low first, a down bar high first) is one defensible choice; what matters is that it is written down and the pessimistic order is also reported.
3. **One signal function, three users.** Write each frozen rule once as a function of bars, and call the same function from the backtest, from the Alpaca paper script, and from a checker that compares it with TradingView's alerts. This is question 2 in `IDEAS.md`.
4. **Measure slippage as fill price against the quote at the moment the order was sent**, and log it for every paper trade. StockSharp does this with a small bookkeeping class; the idea needs a dozen lines, not a platform. This is questions 20 and 21 in `IDEAS.md`.

A fifth lesson comes from the discrepancy in A3: test an engine's defaults yourself instead of trusting its documentation.

---

## Part B: superpowers

Commit read: `obra/superpowers` at `522986dabe61efd8bee711a6ffe30df679cf6195` (2026-12-11, release v7.1.0). Licence: MIT (`LICENSE:1-3`).

### B5. Every skill and command

**Skills: 15.** Each is a folder with a `SKILL.md` that tells an agent how to behave in one situation. The count is printed by the verification script and matches the README's own list (`README.md:344-365`).

| Skill | What it makes an agent do | When |
|---|---|---|
| `using-superpowers` | Check for a relevant skill before any reply or action and follow it "exactly"; "If you think there is even a 1% chance a skill might apply ... you ABSOLUTELY MUST invoke the skill" (`:11`) | Start of every conversation (injected by a start-up hook) |
| `brainstorming` | Read the project first, restate what the person wants, ask only questions that change the outcome, lay out two or three approaches, write a design document, and build nothing until the person approves it | Before any new work |
| `writing-plans` | Turn an approved design into a step-by-step plan with exact files, a test for each step, and the command that proves it | After a design is approved, before code |
| `executing-plans` | Carry out a plan itself, task by task, with a written log and one fresh review at the end | When the person chooses the cheaper, single-session route |
| `subagent-driven-development` | Hand each task to a fresh helper agent, have another review it, continue without checking in | When the person chooses the thorough route |
| `dispatching-parallel-agents` | Split independent problems across helper agents working at once | Two or more unrelated tasks |
| `test-driven-development` | Write a failing test first, watch it fail, write the least code to pass; "Write code before the test? Delete it. Start over." (`:37`) | Any feature or bug fix |
| `systematic-debugging` | Four phases; "NO FIXES WITHOUT ROOT CAUSE INVESTIGATION FIRST" (`:17`) | Any bug, failed test or surprise |
| `verification-before-completion` | "NO COMPLETION CLAIMS WITHOUT FRESH VERIFICATION EVIDENCE" (`:17`): run the proving command and read its output before saying done | Before claiming done, committing or opening a pull request |
| `requesting-code-review` | Send a fresh helper agent, given only the change and the requirements, to review it | After a major piece of work, before merging |
| `receiving-code-review` | Check review comments against the code before acting; no reflexive agreement | When review feedback arrives |
| `using-git-worktrees` | Set up a separate working copy on a new branch and check tests pass before starting | Before executing a plan |
| `finishing-a-development-branch` | Run the tests, then offer: merge locally, push and open a pull request, or keep as is; then clean up | When the work is complete |
| `writing-skills` | Write a new skill by first watching an agent fail without it | When creating or changing a skill |
| `diagnosing-superpowers` | Read the session's own transcript files and report, with line references, what went wrong; optionally package a scrubbed bug report | When a session using superpowers misbehaved |

**Commands: none.** There is no `commands/` or `agents/` folder at this commit. The release notes say: "Legacy slash commands removed — `/brainstorm`, `/execute-plan`, and `/write-plan` are gone" (`RELEASE-NOTES.md:569`).

**Other moving parts.**

- *A start-up hook*: on session start, clear or compaction it runs a shell script that injects the `using-superpowers` text into the session (`hooks/hooks.json:3-9`).
- *A local web page for mock-ups* that the brainstorming skill may offer. By default it loads a logo from the authors' website, which tells them the version in use; the README says it "does not include any details about your project, prompt, or coding agent" and gives the switch to turn it off (`README.md:398-400`).

### B6. Which skills fit this project

The project: quantitative research with tests written down in advance, a public repository, about two dozen sessions running in parallel without a person watching each.

**Would improve the work (5).**

| Skill | Why it fits | What already covers it |
|---|---|---|
| `verification-before-completion` | "Evidence before claims" is rule 6 in other words. Its table of weak evidence ("Agent completed" needs "VCS diff shows changes", not "Agent reports success", `:47`) is what the coordinator already does to sessions. | Rule 6; "Done means" in section 5. Fully compatible. |
| `systematic-debugging` | The rulebook records 35 fake winners from comparing unlike windows. "Find the cause before fixing" is the right response to any result that looks too good. | Partly: the peek test and luck check catch symptoms, not causes. |
| `requesting-code-review` | A fresh agent given only the folder and the rulebook, told to break the best result, is a rehearsal of the coordinator's attack. | The coordinator does it once, late. Doing it before the pull request is cheaper. |
| `brainstorming` (the "approaches" step only) | Writing down two or three ways to attack a topic and why one was chosen makes the plan auditable. | `PLAN.md` asks for ideas and settings, not for the approaches rejected. |
| `writing-plans` (the principle only) | "A plan is the set of decisions the implementer cannot make alone" (`:157`) is a sharp test for a `PLAN.md`: does it leave any choice that could be made after seeing results? | Rule 2 says the same less precisely. |

**Irrelevant or marginal here (5).**

- `using-git-worktrees`: each cloud session already has its own clone and branch.
- `finishing-a-development-branch`: the brief already fixes the ending (a pull request against `main`).
- `writing-skills`: only matters if the owner decides to turn `START_HERE.md` into a skill.
- `diagnosing-superpowers`: only for problems with superpowers itself.
- `test-driven-development`: right for changes to the shared engine `yq.js`, where a wrong function poisons every result. Wrong for research scripts, for the reason in conflict 5 below.

**Neutral (4).** `dispatching-parallel-agents`, `executing-plans`, `subagent-driven-development` and `receiving-code-review` describe ways of organising work that the project already has in another form (a coordinator and parallel sessions). The fifteenth, `using-superpowers`, is the bootstrap that makes the others mandatory; it is the source of conflict 2 below.

**Could conflict with the rulebook (6).**

| # | What superpowers says | Which rule it meets | Consequence |
|---|---|---|---|
| 1 | Design documents go in `docs/superpowers/specs/` and plans in `docs/superpowers/plans/` (`brainstorming/SKILL.md:280-281`, `writing-plans/SKILL.md:16`) | Rule 4, stay in your folder | Files written outside the session's folder. Both skills allow the user's preference to override the location (`writing-plans/SKILL.md:17`), so this is fixable by instruction. |
| 2 | "Nothing gets built until your human partner approves the design" (`brainstorming/SKILL.md:306-309`), and the skill is triggered before "any creative work" | Unattended sessions; "do not stop" briefs | A session with no person watching either stalls or approves its own design. |
| 3 | During execution: "A running plan does not wait on a human. Conflicts, ambiguities, plan defects ... decide them" and record a "Ruling" (`subagent-driven-development/SKILL.md:19-23`) | Rule 2, write first; add ideas only by appending to the plan with a date before running | A "ruling" that changes a setting or pass mark mid-run is the thing pre-registration exists to prevent. This is the most serious conflict. |
| 4 | The finishing skill's first option is "Merge Locally" (`finishing-a-development-branch/SKILL.md:125-135`) | Section 5: a pull request the coordinator attacks before opening locked years | Work could reach `main` without that review. |
| 5 | Test-first loop: write a failing test, then write code until it passes | The whole method: a backtest's pass mark is not a test to be made green | An agent trained to iterate until "tests pass" must never treat a t-value threshold that way. Iterating until a result passes is the definition of fitting to luck. |
| 6 | Helper agents for each task and each review; a transcript-reading diagnosis skill; an optional local web page that contacts the authors' site | Count your tests; rule 3 on personal details; public repository | Every helper's trials must be logged or the test count is wrong. Token cost multiplies across two dozen sessions. Transcripts can contain private details; the skill says to scrub them, and also that "scrubbing can miss things". |

One fact softens all six: the skills themselves say "User instructions (CLAUDE.md, AGENTS.md, GEMINI.md, etc, direct requests) take precedence over skills" (`using-superpowers/SKILL.md:65`). This repository has no `CLAUDE.md`. If the owner did install superpowers, a `CLAUDE.md` at the top of the repository that says "`research_notes/START_HERE.md` overrides any skill" would be the first thing to add.

**Recommendation: borrow, in the rulebook's own words, without installing.** Five additions to `START_HERE.md` would capture most of the benefit (this session may not edit that file, so they are proposed here):

1. *Before writing "done"*: rerun your one-command script from a clean checkout and paste its last lines into the pull request.
2. *Any result with a t above the pass mark is a bug until explained*: before reporting it, write down the three most likely ways it could be an artefact and the check that rules each out.
3. *Fresh-eyes attack before the pull request*: start a helper agent with only your folder and the rulebook, tell it to break your best result, and log every test it runs in your count.
4. *`PLAN.md` gains an "Approaches" section*: the two or three ways considered and why one was chosen.
5. *Plan test*: after writing `PLAN.md`, list every choice it leaves open. If any could be made after seeing results, close it now.

### B7. The method applied

See `IDEAS.md`. Section 1 of that file maps each step of the brainstorming and planning skills to what was done; sections 3 and 7 are the result.

### B8. How to install it, and what that changes

This session installed nothing. The README's instructions for Claude Code are, quoted (`README.md:56-82`):

> "Superpowers is available via the official Claude plugin marketplace ... Install the plugin from Anthropic's official marketplace:
> `/plugin install superpowers@claude-plugins-official`"

or, from the authors' own marketplace:

> "Register the marketplace: `/plugin marketplace add obra/superpowers-marketplace`
> Install the plugin from this marketplace: `/plugin install superpowers@superpowers-marketplace`"

The README adds: "Installation differs by harness. If you use more than one, install Superpowers separately for each one" (`README.md:54`), and lists fifteen other coding tools.

**What installing changes**, from the files:

- A shell script runs at the start of every session, and after every clear or compaction, and injects the bootstrap text (`hooks/hooks.json:3-9`).
- The agent is told to consult the skills before every reply, and the README describes them as "Mandatory workflows, not suggestions" (`README.md:324`). Expect more questions before work starts, design documents and plans written to `docs/superpowers/`, and helper agents spawned for tasks and reviews.
- Longer sessions and more token use, by design: the thorough route "costs a fresh context per task and per review" (`writing-plans/SKILL.md:191`).
- Updates "are often automatic" (`README.md:392`). Behaviour can therefore change between releases with no commit in this repository, which matters for work that is supposed to be rerunnable.
- If the mock-up page is used, one request to the authors' site carrying the version number, unless `SUPERPOWERS_DISABLE_TELEMETRY` is set (`README.md:400`).
- It is a plugin for the coding tool, not a change to this repository. This review did not test whether a plugin installed on the owner's Mac is active in cloud sessions.

**A reasonable middle path**, if the owner wants to try it: install it only on the Mac for interactive coding (for example work on the Pine scripts), leave the research sessions as they are, and add the five rulebook lines above.

---

## Security notes

Both repositories were treated as untrusted. Cloned into a scratch folder outside this repository; read only; nothing built, run or installed.

- StockSharp's repositories contain `AGENTS.md` and `CLAUDE.md` files that address coding agents (for example which language to answer in, and how to build). They were read as content and not followed.
- superpowers consists almost entirely of instructions to agents. They were read and described, and its two methods were applied on paper because the task asked for that; its hook and scripts were not run.
- StockSharp's README promotes rewards in its own coin for contributions (`README.md:9-13`), and the connector READMEs link brokers through the company's own short links. Neither was followed.
- The verification script in this folder clones the same commits and prints lines from them. It runs no code from them.

## How it could be wrong

1. **Read, not run.** Every statement about what StockSharp or superpowers *does* comes from source files and documentation. In one place those two disagree with each other (the match-on-touch default). Nothing was built, so a claim such as "works on macOS" rests on the project's own build configuration and one sample note.
2. **Web pages move.** The pricing page was read during a sale; the licence page says the company may change its terms; the documentation pages on the three brokers are a sentence or two each. The Robinhood connector targets a service this review did not verify with Robinhood. The price of order-book data was not found at all.
3. **The fit judgements and the priors are one reviewer's.** Whether superpowers would improve or harm research sessions was judged from its text against the rulebook, not measured; a fair test would run matched sessions with and without it. The 128 priors in `IDEAS.md` are judgements, and the inventory used to avoid duplicates read idea lists and family files, not all 7,762 logged trials.

## Sources

Permanent links to the exact files, at the commits recorded above.

**StockSharp/StockSharp** (`bed9782`)

- [LICENSE](https://github.com/StockSharp/StockSharp/blob/bed978256be5095a08c2267b60ad339c86c55b90/LICENSE#L11-L17)
- [README.md](https://github.com/StockSharp/StockSharp/blob/bed978256be5095a08c2267b60ad339c86c55b90/README.md#L17-L21) (introduction, programs, connector tables at lines 107-493)
- [AGENTS.md](https://github.com/StockSharp/StockSharp/blob/bed978256be5095a08c2267b60ad339c86c55b90/AGENTS.md#L5-L24)
- [.github/workflows/dotnet.yml](https://github.com/StockSharp/StockSharp/blob/bed978256be5095a08c2267b60ad339c86c55b90/.github/workflows/dotnet.yml#L73)
- [Samples/10_CrossPlatform/README.md](https://github.com/StockSharp/StockSharp/blob/bed978256be5095a08c2267b60ad339c86c55b90/Samples/10_CrossPlatform/README.md#L5-L17)
- [Algo.Testing/README.md](https://github.com/StockSharp/StockSharp/blob/bed978256be5095a08c2267b60ad339c86c55b90/Algo.Testing/README.md)
- [Algo.Testing/MarketEmulatorSettings.cs](https://github.com/StockSharp/StockSharp/blob/bed978256be5095a08c2267b60ad339c86c55b90/Algo.Testing/MarketEmulatorSettings.cs#L90-L93)
- [Algo.Testing/Emulation/MarketEmulator.cs](https://github.com/StockSharp/StockSharp/blob/bed978256be5095a08c2267b60ad339c86c55b90/Algo.Testing/Emulation/MarketEmulator.cs#L438-L453)
- [MatchingEngine/README.md](https://github.com/StockSharp/StockSharp/blob/bed978256be5095a08c2267b60ad339c86c55b90/MatchingEngine/README.md)

**StockSharp/Connectors** (`802e1ac`)

- [LICENSE](https://github.com/StockSharp/Connectors/blob/802e1ac4631dc3463ab81414c4ba38d5edb1ebd0/LICENSE#L11-L12), [README.md](https://github.com/StockSharp/Connectors/blob/802e1ac4631dc3463ab81414c4ba38d5edb1ebd0/README.md#L48)
- [Alpaca/README.md](https://github.com/StockSharp/Connectors/blob/802e1ac4631dc3463ab81414c4ba38d5edb1ebd0/Alpaca/README.md#L4-L17), [Alpaca/AlpacaMessageAdapter_Settings.cs](https://github.com/StockSharp/Connectors/blob/802e1ac4631dc3463ab81414c4ba38d5edb1ebd0/Alpaca/AlpacaMessageAdapter_Settings.cs#L51-L131), [Alpaca/AlpacaMessageAdapter_MarketData.cs](https://github.com/StockSharp/Connectors/blob/802e1ac4631dc3463ab81414c4ba38d5edb1ebd0/Alpaca/AlpacaMessageAdapter_MarketData.cs#L361-L366)
- [Robinhood/README.md](https://github.com/StockSharp/Connectors/blob/802e1ac4631dc3463ab81414c4ba38d5edb1ebd0/Robinhood/README.md#L4), [Robinhood/RobinhoodMessageAdapter_Settings.cs](https://github.com/StockSharp/Connectors/blob/802e1ac4631dc3463ab81414c4ba38d5edb1ebd0/Robinhood/RobinhoodMessageAdapter_Settings.cs#L5-L53), [Robinhood/RobinhoodMessageAdapter_Transaction.cs](https://github.com/StockSharp/Connectors/blob/802e1ac4631dc3463ab81414c4ba38d5edb1ebd0/Robinhood/RobinhoodMessageAdapter_Transaction.cs#L219-L222), [Robinhood/Native/RobinhoodMcpClient.cs](https://github.com/StockSharp/Connectors/blob/802e1ac4631dc3463ab81414c4ba38d5edb1ebd0/Robinhood/Native/RobinhoodMcpClient.cs)
- [InteractiveBrokers/README.md](https://github.com/StockSharp/Connectors/blob/802e1ac4631dc3463ab81414c4ba38d5edb1ebd0/InteractiveBrokers/README.md#L4), [InteractiveBrokers/InteractiveBrokersMessageAdapter_Settings.cs](https://github.com/StockSharp/Connectors/blob/802e1ac4631dc3463ab81414c4ba38d5edb1ebd0/InteractiveBrokers/InteractiveBrokersMessageAdapter_Settings.cs#L45-L59)

**StockSharp web pages** (read 2026-12-31)

- [Licence agreement](https://stocksharp.com/en/products/eula/), [pricing](https://stocksharp.com/en/pricing/)
- Documentation: [Robinhood](https://doc.stocksharp.com/en/topics/api/connectors/stock_market/robinhood.html), [Alpaca](https://doc.stocksharp.com/en/topics/api/connectors/stock_market/alpaca.html), [Interactive Brokers](https://doc.stocksharp.com/en/topics/api/connectors/stock_market/interactive_brokers.html), [testing on history](https://doc.stocksharp.com/en/topics/api/testing/historical_data.html), [testing settings](https://doc.stocksharp.com/en/topics/api/testing/extended_settings.html), [paper mode](https://doc.stocksharp.com/en/topics/api/testing/simulator.html), [Runner](https://doc.stocksharp.com/en/topics/runner.html), [installer](https://doc.stocksharp.com/en/topics/installer/setup.html), [console installer](https://doc.stocksharp.com/en/topics/installer/console.html), [Designer install](https://doc.stocksharp.com/en/topics/designer/installing_designer.html), [Python in Designer](https://doc.stocksharp.com/en/topics/designer/strategies/using_code/python.html)

**obra/superpowers** (`522986d`)

- [README.md](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/README.md#L52-L82), [LICENSE](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/LICENSE), [RELEASE-NOTES.md](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/RELEASE-NOTES.md#L569), [hooks/hooks.json](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/hooks/hooks.json), [hooks/session-start](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/hooks/session-start)
- Skills: [using-superpowers](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/using-superpowers/SKILL.md), [brainstorming](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/brainstorming/SKILL.md), [writing-plans](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/writing-plans/SKILL.md), [executing-plans](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/executing-plans/SKILL.md), [subagent-driven-development](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/subagent-driven-development/SKILL.md), [dispatching-parallel-agents](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/dispatching-parallel-agents/SKILL.md), [test-driven-development](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/test-driven-development/SKILL.md), [systematic-debugging](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/systematic-debugging/SKILL.md), [verification-before-completion](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/verification-before-completion/SKILL.md), [requesting-code-review](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/requesting-code-review/SKILL.md), [receiving-code-review](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/receiving-code-review/SKILL.md), [using-git-worktrees](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/using-git-worktrees/SKILL.md), [finishing-a-development-branch](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/finishing-a-development-branch/SKILL.md), [writing-skills](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/writing-skills/SKILL.md), [diagnosing-superpowers](https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/diagnosing-superpowers/SKILL.md)

**This repository**

- `research_notes/START_HERE.md`, `research_notes/README.md`, `README.md`, `HOW_TO_USE.md`, `scripts/*.pine`, and every folder under `research_notes/` (read for the inventory in `IDEAS.md` section 5).
- In this folder: `PLAN.md`, `IDEAS.md`, `verify_sources.sh`, `tally_connectors.py`, `html_text.py`.
