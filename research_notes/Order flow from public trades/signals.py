"""The 15 signals of PLAN.md and their neighbour settings, built from one month of 1-minute bars.

Every signal is an int8 array on the 1-minute grid: +1 buy, -1 sell, 0 nothing, placed on the LAST minute of the
bar that produced it. The trade then starts at the first trade of the next minute (see study.py).
Rolling windows end at the previous bar (shift(1)), so a signal never sees its own future.
"""
import numpy as np
import pandas as pd

import config as C

W_MIN = 1440          # look-back for z-scores, in minutes


def bad_minutes(b):
    """Minutes with no trade or a break in trade ids, plus BAD_BEFORE minutes before and BAD_AFTER after."""
    raw = np.isnan(b["o"]) | (np.nan_to_num(b["idgap"]) > 0) | ~(b["v"] > 0)
    idx = np.flatnonzero(raw)
    ext = np.zeros(len(raw) + 1, np.int64)
    np.add.at(ext, np.maximum(idx - C.BAD_BEFORE, 0), 1)
    np.add.at(ext, np.minimum(idx + C.BAD_AFTER + 1, len(raw)), -1)
    return raw, np.cumsum(ext)[:-1] > 0


def to_bars(b, B):
    """1-minute arrays -> DataFrame of B-minute bars. Index = position of the bar's last minute on the 1-minute grid."""
    n = (len(b["o"]) // B) * B
    r = lambda k: np.asarray(b[k][:n], float).reshape(-1, B)
    with np.errstate(invalid="ignore"):
        df = pd.DataFrame({
            "o": r("o")[:, 0], "h": r("h").max(1), "l": r("l").min(1), "c": r("c")[:, -1],
            "v": r("v").sum(1), "bv": r("bv").sum(1), "ntr": r("ntr").sum(1), "nord": r("nord").sum(1),
            "lb": r("lb").sum(1), "ls": r("ls").sum(1),
            "vwap": r("vwap")[:, -1], "vsd": r("vsd")[:, -1], "poc": r("poc")[:, -1],
        })
    for lev in C.VA_LEVELS:
        df[f"vah{lev}"] = r(f"vah{lev}")[:, -1]
        df[f"val{lev}"] = r(f"val{lev}")[:, -1]
    df.loc[~(df.v > 0), ["v", "bv", "ntr", "nord"]] = np.nan
    df["pos"] = np.arange(B - 1, n, B)                 # last minute of the bar
    df["tod"] = df.pos % 1440                          # minute of the UTC day
    df["day"] = df.pos // 1440
    return df


def z(x, w):
    p = x.shift(1)
    return (x - p.rolling(w, min_periods=w // 2).mean()) / p.rolling(w, min_periods=w // 2).std()


def sgn(a, cond=True):
    return (np.sign(np.nan_to_num(np.asarray(a, float))) * np.asarray(cond, bool)).astype(np.int8)


def build(b, B, mask=True):
    """Return {signal_name: int8 array on the 1-minute grid}. Names are '<signal>|<setting>'; the first setting is the base."""
    df = to_bars(b, B)
    w = W_MIN // B
    n60, n15 = 60 // B, 15 // B
    c, o, h, l, v = df.c, df.o, df.h, df.l, df.v
    D = 2 * df.bv - v
    dr = D / v
    zV = z(np.log(v), w)
    body = np.log(c / o)
    sig_body = body.shift(1).rolling(w, min_periods=w // 2).std()
    newday = df.day != df.day.shift(1)
    S = {}

    def put(name, arr):
        S[name] = np.asarray(arr, np.int8)

    # 1 delta
    zdr = z(dr, w)
    for k in (2.0, 1.5, 2.5):
        put(f"delta|k={k}", sgn(zdr, zdr.abs() >= k))
    # 2, 3 cumulative-delta imbalance over 15 and 60 minutes
    for name, n in (("cvd15", n15), ("cvd60", n60)):
        imb = D.rolling(n, min_periods=n).sum() / v.rolling(n, min_periods=n).sum()
        zi = z(imb, w)
        for k in (2.0, 1.5, 2.5):
            put(f"{name}|k={k}", sgn(zi, zi.abs() >= k))
    # 4 large orders
    share = (df.lb + df.ls) / v
    for q in (0.5, 0.35, 0.65):
        put(f"large|q={q}", sgn(df.lb - df.ls, share >= q))
    # 5 trade count, 6 average order size
    zN = z(np.log(df.ntr), w)
    zA = z(np.log(v / df.nord), w)
    for k in (2.0, 1.5, 2.5):
        put(f"count|k={k}", sgn(D, zN >= k))
        put(f"avgsize|k={k}", sgn(D, zA >= k))
    # 7 absorption
    for k, m, q in ((2.0, 0.25, 0.3), (1.5, 0.25, 0.3), (2.5, 0.25, 0.3), (2.0, 0.5, 0.3), (2.0, 0.25, 0.2)):
        put(f"absorb|k={k},m={m},dr={q}", sgn(-D, (zV >= k) & (dr.abs() >= q) & (body.abs() <= m * sig_body)))
    # 8 delta divergence
    cvd = D.fillna(0).cumsum()
    for n in (30, 20, 45):
        hi = (c >= c.rolling(n, min_periods=n).max()) & (cvd < cvd.rolling(n, min_periods=n).max())
        lo = (c <= c.rolling(n, min_periods=n).min()) & (cvd > cvd.rolling(n, min_periods=n).min())
        put(f"diverg|n={n}", lo.astype(np.int8) - hi.astype(np.int8))
    # 9 sweep of the prior hour's extreme on heavy one-sided flow, then a delta flip
    sw_lo = (l < l.shift(1).rolling(n60, min_periods=n60).min()) & (zV >= 2) & (dr <= -0.2)
    sw_hi = (h > h.shift(1).rolling(n60, min_periods=n60).max()) & (zV >= 2) & (dr >= 0.2)
    for k in (2, 1, 3):
        after = D.rolling(k, min_periods=k).sum()
        buy = sw_lo.shift(k, fill_value=False) & (after > 0)
        sell = sw_hi.shift(k, fill_value=False) & (after < 0)
        put(f"sweep|k={k}", buy.astype(np.int8) - sell.astype(np.int8))
    # 10 developing value area: close crosses out of it, fade
    cp = c.shift(1)
    for lev in (70, 60, 80):
        vah, val = df[f"vah{lev}"], df[f"val{lev}"]
        ok = (df.tod >= 119) & ~newday
        up = ok & (c > vah) & (cp <= vah.shift(1))
        dn = ok & (c < val) & (cp >= val.shift(1))
        put(f"va_dev|va={lev}", dn.astype(np.int8) - up.astype(np.int8))
    # yesterday's final profile levels (the value at the last minute of the previous UTC day)
    last = df.groupby("day").tail(1).set_index("day")
    prev = lambda col: df.day.map(last[col].shift(1))
    # 11 re-entry into yesterday's value area
    for lev in (70, 60, 80):
        pvah, pval = prev(f"vah{lev}"), prev(f"val{lev}")
        from_above = (cp > pvah) & (c <= pvah) & (c >= pval)
        from_below = (cp < pval) & (c >= pval) & (c <= pvah)
        put(f"va_prior|va={lev}", from_below.astype(np.int8) - from_above.astype(np.int8))
    # 12 yesterday's point of control as support / resistance
    ppoc = prev("poc")
    sup = (cp > ppoc) & (l <= ppoc)
    res = (cp < ppoc) & (h >= ppoc)
    base = (sup & (c > ppoc)).astype(np.int8) - (res & (c < ppoc)).astype(np.int8)
    put("poc_prior|reject", base)
    put("poc_prior|any", sup.astype(np.int8) - res.astype(np.int8))
    first = (base != 0) & ((base != 0).groupby(df.day).cumsum() == 1)
    put("poc_prior|first", base * first)
    # 13 VWAP bands, fade
    ok = (df.tod >= 59) & ~newday
    for k in (2.0, 1.5, 2.5):
        ub, lb_ = df.vwap + k * df.vsd, df.vwap - k * df.vsd
        up = ok & (c > ub) & (cp <= ub.shift(1))
        dn = ok & (c < lb_) & (cp >= lb_.shift(1))
        put(f"vwap_band|k={k}", dn.astype(np.int8) - up.astype(np.int8))
    # 14 VWAP cross, continuation
    up = ok & (c > df.vwap) & (cp <= df.vwap.shift(1))
    dn = ok & (c < df.vwap) & (cp >= df.vwap.shift(1))
    put("vwap_cross|delta", (up & (dr > 0)).astype(np.int8) - (dn & (dr < 0)).astype(np.int8))
    put("vwap_cross|nofilter", up.astype(np.int8) - dn.astype(np.int8))
    put("vwap_cross|delta,zV>=1", (up & (dr > 0) & (zV >= 1)).astype(np.int8) - (dn & (dr < 0) & (zV >= 1)).astype(np.int8))
    # 15 volume burst, continuation
    for k in (2.0, 1.5, 2.5):
        put(f"burst|k={k}", sgn(body, zV >= k))

    # place on the 1-minute grid; no signal on the warm-up day or (mask=True) in bad minutes
    _, bad = bad_minutes(b)
    n1 = len(b["o"])
    out = {}
    pos = df.pos.values
    live = pos >= 1440
    if mask:
        live = live & ~bad[:len(pos) * B].reshape(-1, B).any(1)
    for name, arr in S.items():
        full = np.zeros(n1, np.int8)
        full[pos] = arr * live
        out[name] = full
    return out


BASE = ["delta|k=2.0", "cvd15|k=2.0", "cvd60|k=2.0", "large|q=0.5", "count|k=2.0", "avgsize|k=2.0",
        "absorb|k=2.0,m=0.25,dr=0.3", "diverg|n=30", "sweep|k=2", "va_dev|va=70", "va_prior|va=70",
        "poc_prior|reject", "vwap_band|k=2.0", "vwap_cross|delta", "burst|k=2.0"]


def family(name):
    return name.split("|")[0]
