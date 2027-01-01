#!/bin/bash
# One command to rerun everything:   ./run_all.sh [data folder]     (default ./data, never committed)
# (./selftest.sh separately reruns the made-up-data self-test, about 15 minutes.)
# Needs network access to query1.finance.yahoo.com for the download; everything after that is offline. About 1 to 2 hours on 4 cores.
set -e
cd "$(dirname "$0")"
export YQ_DATA="${1:-$PWD/data}"; mkdir -p "$YQ_DATA" out
SHARED="../Quant ideas backtest"
echo "== 1. prices up to 2016-12-31 only"
YQ_END=20161231 node "$SHARED/fetch.js" "$YQ_DATA"
YQ_END=20161231 node fetch2.js "$YQ_DATA"
node "$SHARED/check.js" | tee out/check.txt
node datacheck.js | tee out/datacheck.txt
echo "== 2. peek test of every condition"
node peek2.js | tee out/peek.txt
echo "== 3. the search: real run and 8 luck runs, with all days and with the 20 biggest market days removed (3 at a time)"
SHIFTS="0 377 611 987 1291 1597 2113 2584 2971"
for EX in 0 20; do for SH in $SHIFTS; do
  while [ "$(jobs -rp | wc -l)" -ge 3 ]; do sleep 5; done
  M_EXCL=$EX node --max-old-space-size=6000 miner2.js $SH > "out/log_x${EX}_${SH}.txt" 2>&1 &
done; done; wait
cat out/log_x0_0.txt
echo "== 4. families"
node families.js all | tee out/families_all.txt
node families.js x20 | tee out/families_x20.txt
node summary.js | tee out/summary.txt
echo "== 5. the strongest families' leaders, every check"
node eval2.js | tee out/eval_top.txt
( for Q in 0.15 0.25; do M_Q=$Q M_BRIEF=1 node eval2.js; done; for W in 200 300; do M_WIN=$W M_BRIEF=1 node eval2.js; done ) | tee out/eval_neighbours.txt
echo "== 5b. every single condition; the freeze candidates, the 3 strict buys and the first miner's rules; the same on random walks (bias)"
node singles.js > out/singles.txt
node eval2.js @named_rules.json > out/eval_named.txt
node -e "require('fs').writeFileSync('out/.n5.json',JSON.stringify(require('./named_rules.json').slice(0,5)))"
( for Q in 0.15 0.25; do M_Q=$Q M_BRIEF=1 node eval2.js @out/.n5.json; done; for W in 200 300; do M_WIN=$W M_BRIEF=1 node eval2.js @out/.n5.json; done ) > out/eval_named_neighbours.txt
node synth.js "$PWD/data_synth" > /dev/null
YQ_DATA="$PWD/data_synth" node eval2.js @named_rules.json > out/eval_named_randomwalk.txt
node byyear.js > out/byyear.txt
node themes.js | tee out/themes.txt
echo "== 6. frozen rules on the two open periods (the locked years are the coordinator's to open)"
( node run_locked.js 19940103 20061231; node run_locked.js 20070101 20161231 ) | tee out/frozen_dev.txt
