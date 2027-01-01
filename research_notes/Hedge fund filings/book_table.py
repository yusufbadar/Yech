"""Medallion's yearly returns as REPORTED in Appendix 1 of Zuckerman's 2019 book, as reproduced in Table 1 of
Bradford Cornell, "Medallion Fund: The Ultimate Counterexample?" (2 Dec 2019),
https://www.cornell-capital.com/uploads/papers/medallion-fund.pdf  (rows for years after 2016 deliberately left out).

These are a journalist's reconstruction of a private fund's results, not audited figures. This script only does
arithmetic on them and compares the result with what the firm itself told the US Department of Labor.
Run: python3 book_table.py   -> out/medallion_reported.md
"""
import os

from common import OUT

# year: (return before fees %, management fee %, profit share %, return after fees %, fund size $ million)
T = {1988: (16.30, 5, 20, 9.04, 20), 1989: (1.00, 5, 20, -3.20, 20), 1990: (77.80, 5, 20, 58.24, 30), 1991: (54.30, 5, 20, 39.44, 42),
     1992: (47.00, 5, 20, 33.60, 74), 1993: (53.90, 5, 20, 39.12, 122), 1994: (93.40, 5, 20, 70.72, 276), 1995: (52.90, 5, 20, 38.32, 462),
     1996: (44.40, 5, 20, 31.52, 637), 1997: (31.50, 5, 20, 21.20, 829), 1998: (57.10, 5, 20, 41.68, 1100), 1999: (35.60, 5, 20, 24.48, 1540),
     2000: (128.10, 5, 20, 98.48, 1900), 2001: (56.60, 5, 36, 33.02, 3800), 2002: (51.10, 5, 44, 25.82, 5240), 2003: (44.10, 5, 44, 21.90, 5090),
     2004: (49.50, 5, 44, 24.92, 5200), 2005: (57.70, 5, 44, 29.51, 5200), 2006: (84.10, 5, 44, 44.30, 5200), 2007: (136.10, 5, 44, 73.42, 5200),
     2008: (152.10, 5, 44, 82.38, 5200), 2009: (74.60, 5, 44, 38.98, 5200), 2010: (57.50, 5, 44, 29.40, 10000), 2011: (71.10, 5, 44, 37.02, 10000),
     2012: (56.80, 5, 44, 29.01, 10000), 2013: (88.80, 5, 44, 46.93, 10000), 2014: (75.00, 5, 44, 39.20, 9500), 2015: (69.30, 5, 44, 36.01, 9500),
     2016: (68.60, 5, 44, 35.62, 9500)}


def mean(a, b, col):
    v = [T[y][col] for y in range(a, b + 1)]
    return sum(v) / len(v)


def fee_check():
    """Does after-fee = (before-fee - management fee) x (1 - profit share)? Largest gap in percentage points."""
    return max(abs((g - m) * (1 - p / 100) - n) for g, m, p, n, _ in T.values())


L = ["# Medallion's reported yearly returns, 1988-2016 (book appendix as reproduced in Cornell's paper)", "",
     "Not audited. A journalist's reconstruction. Years after 2016 are left out on purpose.", "",
     "| Year | Before fees | Management fee | Profit share | After fees | Fund size ($m) |", "|---|---|---|---|---|---|"]
for y, (g, m, p, n, s) in T.items():
    L.append(f"| {y} | {g:.1f}% | {m}% | {p}% | {n:.2f}% | {s:,} |")
L += ["", "## Arithmetic on the table", "",
      f"- Plain average 1988-2016: {mean(1988, 2016, 0):.1f}% a year before fees, {mean(1988, 2016, 3):.1f}% after fees.",
      f"- Years with a loss after fees: {sum(1 for v in T.values() if v[3] < 0)} of {len(T)} ({', '.join(str(y) for y, v in T.items() if v[3] < 0)}). Years with a loss before fees: {sum(1 for v in T.values() if v[0] < 0)}.",
      f"- The after-fee column equals (before-fee minus management fee) x (1 minus profit share) to within {fee_check():.2f} percentage points in every year, so it is computed, not separately reported.",
      "", "## Cross-check against what the firm told the US Department of Labor", "",
      f"- Firm: 71.88% a year before fees, January 1994 to December 2013. Table, same years: {mean(1994, 2013, 0):.2f}%.",
      f"- Firm: after fees 'in excess of 40 percent per annum since 1998' (stated in January 2012). Table, 1998-2010: {mean(1998, 2010, 3):.1f}%; 1998-2011: {mean(1998, 2011, 3):.1f}%.",
      f"- Firm: after-fee returns for 2005 through 2010 'ranging from approximately 33 to 98 percent'. Table, same years: {min(T[y][3] for y in range(2005, 2011)):.1f}% to {max(T[y][3] for y in range(2005, 2011)):.1f}%. These do not match; the table's after-fee figures assume the top 44% profit share for everyone, while the firm says the share ranges from 20% to 44% by investor."]
os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, "medallion_reported.md"), "w").write("\n".join(L) + "\n")
print("\n".join(L[-9:]))
