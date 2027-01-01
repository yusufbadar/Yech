"""Download one month of Binance futures aggTrades and reduce it to 1-minute order-flow bars.

    python3 build_bars.py BTCUSDT 2021-02          # one file
    python3 build_bars.py all discover confirm     # every planned file of those parts

The zip is deleted after the bars are written. LOCK months are refused unless OF_UNLOCK=1 (set only by run_locked.sh).
Every per-minute number uses only trades up to the end of that minute, and yesterday's order sizes for the
large-order threshold, so nothing in a bar knows the future.
"""
import hashlib
import io
import os
import subprocess
import sys
import time
import zipfile
from datetime import datetime, timezone

import numpy as np
import pyarrow as pa
import pyarrow.csv as pacsv

import config as C

DAY_MS, MIN_MS = 86_400_000, 60_000
COLS = ["agg_id", "price", "qty", "first_id", "last_id", "ts", "ibm"]


def month_bounds(ym):
    y, m = int(ym[:4]), int(ym[5:7])
    a = datetime(y, m, 1, tzinfo=timezone.utc)
    b = datetime(y + (m == 12), m % 12 + 1, 1, tzinfo=timezone.utc)
    return int(a.timestamp() * 1000), int(b.timestamp() * 1000)


def curl(url, dest, tries=5):
    for k in range(tries):
        r = subprocess.run(["curl", "-sS", "-f", "-L", "--retry", "3", "-C", "-", "-o", dest, url],
                           capture_output=True, text=True)
        if r.returncode == 0:
            return True
        if "404" in r.stderr or " 403" in r.stderr:
            sys.stderr.write(f"  {url}: {r.stderr.strip()}\n")
            return False
        time.sleep(2 ** (k + 1))
    sys.stderr.write(f"  {url}: {r.stderr.strip()}\n")
    return False


def download(sym, ym, kind="agg"):
    """Fetch the zip and check its published SHA-256. Returns the local path or None."""
    if C.is_locked(ym) and os.environ.get("OF_UNLOCK") != "1":
        raise SystemExit(f"{ym} is LOCKED. Only run_locked.sh may fetch it.")
    url = (C.URL if kind == "agg" else C.KLINE_URL).format(sym=sym, ym=ym)
    os.makedirs(os.path.join(C.DATA, "zip"), exist_ok=True)
    dest = os.path.join(C.DATA, "zip", os.path.basename(url))
    if not curl(url, dest) or not curl(url + ".CHECKSUM", dest + ".CHECKSUM"):
        return None
    want = open(dest + ".CHECKSUM").read().split()[0]
    h = hashlib.sha256()
    with open(dest, "rb") as f:
        for blk in iter(lambda: f.read(1 << 24), b""):
            h.update(blk)
    if h.hexdigest() != want:
        sys.stderr.write(f"  {dest}: checksum mismatch\n")
        os.remove(dest)
        return None
    return dest


def value_areas(row, levels):
    """Point of control and value areas of one profile (a list of volumes by price bin).
    Start at the biggest bin, keep adding the larger neighbour until each level is covered."""
    tot = sum(row)
    p = max(range(len(row)), key=row.__getitem__)
    lo = hi = p
    acc = row[p]
    out = []
    n = len(row)
    for lev in levels:
        need = tot * lev / 100.0
        while acc < need:
            up = row[hi + 1] if hi + 1 < n else -1.0
            dn = row[lo - 1] if lo > 0 else -1.0
            if up < 0 and dn < 0:
                break
            if up >= dn:
                hi += 1
                acc += up
            else:
                lo -= 1
                acc += dn
        out.append((lo, hi))
    return p, out


def process_day(ts, price, qty, ibm, first_id, last_id, agg_id, day0, prev_thr, prev_last_id):
    """One UTC day of trades -> dict of 1440-long per-minute arrays. Returns (bars, today's large-order threshold)."""
    if np.any(ts[1:] < ts[:-1]):                      # keep file order inside a millisecond, sort the rest
        o = np.argsort(ts, kind="stable")
        ts, price, qty, ibm, first_id, last_id, agg_id = (a[o] for a in (ts, price, qty, ibm, first_id, last_id, agg_id))
    m = ((ts - day0) // MIN_MS).astype(np.int64)
    N = 1440
    notional = qty * price
    b = {}
    b["v"] = np.bincount(m, qty, N)
    b["bv"] = np.bincount(m, qty * (~ibm), N)
    b["nv"] = np.bincount(m, notional, N)
    b["nagg"] = np.bincount(m, minlength=N).astype(np.float64)
    b["ntr"] = np.bincount(m, (last_id - first_id + 1).astype(np.float64), N)
    starts = np.searchsorted(m, np.arange(N), "left")
    ends = np.searchsorted(m, np.arange(N), "right")
    has = ends > starts
    for k in "ohlc":
        b[k] = np.full(N, np.nan)
    b["o"][has] = price[starts[has]]
    b["c"][has] = price[ends[has] - 1]
    b["h"][has] = np.maximum.reduceat(price, starts[has])
    b["l"][has] = np.minimum.reduceat(price, starts[has])

    # market orders: consecutive trades with the same millisecond and the same aggressor side
    new = np.empty(len(ts), bool)
    new[0] = True
    new[1:] = (ts[1:] != ts[:-1]) | (ibm[1:] != ibm[:-1])
    ridx = np.flatnonzero(new)
    o_not = np.add.reduceat(notional, ridx)
    o_qty = np.add.reduceat(qty, ridx)
    o_min = m[ridx]
    o_buy = ~ibm[ridx]
    b["nord"] = np.bincount(o_min, minlength=N).astype(np.float64)
    thr = float(np.percentile(o_not, C.LARGE_PCT))
    if prev_thr is None:
        b["lb"] = np.full(N, np.nan)
        b["ls"] = np.full(N, np.nan)
    else:
        big = o_not >= prev_thr
        b["lb"] = np.bincount(o_min[big & o_buy], o_qty[big & o_buy], N)
        b["ls"] = np.bincount(o_min[big & ~o_buy], o_qty[big & ~o_buy], N)

    # spread from trades: price change between consecutive trades whose side flips within FLIP_MS
    flip = (ibm[1:] != ibm[:-1]) & ((ts[1:] - ts[:-1]) <= C.FLIP_MS)
    rel = np.abs(price[1:] - price[:-1]) / price[1:]
    fm = m[1:][flip]
    fr = rel[flip]
    b["flip_sum"] = np.bincount(fm, fr, N)
    b["flip_cnt"] = np.bincount(fm, minlength=N).astype(np.float64)
    hr_med = np.full(24, np.nan)
    if len(fm):
        hs = np.searchsorted(fm, np.arange(25) * 60, "left")
        for hh in range(24):
            if hs[hh + 1] > hs[hh]:
                hr_med[hh] = np.median(fr[hs[hh]:hs[hh + 1]])
    b["spread_hr"] = hr_med

    # missing data: break in the aggregate-trade id sequence
    gap = np.zeros(N)
    d_id = np.diff(agg_id)
    if np.any(d_id != 1):
        gap += np.bincount(m[1:][d_id != 1], minlength=N)
    if prev_last_id is not None and agg_id[0] != prev_last_id + 1:
        gap[m[0]] += 1
    b["idgap"] = gap

    # session VWAP and its volume-weighted standard deviation (prices centred on the first trade for precision)
    p0 = price[0]
    cv = np.cumsum(b["v"])
    c1 = np.cumsum(np.bincount(m, qty * (price - p0), N))
    c2 = np.cumsum(np.bincount(m, qty * (price - p0) ** 2, N))
    with np.errstate(invalid="ignore", divide="ignore"):
        mu = c1 / cv
        b["vwap"] = p0 + mu
        b["vsd"] = np.sqrt(np.maximum(c2 / cv - mu * mu, 0.0))

    # developing volume profile from real trades
    w = C.PROFILE_BIN
    pb = np.floor(np.log(price) / w).astype(np.int64)
    bmin = int(pb.min())
    nb = int(pb.max()) - bmin + 1
    prof = np.cumsum(np.bincount(m * nb + (pb - bmin), qty, N * nb).reshape(N, nb), axis=0)
    b["poc"] = np.full(N, np.nan)
    for lev in C.VA_LEVELS:
        b[f"vah{lev}"] = np.full(N, np.nan)
        b[f"val{lev}"] = np.full(N, np.nan)
    last_res = None
    for r in range(N):
        if cv[r] <= 0:
            continue
        if has[r] or last_res is None:
            last_res = value_areas(prof[r].tolist(), C.VA_LEVELS)
        p, vas = last_res
        b["poc"][r] = np.exp((bmin + p + 0.5) * w)
        for lev, (lo, hi) in zip(C.VA_LEVELS, vas):
            b[f"val{lev}"][r] = np.exp((bmin + lo) * w)
            b[f"vah{lev}"][r] = np.exp((bmin + hi + 1) * w)
    return b, thr


def read_days(zpath, t0, t1):
    """Yield (day_index, arrays) for each UTC day in the zip, streaming."""
    zf = zipfile.ZipFile(zpath)
    name = zf.namelist()[0]
    with zf.open(name) as f:
        head = f.read(64)
    has_header = not head[:1].isdigit()
    ropt = pacsv.ReadOptions(column_names=COLS, skip_rows=1 if has_header else 0, block_size=64 << 20)
    copt = pacsv.ConvertOptions(
        column_types={"agg_id": pa.int64(), "price": pa.float64(), "qty": pa.float64(), "first_id": pa.int64(),
                      "last_id": pa.int64(), "ts": pa.int64(), "ibm": pa.bool_()},
        true_values=["true", "True", "TRUE", "1"], false_values=["false", "False", "FALSE", "0"],
        include_columns=COLS)
    buf = {k: [] for k in COLS}
    cur = None

    def flush():
        return {k: np.concatenate(v) for k, v in buf.items()}

    with zf.open(name) as f:
        rdr = pacsv.open_csv(io.BufferedReader(f, 1 << 24), read_options=ropt, convert_options=copt)
        for batch in rdr:
            a = {k: batch.column(k).to_numpy(zero_copy_only=False) for k in COLS}
            if a["ts"].size and a["ts"][0] > 10 ** 14:       # microseconds -> milliseconds
                a["ts"] = a["ts"] // 1000
            day = (a["ts"] - t0) // DAY_MS
            cuts = np.flatnonzero(np.diff(day)) + 1
            edges = np.r_[0, cuts, len(day)]
            for i in range(len(edges) - 1):
                s, e = edges[i], edges[i + 1]
                d = int(day[s])
                if cur is not None and d != cur:
                    yield cur, flush()
                    buf = {k: [] for k in COLS}
                cur = d
                for k in COLS:
                    buf[k].append(a[k][s:e])
    if cur is not None:
        yield cur, flush()


def build_month(zpath, sym, ym, selfcheck=True):
    t0, t1 = month_bounds(ym)
    ndays = (t1 - t0) // DAY_MS
    out = {}
    prev_thr, prev_last = None, None
    seen = 0
    checked = None
    for d, a in read_days(zpath, t0, t1):
        if d < 0 or d >= ndays:
            continue
        day0 = t0 + d * DAY_MS
        args = (a["ts"], a["price"], a["qty"], a["ibm"], a["first_id"], a["last_id"], a["agg_id"])
        bars, thr = process_day(*args, day0, prev_thr, prev_last)
        if selfcheck and d == 1 and prev_thr is not None:
            # peek test at trade level: rebuild the day from only its first 700 minutes of trades
            cut = int(np.searchsorted(a["ts"], day0 + 700 * MIN_MS, "left"))
            half, _ = process_day(*(x[:cut] for x in args), day0, prev_thr, prev_last)
            bad = 0
            for k, v in bars.items():
                if k == "spread_hr":
                    continue
                bad += int(np.sum(~np.isclose(v[:700], half[k][:700], rtol=1e-9, atol=0, equal_nan=True)))
            checked = bad
        for k, v in bars.items():
            if k not in out:
                n = 24 if k == "spread_hr" else 1440
                out[k] = np.full(ndays * n, np.nan)
            n = len(v)
            out[k][d * n:(d + 1) * n] = v
        prev_thr, prev_last = thr, int(a["agg_id"][-1])
        seen += 1
    out["t0"] = np.array([t0], dtype=np.int64)
    out["builder_peek_mismatches"] = np.array([-1 if checked is None else checked])
    return out, seen, checked


def one(sym, ym, keep_zip=False):
    dst = C.bar_path(sym, ym)
    if os.path.exists(dst):
        return "have"
    t = time.time()
    z = download(sym, ym)
    if z is None:
        return "MISSING"
    t_dl = time.time() - t
    size = os.path.getsize(z) / 1e6
    out, seen, checked = build_month(z, sym, ym)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    np.savez_compressed(dst + ".tmp.npz", **out)
    os.replace(dst + ".tmp.npz", dst)
    if not keep_zip:
        os.remove(z)
        os.remove(z + ".CHECKSUM")
    return (f"ok {size:.0f} MB, {seen} days, {np.nansum(out['ntr']) / 1e6:.1f}M trades, "
            f"builder peek mismatches {checked}, download {t_dl:.0f}s, build {time.time() - t - t_dl:.0f}s")


def months_of(parts):
    m = []
    for p in parts:
        m += {"discover": C.DISCOVER, "confirm": C.CONFIRM, "lock": C.LOCK}[p]
    return m


if __name__ == "__main__":
    if sys.argv[1] == "all":
        jobs = [(s, ym) for ym in months_of(sys.argv[2:]) for s in C.SYMBOLS]
    else:
        jobs = [(sys.argv[1], ym) for ym in sys.argv[2:]]
    from concurrent.futures import ProcessPoolExecutor
    workers = int(os.environ.get("OF_WORKERS", "3"))
    with ProcessPoolExecutor(workers) as ex:
        futs = {ex.submit(one, s, ym): (s, ym) for s, ym in jobs}
        from concurrent.futures import as_completed
        for f in as_completed(futs):
            s, ym = futs[f]
            print(f"{s} {ym}: {f.result()}", flush=True)
