"""python3 port_check.py <dir with port_<panel>.f64/.json>  : Python port against the miner's own JS, number by number."""
import json
import os
import sys
import numpy as np
import features as F
import yqpy as Q

d = sys.argv[1]
bad = 0
for panel in ("etf", "stock"):
    meta = json.load(open(os.path.join(d, "port_%s.json" % panel)))
    L = meta["L"]
    J = np.fromfile(os.path.join(d, "port_%s.f64" % panel)).reshape(len(meta["names"]), L)
    P = F.panel_symbols(panel)
    assert P == meta["P"], "panel lists differ"
    pan = F.build_panel(P)
    assert len(pan["C"]) == L and pan["C"][0] == meta["first"]
    names = pan["names"]
    worst = 0.0; nanmis = 0; cells = 0; big = 0; wname = ""
    for row, nm in enumerate(meta["names"]):
        parts = nm.split("|")
        kind, k = parts[0], parts[1]
        if kind in ("own", "ownrank"):
            col = names.index(k + ("_rank" if kind == "ownrank" else "")); mine = pan["X"][:, P.index(parts[2]), col]
        elif kind in ("mkt", "mktrank"):
            col = names.index(k + ("_rank" if kind == "mktrank" else "")); mine = pan["X"][:, 0, col]
        else:
            mine = pan["X"][:, 0, names.index(k)]
        js = J[row].astype(np.float32)                      # the panel is stored as float32
        a, b = np.isnan(js), np.isnan(mine)
        nanmis += int((a != b).sum()); cells += L
        both = ~a & ~b
        if both.any():
            df = np.abs(js[both].astype(np.float64) - mine[both]) / np.maximum(1.0, np.abs(js[both]))
            m = float(df.max()); big += int((df > 1e-9).sum())
            if m > worst:
                worst, wname = m, nm
    print(f"{panel}: {len(meta['names'])} series, {cells} cells; missing-value mismatches {nanmis}; "
          f"cells differing by more than 1e-9: {big}; largest difference {worst:.2e} ({wname})")
    bad += nanmis + big
st = Q.stats(Q.hold("SPY", frm=20030101))
print("python engine: hold SPY 2003-2016", Q.fmt(st))
print("PORT CHECK", "PASSED" if bad == 0 else "FAILED: %d cells differ" % bad)
sys.exit(0 if bad == 0 else 1)
