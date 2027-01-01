"""Step 2: download every 13F-HR listed by census.py from the regulator's archive, parse it, keep one per manager and quarter.

Writes data/holdings/<manager id>.json and out/parse_report.json. Stops with exit code 3 and a clear message if the
archive refuses the request (it does not try to get around a refusal).
"""
import json
import os
import sys

from common import DATA, Blocked, http, save
from parse13f import parse


def main():
    with open(os.path.join(DATA, "filings.json")) as f:
        work = json.load(f)
    os.makedirs(os.path.join(DATA, "holdings"), exist_ok=True)
    report = {}
    for mid, m in work.items():
        if m["list"] == "R":
            continue                                   # reserves are not needed: every List B name has filings
        out, rep = {}, {"filings": 0, "accepted": 0, "rejected": []}
        for q, cands in m["quarters"].items():
            best = None
            for c in cands:
                acc = c["acc"]
                url = f"https://www.sec.gov/Archives/edgar/data/{int(c['cik'])}/{acc.replace('-', '')}/{acc}.txt"
                try:
                    raw = http(url, f"edgar/raw/{acc}.txt", min_gap=0.2)
                except Blocked as e:
                    print(f"BLOCKED: the regulator's archive refused the request ({e}).\n"
                          "Nothing was downloaded and nothing is filled in from memory. See RESULTS.md, 'How to rerun'.")
                    sys.exit(3)
                rep["filings"] += 1
                if raw is None:
                    rep["rejected"].append([q, acc, "not downloadable"])
                    continue
                rows, info = parse(raw.decode("latin-1"))
                if not info["ok"]:
                    rep["rejected"].append([q, acc, info["why"]])
                    continue
                tot = sum(v[0] for v in rows.values())
                if rows and (best is None or tot > best[0]):     # several filers for one manager: the largest report wins
                    best = (tot, c["filed"], acc, rows)
            if best:
                rep["accepted"] += 1
                out[q] = {"filed": best[1], "acc": best[2], "rows": {k: [round(v[0], 1), v[1]] for k, v in best[3].items()},
                          "names": {k: v[2] for k, v in best[3].items()}}
        with open(os.path.join(DATA, "holdings", mid + ".json"), "w") as f:
            json.dump(out, f)
        rep["quarters_listed"], rep["quarters_accepted"] = len(m["quarters"]), len(out)
        report[mid] = rep
        print(mid, m["name"], "quarters listed", rep["quarters_listed"], "accepted", rep["quarters_accepted"])
    save("parse_report.json", report)


if __name__ == "__main__":
    main()
