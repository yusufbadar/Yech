#!/usr/bin/env bash
# One command reruns everything in this folder. Data ends 2016-12-31 (later rows never reach the disk).
set -euo pipefail
cd "$(dirname "$0")"; HERE="$PWD"; Q="$HERE/../Quant ideas backtest"
export YQ_END=20161231 OL_END=20161231
export NODE_USE_ENV_PROXY="${NODE_USE_ENV_PROXY:-1}"     # lets node's fetch use an HTTPS proxy if one is set; harmless otherwise
export YQ_DATA="${YQ_DATA:-$HERE/data}"
mkdir -p "$YQ_DATA" out
(cd "$Q" && node fetch.js "$YQ_DATA") | tee out/fetch.txt          # the 184 standard markets (START_HERE section 2)
node fetch_opt.js "$YQ_DATA" | tee -a out/fetch.txt                # the option benchmark indexes and the other extras
(cd "$Q" && node check.js) | tee out/sanity.txt                    # SPY held 2003-2016 should print about 8.95% a year, Sharpe 0.49
for p in A B C D; do node "part$p.js" > "out/part$p.txt"; echo "part $p done -> out/part$p.txt"; done
