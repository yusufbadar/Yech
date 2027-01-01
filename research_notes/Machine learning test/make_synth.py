"""python3 make_synth.py <dir>  : MADE-UP random prices in the fetcher's file format.

Used ONLY to check that the code runs and that the port matches the JS (no real prices needed for that).
No number from these files appears in RESULTS.md.
"""
import json
import os
import re
import sys
import numpy as np
import yqpy as Q

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
rng = np.random.default_rng(7)
days = np.arange(np.datetime64("1980-01-01"), np.datetime64("2017-01-01"))
dow = (days.astype(int) + 4) % 7
days = days[(dow >= 1) & (dow <= 5)]
days = days[rng.random(len(days)) > 0.035]                      # "holidays"
ymd = np.array([int(str(d).replace("-", "")) for d in days])
T = len(ymd)
mkt = rng.standard_t(4, T) * 0.008 + 0.0003
need = set(Q.ETF_PANEL) | set(Q.U["stock"]) | {"^GSPC", "^VIX", "^VXN", "^TNX", "^IRX", "DX-Y.NYB", "^RUT", "^N225", "^GDAXI", "VWEHX", "VFITX"}
late = {"META": 20120518, "TSLA": 20100629, "GM": 20101118, "KHC": 20150706, "PYPL": 20150706, "SHOP": 20150521, "BABA": 20140919,
        "V": 20080319, "MA": 20060525, "GOOGL": 20040819, "CRM": 20040623, "NFLX": 20020523, "AVGO": 20090806, "NVDA": 19990122,
        "AMZN": 19970515, "SNAP": 20170302, "UBER": 20190510, "PLTR": 20200930, "COIN": 20210414, "NIO": 20180912, "RIVN": 20211110,
        "SPY": 19930129, "QQQ": 19990310, "IWM": 20000526, "DIA": 19980120, "MDY": 19950504, "EFA": 20010827, "EEM": 20030414,
        "EWJ": 19960318, "VGK": 20050310, "FXI": 20041008, "EWZ": 20000714, "SMH": 20000605, "IBB": 20010209, "XBI": 20060206,
        "KRE": 20060622, "XHB": 20060206, "GDX": 20060522, "^VXN": 20010202, "^RUT": 19870910}
for s in Q.SECTORS:
    late[s] = 19981222
for s in sorted(need):
    start = late.get(s, 19800102)
    cls = Q.CLS.get(s, "other")
    beta = 0 if s in ("^TNX", "^IRX", "DX-Y.NYB", "VFITX") else rng.uniform(.6, 1.4)
    sig = rng.uniform(.006, .025)
    r = beta * mkt + rng.standard_t(4, T) * sig * (1 + 0.5 * np.sin(np.arange(T) / 400 + rng.uniform(0, 6)))
    if s in ("^VIX", "^VXN"):
        lv = np.zeros(T); lv[0] = 3.0
        e = -6 * mkt + rng.normal(0, .05, T)
        for t in range(1, T):
            lv[t] = lv[t - 1] + 0.02 * (3.0 - lv[t - 1]) + e[t]
        c = np.exp(lv)
    elif s in ("^TNX", "^IRX"):
        c = np.abs(6 + np.cumsum(rng.normal(0, .05, T))) + .05
    else:
        c = 50 * np.exp(np.cumsum(np.clip(r, -.3, .3)))
    o = np.concatenate([[c[0]], c[:-1]]) * np.exp(rng.normal(0, .004, T))
    hi = np.maximum(o, c) * np.exp(np.abs(rng.normal(0, .006, T)))
    lo = np.minimum(o, c) * np.exp(-np.abs(rng.normal(0, .006, T)))
    if cls == "fund":
        o = hi = lo = c
    vol = np.zeros(T) if cls in ("index", "fund") else np.round(rng.lognormal(15, .5, T) * (1 + 20 * np.abs(r)))
    adjf = np.exp(-np.arange(T)[::-1] * 0.00006) if cls in ("stock", "etf", "sector", "fund") else np.ones(T)   # "dividends"
    m = ymd >= start
    if s in ("^N225", "^GDAXI"):
        m &= rng.random(T) > 0.04                              # foreign holidays
    b = [[int(ymd[t]), float(o[t]), float(max(hi[t], o[t], c[t])), float(min(lo[t], o[t], c[t])), float(c[t]), float(c[t] * adjf[t]), float(vol[t])]
         for t in np.nonzero(m)[0]]
    if b:
        json.dump({"c": cls, "s": s, "b": b}, open(os.path.join(out, re.sub(r"[^\w-]", "_", s) + ".json"), "w"))
print("made-up prices written to", out)
