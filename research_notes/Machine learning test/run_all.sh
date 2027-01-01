#!/bin/bash
# Reruns everything from the raw bars. Usage: ./run_all.sh            (about 3 hours on 4 cores)
# Bars are fetched with YQ_END=20161231, so nothing after 2016 reaches the disk.
# The 2009-2016 confirmation is run once: this script refuses to repeat it while results/confirmation.json exists.
# To redo it from scratch as a check, point ML_RESULTS at an empty folder: ML_RESULTS=/tmp/recheck ./run_all.sh
set -e
cd "$(dirname "$0")"
export YQ_DATA="${YQ_DATA:-$PWD/data}"
mkdir -p "$YQ_DATA/port" results
pip install -q numpy scipy scikit-learn lightgbm 2>/dev/null || true
if [ ! -f "$YQ_DATA/SPY.json" ]; then (cd "../Quant ideas backtest" && YQ_END=20161231 node fetch.js "$YQ_DATA"); fi
(cd "../Quant ideas backtest" && node check.js) | tee results/check_js.txt
# 1. the Python port must equal the miner's JavaScript, number by number
node port_check.js etf "$YQ_DATA/port" | tee results/port_check.txt
node port_check.js stock "$YQ_DATA/port" | tee -a results/port_check.txt
python3 port_check.py "$YQ_DATA/port" | tee -a results/port_check.txt
# 2. choose on 2002-2008 (writes results/frozen.json; commit it before step 3)
[ -f "${ML_RESULTS:-results}/validation.json" ] || python3 pipeline.py validate
# 3. 2009-2016, once
[ -f "${ML_RESULTS:-results}/confirmation.json" ] || python3 pipeline.py confirm
# 4. luck checks: the whole pipeline on slid and shuffled inputs (two at a time)
for pair in "slide311 slide733" "slide1249 slide1877" "slide2609 shuffle1" "shuffle2 shuffle3"; do
  for n in $pair; do [ -f "${ML_RESULTS:-results}/luck_$n.json" ] || ML_THREADS=2 python3 pipeline.py luck $n & done; wait
done
# 4b. the same luck check for the small-tree step (PLAN.md addition of 2027-01-01)
for pair in "slide311 slide733" "slide1249 slide1877" "slide2609 shuffle1" "shuffle2 shuffle3"; do
  for n in $pair; do [ -f "${ML_RESULTS:-results}/lucktree_$n.json" ] || ML_THREADS=2 python3 pipeline.py lucktree $n & done; wait
done
# 5. peek test, then the tables and the frozen rule list
python3 pipeline.py peek
python3 report.py
./run_locked.sh 20090101 20161231 | tee "${ML_RESULTS:-results}/run_locked_2009_2016.txt"
