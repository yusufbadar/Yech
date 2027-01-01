#!/bin/bash
# One command to rerun everything: download (bars up to 2016-12-31 only), all 30 effects, all tables in out/, the frozen rule.
set -e
cd "$(dirname "$0")"
mkdir -p data out
export YQ_DATA="${YQ_DATA:-$PWD/data}"
if [ -n "$HTTPS_PROXY" ]; then export NODE_USE_ENV_PROXY=1; fi   # node's fetch ignores the proxy otherwise
(cd "../Quant ideas backtest" && YQ_END=20161231 node fetch.js "$YQ_DATA")      # shared downloader: 176 markets, daily bars
YQ_END=20161231 node fetch_long.js "$YQ_DATA"                                   # S&P 500 index and T-bill rate back to 1950
node run.js                                                                     # checks, 30 effects, neighbours, luck check, peek test -> out/*.md
node run_locked.js 19910101 20161231                                            # the frozen rule on the after-publication window (dev data)

python3 build_results.py                                                        # RESULTS.md = RESULTS_template.md + the tables in out/
