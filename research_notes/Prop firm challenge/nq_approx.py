"""
nq_approx.py: turn the four summary numbers printed in HOW_TO_USE.md for the Nasdaq futures rule into a
per-trade (variant B) or per-day (variant A) distribution. No price data is used. This is an approximation:
two free scales are solved so that the simulated compounded return and the median simulated worst drop
equal the documented ones. See PLAN.md, "Nasdaq rule approximation".
"""
import json, math, os
import numpy as np

SEED = 20261231
YEARS = 15.0
MNQ_NOTIONAL = 56_000.0     # "one MNQ about $56,000" (HOW_TO_USE.md)
C = math.sqrt(2 / math.pi)  # mean of |Z|

DOC = {
    "B": {"label": "In and out only, size 1", "trades": 1340, "cagr": 0.10, "maxdd": 0.13, "win": 0.59},
    "A": {"label": "Stay long + day trade", "trades": 1586, "cagr": 0.27, "maxdd": 0.28, "win": 0.56},
}


def maxdd(logret):
    eq = np.cumsum(logret, axis=1)
    peak = np.maximum.accumulate(np.maximum(eq, 0.0), axis=1)
    return 1 - np.exp((eq - peak).min(axis=1))


def draws_B(z, w, sw, sl):
    return np.where(w, sw * np.abs(z), -sl * np.abs(z))


def calibrate_B(paths=2000):
    d = DOC["B"]; n = d["trades"]
    rng = np.random.default_rng(SEED)
    z = rng.standard_normal((paths, n)); w = rng.random((paths, n)) < d["win"]
    target_log = YEARS * math.log(1 + d["cagr"]) / n

    def solve_sw(sl):  # win scale that gives the documented compounded return, for a given loss scale
        lo, hi = 0.0, 0.2
        for _ in range(24):
            mid = (lo + hi) / 2
            if np.log1p(draws_B(z, w, mid, sl)).mean() < target_log: lo = mid
            else: hi = mid
        return (lo + hi) / 2

    lo, hi = 1e-4, 0.05
    for _ in range(16):
        sl = (lo + hi) / 2
        sw = solve_sw(sl)
        if np.median(maxdd(np.log1p(draws_B(z, w, sw, sl)))) < d["maxdd"]: lo = sl
        else: hi = sl
    sl = (lo + hi) / 2; sw = solve_sw(sl)
    x = draws_B(z, w, sw, sl); dd = maxdd(np.log1p(x))
    return {"variant": "B", "win": d["win"], "sw": sw, "sl": sl, "avg_win_pct": 100 * sw * C, "avg_loss_pct": 100 * sl * C,
            "payoff_ratio": sw / sl, "mean_trade_pct": 100 * float(x.mean()), "sd_trade_pct": 100 * float(x.std()),
            "edge_in_avg_losses": float(x.mean()) / (sl * C), "trades_per_day": d["trades"] / (YEARS * 252),
            "check_cagr": float(np.exp(np.log1p(x).sum(axis=1).mean() / YEARS) - 1),
            "check_maxdd_median": float(np.median(dd)), "maxdd_p10": float(np.quantile(dd, 0.1)), "maxdd_p90": float(np.quantile(dd, 0.9))}


def calibrate_A(paths=1000):
    d = DOC["A"]; n = int(YEARS * 252)
    rng = np.random.default_rng(SEED + 1)
    t = rng.standard_t(4, size=(paths, n)) / math.sqrt(2.0)   # unit variance
    target_log = math.log(1 + d["cagr"]) / 252

    def solve_mu(s):
        lo, hi = 0.0, 0.01
        for _ in range(24):
            mid = (lo + hi) / 2
            if np.log1p(np.maximum(mid + s * t, -0.5)).mean() < target_log: lo = mid
            else: hi = mid
        return (lo + hi) / 2

    lo, hi = 1e-4, 0.05
    for _ in range(16):
        s = (lo + hi) / 2; mu = solve_mu(s)
        if np.median(maxdd(np.log1p(np.maximum(mu + s * t, -0.5)))) < d["maxdd"]: lo = s
        else: hi = s
    s = (lo + hi) / 2; mu = solve_mu(s)
    x = np.maximum(mu + s * t, -0.5); dd = maxdd(np.log1p(x))
    return {"variant": "A", "mu": mu, "s": s, "mean_day_pct": 100 * float(x.mean()), "sd_day_pct": 100 * float(x.std()),
            "win_days": float((x > 0).mean()), "check_cagr": float(np.exp(np.log1p(x).sum(axis=1).mean() / YEARS) - 1),
            "check_maxdd_median": float(np.median(dd)), "ann_vol_pct": 100 * float(x.std()) * math.sqrt(252)}


def sampler_B(cal, contracts, edge_scale=1.0):
    """dollar result of one trade with `contracts` MNQ. edge_scale 0.5 halves the average trade, same spread."""
    mean = cal["mean_trade_pct"] / 100
    shift = (edge_scale - 1.0) * mean
    k = MNQ_NOTIONAL * contracts
    def f(rng, n):
        z = np.abs(rng.standard_normal(n)); w = rng.random(n) < cal["win"]
        return (np.where(w, cal["sw"] * z, -cal["sl"] * z) + shift) * k
    return f


def sampler_A(cal, contracts, edge_scale=1.0):
    k = MNQ_NOTIONAL * contracts
    def f(rng, n):
        return np.maximum(cal["mu"] * edge_scale + cal["s"] * rng.standard_t(4, size=n) / math.sqrt(2.0), -0.5) * k
    return f


def load():
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out", "nq_calibration.json")
    if not os.path.exists(p):
        main()
    return json.load(open(p))


def main():
    os.makedirs("out", exist_ok=True)
    cal = {"B": calibrate_B(), "A": calibrate_A(), "doc": DOC, "mnq_notional": MNQ_NOTIONAL}
    json.dump(cal, open("out/nq_calibration.json", "w"), indent=1)
    b, a = cal["B"], cal["A"]
    md = ["| Quantity | Variant B: in and out only (per trade) | Variant A: stay long + day trade (per day) |", "|---|---|---|",
          f"| Documented: return per year / worst drop | +10% / 13% | +27% / 28% |",
          f"| Fitted model reproduces: return per year / median worst drop | {100*b['check_cagr']:.1f}% / {100*b['check_maxdd_median']:.1f}% | {100*a['check_cagr']:.1f}% / {100*a['check_maxdd_median']:.1f}% |",
          f"| Share of winning steps | {100*b['win']:.0f}% (documented) | {100*a['win_days']:.0f}% of days (model output, not documented) |",
          f"| Average step, % of exposure | {b['mean_trade_pct']:+.3f}% | {a['mean_day_pct']:+.3f}% |",
          f"| Spread (standard deviation) of a step | {b['sd_trade_pct']:.2f}% | {a['sd_day_pct']:.2f}% |",
          f"| Average win / average loss | {b['avg_win_pct']:.2f}% / {b['avg_loss_pct']:.2f}% (ratio {b['payoff_ratio']:.2f}) | n/a |",
          f"| Average trade in units of the average loss | {b['edge_in_avg_losses']:+.2f} | n/a |",
          f"| Steps per trading day | {b['trades_per_day']:.3f} | 1 |",
          f"| Per 1 MNQ ($56,000): average step / spread | ${b['mean_trade_pct']*560:+.0f} / ${b['sd_trade_pct']*560:.0f} | ${a['mean_day_pct']*560:+.0f} / ${a['sd_day_pct']*560:.0f} |",
          f"| Worst drop in the model, 10th to 90th percentile | {100*b['maxdd_p10']:.0f}% to {100*b['maxdd_p90']:.0f}% | n/a |"]
    open("out/nq_calibration.md", "w").write("\n".join(md) + "\n")
    print("\n".join(md))


if __name__ == "__main__":
    main()
