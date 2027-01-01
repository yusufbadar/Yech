"""The miner's measurements (../Quant ideas backtest/miner.js), ported formula by formula, plus ranks and targets.

Everything at day t uses bars up to the close of day t only. Checked against the JS original by port_check.py.
"""
import math
import numpy as np
import yqpy as Q

HZ = [1, 3, 5, 10]
OWN = ["ibs", "r1", "r3", "r5", "r10", "r20", "m60", "m250", "d10", "d50", "d200", "rsi2", "range", "volume", "gap", "intraday",
       "streak", "pos20", "pos250", "rvol", "volburst", "upvolume", "nightday"]
REL = ["vsmkt5", "vsmkt20", "ibs_vs_group"]
MKT = ["vix", "vix1", "vix5", "vixstretch", "fearpremium", "techfear", "spy_r1", "spy_r5", "spy_r20", "spy_d200", "spy_ibs", "spy_volume",
       "yield5", "yield20", "curve", "curve20", "dollar5", "dollar20", "credit5", "credit20", "small20", "japan1", "europe1",
       "sect_above10", "sect_above200", "sect_spread"]
EXTRA = ["sect_low", "sect_high"]            # the counts behind the washout / meltup flags (the one addition, see PLAN.md)
FLAGS = ["washout", "meltup", "monday", "friday", "monthend", "monthstart", "midmonth", "winter", "expiryweek"]

_own = {}


def reset(**kw):
    _own.clear()
    Q.reset(**kw)


def lag(a, n):
    r = np.full(len(a), np.nan)
    if n < len(a):
        r[n:] = a[:-n] if n else a
    return r


def dret(x):
    r = np.full(len(x), np.nan)
    with np.errstate(invalid="ignore", divide="ignore"):
        r[1:] = x[1:] / x[:-1] - 1
    return r


def _keep(z, ok=None):
    """miner's f() / g(): value from index 260 on, only if finite (and, for own measurements, only if the market traded)"""
    z = np.asarray(z, dtype=np.float64)
    m = np.isfinite(z)
    m[:260] = False
    if ok is not None:
        m &= ok.astype(bool)
    return np.where(m, z, np.nan)


def own_features(s):
    if s in _own:
        return _own[s]
    a = Q.aligned(s)
    if a is None:
        raise RuntimeError("no data for " + s)
    x, o, h, l, ok, vol = a["x"], a["o"], a["h"], a["l"], a["ok"], a["vol"]
    T = len(x)
    with np.errstate(invalid="ignore", divide="ignore"):
        r = dret(x); v = Q.std(r, 60)
        s10, s50, s200 = Q.sma(x, 10), Q.sma(x, 50), Q.sma(x, 200)
        h20, l20, h250, l250 = Q.hi(h, 20), Q.lo(l, 20), Q.hi(x, 250), Q.lo(x, 250)
        rs = Q.rsi(x, 2)
        rg = h - l
        ag, av = Q.sma(rg, 20), Q.sma(vol, 20)
        sd5, sd20 = Q.std(r, 5), Q.std(r, 20)
        st = np.zeros(T)
        rl = r.tolist(); p = 0
        for t in range(1, T):
            z = rl[t]
            p = (p + 1 if p > 0 else 1) if z > 0 else ((p - 1 if p < 0 else -1) if z < 0 else 0)
            st[t] = p
        on = np.full(T, np.nan); idr = np.full(T, np.nan)
        on[1:] = o[1:] / x[:-1] - 1; idr[1:] = x[1:] / o[1:] - 1
        on20, id20 = Q.sma(on, 20), Q.sma(idr, 20)
        vpos = vol > 0
        upv = np.where(vpos & (r > 0), vol, 0.0); dnv = np.where(vpos & ~(r > 0), vol, 0.0)
        uv = np.full(T, np.nan)
        u_ = Q.seqsum(Q._win(upv, 20)); d_ = Q.seqsum(Q._win(dnv, 20))
        uv[19:] = u_ / (u_ + d_); uv[:20] = np.nan
        F = {}
        k = lambda z: _keep(z, ok)
        F["ibs"] = k((x - l) / (h - l))
        F["r1"] = k(r / v)
        for n in (3, 5, 10, 20):
            F["r%d" % n] = k((x / lag(x, n) - 1) / (v * math.sqrt(n)))
        F["m60"] = k(x / lag(x, 60) - 1); F["m250"] = k(x / lag(x, 250) - 1)
        F["d10"] = k(x / s10 - 1); F["d50"] = k(x / s50 - 1); F["d200"] = k(x / s200 - 1)
        F["rsi2"] = k(rs)
        F["range"] = k(rg / lag(ag, 1)); F["volume"] = k(vol / lag(av, 1))
        F["gap"] = k(on / v); F["intraday"] = k(idr / v); F["streak"] = k(st)
        F["pos20"] = k((x - l20) / (h20 - l20)); F["pos250"] = k((x - l250) / (h250 - l250))
        F["rvol"] = k(sd20); F["volburst"] = k(sd5 / v); F["upvolume"] = k(uv); F["nightday"] = k(on20 - id20)
    out = dict(F=F, a=a, r=r, v=v)
    _own[s] = out
    return out


def calendar_bits():
    C = Q.cal(); T = len(C)
    y = C // 10000; m = (C // 100) % 100; d = C % 100
    dow = np.array([(np.datetime64("%04d-%02d-%02d" % (yy, mm, dd)).astype("datetime64[D]").astype(int) + 4) % 7
                    for yy, mm, dd in zip(y, m, d)])               # 0 = Sunday ... 6 = Saturday, like JS getUTCDay
    ym = C // 100
    tdm = np.ones(T, dtype=np.int64); left = np.zeros(T, dtype=np.int64)
    for t in range(1, T):
        tdm[t] = tdm[t - 1] + 1 if ym[t - 1] == ym[t] else 1
    for t in range(T - 2, -1, -1):
        left[t] = left[t + 1] + 1 if ym[t + 1] == ym[t] else 0
    return dict(dow=dow, month=m, dom=d, tdm=tdm, left=left)


def market_features():
    """MK (26 measurements + the two sector counts) and MB (9 flags): the same for every market."""
    C = Q.cal(); T = len(C)
    A = lambda s: Q.aligned(s)
    spy = own_features("SPY")
    MK, MB = {}, {}
    with np.errstate(invalid="ignore", divide="ignore"):
        vix = A("^VIX")["x"]; vr = dret(vix); v10 = Q.sma(vix, 10); sd20 = Q.std(spy["r"], 20)
        g = _keep
        MK["vix"] = g(vix); MK["vix1"] = g(vr); MK["vix5"] = g(vix / lag(vix, 5) - 1); MK["vixstretch"] = g(vix / v10)
        MK["fearpremium"] = g(vix - sd20 * math.sqrt(252) * 100); MK["techfear"] = g(A("^VXN")["x"] / vix)
        for kk in ("r1", "r5", "r20", "d200", "ibs", "volume"):
            MK["spy_" + kk] = spy["F"][kk]
        tnx, irx = A("^TNX")["x"], A("^IRX")["x"]; dx = own_features("DX-Y.NYB")
        MK["yield5"] = g(tnx - lag(tnx, 5)); MK["yield20"] = g(tnx - lag(tnx, 20)); MK["curve"] = g(tnx - irx)
        MK["curve20"] = g((tnx - irx) - (lag(tnx, 20) - lag(irx, 20)))
        MK["dollar5"] = dx["F"]["r5"]; MK["dollar20"] = dx["F"]["r20"]
        hy, tr = A("VWEHX")["x"], A("VFITX")["x"]
        MK["credit5"] = g((hy / tr) / (lag(hy, 5) / lag(tr, 5)) - 1); MK["credit20"] = g((hy / tr) / (lag(hy, 20) / lag(tr, 20)) - 1)
        ru, gs = A("^RUT")["x"], A("^GSPC")["x"]
        MK["small20"] = g((ru / gs) / (lag(ru, 20) / lag(gs, 20)) - 1)
        MK["japan1"] = own_features("^N225")["F"]["r1"]; MK["europe1"] = own_features("^GDAXI")["F"]["r1"]
        SE = [own_features(s) for s in Q.SECTORS]

        def cnt(vals, cond):
            """number of sectors meeting cond; NaN unless all 9 have a value"""
            k = np.zeros(T); m = np.zeros(T)
            for z in vals:
                dfd = ~np.isnan(z)
                m += dfd; k += dfd & cond(np.where(dfd, z, 0.0))
            return np.where(m == 9, k, np.nan)
        lowc = cnt([s["F"]["ibs"] for s in SE], lambda z: z < .2)
        highc = cnt([s["F"]["ibs"] for s in SE], lambda z: z > .8)
        MK["sect_above10"] = g(cnt([s["F"]["d10"] for s in SE], lambda z: z > 0))
        MK["sect_above200"] = g(cnt([s["F"]["d200"] for s in SE], lambda z: z > 0))
        q = np.zeros(T); mm = np.zeros(T)
        for s in SE:                                          # same summation order as the JS loop
            mm = mm + s["r"]; q = q + s["r"] * s["r"]
        mm = mm / 9
        MK["sect_spread"] = g(np.sqrt(q / 9 - mm * mm))
        MK["sect_low"] = g(lowc); MK["sect_high"] = g(highc)
    cb = calendar_bits()
    t260 = np.arange(T) >= 260

    def flag(z):
        return (np.asarray(z, dtype=bool) & t260).astype(np.float64)
    with np.errstate(invalid="ignore"):
        MB["washout"] = flag(lowc >= 7); MB["meltup"] = flag(highc >= 7)
    MB["monday"] = flag(cb["dow"] == 1); MB["friday"] = flag(cb["dow"] == 5)
    MB["monthend"] = flag(cb["left"] <= 3); MB["monthstart"] = flag(cb["tdm"] <= 3)
    MB["midmonth"] = flag((cb["tdm"] >= 8) & (cb["tdm"] <= 13))
    MB["winter"] = flag((cb["month"] >= 11) | (cb["month"] <= 4))
    fri = cb["dom"] + (5 - cb["dow"])
    MB["expiryweek"] = flag((fri >= 15) & (fri <= 21))
    return MK, MB


def rel_features(P):
    """the three 'against the group' measurements; needs the whole panel"""
    own = [own_features(s) for s in P]; spy = own_features("SPY")
    T = len(Q.cal())
    s_ = np.zeros(T); k_ = np.zeros(T)
    for o in own:                                              # same order as the JS loop
        z = o["F"]["ibs"]; dfd = ~np.isnan(z)
        s_ = np.where(dfd, s_ + np.where(dfd, z, 0.0), s_); k_ += dfd
    with np.errstate(invalid="ignore", divide="ignore"):
        pa = np.where(k_ >= 5, s_ / k_, np.nan)
    out = []
    for o in own:
        F = o["F"]
        out.append({"vsmkt5": _keep(F["r5"] - spy["F"]["r5"]), "vsmkt20": _keep(F["r20"] - spy["F"]["r20"]),
                    "ibs_vs_group": _keep(F["ibs"] - pa)})
    return out


def rank250(a, start=0):
    """miner's lohi before the cut: share of the previous 250 values that are lower; needs 200 of them. a: (T,) or (T,N)"""
    a = np.asarray(a, dtype=np.float64)
    one = a.ndim == 1
    if one:
        a = a[:, None]
    T, N = a.shape
    out = np.full((T, N), np.nan)
    s0 = max(250, start)
    W = np.lib.stride_tricks.sliding_window_view(a[s0 - 250:], 251, axis=0)      # (T-s0, N, 251): 250 before + today
    step = 1500
    for i in range(0, W.shape[0], step):
        w = W[i:i + step]
        prev = w[..., :250]; cur = w[..., 250]
        k = (~np.isnan(prev)).sum(-1)
        with np.errstate(invalid="ignore", divide="ignore"):
            b = (prev < cur[..., None]).sum(-1)
            r = b / k
        out[s0 + i:s0 + i + w.shape[0]] = np.where((k >= 200) & ~np.isnan(cur), r, np.nan)
    return out[:, 0] if one else out


def feature_names():
    cont = OWN + REL + MKT + EXTRA
    return [c for c in cont] + [c + "_rank" for c in cont] + FLAGS


def groups():
    """measurement -> the columns it owns (raw and rank together)"""
    names = feature_names()
    g = {}
    for c in OWN + REL + MKT + EXTRA:
        g[c] = [names.index(c), names.index(c + "_rank")]
    for c in FLAGS:
        g[c] = [names.index(c)]
    return g


def build_panel(P, verbose=False):
    """Everything the pipeline needs for one panel, on the calendar from the first trading day of 1994.

    X     (T', N, 117) float32  inputs at the close of each day
    featraw(T', N) bool         the market traded that day and has its basic history (featok = featraw & live)
    Y[h]  (T', N)               open(t+1)->close(t+h) return minus the market's own past normal for that window
    live  (T', N) bool          the market can be bought at the next open (it trades, and its normals exist)
    oc, cc, noc, ncc            a held day's return (open->close on entry day, close->close after) and its past-only normal
    """
    C = Q.cal(); T = len(C)
    t0 = int(np.searchsorted(C, 19940101))
    own = [own_features(s) for s in P]
    rel = rel_features(P)
    MK, MB = market_features()
    N = len(P)
    cont = OWN + REL + MKT + EXTRA
    names = feature_names()
    X = np.full((T - t0, N, len(names)), np.nan, dtype=np.float32)
    rs = t0 - 10
    for j, c in enumerate(OWN + REL):
        raw = np.column_stack([(own[i]["F"][c] if c in OWN else rel[i][c]) for i in range(N)])
        X[:, :, j] = raw[t0:]
        X[:, :, len(cont) + j] = rank250(raw, rs)[t0:]
        if verbose:
            print("  own", c, flush=True)
    for c in MKT + EXTRA:
        j = cont.index(c)
        X[:, :, j] = MK[c][t0:, None]
        X[:, :, len(cont) + j] = rank250(MK[c], rs)[t0:, None]
    for c in FLAGS:
        X[:, :, names.index(c)] = MB[c][t0:, None]
    ok = np.column_stack([o["a"]["ok"] for o in own]).astype(bool)
    featok = ok[t0:] & ~np.isnan(X[:, :, names.index("r1_rank")])
    # ---- targets and normals (past only)
    x = np.column_stack([o["a"]["x"] for o in own]); op = np.column_stack([o["a"]["o"] for o in own])
    Y, RAW, NORM = {}, {}, {}
    with np.errstate(invalid="ignore", divide="ignore"):
        for h in HZ:
            raw = np.full((T, N), np.nan)
            raw[:T - h] = x[h:] / op[1:T - h + 1] - 1
            raw[~ok] = np.nan
            raw[~np.isfinite(raw)] = np.nan
            v = ~np.isnan(raw)
            cs = np.cumsum(np.where(v, raw, 0.0), 0); cn = np.cumsum(v, 0)
            norm = np.full((T, N), np.nan)
            norm[h:] = np.where(cn[:T - h] >= 250, cs[:T - h] / np.maximum(cn[:T - h], 1), np.nan)   # windows ended by the close of t
            RAW[h] = raw[t0:]; NORM[h] = norm[t0:]; Y[h] = (raw - norm)[t0:]
        oc = x / op - 1; cc = np.column_stack([o["r"] for o in own])
        oc[~ok] = np.nan; cc[~ok] = np.nan

        def pastmean(z):
            v = np.isfinite(z)
            cs = np.cumsum(np.where(v, z, 0.0), 0); cn = np.cumsum(v, 0)
            m = np.full(z.shape, np.nan)
            m[1:] = np.where(cn[:-1] >= 250, cs[:-1] / np.maximum(cn[:-1], 1), np.nan)
            return m
        noc, ncc = pastmean(oc), pastmean(cc)
    live = ok[t0:] & (x[t0:] > 0) & ~np.isnan(NORM[10]) & ~np.isnan(noc[t0:])
    return dict(P=list(P), names=names, C=C[t0:].copy(), t0=t0, X=X, featraw=featok, featok=featok & live, live=live, Y=Y, RAW=RAW, NORM=NORM,
                oc=oc[t0:], cc=cc[t0:], noc=noc[t0:], ncc=ncc[t0:], washout=MB["washout"][t0:].copy())


def panel_symbols(name):
    return Q.ETF_PANEL if name == "etf" else [s for s in Q.U["stock"] if Q.load(s) is not None and Q.load(s)["n"] > 260]
