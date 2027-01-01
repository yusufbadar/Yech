"""python3 report.py : turns results/*.json into results/tables.md (every number quoted in RESULTS.md) and results/final_rules.json."""
import json
import os
import pipeline as PL
import ml

R = PL.RES
J = lambda n: json.load(open(os.path.join(R, n)))
have = lambda n: os.path.exists(os.path.join(R, n))
val, frozen = J("validation.json"), J("frozen.json")
conf = J("confirmation.json") if have("confirmation.json") else None
luck = {n: J("luck_%s.json" % n) for n in PL.LUCK if have("luck_%s.json" % n)}
peek = J("peek.json") if have("peek.json") else None
ltree = {n: J("lucktree_%s.json" % n) for n in PL.LUCK if have("lucktree_%s.json" % n)}
L = []
P = lambda *a: L.append(" ".join(str(x) for x in a))
NAME = {"etf": "26 stock ETFs", "stock": "stocks (survivors)"}


def row(cells):
    P("| " + " | ".join(str(c) for c in cells) + " |")


def head(cells):
    row(cells); row(["---"] * len(cells))


P("# Tables behind RESULTS.md (made by report.py from results/*.json)\n")
P("All alpha figures are after costs, against the same panel held equally, unless a column says otherwise.\n")

# ---------------------------------------------------------------- 1 validation grid
for p in PL.PANELS:
    v = val[p]
    P("\n## Validation 2002-2008, %s: %d markets, %d usable rows\n" % (NAME[p], len(v["markets"]), v["rows"]))
    P("Alpha t of each setting's top-10% rule, by holding period (days). * = in a position on fewer than 5% of days (not eligible).\n")
    head(["setting", "h=1", "h=3", "h=5", "h=10"])
    T = {(r["setting"], r["h"]): r for r in v["table"]}
    for c in ml.CONFIGS:
        row([c] + ["%.2f%s" % (T[(c, h)]["alpha_t"], "*" if T[(c, h)]["invested_days"] < .05 else "") for h in ml.HZ])
    P("\nAverage alpha t over the 18 settings, by holding period: " + ", ".join("h=%d: %.2f (%d of 18 at 2 or more)" % (
        h, sum(T[(c, h)]["alpha_t"] for c in ml.CONFIGS) / 18, sum(T[(c, h)]["alpha_t"] >= 2 for c in ml.CONFIGS)) for h in ml.HZ))
    P("\nSettings with alpha t >= 2: %d of 72. Best eligible: %.2f. Panel winner: %s, h=%d.\n" % (
        v["n_ge2"], v["best"], frozen[p]["panel_winner"]["setting"], frozen[p]["panel_winner"]["h"]))
    P("Benchmarks 2002-2008 (after costs):\n")
    head(["", "return %/yr", "vol %", "Sharpe", "worst drop %", "time invested", "alpha %/yr", "alpha t"])
    for k, nm in (("H", "panel held equally"), ("SPY", "SPY held"), ("W1", "washout on SPY (alpha vs SPY)"), ("W2", "washout on the panel (alpha vs panel)")):
        b = v["benchmarks"][k]
        row([nm, b["cagr"], b["vol"], b["sharpe"], b["maxdd"], "%.0f%%" % (b["exposure"] * 100), b["alpha_yr"] if k[0] == "W" else "", b["alpha_t"] if k[0] == "W" else ""])
    P("\nFamily winners in 2002-2008:\n")
    head(["family", "setting", "h", "alpha t", "alpha %/yr", "alpha t at 2x cost", "return %/yr", "Sharpe", "worst drop %", "days invested", "turnover x/yr", "rank IC (t)"])
    for f in ml.FAMILIES:
        w = v["winners"]["family"].get(f)
        if w:
            d = w["detail"]
            row([f, w["setting"], w["h"], d["alpha_t"], d["alpha_yr"], w["double_cost"]["alpha_t"], d["cagr"], d["sharpe"], d["maxdd"],
                 "%.0f%%" % (d["invested_days"] * 100), d["turnover"], "%.3f (%.1f)" % (w["ic"]["ic"], w["ic"]["t"])])

# ---------------------------------------------------------------- 2 luck
if luck:
    P("\n## Luck checks: the whole pipeline on slid / shuffled inputs\n")
    for p in PL.PANELS:
        P("\n%s\n" % NAME[p])
        head(["run", "rows", "best validation t", "settings with t>=2", "settings with t>=3", "panel winner -> 2009-2016 alpha t"] + ["%s winner 2009-16 t" % f for f in ml.FAMILIES])
        real_pw = None
        if conf:
            real_pw = [w for w in conf[p]["winners"].values() if w["panel_winner"]][0]
        row(["REAL", val[p]["rows"], val[p]["best"], val[p]["n_ge2"], sum(r["alpha_t"] >= 3 for r in val[p]["table"]),
             ("%s h%d: %.2f" % (real_pw["setting"], real_pw["h"], real_pw["main"]["alpha_t"])) if real_pw else "not run yet"] +
            [(conf[p]["winners"][f]["main"]["alpha_t"] if conf and f in conf[p]["winners"] else "") for f in ml.FAMILIES])
        for n, lk in luck.items():
            k = lk[p]
            pw = [w for w in k["winners"].values() if w["panel_winner"]]
            row([n, k["rows"], k["best_val"], k["n_ge2"], k["n_ge3"], ("%s h%d: %.2f" % (pw[0]["setting"], pw[0]["h"], pw[0]["conf_alpha_t"])) if pw else ""] +
                [k["winners"][f]["conf_alpha_t"] if f in k["winners"] else "" for f in ml.FAMILIES])


# ---------------------------------------------------------------- 3 confirmation and pass marks
def luck_max(p, key):
    v = [key(lk[p]) for lk in luck.values()]
    v = [x for x in v if x is not None]
    return max(v) if v else None


final = []
if conf:
    P("\n## Confirmation 2009-2016 (one run, started %s)\n" % conf["started"])
    score = []
    for p in PL.PANELS:
        c = conf[p]; b = c["benchmarks"]
        P("\n### %s\n" % NAME[p])
        head(["", "return %/yr", "vol %", "Sharpe", "worst drop %", "time invested", "turnover x/yr", "alpha %/yr", "alpha t"])
        for k, nm in (("H", "panel held equally"), ("SPY", "SPY held"), ("W1", "washout on SPY (alpha vs SPY)"), ("W2", "washout on the panel (alpha vs panel)")):
            x = b[k]
            row([nm, x["cagr"], x["vol"], x["sharpe"], x["maxdd"], "%.0f%%" % (x["exposure"] * 100), x["turnover"], x["alpha_yr"] if k[0] == "W" else "", x["alpha_t"] if k[0] == "W" else ""])
        for f in ml.FAMILIES:
            w = c["winners"].get(f)
            if not w:
                continue
            m = w["main"]
            row(["%s%s: %s h%d" % ("PANEL WINNER " if w["panel_winner"] else "", f, w["setting"], w["h"]), m["cagr"], m["vol"], m["sharpe"], m["maxdd"],
                 "%.0f%% of days" % (m["invested_days"] * 100), m["turnover"], m["alpha_yr"], m["alpha_t"]])
        P("\nPass marks (PLAN.md section 8):\n")
        head(["rule", "2002-08 alpha t", "P1 alpha t >= 3", "P2 2x cost t >= 2", "P3 above all luck runs", "P4 beyond washout t >= 2 and Sharpe > W2", "P5 one bar late t >= 2",
              "P6 Sharpe > panel", "P7 peek", "verdict"])
        best_luck_val = luck_max(p, lambda k: k["best_val"])
        for f in ml.FAMILIES:
            w = c["winners"].get(f)
            if not w:
                continue
            m = w["main"]
            vt = val[p]["winners"]["family"][f]["val_alpha_t"]
            lf = luck_max(p, lambda k: k["winners"][f]["conf_alpha_t"] if f in k["winners"] else None)
            lp = luck_max(p, lambda k: ([x["conf_alpha_t"] for x in k["winners"].values() if x["panel_winner"]] or [None])[0])
            p1 = m["alpha_t"] >= 3; p2 = w["double_cost"]["alpha_t"] >= 2
            p3 = bool(luck) and len(luck) >= 8 and m["alpha_t"] > lf and (not w["panel_winner"] or m["alpha_t"] > lp) and val[p]["best"] > best_luck_val
            p4 = m["alpha_t_given_washout"] >= 2 and m["sharpe"] > b["W2"]["sharpe"]
            p5 = w["one_bar_late"]["alpha_t"] >= 2; p6 = m["sharpe"] > b["H"]["sharpe"]
            p7 = peek is not None and peek["total_mismatches"] == 0
            allp = p1 and p2 and p3 and p4 and p5 and p6 and p7
            verdict = "PASS" if allp else ("suggestive, not passed" if 2 <= m["alpha_t"] < 3 else "FAIL")
            yn = lambda b_, txt: "%s (%s)" % ("yes" if b_ else "no", txt)
            row(["%s%s %s h%d" % ("PANEL WINNER " if w["panel_winner"] else "", f, w["setting"], w["h"]), vt, yn(p1, m["alpha_t"]), yn(p2, w["double_cost"]["alpha_t"]),
                 yn(p3, "real %.2f; luck max same family %s, luck max panel winner %s; best validation real %.2f vs luck max %s" % (m["alpha_t"], lf, lp, val[p]["best"], best_luck_val)),
                 yn(p4, "t %.2f; Sharpe %.2f vs %.2f" % (m["alpha_t_given_washout"], m["sharpe"], b["W2"]["sharpe"])), yn(p5, w["one_bar_late"]["alpha_t"]),
                 yn(p6, "%.2f vs %.2f" % (m["sharpe"], b["H"]["sharpe"])), yn(p7, "%s mismatches" % (peek["total_mismatches"] if peek else "not run")), verdict])
            score.append(dict(panel=p, family=f, setting=w["setting"], h=w["h"], panel_winner=w["panel_winner"], val_t=vt, conf_t=m["alpha_t"], conf_alpha_yr=m["alpha_yr"],
                              conf_t_2x=w["double_cost"]["alpha_t"], luck_max_family=lf, luck_max_panel=lp, sharpe=m["sharpe"], hold_sharpe=b["H"]["sharpe"], verdict=verdict))
        pw = [w for w in c["winners"].values() if w["panel_winner"]][0]
        m = pw["main"]
        P("\nPanel winner in detail (%s h%d), 2009-2016:\n" % (pw["setting"], pw["h"]))
        head(["variant", "return %/yr", "vol %", "Sharpe", "worst drop %", "days invested", "turnover x/yr", "alpha %/yr", "alpha t"])
        for nm, e in (("after costs", m), ("double costs", pw["double_cost"]), ("one bar late", pw["one_bar_late"]), ("top 5% instead of 10%", pw["top5"]), ("top 20%", pw["top20"]),
                      ("only inside washout windows", pw["washout"]["inside"]), ("only outside washout windows", pw["washout"]["outside"])):
            row([nm, e["cagr"], e["vol"], e["sharpe"], e["maxdd"], "%.0f%%" % (e["invested_days"] * 100), e["turnover"], e["alpha_yr"], e["alpha_t"]])
        P("\nAt the panel's own volatility the rule would make %.2f%%/yr (panel held: %.2f%%/yr). Alpha with the washout rule also in the regression: %.2f%%/yr, t %.2f. "
          "Held positions against each market's own past normal, before costs: %.2f bp a day, t %.2f, %d days. Rank IC %.3f (t %.1f). "
          "Washout windows are %.0f%% of days and hold %.0f%% of the rule's exposure." % (
              m["at_hold_vol"], b["H"]["cagr"], m["alpha_yr_given_washout"], m["alpha_t_given_washout"], m["miner_style"]["bp"], m["miner_style"]["t"], m["miner_style"]["days"],
              pw["ic"]["ic"], pw["ic"]["t"], pw["washout"]["base_rate"] * 100, pw["washout"]["share_of_rule_exposure_in_washout_window"] * 100))
        P("\nYear by year, rule / panel held (%):", "  ".join("%s: %s / %s" % (y, v_[0], v_[1]) for y, v_ in m["by_year"].items()))
        imp = pw["importance"]
        P("\nWhat the panel winner uses (pooled rank correlation of prediction with target in 2009-2016: %.4f). Top 12 by the model's own importance; "
          "'shuffle drop' = fall in that correlation when the measurement is shuffled across days.\n" % imp["pooled_rank_corr"])
        head(["measurement", "own importance %", "shuffle drop"])
        for r in imp["table"][:12]:
            row([r["measurement"], r["own_share"], r["shuffle_drop"]])
        byd = sorted(imp["table"], key=lambda r: -r["shuffle_drop"])[:6]
        P("\nLargest shuffle drops:", ", ".join("%s %.4f" % (r["measurement"], r["shuffle_drop"]) for r in byd))
        wo = {r["measurement"]: r for r in imp["table"]}
        P("Washout-related inputs: " + ", ".join("%s own %.1f%% / drop %.4f" % (k, wo[k]["own_share"], wo[k]["shuffle_drop"]) for k in ("washout", "sect_low", "spy_ibs", "ibs", "ibs_vs_group", "sect_above10")))
        P("\nOne small tree in place of the model (fitted to the model's predictions on its pre-2009 training set, then frozen):\n")
        head(["depth", "share of the model's variation it copies", "buy when", "training rows in buy leaves", "return %/yr", "Sharpe", "days invested", "alpha %/yr", "alpha t", "alpha t at 2x cost", "keeps half of the model's alpha with t >= 2"])
        for t in pw["trees"]:
            e = t["result"]
            keeps = bool(e) and m["alpha_yr"] > 0 and e["alpha_yr"] >= .5 * m["alpha_yr"] and e["alpha_t"] >= 2
            row([t["depth"], t["fit_r2"], "; OR ".join(r["when"] for r in t["rules"]) or "never", "%.0f%%" % (t["buy_leaf_cover"] * 100)] +
                ([e["cagr"], e["sharpe"], "%.0f%%" % (e["invested_days"] * 100), e["alpha_yr"], e["alpha_t"], t["double_cost"]["alpha_t"], "yes" if keeps else "no"] if e else [""] * 6 + ["no"]))
            if keeps and not any(r["type"] == "tree" for r in final):
                final.append(dict(name="Depth-%d tree distilled from %s h%d (%s)" % (t["depth"], pw["setting"], pw["h"], p), type="tree", panel=p, h=pw["h"], tree=t["tree"]))
        final.insert(0 if p == "etf" else min(1, len(final)), dict(name="Model rule: %s, hold %d days, top 10%% of the %s" % (pw["setting"], pw["h"], NAME[p]), type="model", panel=p, setting=pw["setting"], h=pw["h"]))
    json.dump(dict(note="made by report.py; run_locked.py runs exactly these", rules=final[:3]), open(os.path.join(R, "final_rules.json"), "w"), indent=1)
    json.dump(score, open(os.path.join(R, "scoreboard.json"), "w"), indent=1)

if ltree and conf:
    P("\n## Luck check for the small trees (PLAN.md addition of 2027-01-01)\n")
    P("The tree step on each luck run's panel winner. Alpha t in 2009-2016; '-' = the tree has no leaf above zero, so it never buys.\n")
    head(["run", "ETF d1", "ETF d2", "ETF d3", "stock d1", "stock d2", "stock d3"])
    f = lambda x: "-" if x is None else "%.2f" % x
    real = {p: [t["result"]["alpha_t"] if t["result"] else None for t in [w for w in conf[p]["winners"].values() if w["panel_winner"]][0]["trees"]] for p in PL.PANELS}
    row(["REAL"] + [f(x) for p in PL.PANELS for x in real[p]])
    allv = []
    for n, lt in ltree.items():
        v = [t["alpha_t"] for p in PL.PANELS for t in lt[p]["trees"]]
        allv += [x for x in v if x is not None]
        row([n] + [f(x) for x in v])
    best_real = max(x for p in PL.PANELS for x in real[p] if x is not None)
    P("\n%d luck trees, %d of them trade at all; largest alpha t among them %.2f; number reaching the best real tree's %.2f: %d." % (
        6 * len(ltree), len(allv), max(allv), best_real, sum(x >= best_real for x in allv)))

import yqpy as Q
P("\n## Panel facts\n")
P("Stock list in universe.js: %d names; with bars before 2017: %d. First bar of each ETF: %s. Stocks whose first bar is after 1994: %s." % (
    len(Q.U["stock"]), len(val["stock"]["markets"]), ", ".join("%s %d" % (s, Q.load(s)["d"][0]) for s in sorted(val["etf"]["markets"], key=lambda s: Q.load(s)["d"][0])),
    ", ".join("%s %d" % (s, Q.load(s)["d"][0]) for s in sorted(val["stock"]["markets"], key=lambda s: Q.load(s)["d"][0]) if Q.load(s)["d"][0] > 19940103)))

if peek:
    P("\n## Peek test\n")
    head(["cut", "panel", "input cells checked", "mismatches", "predictions checked", "mismatches"])
    for c in peek["cuts"]:
        for p, v in c["panels"].items():
            row([c["cut"], p, v["input_cells_checked"], v["input_mismatches"], v["predictions_checked"], v["prediction_mismatches"]])
    P("\nTotal mismatches: %d. Bars the shared loader drops as bad ticks (it looks one bar ahead to do so): %s" % (peek["total_mismatches"], peek["bars_dropped_by_loader_bad_tick_filter"] or "none"))

open(os.path.join(R, "tables.md"), "w").write("\n".join(L) + "\n")
print("\n".join(L))
