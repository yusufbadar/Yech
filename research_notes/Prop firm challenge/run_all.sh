#!/usr/bin/env bash
# One command to rerun everything in this folder:  bash run_all.sh
# Needs python3 with numpy only. No network, no data files. Takes about 8 minutes on 4 cores.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p out
python3 validate.py          # simulator against the known formulas; stops here if any check fails
python3 nq_approx.py         # Nasdaq rule approximated from the repository's documented figures
python3 tables.py            # every probability and dollar table, written to out/
python3 build_results.py     # puts the tables from out/ into RESULTS.md (no number is typed by hand)
echo "done: see RESULTS.md"
