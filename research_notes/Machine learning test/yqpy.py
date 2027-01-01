"""Python port of ../Quant ideas backtest/yq.js (loader, calendar, indicators, backtest, stats).

Same rules as the JS engine: bars after 2016-12-31 are hidden unless YQ_SET=lock (coordinator only);
weights decided at the close of day t are bought at the open of day t+1; costs per side by asset class.
"""
import json
import math
import os
import re
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
DD = os.environ.get("YQ_DATA") or os.path.join(HERE, "data")
LOCK = 20161231
SET = "lock" if os.environ.get("YQ_SET") == "lock" else "dev"

U = {
    "etf": "SPY QQQ IWM DIA MDY EFA EEM EWJ VGK FXI EWZ TLT IEF SHY LQD HYG TIP AGG BIL GLD SLV DBC USO UNG VNQ UUP FXE FXY".split(),
    "sector": "XLF XLK XLE XLV XLI XLP XLY XLU XLB SMH IBB XBI KRE XHB GDX".split(),
    "fund": "VFINX NAESX VUSTX VFITX VFISX VWESX VWEHX VGTSX VEIEX VGSIX VTRIX VEURX VPACX FSAGX PCRIX".split(),
    "index": "^GSPC ^NDX ^DJI ^RUT ^VIX ^VIX3M ^VIX9D ^VVIX ^VXN ^TNX ^IRX ^FVX ^TYX DX-Y.NYB ^FTSE ^GDAXI ^N225 ^HSI".split(),
    "future": "ES=F NQ=F GC=F SI=F HG=F CL=F NG=F ZN=F ZB=F ZC=F ZS=F ZW=F KC=F SB=F CT=F".split(),
    "forex": "EURUSD=X GBPUSD=X USDJPY=X AUDUSD=X USDCAD=X USDCHF=X NZDUSD=X".split(),
    "crypto": "BTC-USD ETH-USD SOL-USD".split(),
    "stock": "AAPL MSFT NVDA AMZN GOOGL META TSLA AMD INTC CSCO ORCL IBM QCOM MU TXN ADBE CRM NFLX JPM BAC C WFC GS MS AIG XOM CVX SLB OXY HAL PFE MRK JNJ ABT BMY GILD UNH CVS WMT TGT COST HD LOW MCD SBUX NKE DIS CMCSA T VZ F GM GE BA CAT DE MMM HON UPS FDX KO PEP PG CL MO KHC M KSS GME PYPL SNAP UBER PLTR COIN SHOP BABA NIO RIVN AVGO LLY V MA BRK-B".split(),
}
CLS = {s: c for c, L in U.items() for s in L}
COST = {"etf": .0003, "sector": .0003, "fund": .0003, "index": .0003, "future": .0002, "forex": .0002, "crypto": .001, "stock": .0005}
ETF_PANEL = "SPY QQQ IWM DIA MDY EFA EEM EWJ VGK FXI EWZ XLF XLK XLE XLV XLI XLP XLY XLU XLB SMH IBB XBI KRE XHB GDX".split()
SECTORS = "XLF XLK XLE XLV XLI XLP XLY XLU XLB".split()

_cache, _AL = {}, {}
_CAL = None
_CASH = None
_GARBLE = None  # calendar index; prices after it are replaced by garbage (peek test)


def reset(data_dir=None, garble=None):
    """Forget everything loaded; optionally point at another data folder or set a peek-test cut."""
    global DD, _CAL, _CASH, _GARBLE
    _cache.clear(); _AL.clear(); _CAL = None; _CASH = None
    if data_dir is not None:
        DD = data_dir
    _GARBLE = garble


def fname(s):
    return os.path.join(DD, re.sub(r"[^\w-]", "_", s) + ".json")


def load(s):
    if s in _cache:
        return _cache[s]
    f = fname(s)
    if not os.path.exists(f):
        return None
    with open(f) as fh:
        b = json.load(fh)["b"]
    if SET == "dev":
        b = [z for z in b if z[0] <= LOCK]
    q = []
    for i in range(len(b)):
        p = q[-1] if q else None
        n = b[i + 1] if i + 1 < len(b) else None
        if p is not None and b[i][0] <= p[0]:
            continue
        if p is not None and n is not None:
            u = b[i][5] / p[5]; v = n[5] / b[i][5]
            if (u > 1.6 or u < .625) and abs(math.log(u * v)) < .15:
                continue
        q.append(b[i])
    a = np.array(q, dtype=np.float64).reshape(-1, 7)
    k = a[:, 5] / a[:, 4]
    cls = CLS.get(s, "other")
    r = dict(s=s, c=cls, n=len(q), d=a[:, 0].astype(np.int64), o=a[:, 1] * k, h=a[:, 2] * k, l=a[:, 3] * k,
             x=a[:, 5].copy(), raw=a[:, 4].copy(), v=a[:, 6].copy(), cost=COST.get(cls, .0005))
    _cache[s] = r
    return r


def cal():
    global _CAL
    if _CAL is None:
        g = load("^GSPC")
        _CAL = g["d"][g["d"] >= 19800101].copy()
    return _CAL


def aligned(s):
    """open/high/low/close on the shared calendar; ok=1 where the market really traded; forward-filled close elsewhere."""
    if s in _AL:
        return _AL[s]
    D = load(s)
    if D is None:
        return None
    C = cal(); T = len(C)
    k = np.searchsorted(D["d"], C, side="right") - 1      # last own bar at or before the calendar day
    has = k >= 0
    kk = np.where(has, k, 0)
    hit = has & (D["d"][kk] == C)
    o = np.full(T, np.nan); h = o.copy(); l = o.copy(); x = o.copy()
    x[has] = D["x"][kk[has]]
    o[has] = x[has]; h[has] = x[has]; l[has] = x[has]
    o[hit] = D["o"][kk[hit]]; h[hit] = D["h"][kk[hit]]; l[hit] = D["l"][kk[hit]]
    vol = np.full(T, np.nan)
    vv = D["v"][kk]
    m = hit & (vv > 0)
    vol[m] = vv[m]
    ok = hit.astype(np.uint8)
    if _GARBLE is not None:                               # same garbage as yq.js alignedCut
        c = _GARBLE
        t = np.arange(c + 1, T)
        g = x[c] * (1 + ((t * 7919) % 13 - 6) / 10)
        o[c + 1:] = g; h[c + 1:] = g; l[c + 1:] = g; x[c + 1:] = g; ok[c + 1:] = 1
        vol[c + 1:] = 1e6 * (1 + (t * 31) % 7)
    r = dict(s=s, c=D["c"], cost=D["cost"], o=o, h=h, l=l, x=x, ok=ok, vol=vol)
    _AL[s] = r
    return r


def cash():
    global _CASH
    if _CASH is None:
        x = aligned("^IRX")["x"]
        _CASH = np.where(x > 0, x, 0.0) / 100 / 252
    return _CASH


# ---- indicators (all causal: value at t uses bars <= t). Same definitions as yq.js.
def sma(a, n):
    """mean of the last n values; NaN unless all n are present (same running add/subtract as yq.js, so the bits match)"""
    L = [float(z) for z in a]
    r = [math.nan] * len(L)
    s = 0.0; k = 0
    for i, z in enumerate(L):
        if z == z:
            s += z; k += 1
        if i >= n:
            u = L[i - n]
            if u == u:
                s -= u; k -= 1
        if k == n:
            r[i] = s / n
    return np.array(r)


def _win(a, n):
    return np.lib.stride_tricks.sliding_window_view(a, n)


def seqsum(w):
    """sum along the last axis in strict left-to-right order (numpy's own sum is pairwise and differs in the last bit)"""
    s = np.zeros(w.shape[:-1])
    for j in range(w.shape[-1]):
        s = s + w[..., j]
    return s


def std(a, n):
    """population std of the valid values in the last n, needs 80% of them present"""
    a = np.asarray(a, dtype=np.float64)
    r = np.full(len(a), np.nan)
    if len(a) < n:
        return r
    w = _win(a, n)
    v = ~np.isnan(w)
    k = v.sum(1)
    z = np.where(v, w, 0.0)
    s = seqsum(z); q = seqsum(z * z)
    with np.errstate(invalid="ignore", divide="ignore"):
        m = s / k
        out = np.sqrt(np.maximum(0.0, q / k - m * m))
    r[n - 1:] = np.where(k >= n * .8, out, np.nan)
    return r


def hi(a, n):
    a = np.asarray(a, dtype=np.float64)
    r = np.full(len(a), np.nan)
    if len(a) >= n:
        r[n - 1:] = np.where(np.isnan(_win(a, n)), -np.inf, _win(a, n)).max(1)
    return r


def lo(a, n):
    a = np.asarray(a, dtype=np.float64)
    r = np.full(len(a), np.nan)
    if len(a) >= n:
        r[n - 1:] = np.where(np.isnan(_win(a, n)), np.inf, _win(a, n)).min(1)
    return r


def rsi(a, n):
    r = np.full(len(a), np.nan)
    u = d = 0.0
    for i in range(1, len(a)):
        c = a[i] - a[i - 1]
        if c != c:
            continue
        g = max(c, 0.0); l = max(-c, 0.0)
        if i <= n:
            u += g / n; d += l / n
        else:
            u = (u * (n - 1) + g) / n; d = (d * (n - 1) + l) / n
        if i >= n:
            r[i] = 100.0 if d == 0 else 100 - 100 / (1 + u / d)
    return r


# ---- the backtest: W = {sym: array(T)} wanted share at the close of t, bought at the open of t+1
def run(W, frm=19000101, to=99999999, cost_mult=1.0, financing=True):
    C = cal(); T = len(C); cs = cash()
    R = np.zeros(T); TO = np.zeros(T); EX = np.zeros(T)
    for s, w in W.items():
        a = aligned(s)
        if a is None:
            raise RuntimeError("no data " + s)
        w = np.nan_to_num(np.asarray(w, dtype=np.float64))
        x, o = a["x"], a["o"]
        wo = np.zeros(T); wn = np.zeros(T)
        wo[2:] = w[:-2]; wn[2:] = w[1:-1]
        with np.errstate(invalid="ignore", divide="ignore"):
            xp = np.concatenate([[np.nan], x[:-1]])
            valid = (xp > 0) & (x > 0)
            valid[:2] = False
            g = wo * (o / xp - 1) + wn * (x / o - 1)
        tr = np.abs(wn - wo)
        R += np.where(valid, g - tr * a["cost"] * cost_mult, 0.0)
        TO += np.where(valid, tr, 0.0)
        EX += np.where(valid, wn, 0.0)
    if financing:
        idle = 1 - EX
        add = np.where(idle >= 0, idle * cs, idle * (cs + .005 / 252))
        add[:2] = 0
        R += add
    m = (C >= frm) & (C <= to)
    m[:2] = False
    n = int(m.sum())
    return dict(r=R[m], d=C[m], turnover=float(TO[m].sum() / (n / 252)) if n else 0.0, exposure=float(EX[m].mean()) if n else 0.0)


def hold(s, **kw):
    a = aligned(s)
    return run({s: (a["x"] > 0).astype(float)}, **kw)


def _cash_on(d):
    C = cal()
    return cash()[np.searchsorted(C, d)]


def stats(res):
    r, d = res["r"], res["d"]
    n = len(r)
    if not n:
        return None
    eq = np.cumprod(1 + r)
    pk = np.maximum.accumulate(np.maximum(eq, 1.0))
    mdd = float((eq / pk - 1).min())
    e = r - _cash_on(d)
    m = e.mean(); sd = math.sqrt(max((e * e).mean() - m * m, 0.0))
    return dict(n=n, years=round(n / 252, 1), cagr=round((eq[-1] ** (252 / n) - 1) * 100, 2), vol=round(sd * math.sqrt(252) * 100, 2),
                sharpe=round(m / sd * math.sqrt(252), 3) if sd > 0 else 0.0, maxdd=round(min(mdd, 0.0) * 100, 1),
                t=round(m / sd * math.sqrt(n), 2) if sd > 0 else 0.0, total=round((eq[-1] - 1) * 100))


def alpha(res, *bens):
    """OLS of the rule's return over T-bills on one or more benchmarks' returns over T-bills -> betas, alpha %/yr, alpha t."""
    d = res["d"]; c = _cash_on(d)
    cols = []
    for b in bens:
        if not (len(b["d"]) == len(d) and (b["d"] == d).all()):
            raise RuntimeError("benchmark dates differ")
        cols.append(b["r"] - c)
    Y = res["r"] - c
    n = len(Y)
    if n < 30:
        return dict(alphaYr=0.0, t=0.0, n=n, beta=[0.0] * len(cols))
    X = np.column_stack([np.ones(n)] + cols)
    XtX = X.T @ X
    try:
        inv = np.linalg.inv(XtX)
    except np.linalg.LinAlgError:
        inv = np.linalg.pinv(XtX)
    be = inv @ (X.T @ Y)
    res_ = Y - X @ be
    s2 = (res_ @ res_) / (n - X.shape[1])
    se = math.sqrt(max(s2 * inv[0, 0], 0.0))
    return dict(alphaYr=round(be[0] * 252 * 100, 2), t=round(be[0] / se, 2) if se > 0 else 0.0, n=n, beta=[round(float(x), 2) for x in be[1:]])


def fmt(st):
    return f"{st['cagr']}%/yr vol {st['vol']} Sharpe {st['sharpe']} maxDD {st['maxdd']}% t {st['t']} ({st['years']}y)" if st else "none"
