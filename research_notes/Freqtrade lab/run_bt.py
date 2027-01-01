"""Run freqtrade backtests from a named list and log the exact commands.

    python run_bt.py main|neighbours|late|luck|long|hyper|all [--data H] [--force]

--data H runs the daily rules on the daily candles built from hourly ones (user_data/data_h2d, run ids start with "H_").
Without it they run on OKX's own daily candles (user_data/data, set "N").

Each run writes freqtrade's export to user_data/backtest_results/<run id>/ and its console output to
user_data/backtest_results/<run id>/console.txt. The exact command line is appended to commands.log.
Backtesting only: this script never calls `freqtrade trade`.
"""
import json
import os
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
FT = str(HERE / ".venv" / "bin" / "freqtrade")
OUT = HERE / "user_data" / "backtest_results"
PERIODS = {"D": "20170606-20201231", "C": "20210101-20231231"}   # DISCOVER, CONFIRM. Never a date from 2024 on.
LONG_PERIODS = {"D": "20130101-20201231", "C": "20210101-20231231"}
FEES = {"f10": 0.001, "f50": 0.005}
UNIVERSE = json.loads((HERE / "universe.json").read_text())["pairs"] if (HERE / "universe.json").exists() else []
LONG_PAIRS = ["BTC/USD", "LTC/USD"]
SLIDES = [97, 193, 293, 397, 499]


DATA = "H" if "--data" in sys.argv and sys.argv[sys.argv.index("--data") + 1] == "H" else "N"


def run(rid, strategy, period, fee, tf="1d", env=None, long=False):
    # hourly runs always use the cleaned hourly candles of set H; the Bitfinex check has its own data
    data = "N" if long else ("H" if tf == "1h" else DATA)
    return dict(id=("H_" if (data == "H" and tf == "1d") else "") + rid, strategy=strategy, period=period, fee=fee, tf=tf, env=env or {},
                long=long, data=data)


def main_runs():
    r = []
    for fk in FEES:
        for p in PERIODS:
            for s, tag in [("HoldAll", "hold"), ("TrendSma", "a"), ("DipTrade", "b"), ("TrendOrDip", "c"), ("Washout", "d")]:
                r.append(run(f"main_{tag}_{p}_{fk}", s, p, fk))
            r.append(run(f"main_hold30_{p}_{fk}", "HoldAll", p, fk, env={"FTLAB_STARTUP": 30}))
            r.append(run(f"main_hold1h_{p}_{fk}", "HoldAll", p, fk, tf="1h"))
            r.append(run(f"main_e1_{p}_{fk}", "SampleStrategy", p, fk, tf="1h"))
            r.append(run(f"main_e2_{p}_{fk}", "GeneratedMinimal", p, fk, tf="1h"))
    return r


def neighbour_runs():
    sets = [("a", "TrendSma", "sma100", {"FTLAB_SMA": 100}), ("a", "TrendSma", "sma150", {"FTLAB_SMA": 150}),
            ("a", "TrendSma", "sma250", {"FTLAB_SMA": 250}), ("a", "TrendSma", "sma300", {"FTLAB_SMA": 300}),
            ("b", "DipTrade", "range10", {"FTLAB_RANGE": 0.10}), ("b", "DipTrade", "range30", {"FTLAB_RANGE": 0.30}),
            ("b", "DipTrade", "rsi10", {"FTLAB_RSI": 10}), ("b", "DipTrade", "rsi30", {"FTLAB_RSI": 30}),
            ("b", "DipTrade", "rsilen3", {"FTLAB_RSILEN": 3}),
            ("c", "TrendOrDip", "sma150", {"FTLAB_SMA": 150}), ("c", "TrendOrDip", "sma250", {"FTLAB_SMA": 250}),
            ("d", "Washout", "share60", {"FTLAB_SHARE": 0.60}), ("d", "Washout", "share80", {"FTLAB_SHARE": 0.80}),
            ("d", "Washout", "hold2", {"FTLAB_HOLD": 2}), ("d", "Washout", "hold5", {"FTLAB_HOLD": 5})]
    return [run(f"nb_{tag}_{name}_{p}_f10", s, p, "f10", env=env) for tag, s, name, env in sets for p in PERIODS]


def late_runs():
    return [run(f"late_{tag}_{p}_f10", s, p, "f10", env={"FTLAB_LATE": 1})
            for tag, s in [("a", "TrendSma"), ("b", "DipTrade"), ("c", "TrendOrDip"), ("d", "Washout")] for p in PERIODS]


def luck_runs():
    return [run(f"luck_{tag}_s{n}_D_f10", s, "D", "f10", env={"FTLAB_SLIDE": n})
            for tag, s in [("a", "TrendSma"), ("b", "DipTrade"), ("c", "TrendOrDip"), ("d", "Washout")] for n in SLIDES]


def long_runs():
    return [run(f"long_{tag}_{p}_f10", s, p, "f10", long=True)
            for tag, s in [("hold", "HoldAll"), ("a", "TrendSma"), ("b", "DipTrade"), ("c", "TrendOrDip")] for p in LONG_PERIODS]


def hyper_runs():
    """The settings hyperopt picked on DISCOVER (saved in user_data/strategies/dip_trade_*.json), run on both periods."""
    r = [run(f"hyper_{n}_{p}_{fk}", f"DipTrade{n}", p, fk) for n in ("H1", "H2") for p in PERIODS for fk in FEES]
    r += [run(f"hyper_S{n}_{p}_f10", f"DipTradeS{n}", p, "f10", env={"FTLAB_SLIDE": n}) for n in SLIDES for p in PERIODS]
    return r


SETS = {"hyper": hyper_runs, "main": main_runs, "neighbours": neighbour_runs, "late": late_runs, "luck": luck_runs, "long": long_runs}


def command(r):
    periods = LONG_PERIODS if r["long"] else PERIODS
    pairs = LONG_PAIRS if r["long"] else UNIVERSE
    cfg = "config_bitfinex.json" if r["long"] else "config.json"
    cmd = [FT, "backtesting", "-c", cfg, "--userdir", "user_data", "-s", r["strategy"], "-i", r["tf"],
           "--timerange", periods[r["period"]], "--fee", str(FEES[r["fee"]]), "--cache", "none", "--export", "trades",
           "--backtest-directory", f"user_data/backtest_results/{r['id']}", "-p", *pairs]
    if r["long"]:
        cmd += ["--max-open-trades", str(len(LONG_PAIRS))]
    if r["data"] == "H":
        cmd += ["-d", "user_data/data_h2d/okx"]
    return cmd


def execute(r, force=False):
    d = OUT / r["id"]
    if not force and d.exists() and list(d.glob("*.zip")):
        return "cached"
    d.mkdir(parents=True, exist_ok=True)
    for old in d.glob("backtest-result*"):
        old.unlink()
    cmd = command(r)
    env = dict(os.environ, **{k: str(v) for k, v in r["env"].items()})
    shown = " ".join(f"{k}={v}" for k, v in r["env"].items()) + (" " if r["env"] else "") + \
        " ".join(c if " " not in c else f'"{c}"' for c in ["freqtrade"] + cmd[1:])
    with open(HERE / "commands.log", "a") as f:
        f.write(f"# {r['id']}\n{shown}\n")
    p = subprocess.run(cmd, cwd=HERE, env=env, capture_output=True, text=True)
    (d / "console.txt").write_text(p.stdout + "\n--- stderr ---\n" + p.stderr)
    (d / "run.json").write_text(json.dumps(r))
    if p.returncode != 0 or not list(d.glob("*.zip")):
        return "FAILED"
    return "ok"


if __name__ == "__main__":
    which = sys.argv[1]
    force = "--force" in sys.argv
    names = list(SETS) if which == "all" else [which]
    bad = 0
    for n in names:
        for r in SETS[n]():
            if DATA == "H" and (r["data"] != "H" or r["tf"] == "1h"):
                continue  # hourly and Bitfinex runs exist once only
            st = execute(r, force)
            bad += st == "FAILED"
            print(f"{st:7s} {r['id']}", flush=True)
    sys.exit(1 if bad else 0)
