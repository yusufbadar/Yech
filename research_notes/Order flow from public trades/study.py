"""Outcomes, normal returns, day-clustered t-values, the 470-test search, the time-slid luck check.

    python3 study.py            # DISCOVER + CONFIRM (never touches LOCK), writes results/*.csv and *.md
"""
import json
import os
import sys

import numpy as np
import pandas as pd

import config as C
import signals as SG

DAY_MS = 86_400_000


def load_block(sym, ym):
    p = C.bar_path(sym, ym)
    if not os.path.exists(p):
        return None
    with np.load(p) as f:
        return {k: f[k] for k in f.files}


def forward(b):
    """fwd[h][t] = log return from the first trade of minute t+1 to the first trade of minute t+1+h.
    NaN if any minute of that window is bad, or on the warm-up day."""
    o = b["o"]
    n = len(o)
    _, bad = SG.bad_minutes(b)
    cb = np.concatenate([[0], np.cumsum(bad)])           # cb[i] = bad minutes before i
    lo = np.log(o)
    out = {}
    t = np.arange(n)
    for h in C.HORIZONS:
        f = np.full(n, np.nan)
        ok = t + 1 + h < n
        tt = t[ok]
        f[tt] = lo[tt + 1 + h] - lo[tt + 1]
        nb = cb[tt + 2 + h] - cb[tt + 1]                 # bad minutes in [t+1, t+1+h]
        f[tt[nb > 0]] = np.nan
        f[:1440] = np.nan
        out[h] = f
    return out


class Period:
    """All months of one part, per symbol, concatenated on the 1-minute grid."""

    def __init__(self, months, bar_sizes=C.BAR_SIZES, with_signals=True, names=None):
        self.months, self.missing = [], []
        self.sym = {}
        for s in C.SYMBOLS:
            fw, sg, day, slot, sp_next, vol, blk = {h: [] for h in C.HORIZONS}, {}, [], [], [], [], []
            for i, ym in enumerate(months):
                b = load_block(s, ym)
                if b is None:
                    self.missing.append((s, ym))
                    continue
                n = len(b["o"])
                f = forward(b)
                for h in C.HORIZONS:
                    fw[h].append(f[h])
                t = np.arange(n)
                day.append(int(b["t0"][0] // DAY_MS) + t // 1440)
                slot.append(((t + 1) % 1440) // C.TOD_SLOT)
                with np.errstate(invalid="ignore", divide="ignore"):
                    sp = b["flip_sum"] / b["flip_cnt"]
                sp_next.append(np.concatenate([sp[1:], [np.nan]]))
                blk.append(np.full(n, i))
                if with_signals:
                    for B in bar_sizes:
                        for name, arr in SG.build(b, B).items():
                            if names is None or (name, B) in names:
                                sg.setdefault((name, B), []).append(arr)
            if not day:
                continue
            d = {"fwd": {h: np.concatenate(v) for h, v in fw.items()}, "day": np.concatenate(day),
                 "slot": np.concatenate(slot), "sp_next": np.concatenate(sp_next), "blk": np.concatenate(blk),
                 "sig": {k: np.concatenate(v) for k, v in sg.items()}}
            # normal return: mean over all valid minutes, same symbol, same part, same 15-minute slot of the day
            d["abn"] = {}
            for h in C.HORIZONS:
                f = d["fwd"][h]
                okk = np.isfinite(f)
                nslot = 1440 // C.TOD_SLOT
                base = np.bincount(d["slot"][okk], f[okk], nslot) / np.maximum(np.bincount(d["slot"][okk], minlength=nslot), 1)
                d["abn"][h] = f - base[d["slot"]]
            self.sym[s] = d
        self.names = sorted({k for d in self.sym.values() for k in d["sig"]})

    def events(self, key, h, slide=0, late=0, raw=False):
        """Signed returns of every event of signal `key` over both symbols.
        slide = days the signal is moved (luck check); late = minutes the entry is delayed."""
        xs, ds, ss, sy = [], [], [], []
        for si, (s, d) in enumerate(self.sym.items()):
            sig = d["sig"][key]
            if slide:
                sig = np.roll(sig, slide * 1440)
            ev = np.flatnonzero(sig)
            src = d["fwd"][h] if raw else d["abn"][h]
            e2 = ev + late
            keep = e2 < len(src)
            ev, e2 = ev[keep], e2[keep]
            x = sig[ev] * src[e2]
            ok = np.isfinite(x)
            xs.append(x[ok]); ds.append(d["day"][ev][ok]); ss.append(sig[ev][ok]); sy.append(np.full(ok.sum(), si))
        return np.concatenate(xs), np.concatenate(ds), np.concatenate(ss), np.concatenate(sy)


def ct(x, day, width=1):
    """Mean and t-value with one cluster per `width` UTC days."""
    n = len(x)
    if n < 100:
        return (np.nan if n == 0 else float(x.mean())), np.nan, n, 0
    g = day // width
    u, inv = np.unique(g, return_inverse=True)
    G = len(u)
    if G < 20:
        return float(x.mean()), np.nan, n, G
    mu = x.mean()
    s = np.bincount(inv, x - mu)
    se = np.sqrt(G / (G - 1) * np.sum(s * s)) / n
    return float(mu), float(mu / se) if se > 0 else np.nan, n, G


def test_row(P, key, h):
    x, day, s, sy = P.events(key, h)
    mu, t, n, G = ct(x, day)
    r = {"n": n, "days": G, "gross": mu, "t": t}
    for i, nm in enumerate(C.SYMBOLS):
        r[nm[:3].lower()] = float(x[sy == i].mean()) if np.any(sy == i) else np.nan
    r["long"] = float(x[s > 0].mean()) if np.any(s > 0) else np.nan
    r["short"] = float(x[s < 0].mean()) if np.any(s < 0) else np.nan
    return r


def search(P):
    rows = []
    for (name, B) in P.names:
        for h in C.HORIZONS:
            r = test_row(P, (name, B), h)
            r.update(signal=SG.family(name), setting=name.split("|")[1], bar=B, h=h, base=name in SG.BASE, name=name)
            rows.append(r)
    return pd.DataFrame(rows)


def luck(P):
    """Rerun every test with the signals slid by whole days. Returns (count of |t|>=T_DISC per run, max |t| per test)."""
    counts, mx = {}, {}
    for d in C.SLIDES:
        for sgn_ in (1, -1):
            cnt = 0
            for key in P.names:
                for h in C.HORIZONS:
                    x, day, _, _ = P.events(key, h, slide=sgn_ * d)
                    _, t, _, _ = ct(x, day)
                    if np.isfinite(t):
                        mx[(key, h)] = max(mx.get((key, h), 0.0), abs(t))
                        cnt += abs(t) >= C.T_DISC
            counts[sgn_ * d] = int(cnt)
    return counts, mx


def typical_half_spread(months):
    """Median over hours of the hourly median flip size, halved, per symbol (as a fraction of price)."""
    out = {}
    for s in C.SYMBOLS:
        v = [load_block(s, ym) for ym in months]
        v = np.concatenate([b["spread_hr"] for b in v if b is not None])
        out[s] = float(np.nanmedian(v) / 2)
    return out


def data_quality(months):
    rows = []
    for s in C.SYMBOLS:
        for ym in months:
            b = load_block(s, ym)
            if b is None:
                rows.append({"symbol": s, "month": ym, "status": "MISSING"})
                continue
            raw, ext = SG.bad_minutes(b)
            r = np.diff(np.log(b["c"]))
            rows.append({"symbol": s, "month": ym, "status": "ok", "minutes": len(raw), "no_trade_or_idgap": int(raw.sum()),
                         "dropped_with_margin": int(ext.sum()), "trades_M": round(float(np.nansum(b["ntr"])) / 1e6, 1),
                         "vol_1m_bp": round(float(np.nanstd(r)) * 1e4, 2),
                         "half_spread_bp": round(float(np.nanmedian(b["spread_hr"])) / 2 * 1e4, 3),
                         "builder_peek_mismatches": int(b["builder_peek_mismatches"][0])})
    return pd.DataFrame(rows)


def main():
    os.makedirs(C.RESULTS, exist_ok=True)
    dq = data_quality(C.DISCOVER + C.CONFIRM)
    dq.to_csv(os.path.join(C.RESULTS, "data_quality.csv"), index=False)
    print(dq.to_string(index=False))
    hs = typical_half_spread(C.DISCOVER + C.CONFIRM)
    hs_max = max(hs.values())
    print("typical half spread:", hs)

    PD = Period(C.DISCOVER)
    PC = Period(C.CONFIRM)
    print("missing:", PD.missing + PC.missing)
    disc, conf = search(PD), search(PC)
    key = ["name", "bar", "h"]
    g = disc.merge(conf[key + ["n", "days", "gross", "t"]], on=key, suffixes=("", "_conf"))
    # one signal bar late
    g["late"] = [ct(*PD.events((r.name_, r.bar), r.h, late=r.bar)[:2])[0] for r in g.rename(columns={"name": "name_"}).itertuples()]
    counts, mx = luck(PD)
    g["luck_max_t"] = [mx.get(((r.name_, r.bar), r.h), np.nan) for r in g.rename(columns={"name": "name_"}).itertuples()]
    real_count = int((g.t.abs() >= C.T_DISC).sum())
    json.dump({"real_count_t>=4": real_count, "slid_counts": counts, "tests": len(g), "half_spread": hs},
              open(os.path.join(C.RESULTS, "luck.json"), "w"), indent=1)
    print(f"tests {len(g)}; |t|>={C.T_DISC} real: {real_count}; slid runs: {sorted(counts.values())}")

    # verdicts for base tests (PLAN.md pass marks 1-5 and 7; mark 6, the peek test, is leak_test.py)
    g["be_side"] = g.gross_conf.abs() / 2                      # break-even cost per side, from CONFIRM
    cheap = 2 * (C.FEE_CHEAP + hs_max)
    verdicts = []
    for r in g.itertuples():
        if not r.base:
            verdicts.append("")
            continue
        nb = g[(g.signal == r.signal) & (g.bar == r.bar) & (g.h == r.h) & (~g.base)]
        sgn_ = np.sign(r.gross)
        m1 = abs(r.t) >= C.T_DISC
        m2 = np.sign(r.gross_conf) == sgn_ and abs(r.t_conf) >= C.T_CONF
        m3 = np.sign(r.btc) == sgn_ and np.sign(r.eth) == sgn_
        m4 = bool(np.all((np.sign(nb.gross) == sgn_) & (nb.t.abs() >= C.T_NEIGH)))
        m5 = abs(r.t) > r.luck_max_t
        m7 = np.sign(r.late) == sgn_
        fails = [str(i) for i, m in zip((1, 2, 3, 4, 5, 7), (m1, m2, m3, m4, m5, m7)) if not m]
        if not np.isfinite(r.t):
            verdicts.append("TOO FEW EVENTS")
        elif fails:
            verdicts.append("NOT REAL (fails " + ",".join(fails) + ")")
        elif abs(r.gross_conf) > cheap:
            verdicts.append("USABLE")
        else:
            verdicts.append("REAL BUT USELESS")
    g["verdict"] = verdicts
    g.to_csv(os.path.join(C.RESULTS, "full_grid.csv"), index=False, float_format="%.6g")
    report(g, hs_max, real_count, counts)
    return g


def pct(x, d=4):
    return "" if not np.isfinite(x) else f"{100 * x:+.{d}f}%"


def tv(x):
    return "n/a" if not np.isfinite(x) else f"{x:+.1f}"


def report(g, half_spread, real_count, counts):
    """Markdown tables for RESULTS.md: the scoreboard (one row per signal and bar size) and the full grid."""
    cheap, std = 2 * (C.FEE_CHEAP + half_spread), 2 * (C.FEE_STD + half_spread)
    b = g[g.base]
    L = ["| Signal | Bar | Horizon shown | Events DISC / CONF | Gross DISC | t DISC | Gross CONF | t CONF | Luck: largest slid t | "
         "Break-even cost per side | Left after cheap cost | Verdict | REAL at |",
         "|---|---|---|---|---|---|---|---|---|---|---|---|---|"]
    for sig in [SG.family(n) for n in SG.BASE]:
        for B in C.BAR_SIZES:
            rows = b[(b.signal == sig) & (b.bar == B)]
            real = rows[rows.verdict.str.startswith(("REAL", "USABLE"))]
            if rows.t.notna().any():
                r = rows.loc[rows.t.abs().idxmax()]
            else:
                r = rows.iloc[0]
            if len(real):
                r = real.loc[real.t.abs().idxmax()]
            same = np.sign(r.gross) == np.sign(r.gross_conf)
            left = (abs(r.gross_conf) if same else -abs(r.gross_conf)) - cheap
            L.append(f"| {sig} | {B}m | {r.h}m | {r.n} / {r.n_conf} | {pct(r.gross)} | {tv(r.t)} | {pct(r.gross_conf)} | "
                     f"{tv(r.t_conf)} | {tv(r.luck_max_t).lstrip('+')} | {100 * r.be_side:.4f}% | {pct(left, 3)} | {r.verdict} | "
                     f"{', '.join(f'{h}m' for h in real.h) or '-'} |")
    open(os.path.join(C.RESULTS, "scoreboard.md"), "w").write("\n".join(L) + "\n")

    L = [f"Round-trip cost: cheap {100 * cheap:.3f}%, standard {100 * std:.3f}%. Tests: {len(g)}. "
         f"Tests with DISCOVER |t| >= {C.T_DISC}: real {real_count}; in the 20 time-slid runs: {sorted(counts.values())}.", "",
         "Gross = mean signed return per trade minus the normal return, in the direction written in PLAN.md "
         "(negative = the opposite direction is what happened).", "",
         "| Signal | Setting | Bar | Horizon | Events DISC | Days | Gross DISC | t DISC | BTC | ETH | Buy signals | Sell signals | "
         "One bar late | Luck max t | Events CONF | Gross CONF | t CONF | Break-even per side | Verdict |",
         "|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|"]
    for r in g.sort_values(["signal", "base", "setting", "bar", "h"], ascending=[True, False, True, True, True]).itertuples():
        L.append(f"| {r.signal} | {r.setting}{' (base)' if r.base else ''} | {r.bar}m | {r.h}m | {r.n} | {r.days} | {pct(r.gross)} | "
                 f"{tv(r.t)} | {pct(r.btc)} | {pct(r.eth)} | {pct(r.long)} | {pct(r.short)} | {pct(r.late)} | "
                 f"{tv(r.luck_max_t).lstrip('+')} | {r.n_conf} | {pct(r.gross_conf)} | {tv(r.t_conf)} | {100 * r.be_side:.4f}% | "
                 f"{r.verdict if r.base else 'neighbour'} |")
    open(os.path.join(C.RESULTS, "full_grid.md"), "w").write("\n".join(L) + "\n")


if __name__ == "__main__":
    main()
