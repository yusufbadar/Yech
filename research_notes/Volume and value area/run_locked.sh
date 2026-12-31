#!/usr/bin/env bash
# COORDINATOR ONLY. Opens a date range (normally the locked years) with no edits:
#     ./run_locked.sh 20170101 20261231
# Needs the full data (fetch.js WITHOUT YQ_END) in $YQ_DATA; this script sets YQ_SET=lock so yq.js shows the bars after 2016.
# It runs (1) every rule in frozen.txt against holding on that range and (2) the whole 540-test scoreboard on that range as one period.
set -euo pipefail
cd "$(dirname "$0")"
FROM="${1:?usage: run_locked.sh FROM TO (yyyymmdd)}"; TO="${2:?usage: run_locked.sh FROM TO (yyyymmdd)}"
export YQ_SET=lock
export YQ_DATA="${YQ_DATA:-$PWD/../Quant ideas backtest/data}"
mkdir -p results
while read -r panel id hold side; do [ -z "${panel:-}" ] || [ "${panel:0:1}" = "#" ] || node trade.js "$panel" "$id" "$hold" "$side" "$FROM" "$TO"; done < frozen.txt
node study.js range "$FROM" "$TO"
node locked_table.js "$FROM" "$TO"
