#!/bin/sh
# Rerun everything on the open months (DISCOVER + CONFIRM). Never touches LOCK.
# About 19 GB of downloads (deleted month by month), roughly 15 minutes on a fast line.
set -e
cd "$(dirname "$0")"
python3 -c "import numpy, pandas, pyarrow" 2>/dev/null || pip install -q numpy pandas pyarrow
mkdir -p results
python3 test_synthetic.py                                   # builder against a slow rebuild, made-up trades
python3 build_bars.py all discover confirm | tee results/build_log.txt
rm -f results/klines_check.txt
for m in 2021-05 2022-11 2023-08 2024-08; do for s in BTCUSDT ETHUSDT; do python3 validate_klines.py $s $m; done; done
python3 leak_test.py | tee results/leak_log.txt            # peek test, must print 0 mismatches
python3 study.py | tee results/study_log.txt               # 470 tests, luck check, verdicts, tables
python3 frozen.py discover confirm | tee results/frozen_log.txt
python3 extras.py | tee results/extras_log.txt
