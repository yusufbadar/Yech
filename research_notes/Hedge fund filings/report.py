"""Step 6: turn out/scoreboard*.json and out/coverage*.json into plain tables (out/scoreboard*.md, out/coverage*.md)."""
import json
import os
import sys

from common import OUT

tag = sys.argv[1] if len(sys.argv) > 1 else ""
p = os.path.join(OUT, f"scoreboard{tag}.json")
if not os.path.exists(p):
    print("NOT RUN: no scoreboard to report (the rule tests did not run).")
    sys.exit(0)
J = json.load(open(p))
pc = lambda x, n=2: "n/a" if x is None or x != x else f"{100 * x:.{n}f}%"
nm = lambda x: "n/a" if x is None or x != x else f"{x:.2f}"
L = [f"# Copy-the-funds scoreboard{' ' + tag if tag else ''}", "",
     f"Tests: {J['tests']}. Securities needed: {J['securities_needed']}, priced: {J['securities_priced']}. Unpriced, by reason: {J['unpriced_reasons']}.",
     "Excess = rule minus the equal-weight basket of the 500 largest 13F-held lines, per quarter, after 0.05% cost per side. n/a = coverage rule not met.", "",
     "| Test | Coverage disc / conf (mean) | Reportable quarters disc / conf | Discovery excess (t) | Confirmation excess (t) | All: return/yr, excess/q (t), t vs SPY | Double cost | One bar late | Missing lose 50%/yr | Missing lose 50%/quarter | Slid-in-time t (5 runs) | Random-basket percentile | Peeks | Verdict |",
     "|---|---|---|---|---|---|---|---|---|---|---|---|---|---|"]
for r in J["board"]:
    S = r["summary"]
    d, c, a = S["discovery"], S["confirmation"], S["all"]
    e = lambda o: f"{pc(o.get('excess_q'))} ({nm(o.get('t'))})" if o.get("measurable") else "n/a"
    sens = r.get("sens", {})
    L.append(f"| {r['test']} | {pc(d['mean_cov'], 0)} / {pc(c['mean_cov'], 0)} | {d['reportable']}/{d['quarters']} / {c['reportable']}/{c['quarters']} | {e(d)} | {e(c)} | "
             + (f"{pc(a.get('ret_yr'), 1)}, {pc(a.get('excess_q'))} ({nm(a.get('t'))}), {nm(a.get('t_spy'))}" if a.get("measurable") else "n/a")
             + f" | {pc(sens.get('double_cost'))} | {pc(sens.get('one_bar_late'))} | {pc(sens.get('missing_lose_50pct_a_year'))} | {pc(r.get('missing_lose_50pct_each_quarter'))} | "
             + (" ".join(nm(t) for t in r.get("shift_t", [])) or "") + f" | {pc(r.get('random_pct'), 0) if 'random_pct' in r else ''} | {r.get('peeks', '')} | {r.get('verdict', 'neighbour setting' if not r.get('main') else '')} |")
open(os.path.join(OUT, f"scoreboard{tag}.md"), "w").write("\n".join(L) + "\n")
C = json.load(open(os.path.join(OUT, f"coverage{tag}.json")))
main = [k for k in C if "list AB" in k and any(m in k for m in ("[10]", "[0.01]", "[20]", "[1]"))] + [k for k in C if "Renaissance" in k or k.startswith("RT4")] + ["EW500"]
n = max(len(v) for v in C.values())
T = ["# Share of each portfolio that could be priced, by quarter (weight priced; number of names in brackets)", "", "| Trade date | " + " | ".join(main) + " |", "|---|" + "---|" * len(main)]
for i in range(n):
    cells = [C[k][i] if i < len(C[k]) else None for k in main]
    date = next((x[0] for x in cells if x), None)
    if date:
        T.append(f"| {date} | " + " | ".join(f"{100 * x[2]:.0f}% ({x[1]})" if x else "-" for x in cells) + " |")
open(os.path.join(OUT, f"coverage{tag}.md"), "w").write("\n".join(T) + "\n")
print("\n".join(L[:8]))
