#!/bin/sh
# One command to rerun everything in this folder (about 10 minutes). Bars after 2016-12-31 never reach the disk.
set -e
cd "$(dirname "$0")"
export YQ_DATA="${YQ_DATA:-$PWD/data}"
mkdir -p out
if [ ! -f "$YQ_DATA/SPY.json" ]; then mkdir -p "$YQ_DATA"; (cd "../Quant ideas backtest" && NODE_USE_ENV_PROXY=1 YQ_END=20161231 node fetch.js "$YQ_DATA"); fi
(cd "../Quant ideas backtest" && node check.js) | tee out/check.txt   # shared sanity: SPY 2003-2016 about 8.95% a year, Sharpe 0.49
node audit.js > /dev/null && echo "audit written to out/audit.txt"   # bar shapes only, no returns
node leak.js                                                         # peek test: mismatches must be 0
node selftest.js                                                     # planted effect must be found, cheat must be caught
node search.js | tee out/search_log.txt                              # real, one bar late, 20 slid luck runs
node report.js                                                       # SCOREBOARD.md, scoreboard_full.csv
node power.js                                                        # how small an effect could have been seen
node followup.js > /dev/null && echo "FOLLOWUP.md written"           # PLAN.md addendum 2, items 3 and 4
echo "done: SCOREBOARD.md, FOLLOWUP.md, scoreboard_full.csv, out/"
