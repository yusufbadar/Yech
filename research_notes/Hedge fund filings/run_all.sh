#!/bin/sh
# One command to rerun everything. Data up to 2016-12-31 only (YQ_END). Needs python3 (numpy not needed) and network.
# If the regulator's archive refuses the default generic client name, set EDGAR_UA to your own declared name and contact:
#   EDGAR_UA="Your Name your@address" ./run_all.sh
cd "$(dirname "$0")" || exit 1
export YQ_END=20161231
set -e
python3 selftest.py | tail -1          # logic checks on made-up data
python3 book_table.py > /dev/null       # arithmetic on the book's reported return table -> out/medallion_reported.md
python3 census.py > /dev/null           # manager IDs and filing lists  -> out/census.md
echo "census written: out/census.md"
python3 fetch_filings.py                # holdings from the regulator's archive (exit 3 if the archive refuses)
python3 rentech.py                      # what Renaissance's reports show -> out/rentech.md
python3 backtest.py                     # the 43 tests                    -> out/scoreboard.json, out/coverage.json
python3 report.py                       # plain tables                    -> out/scoreboard.md, out/coverage.md
