"""Write results/tables.md (the tables quoted in RESULTS.md) from results/backtests.csv.

    python analyze.py && python make_tables.py
"""
from pathlib import Path

import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
d = pd.read_csv(HERE / "results" / "backtests.csv").fillna({"env": ""})
d["base"] = d["id"].str.replace("^H_", "", regex=True)
d["kind"] = d["base"].str.split("_").str[0]
NAME = {"TrendSma": "a trend", "DipTrade": "b dip", "TrendOrDip": "c trend or dip", "Washout": "d washout",
        "SampleStrategy": "e1 SampleStrategy (1h)", "GeneratedMinimal": "e2 GeneratedMinimal (1h)", "HoldAll": "hold"}
PER = {"D": "DISCOVER", "C": "CONFIRM"}
FEE = {"f10": "0.1%", "f50": "0.5%"}
out = []


def f(x, nd=1, plus=False):
    if x is None or (isinstance(x, float) and np.isnan(x)):
        return ""
    return f"{x:+.{nd}f}" if plus else f"{x:.{nd}f}"


def table(title, header, rows, note=""):
    out.append(f"\n### {title}\n")
    if note:
        out.append(note + "\n")
    out.append("| " + " | ".join(header) + " |")
    out.append("|" + "|".join(["---"] * len(header)) + "|")
    for r in rows:
        out.append("| " + " | ".join(str(c) for c in r) + " |")


def main_rows(x):
    rows = []
    for _, r in x.iterrows():
        rows.append([NAME.get(r.strategy, r.strategy), PER[r.period], FEE[r.fee], f"{r.first_day} to {r.last_day}", int(r.trades),
                     f(r.cagr_common_pct, 1, True), f(r.hold_cagr_pct, 1, True), f(r.sharpe, 2), f(r.hold_sharpe, 2),
                     f(r.maxdd_pct, 0), f(r.hold_maxdd_pct, 0), f(r.invested_pct, 0), f(r.alpha_pct_yr, 1, True), f(r.alpha_t, 2, True)])
    return rows


# ---- T0 scoreboard (set H for a-d)
def pick(data, base):
    x = d[(d.data == data) & (d.base == base)]
    return x.iloc[0] if len(x) else None


sb = []
for s in ["TrendSma", "DipTrade", "TrendOrDip", "Washout"]:
    k = NAME[s][0]
    D10, C10, D50, C50 = (pick("H", f"main_{k}_{p}_{fk}") for p, fk in [("D", "f10"), ("C", "f10"), ("D", "f50"), ("C", "f50")])
    sl = d[(d.data == "H") & (d.strategy == s) & (d.kind == "luck")]
    nb = d[(d.data == "H") & (d.strategy == s) & d.kind.isin(["nb", "late"])]
    sb.append([NAME[s], f(D10.alpha_t, 2, True), f(C10.alpha_t, 2, True),
               f"{int((sl.alpha_t >= D10.alpha_t).sum())} of 5 slid runs at or above the real t; {int((sl.alpha_t.abs() >= 3).sum())} reach 3",
               f"alpha {f(D10.alpha_pct_yr, 1, True)}% / {f(C10.alpha_pct_yr, 1, True)}% a year at 0.1%; {f(D50.alpha_pct_yr, 1, True)}% / {f(C50.alpha_pct_yr, 1, True)}% at 0.5%",
               "FAIL"])
for s, k in [("SampleStrategy", "e1"), ("GeneratedMinimal", "e2")]:
    D10, C10, D50, C50 = (pick("H", f"main_{k}_{p}_{fk}") for p, fk in [("D", "f10"), ("C", "f10"), ("D", "f50"), ("C", "f50")])
    sb.append([NAME[s] + ", as shipped", f(D10.alpha_t, 2, True), f(C10.alpha_t, 2, True), "not run (nothing to protect)",
               f"loses {f(-D10.cagr_pct, 0)}% / {f(-C10.cagr_pct, 0)}% a year at 0.1%; {f(-D50.cagr_pct, 0)}% / {f(-C50.cagr_pct, 0)}% at 0.5%", "FAIL"])
hyS = d[(d.kind == "hyper") & d.strategy.str.startswith("DipTradeS") & (d.period == "D")]
for n, lab in [("H1", "b dip, hyperopt-tuned entry (300 trials)"), ("H2", "b dip, hyperopt-tuned entry + stop + profit table (300 trials)")]:
    D10, C10, D50, C50 = (pick("H", f"hyper_{n}_{p}_{fk}") for p, fk in [("D", "f10"), ("C", "f10"), ("D", "f50"), ("C", "f50")])
    sb.append([lab, f(D10.alpha_t, 2, True), f(C10.alpha_t, 2, True),
               f"{int((hyS.alpha_t >= D10.alpha_t).sum())} of 5 tunings of meaningless slid signals had a higher discovery t; {int((hyS.sharpe >= D10.sharpe).sum())} of 5 a higher Sharpe",
               f"total return {f(D10.total_pct, 0, True)}% in discovery, {f(C10.total_pct, 0, True)}% in confirmation at 0.1%; {f(D50.total_pct, 0, True)}% / {f(C50.total_pct, 0, True)}% at 0.5%", "FAIL"])
table("T0. Scoreboard (t = t-value of alpha against holding the same pairs; judged data set H; D / C = discovery / confirmation)",
      ["Idea", "Discovery t", "Confirmation t", "Luck check", "After costs (D / C)", "Verdict"], sb)

HEAD = ["Rule", "Period", "Fee per side", "Days tested", "Trades", "Rule % a year", "Hold % a year", "Rule Sharpe", "Hold Sharpe",
        "Rule worst drop %", "Hold worst drop %", "Money invested %", "Alpha % a year", "Alpha t"]
order = ["TrendSma", "DipTrade", "TrendOrDip", "Washout", "SampleStrategy", "GeneratedMinimal"]
m = d[(d.kind == "main") & (d.strategy != "HoldAll")].copy()
m["o"] = m.strategy.map({s: i for i, s in enumerate(order)})
m["po"] = m.period.map({"D": 0, "C": 1})
mh = m[(m.data == "H")].sort_values(["o", "po", "fee"])
table("T1. Every main backtest against holding the same pairs (judged data: set H, cleaned; e1 and e2 on hourly candles)", HEAD, main_rows(mh),
      "\"Hold\" is freqtrade's own backtest of `HoldAll` over the same days and fee. Alpha is what the rule earned beyond its "
      "share of the hold return; t is its t-value (one observation per day, Newey-West).")
mn = m[(m.data == "N")].sort_values(["o", "po", "fee"])
table("T2. The same daily rules on OKX's own daily candles (set N: ten of the twelve pairs only exist from 2020)", HEAD, main_rows(mn))

# hold rows themselves
h = d[(d.kind == "main") & (d.strategy == "HoldAll")].sort_values(["data", "tf", "env", "period", "fee"])
table("T3. The benchmark itself: `HoldAll` as backtested by freqtrade",
      ["Data", "Candles", "Warm-up", "Period", "Fee", "Days", "Final balance from 1,000", "% a year", "Volatility %", "Sharpe", "Worst drop %", "Money invested %"],
      [[r.data, r.tf, ("30" if "STARTUP=30" in r.env else "200"), PER[r.period], FEE[r.fee], f"{r.first_day} to {r.last_day}", f(r.ft_final, 0),
        f(r.cagr_pct, 1, True), f(r.vol_pct, 0), f(r.sharpe, 2), f(r.maxdd_pct, 0), f(r.invested_pct, 0)] for _, r in h.iterrows()
       if not (r.tf == "1h" and r.data == "N" and False)])

# neighbours, late, luck (set H and N)
for data, label in [("H", "set H"), ("N", "set N")]:
    rows = []
    for s in order[:4]:
        x = d[(d.data == data) & (d.strategy == s) & (d.fee == "f10") & d.kind.isin(["main", "nb", "late"])]
        for env in sorted(x.env.unique(), key=lambda e: (e != "", "LATE" in e, e)):
            y = x[x.env == env].set_index("period")
            if not {"D", "C"} <= set(y.index):
                continue
            lab = "as planned" if env == "" else ("one bar late" if "LATE" in env else env.replace("FTLAB_", "").lower())
            rows.append([NAME[s], lab, int(y.loc["D", "trades"]), f(y.loc["D", "alpha_pct_yr"], 1, True), f(y.loc["D", "alpha_t"], 2, True),
                         int(y.loc["C", "trades"]), f(y.loc["C", "alpha_pct_yr"], 1, True), f(y.loc["C", "alpha_t"], 2, True)])
    table(f"T{4 if data == 'H' else 5}. Neighbours and one bar late, fee 0.1%, {label}",
          ["Rule", "Setting", "Trades D", "Alpha % a year D", "t D", "Trades C", "Alpha % a year C", "t C"], rows)

rows = []
for data in ["H", "N"]:
    for s in order[:4]:
        real = d[(d.data == data) & (d.strategy == s) & (d.base == f"main_{NAME[s][0]}_D_f10")]
        sl = d[(d.data == data) & (d.strategy == s) & (d.kind == "luck")].copy()
        sl["n"] = sl.env.str.extract(r"SLIDE=(\d+)").astype(int)
        sl = sl.sort_values("n")
        rt = real.alpha_t.iloc[0]
        rows.append([data, NAME[s], f(rt, 2, True), ", ".join(f(v, 2, True) for v in sl.alpha_t), int((sl.alpha_t >= rt).sum()),
                     int((sl.alpha_t.abs() >= 3).sum())])
table("T6. Luck check, DISCOVER, fee 0.1%: the real rule next to the same rule with its signals slid by 97, 193, 293, 397, 499 days",
      ["Data", "Rule", "Real alpha t", "Slid alpha t (five runs)", "Slid runs at or above real", "Slid runs with |t| of 3 or more"], rows)

# event study
e = d[d.strategy.isin(["DipTrade", "Washout"]) & (d.kind == "main") & (d.fee == "f10")].sort_values(["data", "strategy", "period"])
table("T7. Entry-day study for (b) and (d), before fees: trade return minus the same pair's average return over the same number of days",
      ["Data", "Rule", "Period", "Entry days", "Trades", "Avg days held", "Trade return %", "Normal return %", "Excess %", "t"],
      [[r.data, NAME[r.strategy], PER[r.period], int(r.ev_days), int(r.ev_trades), f(r.ev_avg_hold, 1), f(r.ev_ret_pct, 2, True),
        f(r.ev_normal_pct, 2, True), f(r.ev_excess_pct, 2, True), f(r.ev_t, 2, True)] for _, r in e.iterrows()])

# long history
lg = d[(d.kind == "long") & (d.strategy != "HoldAll")].sort_values(["strategy", "period"], ascending=[True, False])
lg["o"] = lg.strategy.map({s: i for i, s in enumerate(order)})
lg = lg.sort_values(["o", "period"], ascending=[True, False])
table("T8. Longer history cross-check: Bitfinex BTC/USD and LTC/USD, fee 0.1% (secondary; Bitfinex is not on freqtrade's Supported list)",
      HEAD, main_rows(lg))

# hyperopt
hy = d[d.kind == "hyper"].copy()
rows = []
base = d[(d.data == "H") & (d.strategy == "DipTrade") & (d.kind == "main")]
for lab, sel in [("untuned (range 0.20, RSI 2 < 20)", base), ("H1 tuned entry", hy[hy.strategy == "DipTradeH1"]),
                 ("H2 tuned entry + stop + profit table", hy[hy.strategy == "DipTradeH2"])] + \
                [(f"slid {n} days, tuned entry (meaningless)", hy[hy.strategy == f"DipTradeS{n}"]) for n in (97, 193, 293, 397, 499)]:
    for fee in ["f10", "f50"]:
        y = sel[sel.fee == fee].set_index("period")
        if not {"D", "C"} <= set(y.index):
            continue
        rows.append([lab, FEE[fee], int(y.loc["D", "trades"]), f(y.loc["D", "total_pct"], 1, True), f(y.loc["D", "sharpe"], 2), f(y.loc["D", "alpha_t"], 2, True),
                     int(y.loc["C", "trades"]), f(y.loc["C", "total_pct"], 1, True), f(y.loc["C", "sharpe"], 2), f(y.loc["C", "alpha_t"], 2, True)])
table("T9. Hyperopt honesty test on rule (b): tuned on DISCOVER, then run once on CONFIRM (set H)",
      ["Settings", "Fee", "Trades D", "Total return % D", "Sharpe D", "Alpha t D", "Trades C", "Total return % C", "Sharpe C", "Alpha t C"], rows)

# reconciliation summary
ok = d.dropna(subset=["ft_wallet_sharpe"])
ok = ok[ok.tf == "1d"]
dsh = (ok.sharpe - ok.ft_wallet_sharpe).abs()
ddd = (ok.maxdd_pct.abs() - ok.ft_wallet_maxdd_pct).abs()
hc = d[(d.base == "main_hold_C_f10") & (d.data == "H")].iloc[0]
rec = [f"\n### T10. Check of freqtrade's arithmetic\n",
       f"- Backtests analysed: {len(d)}. Final balance rebuilt from the exported trade list equals freqtrade's own final balance "
       f"(to 0.01) in {int(d.recon_ok.sum())} of {len(d)}.",
       f"- My daily Sharpe against freqtrade's own \"Sharpe (daily wallet balance)\", {len(ok)} daily-candle backtests: median difference "
       f"{dsh.median():.3f}, largest {dsh.max():.3f}. Worst drop against freqtrade's wallet-based drawdown: median difference "
       f"{ddd.median():.2f} points, largest {ddd.max():.2f} points.",
       f"- Freqtrade's headline figures are computed from CLOSED trades and miss what happens while a trade is open. Example, "
       f"`HoldAll`, CONFIRM, 0.1%: headline max drawdown {hc.ft_maxdd_pct:.1f}%, wallet-based drawdown {hc.ft_wallet_maxdd_pct:.1f}%; "
       f"headline Sharpe {hc.ft_sharpe:.2f}, wallet-based Sharpe {hc.ft_wallet_sharpe:.2f}."]
g = d.assign(gap=d.ft_wallet_maxdd_pct - d.ft_wallet_maxdd_account_pct).sort_values("gap", ascending=False).iloc[0]
w = ok.loc[dsh.idxmax()]
rec += [f"- The largest Sharpe difference is `{w.id}` (mine {w.sharpe:.2f}, freqtrade {w.ft_wallet_sharpe:.2f}): cause not tracked down; that run's "
        f"tuned profit table sells inside the day, which a once-a-day valuation dates differently. Both figures are given in RESULTS.md.",
        f"- In the exported file, `wallet_stats.max_drawdown_account` is the drop that was largest in money, and "
        f"`max_relative_drawdown` the drop that was largest in percent. They differ in {int((d.ft_wallet_maxdd_pct - d.ft_wallet_maxdd_account_pct > 1).sum())} "
        f"of {len(d)} backtests by more than one point; largest gap `{g.id}`: {g.ft_wallet_maxdd_account_pct:.1f}% against {g.ft_wallet_maxdd_pct:.1f}%."]
out.extend(rec)
(HERE / "results" / "tables.md").write_text("# Tables (made by make_tables.py from results/backtests.csv)\n" + "\n".join(out) + "\n")
print("\n".join(out))
