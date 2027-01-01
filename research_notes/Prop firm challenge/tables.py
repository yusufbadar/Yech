"""
tables.py: runs every simulation promised in PLAN.md and writes the tables to out/*.md (and out/all_cells.csv).
Usage: python3 tables.py            (set PROPSIM_CACHE=1 to reuse out/cache.pkl between runs)
"""
import csv, json, math, os, sys, time
from cells import Runner, SETS, RULES, ev_spec, fu_spec, combine, HORIZON
from propsim import static_no_edge, trailing_no_edge
import nq_approx

RISKS = [0.05, 0.10, 0.20, 0.33, 0.50, 1.00]
EDGES = [-0.05, 0.0, 0.05, 0.10, 0.20]
KEEPS = [0.0, 0.5, 1.0]
N_MAIN, N_SWEEP = 100_000, 20_000
OUT = "out"
os.makedirs(OUT, exist_ok=True)
R = Runner(os.path.join(OUT, "cache.pkl") if os.environ.get("PROPSIM_CACHE") else None)
IDS = [s["id"] for s in RULES["sets"]]
TYP = [i for i in IDS if SETS[i].get("typical")]
FIRMS = [i for i in IDS if not SETS[i].get("typical")]


def B(e, streak=False, b=1.0):
    m = {"kind": "bin", "e": e, "b": b}
    if streak:
        m["streak"] = True
    return m


def usd(x):
    if x is None or (isinstance(x, float) and (math.isnan(x) or math.isinf(x))):
        return "n/a"
    return f"-${abs(x):,.0f}" if x < -0.5 else f"${abs(x):,.0f}"


def pct(x, d=1):
    return "n/a" if x is None or (isinstance(x, float) and math.isnan(x)) else f"{100 * x:.{d}f}%"


def num(x, d=1):
    return "n/a" if x is None or (isinstance(x, float) and (math.isnan(x) or math.isinf(x))) else f"{x:.{d}f}"


def write(name, lines):
    open(os.path.join(OUT, name + ".md"), "w").write("\n".join(lines) + "\n")


def table(header, rows):
    return ["| " + " | ".join(header) + " |", "|" + "---|" * len(header)] + ["| " + " | ".join(str(c) for c in r) + " |" for r in rows]


def label(sid):
    return SETS[sid]["label"]


def _first(v):
    return v[0] if isinstance(v, list) else v


def min_days_eval(s):
    """fewest trading days in which the challenge rules allow a pass (minimum-days rule and best-day rule)"""
    e = s["eval"]
    c = e.get("consistency")
    return max(int(e.get("min_days", 1) or 1), math.ceil(1 / c - 1e-9) if c else 1)


def loss_rule(s):
    e = s["eval"]
    kind = {"static": "fixed", "eod": "trails the end-of-day balance", "intraday": "trails intraday, open profit counts"}[e["dd"]]
    t = f"${e['max_loss']:,.0f} {kind}; target ${e['target']:,.0f}"
    if e.get("dll"):
        t += f"; daily limit ${e['dll']:,.0f}" + (" (fails)" if e.get("dll_mode") == "fail" else "")
    if e.get("max_days"):
        t += f"; {e['max_days']} trading days allowed"
    return t


def min_days_funded(s):
    """fewest funded trading days before the first payout can be requested"""
    p = s["funded"]["payout"]
    c = p.get("consistency")
    return max(int(p.get("min_days", 1) or 1), int(_first(p.get("win_days", 0)) or 0), math.ceil(1 / c - 1e-9) if c else 1)


# ---------------------------------------------------------------------------------------------------------
# helpers that fetch cells
# ---------------------------------------------------------------------------------------------------------

def keeps_of(sid):
    """withdrawal cushions tried for this rule set (multiples of the loss limit); a set may add its own"""
    return SETS[sid].get("keeps", KEEPS)


def grid_specs(ids, edges, risks, n, model=B, tpd=2):
    sp = []
    for sid in ids:
        for e in edges:
            for r in risks:
                sp.append(ev_spec(sid, model(e), r, n, tpd))
                for k in keeps_of(sid):
                    sp.append(fu_spec(sid, model(e), r, n, k, tpd))
    return sp


def ev(sid, model, r, n=N_MAIN, tpd=2):
    return R.get(ev_spec(sid, model, r, n, tpd))


def fu(sid, model, r, keep, n=N_MAIN, tpd=2, horizon=HORIZON):
    return R.get(fu_spec(sid, model, r, n, keep, tpd, horizon))


def best_funded(sid, model, r, fees, n=N_MAIN, tpd=2):
    """funded summary under the withdrawal policy (cushion kept) that pays the trader most"""
    best = None
    for k in keeps_of(sid):
        f = fu(sid, model, r, k, n, tpd)
        net = f["pay_mean"] - f["funded_fees"]
        if best is None or net > best[0]:
            best = (net, k, f)
    return best[2], best[1]


def cell(sid, model, r_e, r_f=None, fees=None, n=N_MAIN, tpd=2):
    fees = fees or SETS[sid]["fees"]
    r_f = r_e if r_f is None else r_f
    es = ev(sid, model, r_e, n, tpd)
    if fees is not SETS[sid]["fees"]:
        es = refee(es, fees, SETS[sid]["fees"])
    fs, k = best_funded(sid, model, r_f, fees, n, tpd)
    return es, fs, combine(es, fs, fees), k


def refee(es, fees, base):
    """re-price an eval summary under another fee schedule of the same type (prices only)"""
    es = dict(es)
    if es["P"] <= 0:
        return es
    renew_units = (es["fees_paid"] - es["attempts"]) * es["P"]  # renewals per attempt, in units of the base price
    retry = fees["price"] if fees.get("reset") is None else min(fees["reset"], fees["price"])
    renew = renew_units * fees["price"] if fees.get("type") == "monthly" else 0.0
    es["eval_cost"] = fees["price"] + (es["attempts"] - 1) * retry + renew / es["P"]
    return es


def best_r(sid, model, fees=None, n=N_MAIN, joint=True):
    """risk sizes (challenge, funded) with the highest expected value per attempt"""
    best = None
    for r_e in RISKS:
        for r_f in (RISKS if joint else [r_e]):
            es, fs, m, k = cell(sid, model, r_e, r_f, fees, n)
            if best is None or m["ev_attempt"] > best[0]:
                best = (m["ev_attempt"], r_e, r_f, es, fs, m, k)
    return best


# ---------------------------------------------------------------------------------------------------------
def main():
    t0 = time.time()
    R.run(grid_specs(IDS, EDGES, RISKS, N_MAIN))
    print(f"main grid done {time.time() - t0:.0f}s", flush=True)

    # ---- dump every main-grid cell ----
    with open(os.path.join(OUT, "all_cells.csv"), "w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["set", "edge", "risk", "p_pass", "se", "days_if_pass", "fees_paid_per_pass", "challenge_cost_per_pass",
                    "funded_policy_keep", "payout_12m_mean", "payout_12m_median", "p_any_payout", "alive_1m", "alive_3m",
                    "alive_6m", "alive_12m", "ev_per_funded_account", "ev_per_attempt"])
        for sid in IDS:
            for e in EDGES:
                for r in RISKS:
                    es, fs, m, k = cell(sid, B(e), r)
                    w.writerow([sid, e, r, round(es["P"], 4), round(es["se"], 4), round(es["days_pass"], 1) if es["P"] > 0 else "",
                                round(es["fees_paid"], 2) if es["P"] > 0 else "", round(es["eval_cost"]) if es["P"] > 0 else "", k,
                                round(fs["pay_mean"]), round(fs["pay_median"]), round(fs["p_any_payout"], 4), round(fs["alive_1m"], 4),
                                round(fs["alive_3m"], 4), round(fs["alive_6m"], 4), round(fs["alive_12m"], 4),
                                round(m["ev_pass"]) if es["P"] > 0 else "", round(m["ev_attempt"])])

    # ---- T1: the barrier problem (typical sets, no edge) ----
    T, L = SETS["typ_static"]["eval"]["target"], SETS["typ_static"]["eval"]["max_loss"]
    rows = []
    for r in RISKS:
        rows.append([f"{r:.2f}", pct(ev("typ_static", B(0.0), r)["P"]), pct(static_no_edge(T, L)),
                     pct(ev("typ_eod", B(0.0), r)["P"]), pct(ev("typ_intraday", B(0.0), r)["P"]),
                     pct(trailing_no_edge(T, L, 0)), pct(trailing_no_edge(T, L, None))])
    out = table(["Risk per trade (share of loss limit)", "Static limit: simulated", "Static: formula L/(T+L)",
                 "End-of-day trailing: simulated", "Intraday trailing: simulated",
                 "Trailing, tiny bets: formula exp(-1) x L/T (limit stops at start)",
                 "Trailing that never stops: formula exp(-T/L)"], rows)
    R.run([ev_spec(s, B(0.0), 0.10, N_MAIN, tpd) for s in TYP for tpd in (1, 2, 5)])
    rows = [[tpd] + [pct(ev(s, B(0.0), 0.10, N_MAIN, tpd)["P"]) for s in TYP] for tpd in (1, 2, 5)]
    out += ["", "Same, risk 0.10, by number of trades per day (the end-of-day limit only looks once a day):", ""]
    out += table(["Trades per day"] + [label(s) for s in TYP], rows)
    R.run([ev_spec(s, B(0.0, b=2.0), r, N_MAIN) for s in TYP for r in RISKS])
    rows = [[f"{r:.2f}"] + [pct(ev(s, B(0.0, b=2.0), r)["P"]) for s in TYP] for r in RISKS]
    out += ["", "Same with wins twice the size of losses and a 33.3% win rate (still no edge):", ""]
    out += table(["Risk per trade"] + [label(s) for s in TYP], rows)
    write("T1_barrier", out)

    # ---- T2: no edge, typical sets, all risk sizes ----
    def money_rows(ids, e, risks):
        rows = []
        for sid in ids:
            for r in risks:
                es, fs, m, k = cell(sid, B(e), r)
                rows.append([label(sid), f"{r:.2f}", pct(es["P"]), num(es["days_pass"], 0), num(es["fees_paid"], 1), usd(m["cost_pass"]),
                             pct(fs["p_any_payout"]), usd(fs["pay_mean"]), usd(m["ev_pass"]), usd(m["ev_attempt"])])
        return rows
    hdr = ["Rule set", "Risk per trade", "Chance of passing", "Trading days when passing", "Fee payments per pass (first fee, renewals, retries)",
           "Cost per funded account (fees + activation)", "Funded accounts that get any payout",
           "Average payout per funded account, 12 months", "Expected value per funded account", "Expected value per attempt"]
    out = []
    for e, name in [(0.0, "No edge (average trade = 0)"), (-0.05, "No edge after costs (average trade = -0.05 risk units)")]:
        out += [f"**{name}**", ""] + table(hdr, money_rows(TYP, e, RISKS)) + [""]
    write("T2_noedge_typical", out)

    # ---- T3: firms, no edge and small edges: fixed r = 0.10 and the best r ----
    def firm_rows(ids, edges):
        rows = []
        for sid in ids:
            for e in edges:
                es, fs, m, k = cell(sid, B(e), 0.10)
                bv = best_r(sid, B(e))
                rows.append([label(sid), f"{e:+.2f}", pct(es["P"]), num(es["fees_paid"], 1), usd(m["cost_pass"]), usd(fs["pay_mean"]),
                             usd(m["ev_attempt"]), f"{bv[1]:.2f} / {bv[2]:.2f}", pct(bv[3]["P"]), usd(bv[5]["cost_pass"]),
                             usd(bv[4]["pay_mean"]), usd(bv[0])])
        return rows
    hdr3 = ["Rule set", "Average trade (risk units)", "Risk 0.10: chance of passing", "Fee payments per pass (first fee, renewals, retries)", "Cost per funded account",
            "Average 12-month payout per funded account", "Expected value per attempt",
            "Best risk (challenge / funded)", "Best risk: chance of passing", "Cost per funded account", "Average 12-month payout",
            "Expected value per attempt"]
    write("T3_noedge_firms", table(hdr3, firm_rows(FIRMS, [0.0, -0.05])))
    write("T4_edge_firms", table(hdr3, firm_rows(IDS, [0.05, 0.10, 0.20])))

    # per-set detail files
    for sid in IDS:
        out = [f"# {label(sid)}: every risk size and edge", ""]
        for e in EDGES:
            out += [f"**Average trade {e:+.2f} risk units**", ""] + table(hdr, money_rows([sid], e, RISKS)) + [""]
        write("detail_" + sid, out)

    # alternative fee schedules (promo prices, other purchase paths)
    rows = []
    for sid in FIRMS:
        s = SETS[sid]
        for fa in [dict(s["fees"], label="list price")] + s.get("fees_alt", []):
            for e in (0.0, 0.10):
                base = s["fees"] if fa.get("label") == "list price" else {k: v for k, v in fa.items() if k != "label"}
                es, fs, m, k = cell(sid, B(e), 0.10, fees=base)
                bv = best_r(sid, B(e), fees=base)
                rows.append([label(sid), fa["label"], usd(base["price"]) + ("/month" if base.get("type") == "monthly" else " once"),
                             usd(base.get("activation", 0)), f"{e:+.2f}", usd(m["cost_pass"]), usd(m["ev_attempt"]),
                             f"{bv[1]:.2f} / {bv[2]:.2f}", usd(bv[0])])
    write("T3b_fee_variants", table(["Rule set", "Price used", "Challenge fee", "Activation fee", "Average trade", "Risk 0.10: cost per funded account",
                                     "Risk 0.10: expected value per attempt", "Best risk (challenge / funded)", "Best risk: expected value per attempt"], rows))

    # ---- T5: risk that maximises passing vs risk that maximises money ----
    rows = []
    for sid in IDS:
        for e in (0.0, 0.05, 0.10, 0.20):
            pp = max(RISKS, key=lambda r: ev(sid, B(e), r)["P"])
            pf = max(RISKS, key=lambda r: best_funded(sid, B(e), r, SETS[sid]["fees"])[0]["pay_mean"])
            fs_pf = best_funded(sid, B(e), pf, SETS[sid]["fees"])[0]
            bv = best_r(sid, B(e))
            rows.append([label(sid), f"{e:+.2f}", f"{pp:.2f}", pct(ev(sid, B(e), pp)["P"]), f"{pf:.2f}", usd(fs_pf["pay_mean"]),
                         pct(fs_pf["alive_12m"]), f"{bv[1]:.2f} / {bv[2]:.2f}", usd(bv[0])])
    write("T5_risk_choice", table(["Rule set", "Average trade", "Risk with the best chance of passing", "That chance",
                                   "Funded risk with the highest 12-month payout", "That payout", "Funded accounts alive after 12 months at that risk",
                                   "Risk pair with the highest expected value (challenge / funded)", "That expected value per attempt"], rows))

    # ---- T6: funded account survival ----
    rows = []
    for sid in IDS:
        for e in EDGES:
            for r in (0.10, 0.20):
                f = fu(sid, B(e), r, 1.0)
                g = fu(sid, B(e), r, 0.0)
                rows.append([label(sid), f"{e:+.2f}", f"{r:.2f}", pct(f["alive_1m"]), pct(f["alive_3m"]), pct(f["alive_6m"]), pct(f["alive_12m"]),
                             num(f["life_median"], 0) if f["alive_12m"] < 0.5 else "over 252", pct(f["p_breached"]), pct(f["p_concluded"]), pct(f["p_any_payout"]),
                             num(f["first_pay_day"], 0), num(f["npay"], 1), usd(f["pay_mean"]), usd(f["pay_median"]),
                             pct(g["p_any_payout"]), usd(g["pay_mean"]), usd(g["pay_median"]), pct(g["alive_3m"])])
    write("T6_funded_survival", table(["Rule set", "Average trade", "Risk per trade", "Alive after 1 month", "3 months", "6 months", "12 months",
                                       "Median life (trading days)", "Closed by a rule breach within 12 months",
                                       "Closed by the payout limit or moved to live", "Ever paid", "Average day of first payout", "Average number of payouts in 12 months",
                                       "Average total payout", "Median total payout", "If every payout is taken at once instead: ever paid",
                                       "Average total payout", "Median total payout", "Alive after 3 months"], rows))

    # ---- T7: break-even edge ----
    def ev_best(sid, e, n=N_SWEEP, risks=RISKS):
        sp = grid_specs([sid], [e], risks, n)
        R.run(sp)
        best = -1e18
        for r_e in risks:
            for r_f in risks:
                best = max(best, cell(sid, B(e), r_e, r_f, None, n)[2]["ev_attempt"])
        return best

    def breakeven(sid, risks=RISKS):
        lo, hi = -0.30, 0.50
        if ev_best(sid, lo, risks=risks) >= 0:
            return "below -0.30"
        if ev_best(sid, hi, risks=risks) < 0:
            return "above +0.50"
        for _ in range(7):
            mid = round((lo + hi) / 2, 4)
            if ev_best(sid, mid, risks=risks) >= 0: hi = mid
            else: lo = mid
        return f"{math.ceil(hi * 100 - 1e-9) / 100:+.2f}"
    rows = []
    BE = {}
    for sid in IDS:
        rows.append([label(sid), breakeven(sid), breakeven(sid, [0.10]), breakeven(sid, [0.05])])
        BE[sid] = rows[-1][2]
        print("breakeven", sid, rows[-1][1:], f"{time.time() - t0:.0f}s", flush=True)
    write("T7_breakeven", table(["Rule set", "Break-even average trade, best risk sizes", "Break-even at risk 0.10 in both phases",
                                 "Break-even at risk 0.05 in both phases"], rows))

    # ---- T8: streaky losses ----
    sp = []
    for sid in IDS:
        for e in (0.0, 0.10):
            for r in (0.10, 0.20):
                sp.append(ev_spec(sid, B(e, True), r, N_MAIN))
                sp += [fu_spec(sid, B(e, True), r, N_MAIN, k) for k in keeps_of(sid)]
    R.run(sp)
    rows = []
    for sid in IDS:
        for e in (0.0, 0.10):
            for r in (0.10, 0.20):
                a = cell(sid, B(e), r); s_ = cell(sid, B(e, True), r)
                fa, fs_ = fu(sid, B(e), r, 1.0), fu(sid, B(e, True), r, 1.0)
                rows.append([label(sid), f"{e:+.2f}", f"{r:.2f}", pct(a[0]["P"]), pct(s_[0]["P"]), pct(fa["alive_6m"]), pct(fs_["alive_6m"]),
                             usd(a[1]["pay_mean"]), usd(s_[1]["pay_mean"]), usd(a[2]["ev_attempt"]), usd(s_[2]["ev_attempt"])])
    write("T8_streaky", table(["Rule set", "Average trade", "Risk", "Pass chance: independent trades", "Pass chance: streaky",
                               "Funded alive at 6 months: independent", "Streaky", "12-month payout: independent", "Streaky",
                               "Expected value per attempt: independent", "Streaky"], rows))

    # ---- T9: betting big ----
    rows = []
    for sid in IDS:
        for e in (0.0, -0.05):
            es = ev(sid, B(e), 1.0)
            f = fu(sid, B(e), 1.0, 0.0)
            _, _, m, _ = cell(sid, B(e), 1.0)
            es2, fs2, m2, _ = cell(sid, B(e), 1.0, 0.10)
            rows.append([label(sid), f"{e:+.2f}", pct(es["P"]), num(es["days_pass"], 0), usd(m["cost_pass"]), pct(f["p_any_payout"]),
                         pct(es["P"] * f["p_any_payout"]), pct(f["alive_1m"]), usd(f["pay_mean"]), usd(m["ev_attempt"]), usd(m2["ev_attempt"])])
    write("T9_bet_big", table(["Rule set", "Average trade", "Chance of passing at risk 1.00", "Trading days when passing", "Cost per funded account",
                               "Funded accounts ever paid (same bet size)", "Chance that one attempt ends with any payout at all", "Funded alive after 1 month", "Average payout per funded account",
                               "Expected value per attempt", "Expected value per attempt if funded risk drops to 0.10"], rows))

    # ---- T10: the repository's Nasdaq rule ----
    cal = nq_approx.load()
    sizes = [1, 2, 3, 5, 10]
    variants = [("B", 1.0, "In and out only (allowed: flat by the close)"), ("B", 0.5, "In and out only, half the documented edge"),
                ("A", 1.0, "Stay long + day trade (needs overnight holding)")]
    def NQ(v, c, s):
        return {"kind": "nq", "variant": v, "contracts": c, "edge_scale": s}
    sp = []
    for sid in IDS:
        for v, s, _ in variants:
            for c in sizes:
                sp.append(ev_spec(sid, NQ(v, c, s), 0.0, N_MAIN))
                sp += [fu_spec(sid, NQ(v, c, s), 0.0, N_MAIN, k) for k in keeps_of(sid)]
    R.run(sp)
    for v, s, vname in variants:
        rows = []
        for sid in IDS:
            best = None
            for c in sizes:
                es, fs, m, k = cell(sid, NQ(v, c, s), 0.0)
                f1 = fu(sid, NQ(v, c, s), 0.0, 1.0)
                row = [label(sid), c, pct(es["P"]), num(es["days_pass"], 0), num(es["fees_paid"], 1), usd(m["cost_pass"]), pct(f1["alive_6m"]),
                       pct(f1["alive_12m"]), pct(fs["p_any_payout"]), usd(fs["pay_mean"]), usd(m["ev_attempt"])]
                rows.append(row)
        tag = f"{v}{'_half' if s != 1.0 else ''}"
        write("T10_nq_" + tag, [f"**{vname}**", ""] + table(
            ["Rule set", "MNQ contracts", "Chance of passing", "Trading days when passing", "Fee payments per pass (first fee, monthly renewals, retries)", "Cost per funded account",
             "Funded alive after 6 months", "12 months", "Funded accounts ever paid", "Average 12-month payout", "Expected value per attempt"], rows))
    # compact: best size per set
    rows = []
    for sid in IDS:
        r_ = [label(sid)]
        for v, s, _ in variants:
            best = max(sizes, key=lambda c: cell(sid, NQ(v, c, s), 0.0)[2]["ev_attempt"])
            es, fs, m, k = cell(sid, NQ(v, best, s), 0.0)
            r_ += [best, pct(es["P"]), num(es["days_pass"], 0), usd(m["ev_attempt"])]
        rows.append(r_)
    write("T10_nq_summary", table(["Rule set", "In and out: best size (MNQ)", "Pass chance", "Days to pass", "Expected value per attempt",
                                   "Half edge: best size", "Pass chance", "Days to pass", "Expected value per attempt",
                                   "Stay long (if overnight were allowed): best size", "Pass chance", "Days to pass", "Expected value per attempt"], rows))

    # ---- T11: rankings ----
    rows = []
    for sid in FIRMS:
        s = SETS[sid]; f = s["fees"]
        es, fs, m, k = cell(sid, B(0.0), 0.10)
        f1 = fu(sid, B(0.0), 0.10, 0.0)
        rows.append({"sid": sid, "list_cost": f["price"] + f.get("activation", 0), "min_eval": min_days_eval(s), "min_funded": min_days_funded(s),
                     "min_days": min_days_eval(s) + min_days_funded(s),
                     "P": es["P"], "cost_pass": m["cost_pass"], "cost_first_payout": m["cost_pass"] / f1["p_any_payout"] if f1["p_any_payout"] > 0 else float("inf"),
                     "p_pay": f1["p_any_payout"], "P33": ev(sid, B(0.0), 0.33)["P"], "Pbest": max(ev(sid, B(0.0), r)["P"] for r in RISKS),
                     "sim_days": es["days_pass"] + f1["first_pay_day"] if f1["p_any_payout"] > 0 else float("nan"),
                     "loss_rule": loss_rule(s)})
    json.dump(rows, open(os.path.join(OUT, "rankings.json"), "w"), indent=1)
    a = sorted(rows, key=lambda x: x["list_cost"])
    b = sorted(rows, key=lambda x: x["min_days"])
    c = sorted(rows, key=lambda x: -x["P"])
    out = ["**Lowest cost to a first payout**", ""] + table(
        ["Rank", "Rule set", "One attempt at list price + activation", "Simulated cost per funded account, no edge, risk 0.10",
         "Simulated cost per account that reaches a payout, no edge, risk 0.10"],
        [[i + 1, label(x["sid"]), usd(x["list_cost"]), usd(x["cost_pass"]), usd(x["cost_first_payout"])] for i, x in enumerate(a)])
    out += ["", "**Shortest minimum time to a first payout**", ""] + table(
        ["Rank", "Rule set", "Minimum trading days in the challenge", "Minimum trading days funded before a payout request", "Total",
         "Simulated average, no edge, risk 0.10: days in a passed challenge + funded days to the first payout (accounts that get one)"],
        [[i + 1, label(x["sid"]), x["min_eval"], x["min_funded"], x["min_days"], num(x["sim_days"], 0)] for i, x in enumerate(b)])
    out += ["", "**Most forgiving loss rules**", ""] + table(
        ["Rank", "Rule set", "Challenge loss rule", "Simulated chance of passing, no edge, risk 0.10, 2 trades a day", "Same at risk 0.33",
         "Highest at any risk size tried"],
        [[i + 1, label(x["sid"]), x["loss_rule"], pct(x["P"]), pct(x["P33"]), pct(x["Pbest"])] for i, x in enumerate(c)])
    write("T11_rankings", out)
    # ---- T12: head count for the verdict ----
    def count(e, mode):
        pos = 0
        for sid in FIRMS:
            v = cell(sid, B(e), 0.10)[2]["ev_attempt"] if mode == "r10" else (cell(sid, B(e), 0.05)[2]["ev_attempt"] if mode == "r05" else best_r(sid, B(e))[0])
            pos += v > 0
        return pos
    def rng_(e, mode):
        vals = [cell(sid, B(e), 0.10)[2]["ev_attempt"] if mode == "r10" else (cell(sid, B(e), 0.05)[2]["ev_attempt"] if mode == "r05" else best_r(sid, B(e))[0]) for sid in FIRMS]
        vals.sort()
        return usd(vals[0]) + " to " + usd(vals[-1]) + ", median " + usd(vals[len(vals) // 2])
    rows = []
    for e, nm in [(-0.05, "No edge after costs (-0.05)"), (0.0, "No edge (0)"), (0.05, "+0.05"), (0.10, "+0.10"), (0.20, "+0.20")]:
        rows.append([nm] + [f"{count(e, md)} of {len(FIRMS)} ({rng_(e, md)})" for md in ("r05", "r10", "best")])
    write("T12_headcount", table(["Average trade (risk units)", "Plans with positive expected value per attempt at risk 0.05 (range)",
                                  "At risk 0.10 (range)", "At the best risk pair (range)"], rows))

    # ---- T13: simulator next to the pass and payout rates the firms publish ----
    claims = RULES.get("claims", [])
    rows = []
    for cl in claims:
        sid = cl["set"]
        a = [ev(sid, B(e), r)["P"] for e in (-0.05, 0.0) for r in (0.10,)]
        bb = [best_r(sid, B(e))[3]["P"] for e in (-0.05, 0.0)]
        pa = [fu(sid, B(e), 0.10, 0.0)["p_any_payout"] for e in (-0.05, 0.0)]
        rows.append([label(sid), cl["pass_claim"], pct(a[0]), pct(a[1]), pct(bb[0]), pct(bb[1]), cl.get("paid_claim", "none found"), pct(pa[0]), pct(pa[1])])
    write("T13_claims", table(["Rule set", "Firm's published pass rate per challenge (a claim)", "Simulated: no edge after costs, risk 0.10",
                               "Simulated: no edge, risk 0.10", "Simulated: no edge after costs, best risk", "Simulated: no edge, best risk",
                               "Firm's published share of funded traders ever paid (a claim)", "Simulated share of funded accounts ever paid: no edge after costs, risk 0.10",
                               "Simulated: no edge, risk 0.10"], rows))
    # ---- T0: scoreboard, one row per firm plan ----
    rows = []
    for x in sorted(FIRMS, key=lambda s_: SETS[s_]["fees"]["price"] + SETS[s_]["fees"].get("activation", 0)):
        f = SETS[x]["fees"]
        c0, cc, c1 = cell(x, B(0.0), 0.10), cell(x, B(-0.05), 0.10), cell(x, B(0.10), 0.10)
        nq = cell(x, NQ("B", 1, 1.0), 0.0)
        rows.append([label(x).replace(" 50K", ""), usd(f["price"] + f.get("activation", 0)), pct(c0[0]["P"], 0), pct(cc[0]["P"], 0),
                     usd(c0[2]["ev_attempt"]), usd(cc[2]["ev_attempt"]), usd(c1[2]["ev_attempt"]), BE[x],
                     pct(nq[0]["P"], 0) + " / " + usd(nq[2]["ev_attempt"]), SETS[x].get("bots", "not found"), SETS[x].get("verified_short", "")])
    write("T0_scoreboard", table(["Plan (50K size)", "One attempt at list price (fee + activation)", "Chance of passing, no edge",
                                  "Chance of passing, no edge after costs", "Expected value per attempt, no edge",
                                  "Expected value per attempt, no edge after costs", "Expected value per attempt with a real edge of +0.10",
                                  "Average trade needed to break even", "Repository's Nasdaq rule at 1 MNQ: chance of passing / expected value per attempt",
                                  "Automated trading", "How the firm's rules were checked"], rows))

    # ---- T14: how many trades it takes to tell an edge from luck (arithmetic, not simulation) ----
    rows = []
    for e in (0.05, 0.10, 0.20):
        sd = math.sqrt(1 - e * e)  # a trade that wins or loses 1 risk unit with average e
        n2 = math.ceil((2 * sd / e) ** 2)
        rows.append([f"{e:+.2f}", f"{(1 + e) / 2:.1%}", f"{n2:,}", f"{n2 / 2 / 21:.0f}"])
    write("T14_sample_size", table(["True average trade (risk units)", "Win rate that goes with it (equal-sized wins and losses)",
                                    "Trades before the average stands 2 standard errors above zero", "Months at 2 trades a day"], rows))

    # ---- values used in the prose of RESULTS.md ----
    V = {}
    notime = [s_ for s_ in FIRMS if not SETS[s_]["eval"].get("max_days")]
    timed = [s_ for s_ in FIRMS if SETS[s_]["eval"].get("max_days")]
    def rng_p(ids, e, r):
        v = sorted(ev(s_, B(e), r)["P"] for s_ in ids)
        return f"{100 * v[0]:.0f}% to {100 * v[-1]:.0f}%"
    def evs(e, mode):
        return sorted(cell(s_, B(e), 0.10)[2]["ev_attempt"] if mode == "r10" else best_r(s_, B(e))[0] for s_ in FIRMS)
    V["n_firms"] = len(set(SETS[s_]["firm"] for s_ in FIRMS)) if all("firm" in SETS[s_] for s_ in FIRMS) else None
    V["n_plans"] = len(FIRMS)
    V["n_notime"], V["n_timed"] = len(notime), len(timed)
    V["timed_names"] = ", ".join(label(s_).replace(" 50K", "") for s_ in timed)
    V["pass_r10_e0_notime"] = rng_p(notime, 0.0, 0.10)
    V["pass_r10_cost_notime"] = rng_p(notime, -0.05, 0.10)
    V["pass_r10_e0_timed"] = rng_p(timed, 0.0, 0.10)
    V["pass_r100_e0"] = rng_p(FIRMS, 0.0, 1.00)
    V["pass_r100_cost"] = rng_p(FIRMS, -0.05, 1.00)
    for e, nm in [(0.0, "e0"), (-0.05, "cost"), (0.05, "e05"), (0.10, "e10"), (0.20, "e20")]:
        for md in ("r10", "best"):
            v = evs(e, md)
            V[f"ev_{nm}_{md}_pos"] = sum(x > 0 for x in v)
            V[f"ev_{nm}_{md}_min"], V[f"ev_{nm}_{md}_max"], V[f"ev_{nm}_{md}_med"] = usd(v[0]), usd(v[-1]), usd(v[len(v) // 2])
    anyp = sorted(ev(s_, B(0.0), 1.0)["P"] * fu(s_, B(0.0), 1.0, 0.0)["p_any_payout"] for s_ in FIRMS)
    V["anypay_r100_e0"] = f"{100 * anyp[0]:.0f}% to {100 * anyp[-1]:.0f}%"
    anyp = sorted(ev(s_, B(0.0), 0.10)["P"] * fu(s_, B(0.0), 0.10, 0.0)["p_any_payout"] for s_ in notime)
    V["anypay_r10_e0_notime"] = f"{100 * anyp[0]:.0f}% to {100 * anyp[-1]:.0f}%"
    anyp = sorted(ev(s_, B(-0.05), 0.10)["P"] * fu(s_, B(-0.05), 0.10, 0.0)["p_any_payout"] for s_ in notime)
    V["anypay_r10_cost_notime"] = f"{100 * anyp[0]:.0f}% to {100 * anyp[-1]:.0f}%"
    # barrier
    V["static_sim"] = pct(ev("typ_static", B(0.0), 0.10)["P"]); V["static_formula"] = pct(static_no_edge(3000, 2000))
    V["eod_sim"] = pct(ev("typ_eod", B(0.0), 0.10)["P"]); V["intraday_sim"] = pct(ev("typ_intraday", B(0.0), 0.10)["P"])
    V["trail_formula"] = pct(trailing_no_edge(3000, 2000, lock=0))
    # Nasdaq rule, 1 MNQ
    def nqv(ids, scale, f):
        v = sorted(f(cell(s_, NQ("B", 1, scale), 0.0)) for s_ in ids)
        return v
    for scale, nm in [(1.0, "full"), (0.5, "half")]:
        p = nqv(notime, scale, lambda c: c[0]["P"]); d = nqv(notime, scale, lambda c: c[0]["days_pass"]); x = nqv(notime, scale, lambda c: c[2]["ev_attempt"])
        V[f"nq_{nm}_pass"] = f"{100 * p[0]:.0f}% to {100 * p[-1]:.0f}%"
        V[f"nq_{nm}_days"] = f"{d[0]:.0f} to {d[-1]:.0f}"
        V[f"nq_{nm}_ev"] = f"{usd(x[0])} to {usd(x[-1])}"
        V[f"nq_{nm}_ev_med"] = usd(x[len(x) // 2])
        V[f"nq_{nm}_pos"] = sum(cell(s_, NQ("B", 1, scale), 0.0)[2]["ev_attempt"] > 0 for s_ in FIRMS)
    cal = nq_approx.load()
    V["nq_edge"] = f"{cal['B']['edge_in_avg_losses']:+.2f}" if "edge_in_avg_losses" in cal["B"] else None
    dd_usd = 0.13 * nq_approx.MNQ_NOTIONAL  # documented worst drop of the in-and-out version, on one MNQ
    V["nq_dd_usd"] = usd(dd_usd); V["nq_dd_x"] = f"{dd_usd / 2000:.1f}"
    json.dump(V, open(os.path.join(OUT, "values.json"), "w"), indent=1)
    print(f"all tables written in {time.time() - t0:.0f}s; {len(R.cache)} cells")


if __name__ == "__main__":
    main()
