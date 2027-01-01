#!/usr/bin/env python3
"""Model calls per decision, counted from the two projects' source (no model was run, no price used).

Every constant is a default or ceiling read from a file at the audited commit; the file and line are
given beside it. Money is NOT computed: token prices change and none was looked up. The last block
prints the formula to fill in with whatever model and prices you use.
"""
TRADING_DAYS = 252

rows = []
# --- TradingAgents 0.7.1 (tag v0.7.1), one ticker on one date ---------------------------------
# Fixed calls at defaults: sentiment analyst 1, bull 1, bear 1 (max_debate_rounds = 1,
# default_config.py:133), research manager 1, trader 1, three risk personas x max_risk_discuss_rounds = 1
# (default_config.py:134), portfolio manager 1  -> 9.
fixed = 1 + 1 + 1 + 1 + 1 + 3 * 1 + 1
tool_analysts = 3                 # market, news, fundamentals (graph/trading_graph.py:56)
max_tool_rounds = 20              # default_config.py:137
fallbacks = 4                     # one retry each if structured output fails (agents/structured.py:92-95)
rows.append(("TradingAgents 0.7.1, floor (no analyst calls any tool)", fixed + tool_analysts * (0 + 1)))
rows.append(("TradingAgents 0.7.1, each tool analyst makes one tool round", fixed + tool_analysts * (1 + 1)))
rows.append(("TradingAgents 0.7.1, ceiling (20 tool rounds each, all fallbacks)",
             fixed + tool_analysts * (max_tool_rounds + 1) + fallbacks))
# The paper's own figure (arXiv 2412.20138v7, footnote in 6.1.2): "11 LLM calls & 20+ tool calls/prediction".
rows.append(("TradingAgents paper, as the paper states it", 11))

# --- TradingAgents 1.0.4, one question ('full analysis of X') -----------------------------------
main_steps = 30                   # src/contracts/limits.ts:253  question: { steps: 30 }
agent_steps = {"equity": 15, "macro": 12, "quant": 12, "risk": 12}   # specs/agents/*.md 'steps:'
rows.append(("TradingAgents 1.0.4, step ceiling: main agent + each specialist briefed once",
             main_steps + sum(agent_steps.values())))

# --- Vibe-Trading ------------------------------------------------------------------------------
rows.append(("Vibe-Trading, one agent turn, ceiling (env_schema.py:449-451)", 50))
# Desk 'investment_committee': collect 20 + debate 12 + review 5 + chair (ordinary role) 5 + report 2
# (agent/src/desk/contracts.py:128-138). Whole run is also capped at 3,000,000 tokens and 20 minutes.
rows.append(("Vibe-Trading, investment committee run, sum of request ceilings", 20 + 12 + 5 + 5 + 2))
rows.append(("Vibe-Trading, backtest of rules already written / paper settlement / factor bench", 0))
# Optional live runner defaults: one decision every 900 s, at most 26 turns and 1,000,000 tokens a day
# (agent/src/live/runtime/decision_budget.py:29-34).
rows.append(("Vibe-Trading, live runner, decision turns per day at defaults (each turn is many calls)", 26))

print(f"{'what':86s} model calls")
for name, n in rows:
    print(f"{name:86s} {n:6d}")

print("\nOne stock, one decision every trading day, for a year (calls x 252):")
for name, n in rows[:3]:
    print(f"  {name:84s} {n * TRADING_DAYS:7d}")
print("\nA weekly check of 3 stocks for 26 weeks with TradingAgents 0.7.1's 'backtest' command")
print(f"  = 78 cells x at least {rows[1][1]} calls = at least {78 * rows[1][1]} model calls, for 78 data points.")

print("""
Money per decision = sum over calls of
    (input tokens x input price) + (output tokens x output price)
Later calls in a debate re-read all earlier reports, so input tokens grow with every speaker.
The only measured token figures found are Vibe-Trading's own paper (arXiv 2611.24845, Table 2):
9 to 11 calls and 115.7K to 148.7K input tokens for one small calculation task. Not reproduced here.""")
