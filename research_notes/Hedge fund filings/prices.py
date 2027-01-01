"""Step 3: match share lines to price series and count what could not be priced.

CUSIP -> ticker through a free public mapping service (OpenFIGI, no key). Prices through the repository's method
(Yahoo public chart endpoint, dividend-adjusted close), asking for nothing after END. The response's header block
(which carries the latest quote) is discarded in memory and never written to disk.
"""
import calendar
import datetime as dt
import json
import math
import os
import statistics
import urllib.parse

from common import DATA, END, http, to_date

P2 = calendar.timegm((to_date(END) + dt.timedelta(days=1)).timetuple())    # the server is asked for bars up to END only
SPLITS_UNSEEN = [1, 2, 3, 4, 5, 7, 10, 20, 1 / 2, 1 / 3, 1 / 4, 1 / 5, 1 / 8, 1 / 10, 1 / 15, 1 / 20, 1 / 25, 1 / 30]


def fetch_px(sym):
    """{'d': [yyyymmdd], 'c': [close], 'a': [adjusted close], 's': [[yyyymmdd, ratio]]} or None. Cached in data/px/."""
    path = os.path.join(DATA, "px", sym.replace("/", "_") + ".json")
    if os.path.exists(path):
        with open(path) as f:
            j = json.load(f)
        return j or None
    os.makedirs(os.path.dirname(path), exist_ok=True)
    out = {}
    b = http(f"https://query1.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(sym)}?period1=0&period2={P2}&interval=1d&events=div%2Csplit",
             None, ua="Mozilla/5.0", min_gap=0.15)
    try:
        r = json.loads(b)["chart"]["result"][0]
        g = r["meta"].get("gmtoffset", 0)                       # the only header field used; the rest is dropped here
        day = lambda t: int(dt.datetime.fromtimestamp(t + g, dt.timezone.utc).strftime("%Y%m%d"))
        T, C = r.get("timestamp") or [], r["indicators"]["quote"][0]["close"]
        A = (r["indicators"].get("adjclose") or [{}])[0].get("adjclose") or C
        d, c, a = [], [], []
        for i, t in enumerate(T):
            if C[i] and C[i] > 0 and day(t) <= END:
                d.append(day(t)); c.append(C[i]); a.append(A[i] if A[i] and A[i] > 0 else C[i])
        s = sorted([day(int(k)), v["numerator"] / v["denominator"]] for k, v in (r.get("events", {}).get("splits") or {}).items()
                   if v.get("denominator") and day(int(k)) <= END)
        if d:
            out = {"d": d, "c": c, "a": a, "s": s}
    except Exception:
        out = {}
    del b
    with open(path, "w") as f:
        json.dump(out, f)
    return out or None


def map_cusips(cusips):
    """{cusip: Yahoo-style ticker or None}, cached in data/figi.json. 10 per request, at most 25 requests a minute."""
    path = os.path.join(DATA, "figi.json")
    m = json.load(open(path)) if os.path.exists(path) else {}
    todo = sorted(c for c in set(cusips) if c not in m)
    for i in range(0, len(todo), 10):
        batch = todo[i:i + 10]
        b = http("https://api.openfigi.com/v3/mapping", None, ua="generic-research-client", min_gap=2.6,
                 data=json.dumps([{"idType": "ID_CUSIP", "idValue": c} for c in batch]).encode(), headers={"Content-Type": "application/json"})
        if not b:
            continue                                            # left unmapped this run; retried on the next run
        for c, res in zip(batch, json.loads(b)):
            t = None
            for x in res.get("data", []):
                if x.get("marketSector") == "Equity" and x.get("exchCode") == "US" and x.get("ticker"):
                    t = x["ticker"].replace("/", "-").replace(" ", "-")
                    break
            m[c] = t
        if i % 200 == 0:
            json.dump(m, open(path, "w"))
    json.dump(m, open(path, "w"))
    return {c: m.get(c) for c in cusips}


class Prices:
    """Price access by CUSIP, with the identity check of PLAN section 7 (and its dated amendment)."""

    def __init__(self, cusips, implied):
        """implied: {cusip: [(quarter end, value*1000/shares), ...]} from the filings themselves."""
        self.why, self.S = {}, {}
        tick = map_cusips(cusips)
        for c in cusips:
            if not tick.get(c):
                self.why[c] = "no ticker for this security ID"
                continue
            p = fetch_px(tick[c])
            if not p:
                self.why[c] = "ticker has no price history"
                continue
            ratios = []
            for q, ip in implied.get(c, []):
                k = self._at(p, q)
                if k is None or q - p["d"][k] > 10 or ip <= 0:
                    continue
                unsplit = p["c"][k] * math.prod(r for d, r in p["s"] if d > p["d"][k])
                ratios.append(unsplit / ip)
            if not ratios:
                self.why[c] = "no price on any quarter end it was held"
                continue
            med = statistics.median(ratios)
            spread = statistics.median(abs(math.log(r / med)) for r in ratios)
            near = min(abs(med * k - 1) for k in SPLITS_UNSEEN)
            if abs(med - 1) > 0.20 and near > 0.10:
                self.why[c] = f"price does not match the filing (ratio {med:.2f}): probably a different company on a reused ticker"
            elif len(ratios) >= 3 and spread > 0.15:
                self.why[c] = "price does not track the filing across quarters"
            else:
                self.S[c] = (p, {d: i for i, d in enumerate(p["d"])})

    @staticmethod
    def _at(p, date):
        lo, hi = 0, len(p["d"])
        while lo < hi:
            mid = (lo + hi) // 2
            if p["d"][mid] <= date:
                lo = mid + 1
            else:
                hi = mid
        return lo - 1 if lo else None

    def ret(self, c, d0, d1):
        """(return from the close of d0 to the close of d1, ended_early) or None when the name cannot be priced on d0."""
        if c not in self.S:
            return None
        p, ix = self.S[c]
        if d0 not in ix:
            return None
        i0 = ix[d0]
        i1 = ix.get(d1)
        if i1 is None:
            i1 = self._at(p, d1)
            return (p["a"][i1] / p["a"][i0] - 1, True) if p["d"][-1] < d1 else (p["a"][i1] / p["a"][i0] - 1, False)
        return (p["a"][i1] / p["a"][i0] - 1, False)

    def split(self, c, d0, d1):
        """Product of split ratios after d0 up to d1 (1 when unknown)."""
        if c not in self.S:
            return 1.0
        return math.prod(r for d, r in self.S[c][0]["s"] if d0 < d <= d1)


def calendar_days():
    return fetch_px("SPY")["d"]
