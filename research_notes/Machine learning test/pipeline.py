"""python3 pipeline.py <stage> [name]

  validate            all 144 settings on 2002-2008 predictions, choose winners -> results/validation.json, results/frozen.json
  confirm             the frozen winners on 2009-2016, ONCE -> results/confirmation.json (refuses to run twice)
  luck <name>         the whole thing again on broken inputs: slide311 slide733 slide1249 slide1877 slide2609 shuffle1 shuffle2 shuffle3
  lucktree <name>     the small-tree step on a luck run's panel winner (PLAN.md addition) -> results/lucktree_<name>.json
  peek                peek test for the panel winners -> results/peek.json
"""
import json
import os
import subprocess
import sys
import time
import numpy as np
from scipy.stats import spearmanr
from sklearn.tree import DecisionTreeRegressor
import yqpy as Q
import features as F
import ml

HERE = os.path.dirname(os.path.abspath(__file__))
RES = os.environ.get("ML_RESULTS") or os.path.join(HERE, "results")
WORK = os.environ.get("ML_WORK") or os.path.join(Q.DD, "ml_work")           # predictions; under the data folder, never in git
PANELS = ["etf", "stock"]
LUCK = {"slide311": ("slide", 311), "slide733": ("slide", 733), "slide1249": ("slide", 1249), "slide1877": ("slide", 1877),
        "slide2609": ("slide", 2609), "shuffle1": ("shuffle", 1), "shuffle2": ("shuffle", 2), "shuffle3": ("shuffle", 3)}
T0 = time.time()


def log(*a):
    print("[%5.0fs]" % (time.time() - T0), *a, flush=True)


def jdump(obj, name):
    os.makedirs(RES, exist_ok=True)
    with open(os.path.join(RES, name), "w") as f:
        json.dump(obj, f, indent=1, default=lambda o: o.item() if hasattr(o, "item") else str(o))


def jload(name):
    with open(os.path.join(RES, name)) as f:
        return json.load(f)


def save_preds(preds, name):
    os.makedirs(WORK, exist_ok=True)
    np.savez_compressed(os.path.join(WORK, name), **{"%s|%d" % k: v for k, v in preds.items()})


def load_preds(name):
    z = np.load(os.path.join(WORK, name + ".npz"))
    return {(k.split("|")[0], int(k.split("|")[1])): z[k] for k in z.files}


def build(panel):
    pan = F.build_panel(F.panel_symbols(panel))
    log("panel %s: %d markets, %d days %d..%d, %d usable rows" % (panel, len(pan["P"]), len(pan["C"]), pan["C"][0], pan["C"][-1], int(pan["featok"].sum())))
    return pan


def winners_list(ch):
    return [dict(family=f, **w) for f, w in ch["family"].items()]


# ------------------------------------------------------------------ stage: validate
def stage_validate():
    frm, to = ml.ymd(ml.VAL[0]), ml.ymd(ml.VAL[1], True)
    out, frozen = {}, {}
    for panel in PANELS:
        pan = build(panel)
        rows = ml.make_rows(pan)
        table, ch, preds = ml.validate_panel(pan, rows, log)
        save_preds(preds, "val_real_" + panel)
        for w in winners_list(ch):
            p = preds[(w["setting"], w["h"])]
            ch["family"][w["family"]]["detail"] = ml.evaluate(pan, p, w["h"], frm, to, detail=True)
            ch["family"][w["family"]]["double_cost"] = ml.evaluate(pan, p, w["h"], frm, to, cost_mult=2.0)
            ch["family"][w["family"]]["ic"] = ml.ic_stats(pan, p, w["h"], frm, to)
        out[panel] = dict(table=sorted(table, key=lambda r: -r["alpha_t"]), winners=ch, benchmarks=ml.bench_table(pan, frm, to),
                          markets=pan["P"], rows=int(pan["featok"].sum()), n_ge2=int(sum(r["alpha_t"] >= 2 for r in table)),
                          best=max(r["alpha_t"] for r in table if r["invested_days"] >= .05))
        frozen[panel] = dict(panel_winner=dict(setting=ch["panel"]["setting"], h=ch["panel"]["h"]),
                             family_winners={f: dict(setting=w["setting"], h=w["h"]) for f, w in ch["family"].items()})
        log("panel %s winners:" % panel, json.dumps(frozen[panel]))
    jdump(out, "validation.json")
    jdump(dict(note="chosen on 2002-2008 predictions only; committed before the 2009-2016 run", period=[frm, to], **frozen), "frozen.json")


# ------------------------------------------------------------------ what the model learned
def importance(pan, rows, kept, c, h):
    """model's own importance and shuffle-one-measurement importance, both per measurement (raw and rank together)"""
    G = F.groups()
    years = sorted(y for (cc, hh, y) in kept if cc == c and hh == h)
    own = {g: 0.0 for g in G}
    for y in years:
        imp = np.asarray(kept[(c, h, y)]["imp"], dtype=float)
        tot = imp.sum() or 1.0
        for g, cols in G.items():
            own[g] += imp[cols].sum() / tot / len(years)
    C = pan["C"]; yr = C // 10000
    Y = pan["Y"][h]
    base_p, tgt = [], []
    cache = {}
    for y in years:
        D = np.nonzero(yr == y)[0]
        ok = rows["ok"][D]
        Xy = pan["X"][D]
        cache[y] = (D, ok, Xy)
        base_p.append(kept[(c, h, y)]["predict"](Xy[ok])); tgt.append(Y[D][ok])
    base_p = np.concatenate(base_p); tgt = np.concatenate(tgt)
    m = np.isfinite(tgt)
    base = spearmanr(base_p[m], tgt[m])[0]
    rng = np.random.default_rng(11)
    drop = {}
    for g, cols in G.items():
        v = []
        for rep in range(3):
            pp = []
            for y in years:
                D, ok, Xy = cache[y]
                Xp = Xy.copy()
                Xp[:, :, cols] = Xy[rng.permutation(len(D))][:, :, cols]
                pp.append(kept[(c, h, y)]["predict"](Xp[ok]))
            v.append(base - spearmanr(np.concatenate(pp)[m], tgt[m])[0])
        drop[g] = float(np.mean(v))
    order = sorted(G, key=lambda g: -own[g])
    return dict(pooled_rank_corr=round(float(base), 4),
                table=[dict(measurement=g, own_share=round(own[g] * 100, 1), shuffle_drop=round(drop[g], 4)) for g in order])


def washout_overlap(pan, pred, h, frm, to):
    S, sel = ml.picks(pred)
    W = ml.tranche(S, h).sum(1)
    b = ml.benchmarks(pan, frm, to)
    w3 = b["w3"].astype(float)
    inp = (pan["C"] >= frm) & (pan["C"] <= to)
    tot = W[inp].sum()
    return dict(base_rate=round(float(w3[inp].mean()), 3), share_of_rule_exposure_in_washout_window=round(float((W[inp] * w3[inp]).sum() / tot), 3) if tot > 0 else 0.0,
                inside=ml.evaluate(pan, pred, h, frm, to, mask=w3), outside=ml.evaluate(pan, pred, h, frm, to, mask=1 - w3))


# ------------------------------------------------------------------ one small tree instead of the model
def tree_to_dict(tr, names, leaves):
    t = tr.tree_
    return dict(feature=[names[f] if f >= 0 else None for f in t.feature], threshold=[float(x) for x in t.threshold],
                left=[int(x) for x in t.children_left], right=[int(x) for x in t.children_right],
                nan_left=[bool(x) for x in t.missing_go_to_left], value=[float(x) for x in t.value[:, 0, 0]],
                share=[float(x) / t.n_node_samples[0] for x in t.n_node_samples], buy_leaves=[int(x) for x in leaves])


def tree_apply(td, X, names):
    """leaf index for every row of X (same routing as sklearn: left if value <= threshold; missing goes where the tree learned)"""
    node = np.zeros(len(X), dtype=np.int64)
    col = {n: i for i, n in enumerate(names)}
    for _ in range(12):
        nxt = node.copy()
        for nd in np.unique(node):
            f = td["feature"][nd]
            if f is None:
                continue
            m = node == nd
            v = X[m, col[f]]
            go_left = np.where(np.isnan(v), td["nan_left"][nd], v <= td["threshold"][nd])
            nxt[m] = np.where(go_left, td["left"][nd], td["right"][nd])
        if (nxt == node).all():
            break
        node = nxt
    return node


def tree_text(td):
    """the buy leaves as plain conditions"""
    par = {}
    for i, (l, r) in enumerate(zip(td["left"], td["right"])):
        if l >= 0:
            par[l] = (i, True); par[r] = (i, False)
    out = []
    for leaf in td["buy_leaves"]:
        cond = []; n = leaf
        while n in par:
            p, left = par[n]
            cond.append("%s %s %.4g%s" % (td["feature"][p], "<=" if left else ">", td["threshold"][p],
                                           " (or missing)" if td["nan_left"][p] == left else ""))
            n = p
        out.append(dict(leaf=leaf, when=" AND ".join(reversed(cond)) or "always", model_value=round(td["value"][leaf], 5),
                        share_of_training_rows=round(td["share"][leaf], 3)))
    return out


def tree_picks(pan, rows, td, frm_year):
    """slot weights from a frozen tree: every market in a buy leaf, each min(1/slots, 1/picks) of the day's part"""
    Tn, N = pan["live"].shape
    m = rows["yr"] >= frm_year
    leaf = tree_apply(td, rows["XR"][m], pan["names"])
    sel = np.zeros((Tn, N), dtype=bool)
    sel[rows["rt"][m], rows["ri"][m]] = np.isin(leaf, td["buy_leaves"])
    okd = np.zeros((Tn, N), dtype=bool); okd[rows["rt"][m], rows["ri"][m]] = True
    k = np.ceil(ml.TOP * okd.sum(1)); npk = sel.sum(1)
    w = np.where(npk > 0, np.minimum(1.0 / np.maximum(k, 1), 1.0 / np.maximum(npk, 1)), 0.0)
    return sel * w[:, None], sel


def distill(pan, rows, kept, c, h, frm, to):
    """depth 1, 2, 3 trees fitted to the model's own predictions on its last pre-2009 training set, then frozen and traded"""
    y0 = ml.CONF[0]
    s0 = ml.first_day(pan, y0)
    yv = pan["Y"][h][rows["rt"], rows["ri"]]
    tr = (rows["rt"] + h <= s0 - ml.GAP) & np.isfinite(yv)
    Xtr = rows["XR"][tr]
    ptr = kept[(c, h, y0)]["predict"](Xtr)
    out = []
    for d in (1, 2, 3):
        t = DecisionTreeRegressor(max_depth=d, min_samples_leaf=max(20, int(.01 * len(Xtr))), random_state=0).fit(Xtr, ptr)
        tt = t.tree_
        leaves = [i for i in range(tt.node_count) if tt.children_left[i] < 0]
        leaves.sort(key=lambda i: -tt.value[i, 0, 0])
        buy, cov = [], 0.0
        for i in leaves:
            if tt.value[i, 0, 0] <= 0 or cov >= ml.TOP:
                break
            buy.append(i); cov += tt.n_node_samples[i] / tt.n_node_samples[0]
        td = tree_to_dict(t, pan["names"], buy)
        assert (tree_apply(td, Xtr[:20000], pan["names"]) == t.apply(Xtr[:20000])).all()
        r2 = float(t.score(Xtr, ptr))
        S, sel = tree_picks(pan, rows, td, y0)
        e = ml.evaluate_S(pan, S, sel, h, frm, to, detail=True) if buy else None
        e2 = ml.evaluate_S(pan, S, sel, h, frm, to, cost_mult=2.0) if buy else None
        out.append(dict(depth=d, fit_r2=round(r2, 3), buy_leaf_cover=round(cov, 3), rules=tree_text(td), result=e, double_cost=e2, tree=td))
    return out


# ------------------------------------------------------------------ stage: confirm
def confirm_eval(pan, pred, h, frm, to, full=False):
    e = dict(main=ml.evaluate(pan, pred, h, frm, to, detail=True), double_cost=ml.evaluate(pan, pred, h, frm, to, cost_mult=2.0),
             one_bar_late=ml.evaluate(pan, pred, h, frm, to, late=1), ic=ml.ic_stats(pan, pred, h, frm, to))
    if full:
        e["top5"] = ml.evaluate(pan, pred, h, frm, to, top=.05); e["top20"] = ml.evaluate(pan, pred, h, frm, to, top=.20)
        e["washout"] = washout_overlap(pan, pred, h, frm, to)
    return e


def stage_confirm():
    done = os.path.join(RES, "confirmation.json")
    if os.path.exists(done):
        sys.exit("confirmation.json exists: the 2009-2016 run was already made and is not repeated (PLAN.md section 5).")
    if not os.environ.get("ML_RESULTS"):                       # the real run: the frozen settings must already be in git
        st = subprocess.run(["git", "status", "--porcelain", "--", os.path.join(RES, "frozen.json")], capture_output=True, text=True, cwd=HERE).stdout
        tracked = subprocess.run(["git", "ls-files", "--", os.path.join(RES, "frozen.json")], capture_output=True, text=True, cwd=HERE).stdout
        if st.strip() or not tracked.strip():
            sys.exit("results/frozen.json is not committed: commit the chosen settings before the confirmation run.")
    frozen = jload("frozen.json")
    frm, to = ml.ymd(ml.CONF[0]), ml.ymd(ml.CONF[1], True)
    out = dict(period=[frm, to], started=time.strftime("%Y-%m-%d %H:%M:%S UTC", time.gmtime()))
    for panel in PANELS:
        pan = build(panel)
        rows = ml.make_rows(pan)
        fz = frozen[panel]
        wl = [dict(family=f, **w) for f, w in fz["family_winners"].items()]
        vp = load_preds("val_real_" + panel)
        preds, kept = ml.confirm_panel(pan, rows, wl, vp, keep_for=True, log=log)
        save_preds(preds, "conf_real_" + panel)
        res = dict(benchmarks=ml.bench_table(pan, frm, to), benchmarks_double_cost=ml.bench_table(pan, frm, to, 2.0), winners={})
        pw = fz["panel_winner"]
        for w in wl:
            is_pw = w["setting"] == pw["setting"] and w["h"] == pw["h"]
            e = confirm_eval(pan, preds[(w["setting"], w["h"])], w["h"], frm, to, full=is_pw)
            e.update(setting=w["setting"], h=w["h"], panel_winner=is_pw)
            if is_pw:
                log("  importance, washout overlap and trees for", panel, w["setting"], w["h"])
                e["importance"] = importance(pan, rows, kept, w["setting"], w["h"])
                e["trees"] = distill(pan, rows, kept, w["setting"], w["h"], frm, to)
            res["winners"][w["family"]] = e
            log("  %s %s h%d: alpha t %.2f (%.2f%%/yr), Sharpe %.2f vs hold %.2f" % (panel, w["setting"], w["h"], e["main"]["alpha_t"],
                e["main"]["alpha_yr"], e["main"]["sharpe"], res["benchmarks"]["H"]["sharpe"]))
        out[panel] = res
    jdump(out, "confirmation.json")


# ------------------------------------------------------------------ stage: luck
def stage_luck(name):
    tf = LUCK[name]
    vfrm, vto = ml.ymd(ml.VAL[0]), ml.ymd(ml.VAL[1], True)
    cfrm, cto = ml.ymd(ml.CONF[0]), ml.ymd(ml.CONF[1], True)
    out = dict(run=name, transform=list(tf))
    for panel in PANELS:
        pan = build(panel)
        rows = ml.make_rows(pan, tf)
        log("luck %s %s: %d rows" % (name, panel, len(rows["rt"])))
        table, ch, vp = ml.validate_panel(pan, rows, log)
        wl = winners_list(ch)
        preds, _ = ml.confirm_panel(pan, rows, wl, vp, log=log)
        conf = {}
        for w in wl:
            e = ml.evaluate(pan, preds[(w["setting"], w["h"])], w["h"], cfrm, cto)
            conf[w["family"]] = dict(setting=w["setting"], h=w["h"], val_alpha_t=w["val_alpha_t"], conf_alpha_t=e["alpha_t"], conf_alpha_yr=e["alpha_yr"],
                                     conf_sharpe=e["sharpe"], panel_winner=(w["setting"] == ch["panel"]["setting"] and w["h"] == ch["panel"]["h"]))
        out[panel] = dict(rows=int(len(rows["rt"])), best_val=max(r["alpha_t"] for r in table if r["invested_days"] >= .05),
                          n_ge2=int(sum(r["alpha_t"] >= 2 for r in table)), n_ge3=int(sum(r["alpha_t"] >= 3 for r in table)), winners=conf)
        log("luck %s %s: best val %.2f, settings>=2: %d, winners' confirmation t: %s" % (name, panel, out[panel]["best_val"], out[panel]["n_ge2"],
            {f: float(c["conf_alpha_t"]) for f, c in conf.items()}))
    jdump(out, "luck_%s.json" % name)


def stage_lucktree(name):
    """PLAN.md addition of 2027-01-01: the tree step of section 12 on a luck run's panel winner"""
    tf = LUCK[name]
    lk = jload("luck_%s.json" % name)
    cfrm, cto = ml.ymd(ml.CONF[0]), ml.ymd(ml.CONF[1], True)
    out = dict(run=name)
    for panel in PANELS:
        pan = build(panel)
        rows = ml.make_rows(pan, tf)
        w = [x for x in lk[panel]["winners"].values() if x["panel_winner"]][0]
        _, te, extra = ml.fit_year(pan, rows, w["h"], ml.CONF[0], [w["setting"]], keep=True)
        kept = {(w["setting"], w["h"], ml.CONF[0]): extra[w["setting"]]}
        trees = distill(pan, rows, kept, w["setting"], w["h"], cfrm, cto)
        out[panel] = dict(setting=w["setting"], h=w["h"], trees=[dict(depth=t["depth"], buy_leaf_cover=t["buy_leaf_cover"],
                          alpha_t=t["result"]["alpha_t"] if t["result"] else None, alpha_yr=t["result"]["alpha_yr"] if t["result"] else None,
                          invested_days=t["result"]["invested_days"] if t["result"] else 0.0, rules=[r["when"] for r in t["rules"]]) for t in trees])
        log("lucktree %s %s (%s h%d):" % (name, panel, w["setting"], w["h"]), [(t["depth"], t["alpha_t"]) for t in out[panel]["trees"]])
    jdump(out, "lucktree_%s.json" % name)



# ------------------------------------------------------------------ stage: peek
def same(a, b):
    a = np.asarray(a, dtype=np.float64); b = np.asarray(b, dtype=np.float64)
    return int((~((a == b) | (np.isnan(a) & np.isnan(b)))).sum()), int(a.size)


def stage_peek():
    frozen = jload("frozen.json")
    base = {p: build(p) for p in PANELS}
    basep = {}
    for p in PANELS:
        d = load_preds("val_real_" + p)
        try:
            c = load_preds("conf_real_" + p)
            for k, v in c.items():
                d[k] = v
        except FileNotFoundError:
            pass
        basep[p] = d
    out = dict(cuts=[])
    for cut in (20050630, 20100630, 20140630):
        Cfull = Q.cal()
        ci = int(np.searchsorted(Cfull, cut, side="right")) - 1
        F.reset(garble=ci)
        rec = dict(cut=cut, panels={})
        for p in PANELS:
            g = F.build_panel(base[p]["P"])
            b = base[p]
            k = ci - b["t0"]
            bad = 0; n = 0
            for name in ("X", "featok", "live", "oc", "cc", "noc", "ncc", "washout"):
                x, y = same(b[name][:k + 1], g[name][:k + 1]); bad += x; n += y
            for h in ml.HZ:
                x, y = same(b["NORM"][h][:k + 1], g["NORM"][h][:k + 1]); bad += x; n += y
                x, y = same(b["Y"][h][:k + 1 - h], g["Y"][h][:k + 1 - h]); bad += x; n += y
            w = frozen[p]["panel_winner"]
            rows = ml.make_rows(g)
            year = cut // 10000
            pb = basep[p][(w["setting"], w["h"])]
            pbad = 0; pn = 0
            for yv in (year - 1, year):
                o, te, _ = ml.fit_year(g, rows, w["h"], yv, [w["setting"]])
                pr = o[w["setting"]].astype(np.float32)
                rt, ri = rows["rt"][te], rows["ri"][te]
                m = rt <= k
                x, y = same(pb[rt[m], ri[m]], pr[m]); pbad += x; pn += y
            rec["panels"][p] = dict(input_cells_checked=n, input_mismatches=bad, predictions_checked=pn, prediction_mismatches=pbad)
            log("peek cut %d %s: inputs %d/%d mismatches, predictions %d/%d mismatches" % (cut, p, bad, n, pbad, pn))
        out["cuts"].append(rec)
        F.reset()
    # the shared loader drops a bar as a bad tick when the NEXT bar reverts it: count how often that happens in our symbols
    dropped = {}
    for s in sorted(set(Q.ETF_PANEL) | set(Q.U["stock"]) | {"^VIX", "^VXN", "^TNX", "^IRX", "DX-Y.NYB", "^RUT", "^GSPC", "^N225", "^GDAXI", "VWEHX", "VFITX"}):
        if os.path.exists(Q.fname(s)):
            raw = [z for z in json.load(open(Q.fname(s)))["b"] if Q.SET == "lock" or z[0] <= Q.LOCK]
            d = len(raw) - Q.load(s)["n"]
            if d:
                dropped[s] = d
    out["bars_dropped_by_loader_bad_tick_filter"] = dropped
    out["total_mismatches"] = sum(v["input_mismatches"] + v["prediction_mismatches"] for c in out["cuts"] for v in c["panels"].values())
    jdump(out, "peek.json")
    log("PEEK TEST total mismatches:", out["total_mismatches"], "| bars dropped by the loader's bad-tick filter:", dropped)


if __name__ == "__main__":
    stage = sys.argv[1] if len(sys.argv) > 1 else ""
    if stage == "validate":
        stage_validate()
    elif stage == "confirm":
        stage_confirm()
    elif stage == "luck":
        stage_luck(sys.argv[2])
    elif stage == "lucktree":
        stage_lucktree(sys.argv[2])
    elif stage == "peek":
        stage_peek()
    else:
        sys.exit(__doc__)
