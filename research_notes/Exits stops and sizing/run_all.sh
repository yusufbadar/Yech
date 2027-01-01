#!/bin/bash
# One command to rerun everything in this folder. Needs the daily bars (never later than 2016-12-31) from the shared fetch.js.
set -e
cd "$(dirname "$0")"
QDIR="../Quant ideas backtest"
[ -n "$HTTPS_PROXY" ] && export NODE_USE_ENV_PROXY=1          # lets Node's fetch use a proxy where one is set
HERE="$PWD"
if [ -z "$YQ_DATA" ]; then mkdir -p "$HERE/data"; (cd "$QDIR" && YQ_END=20161231 node fetch.js "$HERE/data"); export YQ_DATA="$HERE/data"; fi   # data/ is git-ignored
(cd "$QDIR" && node check.js | head -8)                        # sanity: SPY held 2003-2016 should print about 8.95% a year, Sharpe 0.49
node selftest.js                                               # the fill rules, on hand-made bars
for e in random dip trend; do node --max-old-space-size=6000 run.js $e; done
node sizing.js
node --max-old-space-size=6000 luck.js
node peek.js
node --max-old-space-size=6000 extra.js                        # the follow-ups appended to the plan
L="node --max-old-space-size=6000 run_locked.js"                 # the frozen rules on the open years, period by period
$L 19990101 20061231 1 > out/frozen_R1_disc.md; $L 20070101 20161231 1 > out/frozen_R1_conf.md
$L 19940101 20061231 23 > out/frozen_R23_disc.md; $L 20070101 20161231 23 > out/frozen_R23_conf.md
node report.js                                                 # out/TABLES.md, and RESULTS.md from RESULTS_src.md
# Optional: compare two complete runs made from two separate downloads:  node stability.js <data A> <data B> <out A> <out B>
