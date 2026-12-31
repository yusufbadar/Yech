#!/usr/bin/env bash
# One command to rerun everything in this folder:  ./run_all.sh
# Fetches daily bars up to 2016-12-31 (skips files already there), checks the shared sanity figures, runs every test, writes out/.
set -euo pipefail
cd "$(dirname "$0")"
SHARED="$PWD/../Quant ideas backtest"
export YQ_DATA="${YQ_DATA:-$SHARED/data}"
export NODE_USE_ENV_PROXY=1          # lets node's fetch use HTTPS_PROXY when there is one; harmless otherwise
export NODE_NO_WARNINGS=1
mkdir -p "$YQ_DATA" out
(cd "$SHARED" && YQ_END=20161231 node fetch.js "$YQ_DATA")
YQ_END=20161231 node fetch_extra.js "$YQ_DATA"
echo "--- shared sanity check (SPY 2003-2016 should be about 8.95% a year, Sharpe 0.49)" | tee out/sanity.txt
(cd "$SHARED" && node check.js) | grep -E "^dev calendar|^hold SPY|^SPY 200d|^leak" | tee -a out/sanity.txt
node partA.js
node partB.js
node peek.js
node run_locked.js 19940101 20161231 | tee out/frozen_dev.txt
