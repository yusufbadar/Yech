#!/bin/sh
# Reruns everything in this folder from nothing. Needs python3 with numpy and pandas, node, and network access to
# query1.finance.yahoo.com, fred.stlouisfed.org and alfred.stlouisfed.org. No key. Takes about 3 minutes.
set -e
cd "$(dirname "$0")"
python3 fetch_data.py data 20161231                      # prices and economic series, nothing after 2016-12-31
YQ_DATA="$PWD/data/prices" node check_yq.js              # rulebook sanity figure with the shared engine
python3 run_all.py data > results/run.log                # every table: results/report.md and results/*.csv
tail -n 3 results/run.log
