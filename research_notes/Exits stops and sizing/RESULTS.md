**BLOCKED: the price source could not be reached from this session, so no test has been run and this file contains no result.**

What happened (2026-12-31):

- `fetch.js` (Yahoo, `query1.finance.yahoo.com`) returned nothing for all 184 markets. The session's network policy refuses the host
  (proxy answer: 403, "this session's network settings don't allow this host").
- The one other free source tried, Stooq (`stooq.com`), is refused the same way. `query2.finance.yahoo.com` too.
- No price was downloaded, so `check.js` could not be run. Nothing has been filled in from memory.

What is in this folder and ready to run the moment prices are reachable:

- `PLAN.md`: the full plan, written and committed before any price was seen: 3 fixed entries, 118 exit designs, 7 sizing designs,
  pass marks, luck checks, about 370 tests.
- `designs.js`, `lib.js`: the exit list and the test engine (gaps fill at the open, stop-before-target on an ambiguous bar, costs).
- `selftest.js`: 39 checks of the fill rules on hand-made bars. These pass (`node selftest.js`). They use no market data.
- `run.js`, `sizing.js`, `luck.js`, `peek.js`: the study itself. `run_all.sh` runs everything with one command.

To finish the job: allow `query1.finance.yahoo.com` for this environment (or run on a machine that can reach it), then

    bash "research_notes/Exits stops and sizing/run_all.sh"

## Verdict

None. Nothing was tested.

## Scoreboard

Empty. Nothing was tested.
