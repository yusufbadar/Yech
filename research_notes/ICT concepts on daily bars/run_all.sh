#!/bin/sh
# One command to rerun everything in RESULTS.md. Needs the price files (see ../START_HERE.md, section 2):
#   cd "../Quant ideas backtest" && mkdir -p data && YQ_END=20161231 node fetch.js data
# Output: results/*.json, results/tables.md, results/log.txt
set -e
cd "$(dirname "$0")"
: "${YQ_DATA:=$PWD/../Quant ideas backtest/data}"; export YQ_DATA
mkdir -p results
{
  echo "== selftest";   node selftest.js
  echo "== data";       node data_check.js
  echo "== sanity (shared engine)"; (cd "../Quant ideas backtest" && node check.js)
  echo "== peek test";  node peek.js
  echo "== grid, twins, luck check, washout"; node study.js
  echo "== neighbours"; node neigh.js
  echo "== backtests";  node trade.js
  echo "== headline and frozen rules on the confirmation period, through run_locked.js"; node run_locked.js 20070101 20161231
  echo "== engine and data checks"; node extra_checks.js
  echo "== tables";     node report.js
} 2>&1 | tee results/log.txt
