"""End-to-end plumbing check: MADE-UP holdings of real, well-known securities, priced through the real mapping and
price services (to END only). It proves the steps connect and the coverage counting works. It prints pass/fail only:
the holdings are invented, so any return it computes means nothing and none is shown.

Run: python3 plumbing_check.py     (uses its own scratch folder under data/plumbing)
"""
import json
import math
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
os.environ["FF_DATA"] = os.path.join(HERE, "data", "plumbing")
os.environ["FF_OUT"] = os.path.join(HERE, "data", "plumbing", "out")
import backtest as B                                      # noqa: E402
from common import DATA, deadline_day, quarter_ends       # noqa: E402
from parse13f import cusip_ok                             # noqa: E402
from prices import Prices, calendar_days, fetch_px, map_cusips  # noqa: E402

REAL = ["037833100", "594918104", "084670702", "30231G102", "478160104", "369604103", "931142103", "742718109", "191216100", "459200101",
        "458140100", "17275R102", "717081103", "46625H100", "060505104", "949746101", "437076102", "00206R102", "92343V104", "166764100",
        "68389X105", "713448108", "580135101", "254687106", "88579Y101"]
DEAD = "524908100"                                        # a company that failed in 2008: free sources have no prices for it
assert all(cusip_ok(c) for c in REAL + [DEAD])
cal = calendar_days()
Q = [q for q in quarter_ends() if q >= 20101231]
tick = map_cusips(REAL + [DEAD])
live = [c for c in REAL if tick.get(c) and fetch_px(tick[c])]
assert len(live) >= 20, "mapping or price service not answering"
rng = random.Random(1)
H = {}
for m in range(6):
    H[f"A{m + 1:02d}" if m != 5 else "A25"] = {}
for mid in H:
    for q in Q:
        k = deadline_day(q, cal)
        rows = {}
        for c in rng.sample(live, 14) + [DEAD]:
            p = fetch_px(tick[c]) if c != DEAD else None
            if p:
                i = max(j for j, d in enumerate(p["d"]) if d <= q)
                raw = p["c"][i] * math.prod(r for d, r in p["s"] if d > p["d"][i])      # the price a filing would have shown
            else:
                raw = 20.0
            shares = rng.randint(1, 50) * 100000
            rows[c] = [shares * raw / 1000, shares]
        H[mid][str(q)] = {"filed": cal[k - 1], "rows": rows}
os.makedirs(os.path.join(DATA, "holdings"), exist_ok=True)
for mid, v in H.items():
    json.dump(v, open(os.path.join(DATA, "holdings", mid + ".json"), "w"))
json.dump({mid: {"list": "A" if mid < "A04" or mid == "A25" else "B"} for mid in H}, open(os.path.join(DATA, "filings.json"), "w"))
board = B.run()
cov = json.load(open(os.path.join(os.environ["FF_OUT"], "coverage.json")))
sb = json.load(open(os.path.join(os.environ["FF_OUT"], "scoreboard.json")))
checks = {
    "all 43 planned tests were produced": len(board) == 43,
    "the dead company was counted as unpriced, not dropped silently": sb["securities_needed"] - sb["securities_priced"] >= 1,
    "coverage is below 100% wherever the dead company is held": all(x[2] < 1 for x in cov["EW500"] if x),
    "real securities passed the identity check against the made-up filings": sb["securities_priced"] >= 20,
    "every main test got a verdict and zero peeks": all(r.get("verdict") and r.get("peeks") == 0 for r in board if r.get("main") and r["rule"] != "RT4"),
}
# a wrong company on the same ticker must be refused: halve every implied price of one security
c0 = live[0]
bad = Prices([c0], {c0: [(q, H["A01"][str(q)]["rows"].get(c0, [0, 0])[0] * 1000 / max(H["A01"][str(q)]["rows"].get(c0, [0, 1])[1], 1) * 1.6) for q in Q if c0 in H["A01"][str(q)]["rows"]]})
checks["a price that does not match the filing is refused"] = c0 not in bad.S
for k, v in checks.items():
    print("ok  " if v else "FAIL", k)
sys.exit(0 if all(checks.values()) else 1)
