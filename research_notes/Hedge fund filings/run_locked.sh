#!/bin/sh
# Coordinator only. Opens a later date range for the rules that PASSED on data up to 2016 (at most 3, largest |t| first).
# Usage: ./run_locked.sh 20170101 20231231
# It refuses to run if no pre-2017 scoreboard exists or if no rule passed: untested rules must not burn the locked years.
cd "$(dirname "$0")" || exit 1
[ $# -eq 2 ] || { echo "usage: $0 FROM_YYYYMMDD TO_YYYYMMDD"; exit 1; }
python3 - "$1" "$2" <<'PY'
import json, os, subprocess, sys
frm, to = int(sys.argv[1]), int(sys.argv[2])
p = os.path.join("out", "scoreboard.json")
if not os.path.exists(p):
    sys.exit("REFUSED: out/scoreboard.json does not exist. Run ./run_all.sh on data to 2016 first; nothing has been tested yet.")
board = [r for r in json.load(open(p))["board"] if r.get("verdict") == "PASS"]
board.sort(key=lambda r: -abs(r["summary"]["all"]["t"]))
frozen = [r["test"] for r in board[:3]]
if not frozen:
    sys.exit("NOTHING TO OPEN: no rule passed on data to 2016, so there is no frozen rule to run on the locked years.")
print("Frozen rules:", frozen)
env = dict(os.environ, YQ_END=str(to), FF_DATA=os.path.join("data", "locked"), FF_OUT="out")
for step in (["census.py"], ["fetch_filings.py"]):
    subprocess.run([sys.executable] + step, env=env, check=True, stdout=subprocess.DEVNULL if step == ["census.py"] else None)
code = f"import backtest; backtest.run(first={frm}, last={to}, only={frozen!r}, tag='_locked')"
subprocess.run([sys.executable, "-c", code], env=env, check=True)
subprocess.run([sys.executable, "report.py", "_locked"], env=env, check=True)
PY
