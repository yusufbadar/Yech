#!/usr/bin/env bash
# One command to rerun everything in this folder:   bash run_all.sh
# Downloads (bars up to 2016-12-31 only, unless YQ_END is set otherwise), then writes every table to out/.
set -euo pipefail
cd "$(dirname "$0")"
SHARED="$PWD/../Quant ideas backtest"
export YQ_DATA="${YQ_DATA:-$SHARED/data}"
export YQ_END="${YQ_END:-20161231}"          # locked years never reach the disk
export NODE_USE_ENV_PROXY=1                   # lets Node's fetch use HTTPS_PROXY where there is one; harmless otherwise
export NODE_NO_WARNINGS=1
mkdir -p "$YQ_DATA" out
(cd "$SHARED" && node fetch.js "$YQ_DATA")    # the shared 184 markets; files already there are skipped
node fetch_extra.js "$YQ_DATA"                # leveraged funds, total-return and semiconductor indexes, French daily market file
(cd "$SHARED" && node check.js | sed -n '1p;16p')   # sanity: SPY 2003-2016 should print 8.95%/yr, Sharpe 0.487
node 01_data.js     > out/01_data.txt
node 02_validate.js > out/02_validate.txt
node 03_decay.js    > out/03_decay.txt
node 04_rules.js    > out/04_rules.txt
node 05_washout.js  > out/05_washout.txt
node run_locked.js 20070101 20161231 > out/run_locked_2007_2016.txt   # the frozen rules on the confirmation years (not the locked years)
tail -n 1 out/04_rules.txt out/05_washout.txt
echo "done: see out/*.txt"
