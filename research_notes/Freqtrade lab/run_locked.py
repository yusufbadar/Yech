"""Run the four rules exactly as tested on any date range, for the coordinator to open the locked years.

    python run_locked.py 20240101 20261231            # downloads OKX hourly candles for that range, builds daily ones, backtests
    python run_locked.py 20210101 20231230 --use-local # self-test on the candles already on disk: must repeat the CONFIRM table

Nothing is edited by hand: same strategy files, same 12 pairs (universe.json), same settings, fees 0.1% and 0.5%,
same dead-candle rule (build_daily.py), same analysis (analyze.py). Backtesting and data download only.
Prints one line per rule and fee and writes results/locked_<start>_<end>.csv.
"""
import json
import os
import subprocess
import sys
from datetime import datetime, timedelta
from pathlib import Path

HERE = Path(__file__).resolve().parent
FT = str(HERE / ".venv" / "bin" / "freqtrade")
PY = str(HERE / ".venv" / "bin" / "python")
start, end = sys.argv[1], sys.argv[2]
local = "--use-local" in sys.argv
PAIRS = json.loads((HERE / "universe.json").read_text())["pairs"]
tag = f"LOCKED_{start}_{end}"
if local:
    datadir = "user_data/data_h2d/okx"
else:
    raw, datadir = "user_data/data_locked_raw/okx", "user_data/data_locked/okx"
    warm = (datetime.strptime(start, "%Y%m%d") - timedelta(days=260)).strftime("%Y%m%d")   # the 200-day average needs history
    subprocess.run([FT, "download-data", "-c", "config.json", "--userdir", "user_data", "-d", raw, "-t", "1h",
                    "--timerange", f"{warm}-{end}", "--pairs", *PAIRS], cwd=HERE, check=True, capture_output=True)
    subprocess.run([PY, "build_daily.py"], cwd=HERE, check=True, env=dict(os.environ, FTLAB_SRC=str(HERE / raw), FTLAB_DST=str(HERE / datadir)))
runs = [("hold", "HoldAll", {}), ("hold30", "HoldAll", {"FTLAB_STARTUP": "30"}), ("a", "TrendSma", {}), ("b", "DipTrade", {}),
        ("c", "TrendOrDip", {}), ("d", "Washout", {})]
for fk, fee in [("f10", "0.001"), ("f50", "0.005")]:
    for name, strat, env in runs:
        rid = f"{tag}_{name}_{fk}"
        d = HERE / "user_data" / "backtest_results" / rid
        d.mkdir(parents=True, exist_ok=True)
        for old in d.glob("backtest-result*"):
            old.unlink()
        p = subprocess.run([FT, "backtesting", "-c", "config.json", "--userdir", "user_data", "-d", datadir, "-s", strat, "-i", "1d",
                            "--timerange", f"{start}-{end}", "--fee", fee, "--cache", "none", "--export", "trades",
                            "--backtest-directory", f"user_data/backtest_results/{rid}", "-p", *PAIRS],
                           cwd=HERE, env=dict(os.environ, **env), capture_output=True, text=True)
        (d / "console.txt").write_text(p.stdout + "\n--- stderr ---\n" + p.stderr)
        hold = None if strat == "HoldAll" else f"{tag}_{'hold30' if name in ('b', 'd') else 'hold'}_{fk}"
        (d / "run.json").write_text(json.dumps(dict(id=rid, strategy=strat, period="L", fee=fk, tf="1d", env=env, long=False,
                                                    data="L", datadir=datadir, hold_id=hold)))
        if p.returncode != 0:
            sys.exit(f"backtest failed: {rid}, see {d / 'console.txt'}")
sys.path.insert(0, str(HERE))
import analyze  # noqa: E402

res = analyze.main(prefix=tag, out=f"locked_{start}_{end}.csv")
cols = ["id", "first_day", "last_day", "trades", "total_pct", "cagr_common_pct", "hold_cagr_pct", "sharpe", "hold_sharpe", "maxdd_pct",
        "hold_maxdd_pct", "alpha_pct_yr", "alpha_t"]
print(res[res.strategy != "HoldAll"][cols].round(2).to_string(index=False))
