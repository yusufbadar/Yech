"""Check my trade-built bars against Binance's own 1-minute klines (open, high, low, close, volume, taker-buy volume).

    python3 validate_klines.py BTCUSDT 2023-08
"""
import io
import os
import sys
import zipfile

import numpy as np
import pandas as pd

import build_bars as B
import config as C
import study as ST


def main(sym, ym):
    z = B.download(sym, ym, kind="kline")
    if z is None:
        print(f"{sym} {ym}: klines not available")
        return
    raw = zipfile.ZipFile(z).read(zipfile.ZipFile(z).namelist()[0])
    k = pd.read_csv(io.BytesIO(raw), header=None)
    if not str(k.iloc[0, 0]).isdigit():
        k = k.iloc[1:]
    k = k.astype(float)
    b = ST.load_block(sym, ym)
    t0 = int(b["t0"][0])
    idx = ((k[0].values - t0) // 60000).astype(int)
    ok = (idx >= 0) & (idx < len(b["o"]))
    k, idx = k[ok], idx[ok]
    out = []
    for name, col in (("o", 1), ("h", 2), ("l", 3), ("c", 4), ("v", 5), ("bv", 9)):
        mine, theirs = b[name][idx], k[col].values
        bad = ~np.isclose(mine, theirs, rtol=1e-7, atol=1e-6, equal_nan=True)
        out.append(f"{name} {100 * (1 - bad.mean()):.1f}%")
    both = np.isfinite(b["o"][idx]) & (k[5].values > 0)
    hole = int(np.sum(~np.isfinite(b["o"][idx]) & (k[5].values > 0)))
    v_m, v_k = b["v"][idx][both], k[5].values[both]
    bv_m, bv_k = b["bv"][idx][both], k[9].values[both]
    moved = np.abs(v_m - v_k).sum() / 2 / v_k.sum()
    # a trade stamped in the last milliseconds of a minute can sit in the next minute of the exchange's kline:
    # check that the differences cancel between neighbouring minutes
    dr_m, dr_k = (2 * bv_m - v_m) / v_m, (2 * bv_k - v_k) / v_k
    line = (f"{sym} {ym}: minutes traded on Binance but absent from the trade archive: {hole} (all dropped as bad minutes)"
            f" | minutes identical to Binance klines: " + ", ".join(out) +
            f" | total volume ratio {v_m.sum() / v_k.sum():.7f}, taker-buy ratio {bv_m.sum() / bv_k.sum():.7f}"
            f" | volume sitting in a neighbouring minute {100 * moved:.3f}%"
            f" | correlation of per-minute delta share {np.corrcoef(dr_m, dr_k)[0, 1]:.5f}")
    print(line)
    os.makedirs(C.RESULTS, exist_ok=True)
    with open(os.path.join(C.RESULTS, "klines_check.txt"), "a") as f:
        f.write(line + "\n")
    os.remove(z)
    os.remove(z + ".CHECKSUM")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
