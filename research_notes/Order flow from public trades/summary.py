"""Print the headline numbers quoted in RESULTS.md from the result files.  python3 summary.py"""
import json
import os

import numpy as np
import pandas as pd

import config as C

g = pd.read_csv(os.path.join(C.RESULTS, "full_grid.csv"))
lk = json.load(open(os.path.join(C.RESULTS, "luck.json")))
dq = pd.read_csv(os.path.join(C.RESULTS, "data_quality.csv"))
b = g[g.base]
print("tests:", len(g), "base:", len(b), "neighbours:", len(g) - len(b))
print("DISCOVER |t|>=4: all tests", int((g.t.abs() >= 4).sum()), "| base", int((b.t.abs() >= 4).sum()),
      "| slid runs", sorted(lk["slid_counts"].values()))
print("base |t|>=4 by horizon:", b[b.t.abs() >= 4].groupby("h").size().to_dict())
print("base |t|>=4 with folklore sign (+):", int(((b.t >= 4)).sum()), " against folklore (-):", int((b.t <= -4).sum()))
print("of those, CONFIRM same sign and |t|>=2:", int(((b.t.abs() >= 4) & (np.sign(b.gross) == np.sign(b.gross_conf)) & (b.t_conf.abs() >= 2)).sum()))
print("verdicts:", b.verdict.str.replace(r" \(.*", "", regex=True).value_counts().to_dict())
real = b[b.verdict.str.startswith("REAL")]
print(real[["signal", "bar", "h", "n", "gross", "t", "n_conf", "gross_conf", "t_conf", "be_side"]].to_string(index=False))
print("largest break-even per side among REAL: %.4f%%" % (100 * real.be_side.max()))
for h in (60, 240):
    x = b[b.h == h]
    i = x.t.abs().idxmax()
    print(f"horizon {h}m: largest base |t| DISCOVER {x.t.abs().max():.2f} ({x.loc[i, 'signal']} {x.loc[i, 'bar']}m), "
          f"largest CONFIRM |t| {x.t_conf.abs().max():.2f}, base tests {len(x)}")
i = b.gross_conf.abs().idxmax()
print("largest CONFIRM |gross| among base tests with >=1000 events:")
x = b[b.n_conf >= 1000]
print(x.loc[x.gross_conf.abs().nlargest(3).index, ["signal", "bar", "h", "gross", "t", "gross_conf", "t_conf", "verdict"]].to_string(index=False))
print("half spread (median hourly):", {k: f"{100 * v:.5f}%" for k, v in lk["half_spread"].items()})
ok = dq[dq.status == "ok"]
print("month files:", len(ok), "| trades (millions):", round(ok.trades_M.sum(), 1), "| minutes:", int(ok.minutes.sum()),
      "| minutes with no trade or id break:", int(ok.no_trade_or_idgap.sum()), "| dropped with margin:", int(ok.dropped_with_margin.sum()),
      f"({100 * ok.dropped_with_margin.sum() / ok.minutes.sum():.2f}%)", "| builder peek mismatches:", int(ok.builder_peek_mismatches.sum()))
print(open(os.path.join(C.RESULTS, "leak_log.txt")).read().strip())
print(pd.read_csv(os.path.join(C.RESULTS, "same_bar_peek.csv"), index_col=0).mul(100).round(3).to_string())
# smallest effect each base test could have shown at t = 4 (4 standard errors), DISCOVER, by horizon
b2 = b[b.t.notna() & (b.t != 0)].copy()
b2["mde"] = 4 * (b2.gross / b2.t).abs()
print("smallest detectable effect at t=4 (DISCOVER), % per trade, by horizon: median / largest / tests above cheap cost 0.10%")
for h, x in b2.groupby("h"):
    print(f"  {h}m: {100 * x.mde.median():.3f}% / {100 * x.mde.max():.3f}% ({x.loc[x.mde.idxmax(), 'signal']} {x.loc[x.mde.idxmax(), 'bar']}m) / "
          f"{int((x.mde > 0.001).sum())} of {len(x)}: {sorted(set(x[x.mde > 0.001].signal + ' ' + x[x.mde > 0.001].bar.astype(str) + 'm'))}")
f = pd.read_csv(os.path.join(C.RESULTS, "frozen_open_parts.csv"))
f = f[f.cost.isin(["gross", "cheap", "standard"])]
for c in ["gross_per_trade", "net_per_trade", "ret_per_year", "vol_per_year", "worst_drop", "time_invested", "hold_ret_per_year",
          "hold_vol_per_year", "hold_worst_drop", "alpha_per_year", "win_rate"]:
    f[c] = (100 * f[c]).round(4 if "per_trade" in c else 1)
print(f[["part", "rule", "cost", "trades", "gross_per_trade", "t_gross", "net_per_trade", "win_rate", "ret_per_year", "vol_per_year", "sharpe",
         "worst_drop", "time_invested", "alpha_per_year", "alpha_t", "hold_ret_per_year", "hold_vol_per_year", "hold_sharpe",
         "hold_worst_drop"]].round(2).to_string(index=False))
