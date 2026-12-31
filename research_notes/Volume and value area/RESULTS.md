**BLOCKED: the price source could not be reached from this session, so no test has been run and there are no results.**

`query1.finance.yahoo.com` (the source used by `Quant ideas backtest/fetch.js`) is refused by this session's network policy
(HTTP 403 from the outbound proxy, "this session's network settings don't allow this host"). The policy allows package
registries only and has no other host on its list, so a second free source could not be reached either. Nothing was filled
in from memory.

What exists on this branch:

- `PLAN.md`: the 90 rules, 540 tests, pass marks and luck checks, written before any price bar was seen.
- The complete code, debugged on made-up random-walk bars only (no real data, no result).
- `run_all.sh`: with network access to the price source, this one command downloads the bars (to 2016-12-31 only),
  runs every planned test, the luck checks, the robustness runs and writes `results/TABLES.md`.

## Verdict

None. Nothing is known about this topic yet. No number in this file is a result.

## Scoreboard

Empty. 0 of 540 planned tests run.

## Frozen rules

None.

## How it could be wrong

Not applicable: there is no result to be wrong about.
