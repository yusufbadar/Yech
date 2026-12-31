# Yech

TradingView strategies (Pine Script v6) and the research behind them. Everything here is tested the hard way:
rules are found on older years, then checked once on years they have never seen. Most ideas fail, and the failures are written down too.

Nothing in this repository is financial advice, and no rule here is promised to make money.

## Where things are

| Folder | What is in it |
|---|---|
| `scripts/` | The Pine scripts you paste into TradingView: `Yech_v3.pine` (stocks and ETFs), `Yech_NQ.pine` (Nasdaq futures), `Yech_Gann.pine` (Gann angles) |
| `HOW_TO_USE.md` | Step-by-step guide, settings, and what each script scored in testing |
| `reports/` | Written research reports |
| `research_notes/` | One folder per research topic, with code and results. Start with `research_notes/README.md` |

## Honest scoreboard

| Script | What testing showed |
|---|---|
| Yech NQ | About 27% a year on NQ 5-minute data since 2011 against 17% for holding, but behind holding since 2024 |
| Yech v3 | NVDA daily: 119 trades, 60% won, $1.72 won per $1 lost. Tested on stocks that survived, so treat as optimistic |
| Yech Gann | Missed its own pass mark on 2017-2026 |
| Sweep + IFVG (original idea) | Lost money on real NQ data after costs; kept as an option, switched off |

## Rules of the research

1. Write the idea down before testing it.
2. Find it on old years, confirm it on later years, and keep the newest years locked until the rule is frozen.
3. Run the same search on scrambled signals to see how many "winners" luck alone gives.
4. Count costs. Compare with simply holding.
5. Report failures.
