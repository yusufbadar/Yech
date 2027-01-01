#!/usr/bin/env bash
# Hyperopt honesty test on rule (b): tuned on DISCOVER only (never a later date). See PLAN.md section 5 item 6 and note 13.
# Each run saves its best settings to user_data/strategies/dip_trade_<name>.json, which the later backtests load by themselves.
cd "$(dirname "$0")" && . .venv/bin/activate
PAIRS=$(python -c "import json;print(' '.join(json.load(open('universe.json'))['pairs']))")
OUT=results/hyperopt; mkdir -p $OUT
COMMON="-c config.json --userdir user_data -d user_data/data_h2d/okx -i 1d --timerange 20170606-20201231 --fee 0.001 --hyperopt-loss SharpeHyperOptLossDaily -e 300 --random-state 42 -j 4 --min-trades 20 --no-color"
go() { # name, spaces, slide
  local lc=$(echo $1 | tr 'A-Z' 'a-z'); rm -f user_data/strategies/dip_trade_$lc.json
  # PYTHONPATH: hyperopt's worker processes cannot otherwise import the helper module lab_common.py
  echo "PYTHONPATH=user_data/strategies ${3:+FTLAB_SLIDE=$3 }freqtrade hyperopt $COMMON -s DipTrade$1 --spaces $2 -p $PAIRS" >> commands.log
  PYTHONPATH="$PWD/user_data/strategies" FTLAB_SLIDE=${3:-0} freqtrade hyperopt $COMMON -s DipTrade$1 --spaces $2 -p $PAIRS > $OUT/hyperopt_$1.txt 2>&1
  cp user_data/strategies/dip_trade_$lc.json $OUT/ 2>/dev/null
  echo "done $1: $(grep -c . $OUT/hyperopt_$1.txt) lines"
}
go H1 "buy"
go H2 "buy roi stoploss"
for n in 97 193 293 397 499; do go S$n "buy" $n; done
