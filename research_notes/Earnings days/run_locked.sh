#!/bin/bash
# COORDINATOR ONLY. Runs exactly the frozen rules on a date range, with no edits:
#     ./run_locked.sh 20170101 20261231
# It downloads prices and SEC filing lists up to the second date into data/lock_<to>/ (never into git), rebuilds the
# report dates with the same frozen rule, and prints the same tables as out/frozen_*.txt for the new range.
set -e
[ $# -eq 2 ] || { echo "usage: ./run_locked.sh <from yyyymmdd> <to yyyymmdd>"; exit 1; }
cd "$(dirname "$0")"
export NODE_USE_ENV_PROXY=1 NODE_NO_WARNINGS=1 YQ_END=$2
D="$PWD/data/lock_$2"; mkdir -p "$D" out
(cd "../Quant ideas backtest" && node fetch.js "$D")
node fetch_dates.js "$D"
node build_events.js "$D"
YQ_DATA="$D" YQ_SET=lock node frozen.js "$1" "$2" | tee "out/locked_$1_$2.txt"
