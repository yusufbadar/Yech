"""python3 run_locked.py <from yyyymmdd> <to yyyymmdd>

Runs exactly the frozen rules in results/final_rules.json on the given dates, with no choices left to make:
model rules are refitted once a year on everything from 1994 up to 10 trading days before each test year (as in PLAN.md),
tree rules are applied as frozen. For the locked years the coordinator fetches the full history and sets YQ_SET=lock.
"""
import json
import os
import sys
import numpy as np
import yqpy as Q
import features as F
import ml
import pipeline as PL

frm, to = int(sys.argv[1]), int(sys.argv[2])
rules = json.load(open(os.path.join(PL.RES, "final_rules.json")))["rules"]
C = Q.cal()
print("data mode: %s, bars %d..%d; scoring %d..%d" % (Q.SET, C[0], C[-1], frm, to))
print("all figures after costs; alpha is against the same panel held equally unless the row says otherwise")
if frm > C[-1]:
    sys.exit("no bars in that range: fetch the full history and set YQ_SET=lock")
years = range(frm // 10000 - 1, min(to, int(C[-1])) // 10000 + 1)   # one year earlier, so positions carried into the first days exist
pans, rws = {}, {}


def line(name, e):
    print("  %-34s %7.2f%%/yr  vol %5.2f  Sharpe %5.2f  worst drop %6.1f%%  invested %3.0f%% of days  alpha %6.2f%%/yr (t %5.2f)" % (
        name, e["cagr"], e["vol"], e["sharpe"], e["maxdd"], e.get("invested_days", 1) * 100, e["alpha_yr"], e["alpha_t"]))


for r in rules:
    p = r["panel"]
    if p not in pans:
        pans[p] = F.build_panel(F.panel_symbols(p)); rws[p] = ml.make_rows(pans[p])
    pan, rows = pans[p], rws[p]
    print("\n%s  [%s panel, %d markets]" % (r["name"], p, len(pan["P"])))
    bt = ml.bench_table(pan, frm, to)
    for k, nm in (("H", "panel held equally"), ("W2", "washout rule on the panel"), ("W1", "washout rule on SPY (alpha vs SPY)"), ("SPY", "SPY held")):
        line(nm, dict(bt[k], invested_days=bt[k]["exposure"]))
    h = r["h"]
    if r["type"] == "model":
        preds, _ = ml.walk_forward(pan, rows, {h: [r["setting"]]}, years)
        S, sel = ml.picks(preds[(r["setting"], h)])
    else:
        S, sel = PL.tree_picks(pan, rows, r["tree"], frm // 10000)
    e = ml.evaluate_S(pan, S, sel, h, frm, to, detail=True)
    line("RULE after costs", e)
    line("RULE at double costs", ml.evaluate_S(pan, S, sel, h, frm, to, cost_mult=2.0))
    line("RULE one bar late", ml.evaluate_S(pan, S, sel, h, frm, to, late=1))
    print("  alpha with the washout rule also in the regression: %.2f%%/yr (t %.2f); at the panel's volatility the rule makes %.2f%%/yr;"
          " held positions beat their own normal by %.2f bp a day (t %.2f, %d days)" % (e["alpha_yr_given_washout"], e["alpha_t_given_washout"],
          e["at_hold_vol"], e["miner_style"]["bp"], e["miner_style"]["t"], e["miner_style"]["days"]))
    print("  year by year, rule / panel held (%):", "  ".join("%d: %s / %s" % (y, v[0], v[1]) for y, v in e["by_year"].items()))
