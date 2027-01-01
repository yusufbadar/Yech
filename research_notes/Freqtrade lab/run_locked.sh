#!/usr/bin/env bash
# Usage: ./run_locked.sh 20240101 20261231     (see run_locked.py)
cd "$(dirname "$0")" && .venv/bin/python run_locked.py "$@"
