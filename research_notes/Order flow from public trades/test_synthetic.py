"""Builder check on made-up trades (no network needed): bars from build_bars.py must equal a slow pandas rebuild.

    python3 test_synthetic.py
"""
import os
import sys
import tempfile
import zipfile

import numpy as np
import pandas as pd

import build_bars as B
import config as C


def fake_month(path, ym="2021-02", days=3, n=400_000, header=True, seed=1):
    rng = np.random.default_rng(seed)
    t0, _ = B.month_bounds(ym)
    ts = np.sort(rng.integers(t0, t0 + days * B.DAY_MS, n))
    ts[rng.random(n) < 0.4] -= 0                      # (kept sorted)
    dup = rng.random(n) < 0.5                         # many trades share a millisecond, like real sweeps
    ts[1:][dup[1:]] = ts[:-1][dup[1:]]
    ts = np.maximum.accumulate(ts)
    price = np.round(30000 * np.exp(np.cumsum(rng.normal(0, 2e-5, n))), 1)
    qty = np.round(rng.lognormal(-3, 1.5, n) + 0.001, 3)
    ibm = rng.random(n) < 0.5
    first = np.cumsum(rng.integers(1, 4, n))
    last = first + rng.integers(0, 3, n)
    df = pd.DataFrame({"agg_trade_id": np.arange(n) + 5, "price": price, "quantity": qty, "first_trade_id": first,
                       "last_trade_id": last, "transact_time": ts, "is_buyer_maker": np.where(ibm, "true", "false")})
    # hole: drop 30 minutes of day 2 (an "outage") and one id elsewhere
    hole = (ts >= t0 + B.DAY_MS + 600 * B.MIN_MS) & (ts < t0 + B.DAY_MS + 630 * B.MIN_MS)
    df = df[~hole].drop(index=[1000])
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("x.csv", df.to_csv(index=False, header=header))
    return df, t0


def main():
    bad = 0
    for header in (True, False):
        with tempfile.TemporaryDirectory() as d:
            z = os.path.join(d, "f.zip")
            df, t0 = fake_month(z, header=header)
            out, seen, checked = B.build_month(z, "X", "2021-02")
            assert seen == 3 and checked == 0, (seen, checked)
            df["m"] = (df.transact_time - t0) // B.MIN_MS
            df["buy"] = df.is_buyer_maker == "false"
            g = df.groupby("m")
            ref = pd.DataFrame({"o": g.price.first(), "h": g.price.max(), "l": g.price.min(), "c": g.price.last(),
                                "v": g.quantity.sum(), "bv": df[df.buy].groupby("m").quantity.sum(),
                                "nagg": g.size(), "ntr": (df.last_trade_id - df.first_trade_id + 1).groupby(df.m).sum()})
            ref = ref.reindex(range(len(out["v"])))
            for k in ["o", "h", "l", "c"]:
                bad += int(np.sum(~np.isclose(out[k], ref[k].values, equal_nan=True)))
            for k in ["v", "bv", "nagg", "ntr"]:
                bad += int(np.sum(~np.isclose(out[k][:4320], ref[k].fillna(0).values[:4320])))
            # session VWAP, slow way, at three minutes
            for mm in (100, 1440 + 700, 2880 + 1439):
                day = mm // 1440
                s = df[(df.m >= day * 1440) & (df.m <= mm)]
                vw = (s.price * s.quantity).sum() / s.quantity.sum()
                sd = np.sqrt((s.quantity * (s.price - vw) ** 2).sum() / s.quantity.sum())
                bad += int(not np.isclose(out["vwap"][mm], vw, rtol=1e-9)) + int(not np.isclose(out["vsd"][mm], sd, rtol=1e-6))
                # profile POC, slow way
                pb = np.floor(np.log(s.price) / C.PROFILE_BIN)
                prof = s.quantity.groupby(pb).sum()
                poc = np.exp((prof.idxmax() + 0.5) * C.PROFILE_BIN)
                bad += int(not np.isclose(out["poc"][mm], poc, rtol=1e-12))
                # value area 70 must hold at least 70% of volume and contain the POC
                lo, hi = out["val70"][mm], out["vah70"][mm]
                inside = s.quantity[(s.price >= lo * (1 - 1e-12)) & (s.price < hi * (1 + 1e-12))].sum() / s.quantity.sum()
                bad += int(not (inside >= 0.70 - 1e-9 and lo < poc < hi))
            # large orders, slow way, day 2
            df["run"] = ((df.transact_time != df.transact_time.shift()) | (df.buy != df.buy.shift())).cumsum()
            df["notional"] = df.price * df.quantity
            od = df.groupby("run").agg(n=("notional", "sum"), q=("quantity", "sum"), m=("m", "first"), buy=("buy", "first"))
            thr = np.percentile(od.n[od.m < 1440], C.LARGE_PCT)
            d2 = od[(od.m >= 1440) & (od.m < 2880)]
            lb = d2[(d2.n >= thr) & d2.buy].groupby("m").q.sum().reindex(range(1440, 2880)).fillna(0).values
            bad += int(np.sum(~np.isclose(out["lb"][1440:2880], lb)))
            bad += int(not np.all(np.isnan(out["lb"][:1440])))
            # the hole and the dropped id must be flagged
            assert np.all(np.isnan(out["o"][1440 + 600:1440 + 630])), "hole not empty"
            assert np.nansum(out["idgap"]) == 2, np.nansum(out["idgap"])
            print(f"header={header}: mismatches so far {bad}")
    print("SYNTHETIC BUILDER CHECK:", "PASS" if bad == 0 else f"FAIL ({bad})")
    sys.exit(bad != 0)


if __name__ == "__main__":
    main()
