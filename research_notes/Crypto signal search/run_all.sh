#!/bin/sh
# One command to rerun everything in RESULTS.md. Needs node 18+ and curl. Downloads public candles up to 2023-12-31 only.
#   sh run_all.sh          download if needed, then every test; text output goes to results/*.txt
#   sh run_all.sh nofetch  skip the download step
set -e
cd "$(dirname "$0")"
mkdir -p results
unset CQ_UNLOCK CQ_END
if [ "$1" != "nofetch" ]; then node fetch.js probe | tee results/probe.txt; node fetch.js all | tee results/fetch.txt; fi
rm -f results/trials.tsv results/miner_runs.json
node check.js      | tee results/check.txt
node selftest.js   | tee results/selftest.txt
node t_trend.js    | tee results/trend.txt
node t_dips.js     | tee results/dips.txt
node t_calendar.js | tee results/calendar.txt
node t_btc.js      | tee results/btc.txt
node t_washout.js  | tee results/washout.txt
( for s in 0 211 389 577 743 919 1103 1297 1481 1663 1847; do node miner.js $s; done ) | tee results/miner.txt
node t_shift.js    | tee results/shift.txt
node peek.js       | tee results/peek.txt
node robust.js     | tee results/robust.txt
node scoreboard.js | tee results/scoreboard.txt
node summary.js    | tee results/summary.txt
sh run_locked.sh 20130101 20201231 | tee results/frozen_discover.txt
sh run_locked.sh 20210101 20231231 | tee results/frozen_confirm.txt
echo "tests logged: $(wc -l < results/trials.tsv) hand-written lines in results/trials.tsv"
