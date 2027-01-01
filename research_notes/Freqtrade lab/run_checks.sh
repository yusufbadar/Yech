#!/usr/bin/env bash
# freqtrade's own bias checks on every strategy, discovery dates only, cleaned data set H.
# Output: results/checks/lookahead_*.txt, results/checks/lookahead.csv, results/checks/recursive_*.txt
cd "$(dirname "$0")" && . .venv/bin/activate
PAIRS=$(python -c "import json;print(' '.join(json.load(open('universe.json'))['pairs']))")
OUT=results/checks; mkdir -p $OUT; rm -f $OUT/lookahead.csv
COMMON="-c config.json --userdir user_data -d user_data/data_h2d/okx --timerange 20170606-20201231"
for S in TrendSma:1d DipTrade:1d TrendOrDip:1d Washout:1d SampleStrategy:1h GeneratedMinimal:1h PeekControl:1d WholeSampleControl:1d; do
  N=${S%%:*}; TF=${S##*:}
  echo "freqtrade lookahead-analysis $COMMON -s $N -i $TF -p $PAIRS --lookahead-analysis-exportfilename $OUT/lookahead.csv" >> commands.log
  freqtrade lookahead-analysis $COMMON -s $N -i $TF -p $PAIRS --lookahead-analysis-exportfilename $OUT/lookahead.csv > $OUT/lookahead_$N.txt 2>&1
  if [ "$TF" = 1d ]; then SC="30 100 199 400"; else SC="30 199 499 999"; fi
  # recursive-analysis stops with "No data found" if the timerange starts before the first candle, so it gets the exact start
  RC="-c config.json --userdir user_data -d user_data/data_h2d/okx --timerange 20180112-20201231"
  echo "freqtrade recursive-analysis $RC -s $N -i $TF -p BTC/USDT --startup-candle $SC" >> commands.log
  freqtrade recursive-analysis $RC -s $N -i $TF -p BTC/USDT --startup-candle $SC > $OUT/recursive_$N.txt 2>&1
  echo "done $N"
done
