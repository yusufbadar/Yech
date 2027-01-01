#!/bin/sh
# Open the locked months ONCE. Usage:  ./run_locked.sh 2025-08 2026-11   [--every]
# Downloads the Binance futures trade files for the sampled months in the range (about 0.5 GB each, deleted after use),
# builds the bars and runs exactly the three frozen rules of frozen.py. Nothing else is tested.
set -e
cd "$(dirname "$0")"
[ $# -ge 2 ] || { echo "usage: $0 <first YYYY-MM> <last YYYY-MM> [--every]"; exit 1; }
python3 -c "import numpy, pandas, pyarrow" 2>/dev/null || pip install -q numpy pandas pyarrow
OF_UNLOCK=1 python3 run_locked.py "$@"
