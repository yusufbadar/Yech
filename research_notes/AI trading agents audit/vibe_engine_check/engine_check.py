#!/usr/bin/env python3
"""Offline arithmetic check of the Vibe-Trading daily backtest engine.

What this does
--------------
Drives the engine exactly as the product does: a run directory holding
``config.json`` and ``code/signal_engine.py`` is handed to
``python -m backtest.runner <run_dir>``. Prices come from the ``local`` CSV
loader, so nothing is downloaded. Every expected value printed next to an
engine value is computed here from the same CSV by plain arithmetic.

It tests whether the ENGINE is honest (fill timing, costs, look-ahead), not
whether any strategy makes money. No strategy result here is a finding.

Usage
-----
    python engine_check.py --vibe <path to Vibe-Trading clone> --python <venv python> \
        --work <scratch dir> [--yqdata <dir written by fetch.js with YQ_END=20161231>]

The scratch dir receives synthetic CSVs and run outputs; nothing is written
into this repository or into the Vibe-Trading clone.
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
import pandas as pd

SESSIONS_START, SESSIONS_END = "2015-01-01", "2015-12-31"  # synthetic prices on real NYSE dates


def nyse_sessions(start: str, end: str) -> pd.DatetimeIndex:
    import exchange_calendars as xcals

    cal = xcals.get_calendar("XNYS")
    return pd.DatetimeIndex(cal.sessions_in_range(start, end)).tz_localize(None)


def write_csv(path: Path, dates, opens, closes) -> pd.DataFrame:
    opens, closes = np.asarray(opens, float), np.asarray(closes, float)
    frame = pd.DataFrame(
        {
            "date": [d.strftime("%Y-%m-%d") for d in dates],
            "open": opens,
            "high": np.maximum(opens, closes),
            "low": np.minimum(opens, closes),
            "close": closes,
            "volume": 1_000_000.0,
        }
    )
    frame.to_csv(path, index=False)
    return frame


STRATEGIES = {
    # Always long.
    "hold": (
        "class SignalEngine:\n"
        "    def generate(self, data_map):\n"
        "        return {c: f['close'] * 0 + 1.0 for c, f in data_map.items()}\n"
    ),
    # Long from the first bar whose close is at or above 110.
    "threshold": (
        "class SignalEngine:\n"
        "    def generate(self, data_map):\n"
        "        return {c: (f['close'] >= 110.0).astype(float) for c, f in data_map.items()}\n"
    ),
    # CHEAT: long today if TOMORROW's close is higher than tomorrow's open.
    "peek": (
        "class SignalEngine:\n"
        "    def generate(self, data_map):\n"
        "        out = {}\n"
        "        for c, f in data_map.items():\n"
        "            up = (f['close'].shift(-1) > f['open'].shift(-1))\n"
        "            out[c] = up.astype(float)\n"
        "        return out\n"
    ),
    # Honest version of the same idea: long tomorrow if TODAY closed above its open.
    "lagged": (
        "class SignalEngine:\n"
        "    def generate(self, data_map):\n"
        "        return {c: (f['close'] > f['open']).astype(float) for c, f in data_map.items()}\n"
    ),
}


class Harness:
    def __init__(self, vibe: Path, python: str, work: Path):
        self.agent = vibe / "agent"
        self.python = python
        self.work = work
        self.home = work / "home"
        self.data = work / "data"
        self.runs = work / "runs"
        for d in (self.home / ".vibe-trading" / "data-bridge", self.data, self.runs):
            d.mkdir(parents=True, exist_ok=True)
        self.sources: dict[str, Path] = {}

    def register(self, symbol: str, csv: Path) -> None:
        self.sources[symbol] = csv
        cfg = {"sources": [{"symbol": s, "type": "csv", "path": str(p)} for s, p in self.sources.items()]}
        # The loader reads YAML; JSON is valid YAML.
        (self.home / ".vibe-trading" / "data-bridge" / "config.yaml").write_text(json.dumps(cfg))

    def run(self, name: str, strategy: str, config: dict) -> dict:
        run = self.runs / name
        if run.exists():
            shutil.rmtree(run)
        (run / "code").mkdir(parents=True)
        (run / "code" / "signal_engine.py").write_text(STRATEGIES[strategy])
        (run / "config.json").write_text(json.dumps(config))
        env = {
            "PATH": os.environ.get("PATH", "/usr/bin:/bin"),
            "HOME": str(self.home),
            "LANG": "C.UTF-8",
            "TZ": "UTC",
            "VIBE_TRADING_ALLOWED_RUN_ROOTS": str(self.runs),
            "VIBE_TRADING_DATA_CACHE": "0",
            "PYTHONDONTWRITEBYTECODE": "1",  # leave the audited clone untouched
            # Dead proxy: any attempt to reach a data vendor fails at once.
            "HTTPS_PROXY": "http://127.0.0.1:9",
            "HTTP_PROXY": "http://127.0.0.1:9",
            "NO_PROXY": "localhost,127.0.0.1",
        }
        proc = subprocess.run(
            [self.python, "-m", "backtest.runner", str(run)],
            cwd=self.agent, env=env, capture_output=True, text=True, timeout=1800,
        )
        out = {"returncode": proc.returncode, "stdout_tail": proc.stdout[-600:], "stderr_tail": proc.stderr[-600:]}
        card = run / "run_card.json"
        if card.exists():
            out["metrics"] = json.loads(card.read_text()).get("metrics", {})
        for artifact in ("trades.csv", "equity.csv"):
            path = run / "artifacts" / artifact
            if path.exists():
                out[artifact] = pd.read_csv(path)
        return out


def show(label: str, engine, expected, tol=1e-6) -> bool:
    ok = engine is not None and expected is not None and abs(engine - expected) <= tol * max(1.0, abs(expected))
    print(f"  {label:<46} engine {engine!r:<24} hand {expected!r:<24} {'MATCH' if ok else 'DIFFERENT'}")
    return ok


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--vibe", required=True, type=Path)
    ap.add_argument("--python", default=sys.executable)
    ap.add_argument("--work", required=True, type=Path)
    ap.add_argument("--yqdata", type=Path, default=None)
    args = ap.parse_args()
    h = Harness(args.vibe.resolve(), args.python, args.work.resolve())
    dates = nyse_sessions(SESSIONS_START, SESSIONS_END)
    n = len(dates)
    cash = 1_000_000.0
    base = {"source": "local", "start_date": SESSIONS_START, "end_date": SESSIONS_END, "initial_cash": cash}
    results: list[tuple[str, bool]] = []

    # ---- Case A: +1% a day, always long --------------------------------------
    closes = 100.0 * 1.01 ** np.arange(n)
    opens = np.concatenate([[100.0 / 1.01], closes[:-1]])  # each bar opens at the previous close
    h.register("AAA.US", h.data / "AAA.csv")
    write_csv(h.data / "AAA.csv", dates, opens, closes)
    print(f"\nCase A. Constant +1% a day, {n} NYSE sessions of 2015, always long, 1,000,000 cash.")
    for label, extra, slip in (
        ("A1 zero cost (slippage_us=0)", {"slippage_us": 0.0}, 0.0),
        ("A2 engine defaults (no cost keys given)", {}, 0.0005),
        ("A3 defaults plus extra_slippage_bps=5 (double cost)", {"extra_slippage_bps": 5.0}, None),
    ):
        r = h.run("A_" + label.split()[0], "hold", {**base, "codes": ["AAA.US"], **extra})
        m = r.get("metrics")
        print(f" {label}: returncode {r['returncode']}")
        if not m:
            print("  NO METRICS", r["stdout_tail"], r["stderr_tail"])
            results.append((label, False))
            continue
        if slip is None:
            # extra 5 bps applied before the venue's own 5 bps: (1+0.0005)*(1+0.0005) on the way in.
            buy, sell = (1 + 0.0005) * (1 + 0.0005), (1 - 0.0005) * (1 - 0.0005)
        else:
            buy, sell = 1 + slip, 1 - slip
        # Signal on bar 0 -> filled at bar 1's open. Size rounds to 0.01 share.
        price_in = opens[1] * buy
        size = round(cash / price_in, 2)
        # The engine sizes on equity/price; if size*price exceeds cash by the rounding, it scales down.
        while size * price_in > cash + 1e-9:
            size = round(size - 0.01, 2)
        final = cash - size * price_in + size * closes[-1] * sell
        ok = show("total_return", m.get("total_return"), final / cash - 1, 1e-6)
        ok &= show("trade_count", m.get("trade_count"), 1, 0)
        t = r.get("trades.csv")
        if t is not None and len(t):
            row = t[t["side"] == "buy"].iloc[0]
            ok &= show("entry price (bar 1 open x slippage)", float(row["price"]), price_in, 1e-9)
            ok &= show("entry size (shares)", float(row["qty"]), size, 1e-9)
            print(f"  entry date {row['timestamp']}  (bar 0 is {dates[0].date()}, bar 1 is {dates[1].date()})")
        print(f"  engine sharpe {m.get('sharpe')}, annual_return {m.get('annual_return')}, max_drawdown {m.get('max_drawdown')}")
        results.append((label, bool(ok)))

    # ---- Case B: when is a signal filled? -------------------------------------
    # open_t = 100 + t, close_t = 100.5 + t : every price in the file is unique,
    # so the fill price names the bar and the field it came from.
    opens_b = 100.0 + np.arange(n)
    closes_b = 100.5 + np.arange(n)
    h.register("BBB.US", h.data / "BBB.csv")
    write_csv(h.data / "BBB.csv", dates, opens_b, closes_b)
    k = int(np.argmax(closes_b >= 110.0))  # first bar whose close >= 110
    print(f"\nCase B. Fill timing. open=100+t, close=100.5+t. Signal first true at bar t={k} (close {closes_b[k]}).")
    r = h.run("B_threshold", "threshold", {**base, "codes": ["BBB.US"], "slippage_us": 0.0})
    t = r.get("trades.csv")
    ok = False
    if t is not None and len(t):
        row = t[t["side"] == "buy"].iloc[0]
        price = float(row["price"])
        print(f"  engine entry price {price} on {row['timestamp']} (bar t={k} is {dates[k].date()}, bar t+1 is {dates[k + 1].date()})")
        print(f"  same-bar close would be {closes_b[k]}, next-bar open {opens_b[k + 1]}, next-bar close {closes_b[k + 1]}")
        ok = show("entry price == next bar's OPEN", price, opens_b[k + 1], 1e-12)
    else:
        print("  NO TRADES", r["stdout_tail"], r["stderr_tail"])
    results.append(("B fill at next open", ok))

    # ---- Case C: a strategy that reads tomorrow's bar --------------------------
    # Alternating days: up day (open 100 -> close 102), down day (open 102 -> close 100).
    up = np.arange(n) % 2 == 0
    opens_c = np.where(up, 100.0, 102.0)
    closes_c = np.where(up, 102.0, 100.0)
    h.register("CCC.US", h.data / "CCC.csv")
    write_csv(h.data / "CCC.csv", dates, opens_c, closes_c)
    print("\nCase C. Look-ahead. Alternating +2% / -1.96% open-to-close days.")
    print("  'peek' reads tomorrow's bar with shift(-1). If the engine let it, it would be long only on up days.")
    perfect = float(np.prod(np.where(up[2:], 1.02, 1.0)))  # what perfect foresight would compound to, zero cost
    for strat in ("peek", "lagged"):
        r = h.run("C_" + strat, strat, {**base, "codes": ["CCC.US"], "slippage_us": 0.0})
        m = r.get("metrics")
        if m:
            print(f"  {strat:<7} returncode {r['returncode']} total_return {m.get('total_return')!r} trade_count {m.get('trade_count')}")
        else:
            print(f"  {strat:<7} returncode {r['returncode']} NO METRICS: {r['stdout_tail'].strip()[-400:]} {r['stderr_tail'].strip()[-300:]}")
        if strat == "peek":
            leaked = bool(m) and m.get("total_return", 0) > 0.5
            print(f"  perfect foresight would return about {perfect - 1:.1f} (as a fraction); engine let the cheat profit: {leaked}")
            results.append(("C peek strategy gains nothing", not leaked))
        else:
            # Honest rule: long the day AFTER an up day = long exactly the down days, entered at their open.
            # Each such trade: buy at 102, sell at next open 100 (signal off after the down close -> exit next open).
            # Honest rule: long the day after an up day = long exactly the down days. Each round trip
            # buys a down day's open (102) and sells the next day's open (100). Sizes round to 0.01 share.
            eq, trips = cash, 0
            for t in range(1, n - 1):
                if up[t - 1]:  # signal at close of an up day -> buy at open of t, sell at open of t+1
                    size = round(eq / opens_c[t], 2)
                    while size * opens_c[t] > eq + 1e-9:
                        size = round(size - 0.01, 2)
                    eq += size * (opens_c[t + 1] - opens_c[t])
                    trips += 1
            if up[n - 2]:  # last bar: entered at its open, closed at its close
                size = round(eq / opens_c[n - 1], 2)
                while size * opens_c[n - 1] > eq + 1e-9:
                    size = round(size - 0.01, 2)
                eq += size * (closes_c[n - 1] - opens_c[n - 1])
                trips += 1
            ok = bool(m) and show("total_return", m.get("total_return"), eq / cash - 1, 1e-6)
            ok = ok and show("trade_count", m.get("trade_count"), trips, 0)
            results.append(("C lagged rule matches hand arithmetic", bool(ok)))

    # ---- Case D: real pre-2017 bars, buy and hold --------------------------------
    if args.yqdata and (args.yqdata / "SPY.json").exists():
        raw = json.loads((args.yqdata / "SPY.json").read_text())["b"]
        df = pd.DataFrame(raw, columns=["ymd", "open", "high", "low", "close", "adj", "volume"])
        assert int(df["ymd"].max()) <= 20161231, "locked years present on disk"
        f = df["adj"] / df["close"]  # dividend adjustment, applied to every price
        df["date"] = pd.to_datetime(df["ymd"].astype(str), format="%Y%m%d").dt.strftime("%Y-%m-%d")
        adj = pd.DataFrame({"date": df["date"], "open": df["open"] * f, "high": df["high"] * f,
                            "low": df["low"] * f, "close": df["adj"], "volume": df["volume"].astype(float)})
        # Float rounding can leave high a hair under close; the loader drops such a bar and the
        # engine then refuses the run ("Missing market session"). Keep the bar well-formed.
        adj["high"] = adj[["open", "high", "close"]].max(axis=1)
        adj["low"] = adj[["open", "low", "close"]].min(axis=1)
        adj = adj[(adj["date"] >= "2003-01-01") & (adj["date"] <= "2016-12-31")].reset_index(drop=True)
        adj.to_csv(h.data / "SPY.csv", index=False)
        h.register("SPY.US", h.data / "SPY.csv")
        print(f"\nCase D. SPY, dividend-adjusted daily bars {adj['date'].iloc[0]} to {adj['date'].iloc[-1]} ({len(adj)} bars), always long.")
        r = h.run("D_spy", "hold", {"source": "local", "codes": ["SPY.US"], "start_date": "2003-01-01",
                                    "end_date": "2016-12-31", "initial_cash": cash})
        m = r.get("metrics")
        if m:
            o, c = adj["open"].to_numpy(), adj["close"].to_numpy()
            price_in = o[1] * 1.0005
            size = round(cash / price_in, 2)
            while size * price_in > cash + 1e-9:
                size = round(size - 0.01, 2)
            eq = cash - size * price_in + size * c  # equity at each close from bar 1 on
            eq[0] = cash
            eq[-1] = cash - size * price_in + size * c[-1] * 0.9995
            rets = pd.Series(eq).pct_change().fillna(eq[0] / cash - 1)
            hand_total = eq[-1] / cash - 1
            hand_ann = (1 + hand_total) ** (252 / len(eq)) - 1
            hand_sharpe = rets.mean() / rets.std() * np.sqrt(252)
            peak = np.maximum(np.maximum.accumulate(eq), cash)
            hand_dd = float(((eq - peak) / peak).min())
            ok = show("total_return", m.get("total_return"), hand_total, 1e-6)
            ok &= show("annual_return (252 bars a year)", m.get("annual_return"), hand_ann, 1e-6)
            ok &= show("sharpe (no cash rate subtracted)", m.get("sharpe"), float(hand_sharpe), 1e-4)
            ok &= show("max_drawdown", m.get("max_drawdown"), hand_dd, 1e-6)
            print("  (START_HERE.md gives about 8.95% a year and Sharpe 0.49 for SPY 2003-2016 from check.js, which enters at a")
            print("   different bar, pays different costs and subtracts the T-bill rate, so only a rough match is expected.)")
            results.append(("D SPY buy and hold matches hand arithmetic", bool(ok)))
        else:
            print("  NO METRICS", r["stdout_tail"], r["stderr_tail"])
            results.append(("D SPY buy and hold", False))
    else:
        print("\nCase D skipped: no --yqdata directory with SPY.json.")

    print("\nSummary")
    for label, ok in results:
        print(f"  {'PASS' if ok else 'FAIL'}  {label}")
    return 0 if all(ok for _, ok in results) else 1


if __name__ == "__main__":
    raise SystemExit(main())
