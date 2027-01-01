#!/usr/bin/env bash
# usage: ./run_locked.sh FROM TO      (yyyymmdd, e.g. ./run_locked.sh 20170101 20261231)
# Runs the FROZEN statements of RESULTS.md on a date range, with no edits. Downloads what it needs up to TO into its own folder.
# ONLY THE COORDINATOR runs this with TO after 2016-12-31. Nothing in this study was ever run past that date.
set -euo pipefail
FROM="${1:?usage: run_locked.sh FROM TO (yyyymmdd)}"; TO="${2:?usage: run_locked.sh FROM TO (yyyymmdd)}"
cd "$(dirname "$0")"; HERE="$PWD"
export YQ_END="$TO" OL_END="$TO"
export NODE_USE_ENV_PROXY="${NODE_USE_ENV_PROXY:-1}"
export YQ_DATA="$HERE/locked_$TO/data"            # a folder named data is ignored by git
mkdir -p "$YQ_DATA" out
node fetch_opt.js "$YQ_DATA"
node locked.js "$FROM" "$TO" | tee "out/locked_${FROM}_${TO}.txt"
