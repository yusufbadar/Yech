"""validate.py: the simulator must reproduce four known answers before any firm table is made (see PLAN.md)."""
import math, sys
import numpy as np
from propsim import Binary, run_phase, static_no_edge, static_with_edge, trailing_no_edge

SEED, N = 20261231, 200_000
rng = np.random.default_rng(SEED)
rows, ok_all = [], True

def check(name, got, want, tol, note=""):
    global ok_all
    ok = abs(got - want) <= tol
    ok_all &= ok
    rows.append(f"| {name} | {got:.4f} | {want:.4f} | {tol:.4f} | {'PASS' if ok else 'FAIL'} | {note} |")

# V1 static limit, no edge
for T, L, r in [(3000, 2000, 0.10), (3000, 2000, 0.25), (3000, 2500, 0.20), (6000, 2000, 0.50)]:
    ev = run_phase({"target": T, "max_loss": L, "dd": "static", "min_days": 1}, Binary(0.0, 1.0), N, rng, "eval", r=r, tpd=2)
    P = ev["passed"].mean(); want = static_no_edge(T, L)
    check(f"V1 static, no edge, T={T} L={L} r={r}", P, want, 3 * math.sqrt(want * (1 - want) / N), "L/(T+L)")

# V2 static limit, with edge (risk divides T and L exactly so the formula is exact)
for e, r in [(0.05, 0.10), (0.10, 0.25), (0.20, 0.50), (-0.05, 0.10)]:
    T, L = 3000, 2000
    ev = run_phase({"target": T, "max_loss": L, "dd": "static", "min_days": 1}, Binary(e, 1.0), N, rng, "eval", r=r, tpd=2)
    P = ev["passed"].mean(); want = static_with_edge(T, L, r * L, (1 + e) / 2)
    check(f"V2 static, edge {e:+.2f}, r={r}", P, want, 3 * math.sqrt(want * (1 - want) / N), "gambler's ruin")

# V3 trailing limit, no edge, small steps: continuous formula
for T, L, lock, dd in [(3000, 2000, None, "intraday"), (3000, 2000, 0, "intraday"), (1500, 2000, None, "intraday")]:
    ev = run_phase({"target": T, "max_loss": L, "dd": dd, "lock": lock, "min_days": 1, "max_days": 20000},
                   Binary(0.0, 1.0), 50_000, rng, "eval", r=0.02, tpd=10)
    check(f"V3 intraday trailing, no edge, T={T} L={L} lock={lock} r=0.02", ev["passed"].mean(), trailing_no_edge(T, L, lock), 0.01,
          "exp(-T/L), or exp(-1) x L/T with a lock at the start")

# V4 funded phase, no edge: nothing is created or destroyed on average
for dd, lock, keep in [("static", None, 1.0), ("eod", 0, 1.0), ("intraday", 0, 0.0), ("eod", 0, 0.0)]:
    ph = {"max_loss": 2000, "dd": dd, "lock": lock,
          "payout": {"split": 1.0, "min_days": 5, "min": 500, "cap": 2000}}
    fu = run_phase(ph, Binary(0.0, 1.0), N, rng, "funded", r=0.2, tpd=2, horizon=252, keep_cushion=keep)
    x = fu["gross"] + fu["final_eq"]
    check(f"V4 funded, no edge, {dd}, keep={keep}: mean(withdrawn + final balance - start)", x.mean(), 0.0,
          3 * x.std() / math.sqrt(N), "dollars; must be 0")

# V5 the two payout features added on 2027-01-01 (identities, not statistics)
base = {"max_loss": 2000, "dd": "eod", "lock": 0}
po = {"min_days": 5, "min": 500, "cap": 2000}
def fund(extra, seed):
    return run_phase(dict(base, payout=dict(po, **extra)), Binary(0.0, 1.0), 50_000, np.random.default_rng(seed),
                     "funded", r=0.2, tpd=2, horizon=252, keep_cushion=0.0)
f1 = fund({"split_by_profit": [[None, 0.8]]}, 7)
check("V5 profit-band split with one band of 80%: largest gap between paid and 0.8 x withdrawn",
      float(np.abs(f1["paid"] - 0.8 * f1["gross"]).max()), 0.0, 1e-6, "dollars; must be 0")
f2 = fund({"split_by_profit": [[4000, 0.5], [None, 0.8]]}, 7)
share = f2["paid"].sum() / f2["gross"].sum()
check("V5 profit-band split 50% up to $4,000 then 80%: overall share paid lies between the two rates",
      float(share), 0.65, 0.15, "between 0.50 and 0.80")
f3, f4 = fund({}, 11), fund({"deadline_days": 20, "deadline_balance": -1e9}, 11)
check("V5 funded deadline that is always met changes nothing: gap in total withdrawn",
      float(np.abs(f3["gross"] - f4["gross"]).max()), 0.0, 1e-6, "dollars; must be 0")
f5 = fund({"deadline_days": 5, "deadline_balance": 1e9}, 11)
check("V5 funded deadline that cannot be met: longest account life in days", float(f5["life"].max()), 5.0, 1e-9,
      "must be 5")

out = ["| Check | Simulated | Known answer | Allowed gap | Result | Formula |", "|---|---|---|---|---|---|"] + rows
print("\n".join(out))
import os
os.makedirs("out", exist_ok=True)
open("out/validation.md", "w").write("\n".join(out) + "\n")
sys.exit(0 if ok_all else 1)
