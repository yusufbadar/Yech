#!/bin/sh
# ./run_all.sh : rebuilds every number in RESULTS.md from scratch (about 3 minutes). Needs network access to query1.finance.yahoo.com for the download.
set -e
cd "$(dirname "$0")"
export YQ_DATA="$PWD/data"
mkdir -p data out
# 1. prices up to 2016-12-31 only (locked years never reach the disk). NODE_USE_ENV_PROXY lets Node's fetch use an HTTPS proxy if one is set.
(cd "../Quant ideas backtest" && NODE_USE_ENV_PROXY=1 YQ_END=20161231 node fetch.js "$YQ_DATA")
(cd "../Quant ideas backtest" && node check.js) > out/check.txt 2>&1    # sanity: SPY held 2003-2016 about 8.95%/yr, Sharpe 0.49
node search.js        # out/search.json : 180 long-only tests, long-short, placebos, luck check, appendix measurement
node report.js        # out/report.md   : all tables
node portfolio.js > /dev/null   # out/portfolio.md : accounts against holding, peek test, self-check
node run_locked.js 20070101 20161231 > out/recorded_rules_2007_2016.md   # the run_locked table on the confirmation years, as a dry run
echo "done: see out/report.md, out/portfolio.md, out/check.txt"
