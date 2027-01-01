#!/bin/sh
# One command to rerun everything. Needs the exchange's public market-data host to be reachable.
# The download is slow (hours) when the exchange's per-address request budget is shared with other clients.
set -e
cd "$(dirname "$0")"
python3 selftest.py                      # made-up data: the lock, a fair world, a planted bias
python3 fetch.py probe                   # field names only
[ -f split.json ] || python3 fetch.py span   # fixes DISCOVER / CONFIRM / LOCK once; commit split.json
python3 fetch.py download                # contracts closing before the LOCK start (resumes; 4-hour limit per call)
python3 fetch.py trades
python3 fetch.py peek                    # snapshots rebuilt from shortened history must match
python3 check_bars.py                    # does a missing hourly bar mean an unchanged quote?
python3 analyze.py --luck 1000           # writes out/scoreboard.md, out/calibration.md, out/results.json
PM_NO_AGE=1 PM_OUT="$PWD/out_noage" python3 analyze.py --luck 1000   # sensitivity only: no age limit on snapshots
python3 make_results.py                  # writes RESULTS.md from the output files
