#!/bin/sh
# ./run_locked.sh FROM TO   e.g.  YQ_SET=lock YQ_DATA=/path/to/full/data ./run_locked.sh 20170101 20261231
# Runs the recorded rules of RESULTS.md on the given dates: trade-level table first, then the same rules as an account against holding, with the peek test.
set -e
cd "$(dirname "$0")"
[ -n "$YQ_DATA" ] || export YQ_DATA="$PWD/data"
node run_locked.js "$1" "$2"
echo
node portfolio.js "$1" "$2"
