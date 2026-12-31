#!/bin/bash
# One command to rerun everything in this folder. Needs the daily bars (never later than 2016-12-31) from the shared fetch.js.
set -e
cd "$(dirname "$0")"
QDIR="../Quant ideas backtest"
[ -n "$HTTPS_PROXY" ] && export NODE_USE_ENV_PROXY=1          # lets Node's fetch use a proxy where one is set
if [ -z "$YQ_DATA" ]; then mkdir -p "$QDIR/data"; (cd "$QDIR" && YQ_END=20161231 node fetch.js data); export YQ_DATA="$(cd "$QDIR/data" && pwd)"; fi
(cd "$QDIR" && node check.js | head -8)                        # sanity: SPY held 2003-2016 should print about 8.95% a year, Sharpe 0.49
node selftest.js                                               # the fill rules, on hand-made bars
for e in random dip trend; do node --max-old-space-size=6000 run.js $e; done
node sizing.js
node --max-old-space-size=6000 luck.js
node peek.js
node report.js
node run_locked.js 19940101 20161231 > out/frozen_dev.md       # the frozen rules on the open years
