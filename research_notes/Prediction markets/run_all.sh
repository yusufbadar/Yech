#!/bin/sh
# One command to rerun everything. Needs the exchange's public market-data host to be reachable
# and sources.json to say the terms were read (see RESULTS.md, "How to finish this").
set -e
cd "$(dirname "$0")"
python3 selftest.py                      # made-up data: the lock, a fair world, a planted bias
python3 fetch.py probe                   # field names only; compare with the INTERFACE block in fetch.py
[ -f split.json ] || python3 fetch.py span   # fixes DISCOVER / CONFIRM / LOCK once; commit split.json
python3 fetch.py download                # contracts closing before the LOCK start
python3 fetch.py trades
python3 fetch.py peek                    # snapshots rebuilt from shortened history must match
python3 analyze.py --luck 200            # writes out/scoreboard.md, out/calibration.md, out/results.json
