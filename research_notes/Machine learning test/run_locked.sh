#!/bin/bash
# The frozen rules on any date range, no edits needed.   ./run_locked.sh 20170101 20261231
# For the locked years (coordinator only): fetch the full history into a folder, then
#   YQ_DATA=/path/to/full_data YQ_SET=lock ./run_locked.sh 20170101 20261231
# Without YQ_SET=lock the loader hides every bar after 2016-12-31.
set -e
cd "$(dirname "$0")"
export YQ_DATA="${YQ_DATA:-$PWD/data}"
python3 run_locked.py "${1:?from yyyymmdd}" "${2:?to yyyymmdd}"
