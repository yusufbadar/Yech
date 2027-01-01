#!/bin/bash
# One command to rerun everything on development data (nothing after 2016-12-31 is downloaded or read).
# Needs network access to query1.finance.yahoo.com, www.sec.gov and data.sec.gov. Takes about 15 minutes the first time
# (most of it is reading about 2,300 filings from the SEC at a polite speed); later runs reuse the downloads.
set -e
cd "$(dirname "$0")"
export NODE_USE_ENV_PROXY=1 NODE_NO_WARNINGS=1 YQ_END=20161231
mkdir -p data out
(cd "../Quant ideas backtest" && node fetch.js "../Earnings days/data")    # prices, shared downloader
node fetch_dates.js data                                                    # list B prices + SEC filing lists
node build_events.js data                                                   # one real report date per quarter
export YQ_DATA="$PWD/data"
(cd "../Quant ideas backtest" && node check.js | grep "hold SPY")           # sanity: should print 8.95%/yr, Sharpe 0.487
node analyze.js > out/analysis.txt                                          # all 64 planned tests and every robustness table
node frozen.js 20030401 20161231 > out/frozen_2003_2016.txt                 # the frozen rules, whole development range
node frozen.js 20030401 20091231 > out/frozen_2003_2009.txt                 # ... first half
node frozen.js 20100101 20161231 > out/frozen_2010_2016.txt                 # ... second half
node scoreboard.js > out/scoreboard.md
python3 check_independent.py data > out/check_independent.txt                       # second implementation of the headline row
echo "done: see out/"
