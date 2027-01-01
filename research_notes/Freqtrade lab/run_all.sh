#!/usr/bin/env bash
# One command to rerun every number in RESULTS.md.
#   ./run_all.sh              rerun all backtests, hyperopt, checks and tables on the candles already on disk (about 40 minutes)
#   ./run_all.sh --download   first install freqtrade (setup.sh) and fetch the candles again (download.sh); the exchange may
#                             have revised old candles, so figures can move slightly
# Never touches a date from 2024-01-01 on. Backtesting, hyperopt and data download only; no trading mode.
set -e; cd "$(dirname "$0")"
: > commands.log
if [ "$1" = "--download" ]; then ./setup.sh; ./download.sh; fi
. .venv/bin/activate
mkdir -p results
echo "python build_daily.py" >> commands.log; python build_daily.py > results/build_daily.txt
rm -rf user_data/backtest_results; mkdir -p user_data/backtest_results
for s in main neighbours late luck long; do python run_bt.py $s; done                 # set N (OKX's own daily candles), hourly, Bitfinex
for s in main neighbours late luck; do python run_bt.py $s --data H; done             # set H (daily candles built from hourly)
./run_hyperopt.sh                                                                      # tunes rule (b) on DISCOVER only
python run_bt.py hyper --data H                                                        # tuned settings on DISCOVER and CONFIRM
./run_checks.sh                                                                        # lookahead-analysis, recursive-analysis
python analyze.py && python make_tables.py > /dev/null && python verify_trades.py | tee results/verify_trades.txt
echo "done: see results/tables.md"
