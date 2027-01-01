#!/bin/sh
# One command to rerun everything. Needs node 22+. Prices are fetched only up to 2016-12-31.
set -e
cd "$(dirname "$0")"
export YQ_DATA="$PWD/data"
if [ ! -f "$YQ_DATA/SPY.json" ]; then mkdir -p "$YQ_DATA"; (cd "../Quant ideas backtest" && NODE_USE_ENV_PROXY=1 YQ_END=20161231 node fetch.js "$YQ_DATA"); fi
(cd "../Quant ideas backtest" && node check.js | grep -E "hold SPY|leak")   # sanity: SPY 2003-2016 about 8.95% a year, Sharpe 0.49
mkdir -p out
node quality.js > out/quality.txt          # counts of placeholder-looking opens (no returns)
node search.js > /dev/null                 # 1,048 counted cells + 8 slid runs -> out/search.json, scoreboard_full.md, luck.md
node report.js > /dev/null                 # one row per idea -> out/scoreboard.md
node details.js                            # filters on/off, market regime, closes-only rerun, gap fills -> out/details.md
node candidates.js > /dev/null             # stress checks, traded versions, peek test -> out/candidates.md
node run_locked.js 20000101 20071231 > out/run_locked_2000_2007.md
node run_locked.js 20080101 20161231 > out/run_locked_2008_2016.md
echo "done: see out/"
