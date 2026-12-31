#!/usr/bin/env bash
# Reruns everything in this folder from nothing. About 5 minutes after the download.
# Needs: node 18+, and network access to query1.finance.yahoo.com (public endpoint, no key).
set -euo pipefail
cd "$(dirname "$0")"
Q="../Quant ideas backtest"
export YQ_DATA="${YQ_DATA:-$PWD/$Q/data}"
mkdir -p "$YQ_DATA" results
echo "== data (bars after 2016-12-31 are never written to disk)"
(cd "$Q" && YQ_END=20161231 node fetch.js "$YQ_DATA" && node check.js | tee "$OLDPWD/results/data_check.txt")
node fetch_splits.js
echo "== checks"; node check_splits.js; node peek.js
echo "== the 540 planned tests"; node study.js base
echo "== robustness"; node study.js ex3f; node study.js late; node study.js guard
echo "== luck checks"
for s in 300 700 1100 1600 2300 2900; do node study.js sig $s; done
for s in 300 700 1100 1600 2300; do node study.js vol $s; done
echo "== neighbours"; node neighbours.js
echo "== tables"; node report.js
echo "== against holding (frozen rules and nearest misses; edit frozen.txt to change the list)"
while read -r panel id hold side; do [ -z "${panel:-}" ] || [ "${panel:0:1}" = "#" ] || node trade.js "$panel" "$id" "$hold" "$side"; done < frozen.txt
echo "done: see results/TABLES.md"
