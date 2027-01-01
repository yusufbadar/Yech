"""Turn freqtrade's exported backtests into the tables in RESULTS.md.

    python analyze.py            # reads user_data/backtest_results/*/ , writes results/backtests.csv
    python analyze.py --prefix LOCKED_20240101_20261231 --out locked.csv     # used by run_locked.py

For every backtest it rebuilds a daily account value from freqtrade's own trade list (cash plus open positions marked at
each day's 00:00 UTC open price, net of the exit fee), checks that the last value equals freqtrade's final balance, and
measures the strategy against the HoldAll backtest of the same period, fee and candle size.
"""
import json
import zipfile
from pathlib import Path

import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
BT = HERE / "user_data" / "backtest_results"
RES = HERE / "results"
RES.mkdir(exist_ok=True)
_px = {}


def opens(datadir: str, pair: str) -> pd.Series:
    """Daily 00:00 UTC open prices for a pair, from the candle files in `datadir`."""
    key = (datadir, pair)
    if key not in _px:
        df = pd.read_feather(HERE / datadir / f"{pair.replace('/', '_')}-1d.feather", columns=["date", "open"])
        _px[key] = df.set_index("date")["open"]
    return _px[key]


def datadir(meta) -> str:
    """Folder whose daily opens mark the open positions. For OKX that is set H: its days are built from the hourly
    candles, cover every day either data set trades, and agree with OKX's own daily opens."""
    if meta.get("datadir"):
        return meta["datadir"]
    return "user_data/data/bitfinex" if meta.get("long") else "user_data/data_h2d/okx"


def load(run_dir: Path):
    z = sorted(run_dir.glob("backtest-result-*.zip"))
    if not z:
        return None
    with zipfile.ZipFile(z[-1]) as zf:
        name = [n for n in zf.namelist() if n.endswith(".json") and "config" not in n and "meta" not in n and "params" not in n][0]
        data = json.loads(zf.read(name))
    strat = list(data["strategy"].values())[0]
    meta = json.loads((run_dir / "run.json").read_text())
    return meta, strat


def _utc(x) -> pd.Timestamp:
    x = pd.Timestamp(x)
    return x.tz_convert("UTC") if x.tzinfo else x.tz_localize("UTC")


def equity_curve(meta, strat) -> pd.DataFrame:
    """Account value at every 00:00 UTC from the first to the last day of the backtest."""
    ex = datadir(meta)
    days = pd.date_range(_utc(strat["backtest_start"]).floor("D"), _utc(strat["backtest_end"]).ceil("D"), freq="D")
    eq = np.full(len(days), float(strat["starting_balance"]))
    inv = np.zeros(len(days))
    px = {}
    for t in strat["trades"]:
        od, cd = _utc(t["open_date"]), _utc(t["close_date"])
        i0, i1 = days.searchsorted(od, "left"), days.searchsorted(cd, "left")
        eq[i1:] += t["profit_abs"]          # realised from the first midnight at or after the exit
        if i1 > i0:                          # midnights at which the trade is open
            if t["pair"] not in px:
                px[t["pair"]] = opens(ex, t["pair"]).reindex(days).ffill().to_numpy()
            p = px[t["pair"]][i0:i1].copy()
            if days[i0] == od:
                p[0] = t["open_rate"]       # a trade opened exactly at 00:00 is marked at its own entry price
            p[np.isnan(p)] = t["open_rate"]
            eq[i0:i1] += t["amount"] * p * (1 - t["fee_close"]) - t["amount"] * t["open_rate"] * (1 + t["fee_open"])
            inv[i0:i1] += t["amount"] * p
    return pd.DataFrame({"equity": eq, "invested": inv / eq}, index=days)


def nw_t(y: np.ndarray, x: np.ndarray, lags: int = 5):
    """OLS of y on [1, x]; returns alpha, beta and the Newey-West t-value of alpha."""
    X = np.column_stack([np.ones(len(x)), x])
    b = np.linalg.lstsq(X, y, rcond=None)[0]
    e = y - X @ b
    xe = X * e[:, None]
    S = xe.T @ xe
    for L in range(1, lags + 1):
        w = 1 - L / (lags + 1)
        G = xe[L:].T @ xe[:-L]
        S += w * (G + G.T)
    XtXi = np.linalg.inv(X.T @ X)
    V = XtXi @ S @ XtXi
    return b[0], b[1], b[0] / np.sqrt(V[0, 0])


def stats(curve: pd.DataFrame) -> dict:
    e = curve["equity"]
    r = e.pct_change().dropna()
    yrs = len(r) / 365.0
    dd = (e / e.cummax() - 1).min()
    sd = r.std()
    return dict(days=len(r), total_pct=100 * (e.iloc[-1] / e.iloc[0] - 1), cagr_pct=100 * ((e.iloc[-1] / e.iloc[0]) ** (1 / yrs) - 1),
                vol_pct=100 * sd * np.sqrt(365), sharpe=(r.mean() / sd * np.sqrt(365)) if sd > 0 else np.nan,
                maxdd_pct=100 * dd, invested_pct=100 * curve["invested"].iloc[:-1].mean())


def event_study(meta, strat):
    """Entry-day study: each trade's open-to-close-of-trade return minus the same pair's average return over the same
    number of days inside the backtest window; one number per entry day; t over entry days."""
    ex = datadir(meta)
    s, e = pd.Timestamp(strat["backtest_start"]), pd.Timestamp(strat["backtest_end"])
    s = s.tz_convert("UTC") if s.tzinfo else s.tz_localize("UTC")
    e = e.tz_convert("UTC") if e.tzinfo else e.tz_localize("UTC")
    rows, cache = [], {}
    for t in strat["trades"]:
        od, cd = pd.Timestamp(t["open_date"]).tz_convert("UTC"), pd.Timestamp(t["close_date"]).tz_convert("UTC")
        h = int(round((cd - od) / pd.Timedelta(days=1)))
        if h < 1:
            continue
        k = (t["pair"], h)
        if k not in cache:
            o = opens(ex, t["pair"])
            o = o[(o.index >= s) & (o.index <= e)]
            cache[k] = (o.shift(-h) / o - 1).mean()
        rows.append((od, t["close_rate"] / t["open_rate"] - 1, cache[k], h))
    if not rows:
        return dict(ev_days=0, ev_trades=0)
    d = pd.DataFrame(rows, columns=["day", "ret", "normal", "h"])
    g = d.assign(ex=d["ret"] - d["normal"]).groupby("day")[["ret", "normal", "ex"]].mean()
    n = len(g)
    t = g["ex"].mean() / (g["ex"].std() / np.sqrt(n)) if n > 2 and g["ex"].std() > 0 else np.nan
    return dict(ev_days=n, ev_trades=len(d), ev_ret_pct=100 * g["ret"].mean(), ev_normal_pct=100 * g["normal"].mean(),
                ev_excess_pct=100 * g["ex"].mean(), ev_t=t, ev_avg_hold=d["h"].mean())


def main(prefix: str = "", out: str = "backtests.csv"):
    runs = {}
    for d in sorted(BT.iterdir()):
        if d.is_dir() and (d / "run.json").exists() and d.name.startswith(prefix) and (prefix or not d.name.startswith("LOCKED_")):
            got = load(d)
            if got:
                runs[d.name] = got
    curves = {k: equity_curve(*v) for k, v in runs.items()}
    rows = []
    for rid, (meta, strat) in runs.items():
        c = curves[rid]
        row = dict(id=rid, data=meta.get("data", "N"), strategy=meta["strategy"], period=meta["period"], fee=meta["fee"], tf=meta["tf"],
                   env=" ".join(f"{k}={v}" for k, v in meta["env"].items()),
                   first_day=str(c.index[0].date()), last_day=str(c.index[-1].date()), trades=len(strat["trades"]),
                   ft_final=strat["final_balance"], my_final=c["equity"].iloc[-1],
                   recon_ok=abs(strat["final_balance"] - c["equity"].iloc[-1]) < 0.01,
                   ft_profit_pct=100 * strat["profit_total"], ft_market_change_pct=100 * strat.get("market_change", np.nan),
                   ft_maxdd_pct=100 * strat.get("max_drawdown_account", np.nan), ft_sharpe=strat.get("sharpe", np.nan),
                   ft_wallet_sharpe=(strat.get("wallet_stats") or {}).get("sharpe", np.nan),
                   ft_wallet_maxdd_pct=100 * (strat.get("wallet_stats") or {}).get("max_relative_drawdown", np.nan),
                   ft_wallet_maxdd_account_pct=100 * (strat.get("wallet_stats") or {}).get("max_drawdown_account", np.nan))
        row.update(stats(c))
        # benchmark: HoldAll, same period, fee and set
        pre = "H_" if meta.get("data") == "H" else ""
        if meta.get("hold_id"):
            hid = meta["hold_id"]
        elif meta.get("long"):
            hid = f"long_hold_{meta['period']}_f10"
        elif meta["tf"] == "1h":
            hid = f"main_hold1h_{meta['period']}_{meta['fee']}"
        elif meta["strategy"].startswith(("DipTrade", "Washout")) or "FTLAB_STARTUP" in meta["env"]:
            hid = f"{pre}main_hold30_{meta['period']}_{meta['fee']}"
        else:
            hid = f"{pre}main_hold_{meta['period']}_{meta['fee']}"
        if hid in curves and hid != rid:
            h = curves[hid]
            j = pd.concat([c["equity"].pct_change(), h["equity"].pct_change()], axis=1, keys=["s", "h"]).dropna()
            a, b, t = nw_t(j["s"].to_numpy(), j["h"].to_numpy())
            hs = stats(h.loc[j.index[0] - pd.Timedelta(days=1):j.index[-1]])
            cs = stats(c.loc[j.index[0] - pd.Timedelta(days=1):j.index[-1]])
            row.update(hold_id=hid, common_days=len(j), hold_cagr_pct=hs["cagr_pct"], hold_vol_pct=hs["vol_pct"],
                       hold_sharpe=hs["sharpe"], hold_maxdd_pct=hs["maxdd_pct"], cagr_common_pct=cs["cagr_pct"],
                       alpha_pct_yr=100 * a * 365, beta=b, alpha_t=t,
                       same_risk_ret_pct=100 * j["s"].mean() * 365 * (j["h"].std() / j["s"].std()) if j["s"].std() > 0 else np.nan,
                       hold_mean_ret_pct=100 * j["h"].mean() * 365)
        if meta["strategy"] in ("DipTrade", "Washout") or meta["strategy"].startswith("DipTrade"):
            row.update(event_study(meta, strat))
        rows.append(row)
    res = pd.DataFrame(rows)
    res.to_csv(RES / out, index=False, float_format="%.4f")
    print(f"{len(res)} backtests analysed; final balance reproduced in {int(res['recon_ok'].sum())} of {len(res)}")
    return res


if __name__ == "__main__":
    import sys
    a = sys.argv[1:]
    main(prefix=a[a.index("--prefix") + 1] if "--prefix" in a else "", out=a[a.index("--out") + 1] if "--out" in a else "backtests.csv")
