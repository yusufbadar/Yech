"""Models, walk-forward fitting, the trading rule and its scoring. Everything PLAN.md fixes lives here."""
import math
import os
import warnings
import numpy as np
import lightgbm as lgb
from sklearn.linear_model import LogisticRegression
import yqpy as Q
import features as F

NT = int(os.environ.get("ML_THREADS", "4"))
HZ = F.HZ
GAP = 10
VAL = (2002, 2008)
CONF = (2009, 2016)
TOP = 0.10
CONFIGS = (["ridge_c0.1", "ridge_c1", "ridge_c10", "logit_c0.1", "logit_c1", "logit_c10"]
           + ["gbt_%s_d%d_n%d" % (o, d, n) for o in ("reg", "sign") for d in (2, 3) for n in (100, 300)]
           + ["rf_%s_d%d" % (o, d) for o in ("reg", "sign") for d in (4, 6)])
FAMILIES = ["ridge", "logit", "gbt", "rf"]


def family(c):
    return c.split("_")[0]


# ------------------------------------------------------------------ rows
def make_rows(pan, transform=None):
    """Long table of (day, market) rows. transform = ('slide', days) or ('shuffle', seed) moves the INPUTS in time (luck checks)."""
    X, fr = pan["X"], pan["featraw"]
    if transform is not None:
        kind, arg = transform
        L = X.shape[0]
        idx = (np.arange(L) - arg) % L if kind == "slide" else np.random.default_rng(arg).permutation(L)
        X = X[idx]; fr = fr[idx]
    ok = fr & pan["live"]
    rt, ri = np.nonzero(ok)
    return dict(rt=rt, ri=ri, XR=np.ascontiguousarray(X[ok]), yr=(pan["C"] // 10000)[rt], ok=ok)


def first_day(pan, year):
    return int(np.searchsorted(pan["C"], year * 10000 + 101))


def linear_prep(rows, s0):
    """median fill, clip at the 0.5/99.5 percentiles, z-score: all from rows at least 20 days before the test year"""
    B = rows["XR"][rows["rt"] <= s0 - 2 * GAP]
    S = np.sort(B, axis=0)                               # NaN sorts last
    n = (~np.isnan(B)).sum(0)
    cols = np.arange(B.shape[1])

    def q(p):
        v = S[np.clip(np.round(p * (n - 1)).astype(int), 0, max(len(S) - 1, 0)), cols]
        return np.where(n > 0, v, 0.0).astype(np.float32)
    med, lo, hi = q(.5), q(.005), q(.995)
    tf0 = lambda Xr: np.clip(np.where(np.isnan(Xr), med, Xr), lo, hi)
    Zb = tf0(B)
    mu = Zb.mean(0, dtype=np.float64); sd = Zb.std(0, dtype=np.float64)
    sd[sd < 1e-9] = 1.0
    return lambda Xr: ((tf0(Xr) - mu) / sd).astype(np.float64)


def fit_year(pan, rows, h, year, want, prep_cache=None, keep=False):
    """Fit every wanted setting for one horizon and one test year. Returns ({setting: predictions for the test rows}, test mask, extras)."""
    s0 = first_day(pan, year)
    y = pan["Y"][h][rows["rt"], rows["ri"]]
    tr = (rows["rt"] + h <= s0 - GAP) & np.isfinite(y)      # target window ended at least 10 trading days before the test year
    te = rows["yr"] == year
    out, extra = {}, {}
    if tr.sum() < 2000 or te.sum() == 0:
        return out, te, extra
    ytr = y[tr]
    lo, hi = np.quantile(ytr, [.01, .99])
    yc = np.clip(ytr, lo, hi); ys = (ytr > 0).astype(np.float64)
    n = int(tr.sum())
    fams = {family(c) for c in want}
    Xtr = rows["XR"][tr]; Xte = rows["XR"][te]
    nf = Xtr.shape[1]
    if fams & {"ridge", "logit"}:
        key = (id(rows), year)
        if prep_cache is not None and key in prep_cache:
            tf = prep_cache[key]
        else:
            tf = linear_prep(rows, s0)
            if prep_cache is not None:
                prep_cache.clear(); prep_cache[key] = tf
        Ztr = tf(Xtr); Zte = tf(Xte)
        if "ridge" in fams:
            G = Ztr.T @ Ztr; ybar = yc.mean(); b = Ztr.T @ (yc - ybar)
            for c in want:
                if family(c) == "ridge":
                    pen = float(c.split("_c")[1]) * n
                    w = np.linalg.solve(G + pen * np.eye(nf), b)
                    out[c] = Zte @ w + ybar
                    if keep:
                        extra[c] = dict(predict=(lambda X_, w=w, ybar=ybar, tf=tf: tf(X_) @ w + ybar), imp=np.abs(w))
        if "logit" in fams:
            for c in want:
                if family(c) == "logit":
                    pen = float(c.split("_c")[1]) * n
                    with warnings.catch_warnings():
                        warnings.simplefilter("ignore")
                        m = LogisticRegression(C=4.0 / pen, solver="newton-cholesky", max_iter=100).fit(Ztr, ys)
                    out[c] = m.predict_proba(Zte)[:, 1] - .5
                    if keep:
                        extra[c] = dict(predict=(lambda X_, m=m, tf=tf: m.predict_proba(tf(X_))[:, 1] - .5), imp=np.abs(m.coef_[0]))
    if fams & {"gbt", "rf"}:
        base = dict(min_data_in_leaf=max(20, int(.01 * n)), max_bin=63, seed=1, deterministic=True, force_col_wise=True,
                    num_threads=NT, verbose=-1, feature_pre_filter=False)
        for obj, lab in (("reg", yc), ("sign", ys)):
            w_obj = [c for c in want if family(c) in ("gbt", "rf") and c.split("_")[1] == obj]
            if not w_obj:
                continue
            ds = lgb.Dataset(Xtr, label=lab, params=dict(max_bin=63, feature_pre_filter=False, verbose=-1), free_raw_data=False)
            off = .5 if obj == "sign" else 0.0
            objective = "binary" if obj == "sign" else "regression"
            for d in (2, 3):
                ws = [c for c in w_obj if c.startswith("gbt_%s_d%d_" % (obj, d))]
                if not ws:
                    continue
                rounds = max(int(c.split("_n")[1]) for c in ws)
                bst = lgb.train(dict(base, objective=objective, learning_rate=.03, num_leaves=2 ** d, max_depth=d, bagging_fraction=.5,
                                     bagging_freq=1, feature_fraction=.5, lambda_l2=10.0), ds, num_boost_round=rounds)
                for c in ws:
                    k = int(c.split("_n")[1])
                    out[c] = bst.predict(Xte, num_iteration=k, num_threads=NT) - off
                    if keep:
                        extra[c] = dict(predict=(lambda X_, bst=bst, k=k, off=off: bst.predict(X_, num_iteration=k, num_threads=NT) - off),
                                        imp=bst.feature_importance(importance_type="gain", iteration=k))
            for d in (4, 6):
                c = "rf_%s_d%d" % (obj, d)
                if c not in w_obj:
                    continue
                bst = lgb.train(dict(base, objective=objective, boosting="rf", num_leaves=2 ** d, max_depth=d, bagging_fraction=.3,
                                     bagging_freq=1, feature_fraction_bynode=.33, lambda_l2=0.0), ds, num_boost_round=200)
                out[c] = bst.predict(Xte, num_threads=NT) - off
                if keep:
                    extra[c] = dict(predict=(lambda X_, bst=bst, off=off: bst.predict(X_, num_threads=NT) - off),
                                    imp=bst.feature_importance(importance_type="gain"))
    return out, te, extra


def walk_forward(pan, rows, want, years, keep=False, log=None):
    """want = {horizon: [settings]}. Returns preds[(setting, h)] = (T', N) array, NaN where no prediction; and kept models."""
    Tn, N = pan["live"].shape
    preds = {(c, h): np.full((Tn, N), np.nan, dtype=np.float32) for h in want for c in want[h]}
    kept = {}
    cache = {}
    for year in years:
        for h in want:
            if not want[h]:
                continue
            out, te, extra = fit_year(pan, rows, h, year, want[h], cache, keep)
            for c, p in out.items():
                preds[(c, h)][rows["rt"][te], rows["ri"][te]] = p
            if keep:
                for c, e in extra.items():
                    kept[(c, h, year)] = dict(e, te=te)
        if log:
            log("  fitted %d" % year)
    return preds, kept


# ------------------------------------------------------------------ the rule
def picks(pred, top=TOP):
    """slots = top 10% (rounded up) of the markets with a prediction; a slot is used only if the prediction is above zero"""
    fin = np.isfinite(pred)
    n = fin.sum(1); k = np.ceil(top * n).astype(int)
    p = np.where(fin, pred, -np.inf)
    order = np.argsort(-p, axis=1, kind="stable")
    rank = np.empty_like(order)
    rank[np.arange(p.shape[0])[:, None], order] = np.arange(p.shape[1])[None, :]
    sel = (rank < k[:, None]) & (p > 0)
    return np.where(sel, 1.0 / np.maximum(k, 1)[:, None], 0.0), sel


def tranche(S, h):
    """account in h equal parts, one part bought each day and held h days"""
    W = np.zeros_like(S)
    for j in range(h):
        W[j:] += S[:S.shape[0] - j] if j else S
    return W / h


def full_weights(pan, Wp, late=0):
    T = len(Q.cal()); t0 = pan["t0"]
    out = {}
    for i, s in enumerate(pan["P"]):
        if Wp[:, i].any():
            w = np.zeros(T)
            w[t0 + late:] = Wp[:Wp.shape[0] - late, i] if late else Wp[:, i]
            out[s] = w
    if not out:
        out[pan["P"][0]] = np.zeros(T)
    return out


def ymd(year, end=False):
    return year * 10000 + (1231 if end else 101)


_bench = {}


def benchmarks(pan, frm, to, cost_mult=1.0):
    """(H) the panel held equally, (W1) washout on SPY, (W2) washout on the whole panel, (SPY) SPY held"""
    key = (id(pan), frm, to, cost_mult)
    if key in _bench:
        return _bench[key]
    live = pan["live"].astype(float)
    nl = live.sum(1, keepdims=True)
    H = np.where(nl > 0, live / np.maximum(nl, 1), 0.0)
    s = pan["washout"] > 0
    w3 = s.copy(); w3[1:] |= s[:-1]; w3[2:] |= s[:-2]
    T = len(Q.cal()); wspy = np.zeros(T); wspy[pan["t0"]:] = w3
    b = dict(H=Q.run(full_weights(pan, H), frm, to, cost_mult),
             W2=Q.run(full_weights(pan, H * w3[:, None]), frm, to, cost_mult),
             W1=Q.run({"SPY": wspy}, frm, to, cost_mult),
             SPY=Q.hold("SPY", frm=frm, to=to, cost_mult=cost_mult), w3=w3)
    _bench[key] = b
    return b


def miner_style(pan, sel, h, frm, to):
    """average return of held positions minus each market's own past normal for that kind of day; one number per day; before costs"""
    Tn, N = sel.shape
    num = np.zeros(Tn); cnt = np.zeros(Tn)
    for j in range(h):
        sh = np.zeros((Tn, N), dtype=bool)
        sh[1 + j:] = sel[:Tn - 1 - j]
        ex = (pan["oc"] - pan["noc"]) if j == 0 else (pan["cc"] - pan["ncc"])
        ok = sh & np.isfinite(ex)
        num += np.where(ok, ex, 0.0).sum(1); cnt += ok.sum(1)
    m = (pan["C"] >= frm) & (pan["C"] <= to) & (cnt > 0)
    d = num[m] / cnt[m]
    if len(d) < 20 or d.std() == 0:
        return dict(days=int(len(d)), bp=0.0, t=0.0)
    return dict(days=int(len(d)), bp=round(float(d.mean()) * 1e4, 2), t=round(float(d.mean() / d.std() * math.sqrt(len(d))), 2))


def evaluate_S(pan, S, sel, h, frm, to, cost_mult=1.0, late=0, detail=False, mask=None):
    """Trade slot weights S (decided at each close) with an h-day hold; score against the panel held equally."""
    Wp = tranche(S, h)
    if mask is not None:
        Wp = Wp * mask[:, None]
    res = Q.run(full_weights(pan, Wp, late), frm, to, cost_mult)
    b = benchmarks(pan, frm, to, cost_mult)
    st = Q.stats(res); al = Q.alpha(res, b["H"])
    inp = (pan["C"] >= frm) & (pan["C"] <= to)
    out = dict(alpha_t=al["t"], alpha_yr=al["alphaYr"], beta=al["beta"][0], cagr=st["cagr"], vol=st["vol"], sharpe=st["sharpe"], maxdd=st["maxdd"],
               invested_days=round(float((Wp[inp].sum(1) > 1e-12).mean()), 3), exposure=round(res["exposure"], 3), turnover=round(res["turnover"], 1))
    if detail:
        hs = Q.stats(b["H"])
        cash_yr = float(Q._cash_on(res["d"]).mean() * 252 * 100)
        out["at_hold_vol"] = round(cash_yr + st["sharpe"] * hs["vol"], 2)
        al2 = Q.alpha(res, b["H"], b["W2"])
        out["alpha_t_given_washout"] = al2["t"]; out["alpha_yr_given_washout"] = al2["alphaYr"]
        out["miner_style"] = miner_style(pan, sel, h, frm, to)
        yrs = res["d"] // 10000
        out["by_year"] = {int(y_): [round(float(np.prod(1 + res["r"][yrs == y_]) - 1) * 100, 1), round(float(np.prod(1 + b["H"]["r"][yrs == y_]) - 1) * 100, 1)]
                          for y_ in np.unique(yrs)}
    return out


def evaluate(pan, pred, h, frm, to, cost_mult=1.0, late=0, top=TOP, detail=False, mask=None):
    S, sel = picks(pred, top)
    return evaluate_S(pan, S, sel, h, frm, to, cost_mult, late, detail, mask)


def bench_table(pan, frm, to, cost_mult=1.0):
    b = benchmarks(pan, frm, to, cost_mult)
    out = {}
    for k in ("H", "W1", "W2", "SPY"):
        st = Q.stats(b[k])
        ref = b["SPY"] if k == "W1" else b["H"]
        al = Q.alpha(b[k], ref) if k in ("W1", "W2") else dict(t=0.0, alphaYr=0.0, beta=[1.0])
        out[k] = dict(cagr=st["cagr"], vol=st["vol"], sharpe=st["sharpe"], maxdd=st["maxdd"], exposure=round(b[k]["exposure"], 3),
                      turnover=round(b[k]["turnover"], 1), alpha_t=al["t"], alpha_yr=al["alphaYr"], beta=al["beta"][0])
    return out


def ic_stats(pan, pred, h, frm, to):
    """per-day rank correlation between prediction and target, every h-th day so windows do not overlap (information only)"""
    C = pan["C"]; y = pan["Y"][h]
    days = np.nonzero((C >= frm) & (C <= to))[0][::h]
    v = []
    for t in days:
        m = np.isfinite(pred[t]) & np.isfinite(y[t])
        if m.sum() >= 5:
            a = pred[t][m].argsort().argsort().astype(float); b_ = y[t][m].argsort().argsort().astype(float)
            if a.std() > 0 and b_.std() > 0:
                v.append(np.corrcoef(a, b_)[0, 1])
    v = np.array(v)
    if len(v) < 20:
        return dict(n=int(len(v)), ic=0.0, t=0.0)
    return dict(n=int(len(v)), ic=round(float(v.mean()), 4), t=round(float(v.mean() / v.std() * math.sqrt(len(v))), 2))


# ------------------------------------------------------------------ choosing (validation years only)
def choose(table):
    """table rows: dict(setting, h, alpha_t, invested_days). Panel winner = best alpha t with a position on >= 5% of days."""
    ok = [r for r in table if r["invested_days"] >= .05]
    win = {}
    for fam in FAMILIES:
        c = [r for r in ok if family(r["setting"]) == fam]
        if c:
            b = max(c, key=lambda r: r["alpha_t"])
            win[fam] = dict(setting=b["setting"], h=b["h"], val_alpha_t=b["alpha_t"])
    panel = max(win.values(), key=lambda r: r["val_alpha_t"]) if win else None
    return dict(family=win, panel=panel)


def validate_panel(pan, rows, log=None):
    """All 72 (setting x horizon) rules on the validation years. Returns the table, the winners and the predictions."""
    want = {h: list(CONFIGS) for h in HZ}
    preds, _ = walk_forward(pan, rows, want, range(VAL[0], VAL[1] + 1), log=log)
    frm, to = ymd(VAL[0]), ymd(VAL[1], True)
    table = []
    for (c, h), p in preds.items():
        e = evaluate(pan, p, h, frm, to)
        table.append(dict(setting=c, h=h, **e))
    return table, choose(table), preds


def confirm_panel(pan, rows, winners, val_preds=None, keep_for=None, log=None):
    """Winners on the confirmation years. Validation-year predictions (if given) only seed the positions carried into January 2009."""
    want = {h: [] for h in HZ}
    for w in winners:
        if w["setting"] not in want[w["h"]]:
            want[w["h"]].append(w["setting"])
    keep = keep_for is not None
    preds, kept = walk_forward(pan, rows, want, range(CONF[0], CONF[1] + 1), keep=keep, log=log)
    if val_preds is not None:
        for k, p in preds.items():
            if k in val_preds:
                m = np.isnan(p)
                p[m] = val_preds[k][m]
    return preds, kept
