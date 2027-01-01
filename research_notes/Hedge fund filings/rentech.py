"""Step 5: what Renaissance's own quarterly reports show (PLAN section 9). Needs holdings only, no prices."""
import json
import os
import statistics

from common import DATA, OUT, save

MID = "A25"


def describe(H):
    rows, prev = [], None
    for q in sorted(H, key=int):
        r = H[q]["rows"]
        tot = sum(v[0] for v in r.values())
        w = sorted((v[0] / tot for v in r.values()), reverse=True)
        d = {"quarter": int(q), "lines": len(r), "value_musd": tot / 1000, "top10_weight": sum(w[:10]),
             "effective_positions": 1 / sum(x * x for x in w), "median_weight": statistics.median(w),
             "median_position_musd": statistics.median(v[0] for v in r.values()) / 1000,
             "largest_weight": w[0]}
        if prev is not None:
            pt = sum(v[0] for v in prev.values())
            d["new_line_share"] = sum(c not in prev for c in r) / len(r)
            d["gone_line_share"] = sum(c not in r for c in prev) / len(prev)
            d["weight_overlap"] = sum(min(r[c][0] / tot, prev[c][0] / pt) for c in r if c in prev)
        rows.append(d)
        prev = r
    return rows


def main():
    p = os.path.join(DATA, "holdings", MID + ".json")
    if not os.path.exists(p):
        print("NOT RUN: no Renaissance holdings on disk (the filings could not be downloaded).")
        return
    rows = describe(json.load(open(p)))
    save("rentech.json", rows)
    L = ["# Renaissance Technologies: what its quarterly reports show", "",
         "| Quarter | Share lines | Value ($m) | Weight of 10 largest | Effective positions | Median weight | Median position ($m) | Lines new this quarter | Weight overlap with last quarter |",
         "|---|---|---|---|---|---|---|---|---|"]
    for d in rows:
        f = lambda k, pct=True: "" if k not in d else (f"{100 * d[k]:.1f}%" if pct else f"{d[k]:.1f}")
        L.append(f'| {d["quarter"]} | {d["lines"]} | {d["value_musd"]:.0f} | {f("top10_weight")} | {d["effective_positions"]:.0f} | {100 * d["median_weight"]:.3f}% | {d["median_position_musd"]:.2f} | {f("new_line_share")} | {f("weight_overlap")} |')
    with open(os.path.join(OUT, "rentech.md"), "w") as fh:
        fh.write("\n".join(L) + "\n")
    print("\n".join(L[:12]))


if __name__ == "__main__":
    main()
