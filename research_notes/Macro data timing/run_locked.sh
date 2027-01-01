#!/bin/sh
# Opens a date range with one command and no edits:   ./run_locked.sh FROM TO [--all]      dates as YYYYMMDD
# Example (locked years, coordinator only):            ./run_locked.sh 20170101 20261231
# Downloads prices and economic data up to TO into data_locked_TO/ (never into data/), then scores FROM..TO.
set -e
cd "$(dirname "$0")"
[ -n "$2" ] || { echo "usage: ./run_locked.sh FROM TO [--all]"; exit 1; }
python3 fetch_data.py "data_locked_$2" "$2"
python3 run_locked.py "$1" "$2" "data_locked_$2" $3
