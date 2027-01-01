"""Step 1: resolve every manager in managers.py to regulator IDs (CIKs) and list its 13F-HR filings up to END.

Uses only the regulator's name lookup (efts.sec.gov) and filing-list service (data.sec.gov). No holdings, no prices.
Writes data/filings.json (the work list for fetch_filings.py) and out/census.md / out/census.json.
"""
import datetime as dt
import json
import re
import statistics
import urllib.parse

from common import END, END_ISO, http, key, quarter_ends, save, to_date, ymd, OUT
from managers import EXTRA_FILERS, MANAGERS
import os


def lookup(q):
    b = http("https://efts.sec.gov/LATEST/search-index?keysTyped=" + urllib.parse.quote(q), f"edgar/lookup_{key(q)}.json")
    return [(h["_id"], h["_source"]["entity"]) for h in json.loads(b)["hits"]["hits"]] if b else []


def filings_of(cik):
    """All 13F-HR originals for a CIK with filing date <= END: (report date, filing date, accession)."""
    cik10 = f"{int(cik):010d}"
    b = http(f"https://data.sec.gov/submissions/CIK{cik10}.json", f"edgar/sub_{cik10}.json")
    if not b:
        return None, []
    j = json.loads(b)
    pages = [j["filings"]["recent"]]
    for f in j["filings"].get("files", []):
        if f.get("filingFrom", "0000") > END_ISO:
            continue                                   # a page holding only later filings is never requested
        pb = http("https://data.sec.gov/submissions/" + f["name"], "edgar/" + f["name"])
        if pb:
            pages.append(json.loads(pb))
    rows = []
    for p in pages:
        for i, form in enumerate(p["form"]):
            if form == "13F-HR" and p["filingDate"][i] <= END_ISO and p["reportDate"][i]:
                rows.append((int(p["reportDate"][i].replace("-", "")), int(p["filingDate"][i].replace("-", "")), p["accessionNumber"][i]))
    return j["name"], sorted(set(rows))


def main():
    quarters = quarter_ends()
    qset = set(quarters)
    work, table = {}, []
    for mid, lst, group, name, queries, pat in MANAGERS:
        seen, ciks = set(), []
        for q in queries:
            for cik, entity in lookup(q):
                if cik in seen or not re.search(pat, entity.upper()):
                    continue
                seen.add(cik)
                official, rows = filings_of(cik)
                if rows:
                    ciks.append({"cik": cik, "name": official, "n": len(rows), "rows": rows})
        for cik in EXTRA_FILERS.get(mid, []):
            official, rows = filings_of(cik)
            if rows and cik not in seen:
                ciks.append({"cik": cik, "name": official, "n": len(rows), "rows": rows})
        # one filing per manager per quarter: the earliest-filed original of the filer with the most filings wins
        per_q = {}
        for c in sorted(ciks, key=lambda c: -c["n"]):
            for rep, filed, acc in c["rows"]:
                if rep in qset:
                    per_q.setdefault(rep, []).append({"cik": c["cik"], "filed": filed, "acc": acc})
        lags, on_time = [], 0
        for rep, fl in per_q.items():
            f0 = min(x["filed"] for x in fl)
            lag = (to_date(f0) - to_date(rep)).days
            lags.append(lag)
            on_time += f0 <= ymd(to_date(rep) + dt.timedelta(days=47))   # 45 days plus a weekend
        work[mid] = {"list": lst, "group": group, "name": name, "filers": [{k: c[k] for k in ("cik", "name", "n")} for c in ciks],
                     "quarters": {str(k): v for k, v in sorted(per_q.items())}}
        table.append({"id": mid, "list": lst, "group": group, "name": name,
                      "filers": "; ".join(f'{c["name"]} ({c["cik"]})' for c in ciks) or "NOT FOUND",
                      "quarters": len(per_q), "first": min(per_q) if per_q else None, "last": max(per_q) if per_q else None,
                      "median_lag_days": statistics.median(lags) if lags else None,
                      "share_on_time": round(on_time / len(lags), 3) if lags else None})
    os.makedirs(os.path.join(os.path.dirname(OUT), "data"), exist_ok=True)
    from common import DATA
    with open(os.path.join(DATA, "filings.json"), "w") as f:
        json.dump(work, f)
    save("census.json", {"end": END, "possible_quarters": len(quarters), "first_quarter": quarters[0], "last_quarter": quarters[-1], "managers": table})
    L = [f"# Filing census (filings dated up to {END_ISO})", "",
         f"Source: the regulator's name lookup and filing-list service. Quarters possible: {len(quarters)} ({quarters[0]} to {quarters[-1]}).",
         "Lag = days from quarter end to the filing date. On time = filed within 45 days (plus a weekend).", "",
         "| ID | Manager | Filer name(s) found (ID) | Quarters with a 13F | First | Last | Median lag (days) | On time |", "|---|---|---|---|---|---|---|---|"]
    for r in table:
        ot = "" if r["share_on_time"] is None else f'{100 * r["share_on_time"]:.0f}%'
        L.append(f'| {r["id"]} | {r["name"]} | {r["filers"]} | {r["quarters"]} | {r["first"] or ""} | {r["last"] or ""} | {r["median_lag_days"] if r["median_lag_days"] is not None else ""} | {ot} |')
    with open(os.path.join(OUT, "census.md"), "w") as f:
        f.write("\n".join(L) + "\n")
    print("\n".join(L))


if __name__ == "__main__":
    main()
