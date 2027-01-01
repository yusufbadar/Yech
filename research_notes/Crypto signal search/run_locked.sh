#!/bin/sh
# COORDINATOR ONLY. Runs exactly the frozen rules (frozen.js) on a date range, with no edits.
#   sh run_locked.sh 20240101 20261231
# A range ending after 2023-12-31 downloads the locked years into ./data_locked (never into ./data) and unlocks the loader
# for this one command. A range ending on or before 2023-12-31 uses ./data and stays locked, e.g. to reproduce CONFIRM:
#   sh run_locked.sh 20210101 20231231
set -e
cd "$(dirname "$0")"
FROM="$1"; TO="$2"
if [ -z "$FROM" ] || [ -z "$TO" ]; then echo "usage: sh run_locked.sh FROM TO   (yyyymmdd)"; exit 2; fi
if [ "$TO" -gt 20231231 ]; then
  export CQ_UNLOCK=coordinator-opens-locked-years CQ_END="$TO" CQ_DATA="$PWD/data_locked"
  mkdir -p "$CQ_DATA"
  echo "OPENING LOCKED YEARS: downloading bitfinex daily candles to $TO into data_locked/"
  node fetch.js daily
else
  unset CQ_UNLOCK CQ_END
fi
node run_locked.js "$FROM" "$TO"
