#!/bin/sh
# One command to rerun everything in this folder. Prices: see ../START_HERE.md section 2 (YQ_END=20161231).
set -e
cd "$(dirname "$0")"
export YQ_DATA="${YQ_DATA:-$PWD/../Quant ideas backtest/data}"
if [ "$YQ_SET" = "lock" ]; then echo "run_all.sh is for the open years only. Use run_locked.js for the locked years."; exit 1; fi
node selftest.js                # fake prices with planted answers: proves the code measures what it says
node p1_split.js    > /dev/null # part 4 + part 1  -> out/p1_split.txt
node p2_states.js   > /dev/null # part 2           -> out/p2_states.txt
node p3_timing.js   > /dev/null # part 3a, 3b      -> out/p3_timing.txt
node p3c_overnight.js > /dev/null # part 3c        -> out/p3c_overnight.txt
node checks.js      > /dev/null # peek test        -> out/checks.txt
node p4_diag.js     > /dev/null # data diagnostics -> out/p4_diag.txt
node p6_followup.js > /dev/null # follow-ups      -> out/p6_followup.txt, out/p6b_stability.txt
node run_locked.js 19940103 20061231 > out/frozen_discover.txt
node run_locked.js 20070101 20161231 > out/frozen_confirm.txt
node make_scoreboard.js > /dev/null  # scoreboard tables -> out/scoreboard.md
echo "done: see out/"
