"""Checks of the pipeline logic on MADE-UP data (no real holdings, no real prices). Run: python3 selftest.py

These tests show the code does what PLAN.md says. They say nothing about whether copying funds works.
"""
import datetime as dt
import math

import backtest as B
from common import deadline_day, quarter_ends, trade_index, ymd
from parse13f import cusip_ok, parse

ok = 0


def check(name, cond):
    global ok
    assert cond, "SELFTEST FAILED: " + name
    ok += 1
    print("ok  ", name)


# ---------- 1. the filing parser, on two made-up filings in the two real layouts
check("check digit accepts a valid security ID", cusip_ok("037833100") and cusip_ok("594918104") and cusip_ok("084670702"))
check("check digit rejects a wrong one and a plain word", not cusip_ok("037833101") and not cusip_ok("COMMONSTK"))

TEXT = """
Form 13F Information Table Entry Total: 5
Form 13F Information Table Value Total: $ 1,650 (thousands)
<TABLE>
NAME OF ISSUER        TITLE OF CLASS   CUSIP      VALUE   SHARES  SH/PRN  PUT/CALL  DISCRETION
<S>                   <C>              <C>        <C>     <C>     <C>
APPLE COMPUTER INC    COM              037833100   1,000   50,000  SH               SOLE
MICROSOFT CORP        COM              594918 10 4   400   10,000  SH               SOLE
MICROSOFT CORP        COM              594918104     100    2,500  SH               SHARED
MICROSOFT CORP        CALL             594918104      50    1,000  SH      CALL     SOLE
SOME CO               NOTE 5.0%        084670702     100  100,000  PRN              SOLE
</TABLE>
"""
rows, info = parse(TEXT)
check("typed table: accepted, total matches", info["ok"] and info["format"] == "text" and info["rows"] == 5)
check("typed table: options and bonds dropped, duplicate lines summed",
      set(rows) == {"037833100", "594918104"} and rows["594918104"][0] == 500 and rows["594918104"][1] == 12500)
rows2, info2 = parse(TEXT.replace("1,650", "9,999"))
check("typed table: rejected when the sum does not match the filing's own total", not info2["ok"] and rows2 == {})
rows3, info3 = parse(TEXT.replace("Form 13F Information Table Value Total: $ 1,650 (thousands)", ""))
check("typed table: rejected when the filing states no total", not info3["ok"])

XML = """<summaryPage><tableEntryTotal>3</tableEntryTotal><tableValueTotal>1600</tableValueTotal></summaryPage>
<ns1:informationTable>
<ns1:infoTable><ns1:nameOfIssuer>APPLE INC</ns1:nameOfIssuer><ns1:titleOfClass>COM</ns1:titleOfClass><ns1:cusip>037833100</ns1:cusip>
<ns1:value>1000</ns1:value><ns1:shrsOrPrnAmt><ns1:sshPrnamt>50000</ns1:sshPrnamt><ns1:sshPrnamtType>SH</ns1:sshPrnamtType></ns1:shrsOrPrnAmt></ns1:infoTable>
<ns1:infoTable><ns1:nameOfIssuer>MICROSOFT CORP</ns1:nameOfIssuer><ns1:titleOfClass>COM</ns1:titleOfClass><ns1:cusip>594918104</ns1:cusip>
<ns1:value>500</ns1:value><ns1:shrsOrPrnAmt><ns1:sshPrnamt>12500</ns1:sshPrnamt><ns1:sshPrnamtType>SH</ns1:sshPrnamtType></ns1:shrsOrPrnAmt></ns1:infoTable>
<ns1:infoTable><ns1:nameOfIssuer>MICROSOFT CORP</ns1:nameOfIssuer><ns1:titleOfClass>COM</ns1:titleOfClass><ns1:cusip>594918104</ns1:cusip>
<ns1:value>100</ns1:value><ns1:shrsOrPrnAmt><ns1:sshPrnamt>2500</ns1:sshPrnamt><ns1:sshPrnamtType>SH</ns1:sshPrnamtType></ns1:shrsOrPrnAmt><ns1:putCall>Put</ns1:putCall></ns1:infoTable>
</ns1:informationTable>"""
rx, ix = parse(XML)
check("XML table: accepted, option line dropped", ix["ok"] and ix["format"] == "xml" and set(rx) == {"037833100", "594918104"} and rx["594918104"][0] == 500)

# ---------- 2. dates: deadline and trade day
cal, d = [], dt.date(1999, 1, 1)
while d <= dt.date(2003, 12, 31):
    if d.weekday() < 5:
        cal.append(ymd(d))
    d += dt.timedelta(days=1)
Q = quarter_ends(19981231, 20030630)
check("quarter list is quarter ends", Q[:5] == [19981231, 19990331, 19990630, 19990930, 19991231])
k = deadline_day(19990331, cal)                      # 1999-05-15 is a Saturday -> Monday 17 May
check("deadline rolls past the weekend", cal[k] == 19990517)
check("trade day is the first market day after the deadline day", cal[trade_index(19990331, cal)] == 19990518)
check("one bar late is one market day later", cal[trade_index(19990331, cal, 1)] == 19990519)

# ---------- 3. portfolio rules on a made-up book
names = [f"S{i:02d}" for i in range(30)]


def filing(q, vals, late=False):
    k = deadline_day(q, cal)
    return {"filed": cal[k + (3 if late else -2)], "rows": {c: [v, v * 10.0] for c, v in vals.items() if v > 0}}


H = {"M1": {}, "M2": {}, "M3": {}}
for qi, q in enumerate(Q):
    H["M1"][str(q)] = filing(q, {names[(i + qi) % 30]: 100 - i for i in range(12)})          # drifts one name a quarter
    H["M2"][str(q)] = filing(q, {names[i]: 50 + (i == 3) * 500 for i in range(15)})          # S03 is its giant position
    H["M3"][str(q)] = filing(q, {names[i]: 10 for i in range(20, 30)}, late=(qi == 4))       # files late once
book = B.Book(H, Q)
mids = ["M1", "M2", "M3"]
P = B.build(book, cal, "R1_TOP", mids, 10)
check("every portfolio's weights add to 1", all(abs(sum(w.values()) - 1) < 1e-9 for w in P))
cut4 = cal[deadline_day(Q[4], cal)]
check("a filing made after the deadline is not used that quarter", book.filing("M3", Q[4], cut4) is None and book.filing("M3", Q[5], cal[deadline_day(Q[5], cal)]))
check("TOP10 leaves out the late filer in that quarter only", not any(c in P[4] for c in names[20:30]) and "S25" in P[5])
best = B.build(book, cal, "R4_BEST", mids, 1)
check("BEST IDEA picks each manager's largest position", abs(best[0]["S03"] - 1 / 3) < 1e-9 and abs(best[0]["S00"] - 1 / 3) < 1e-9)
new = B.build(book, cal, "R2_NEW", mids, 0.01)
check("NEW holds exactly the name that entered M1's list", new[0] == {} and set(new[3]) == {names[(11 + 3) % 30]})
sold = B.build(book, cal, "R5_SOLD", mids, 0.01)
check("SOLD holds exactly the name that left M1's list", set(sold[3]) == {names[2]})
cons = B.build(book, cal, "R3_CONSENSUS", mids, 5)
check("CONSENSUS ranks names held by more managers first", set(cons[0]) <= set(names[:12]) and len(cons[0]) == 5)
check("peek test: no rule changes when later filings are deleted",
      all(B.peek_mismatches(book, cal, r, mids, s) == 0 for r, s in [("R1_TOP", 10), ("R2_NEW", 0.01), ("R3_CONSENSUS", 5), ("R4_BEST", 1), ("R5_SOLD", 0.01)]))


def cheating_rule(bk, q, pq, cut, m, s):            # deliberately looks one quarter ahead
    i = bk.Q.index(q)
    return B.r_top(bk, bk.Q[min(i + 1, len(bk.Q) - 1)], q, 99999999, m, s)


B.RULES["CHEAT"] = cheating_rule
check("peek test catches a rule that looks at next quarter's filing", B.peek_mismatches(book, cal, "CHEAT", mids, 10) > 0)
sh = B.build(B.Book(H, Q, 4), cal, "R1_TOP", ["M1"], 10)
check("slid-in-time book uses the holdings of 4 quarters earlier", sh[6] == B.build(book, cal, "R1_TOP", ["M1"], 10)[2] and sh[2] == {})


# ---------- 4. returns, coverage and the pessimistic versions, with known answers
class FakePx:
    """Every name gains 2% a quarter, except S00 (+10%), S01 (not priced at all) and S02 (stops trading mid-period, -30%)."""

    def ret(self, c, d0, d1):
        if c == "S01":
            return None
        if c == "S02":
            return (-0.30, True)
        return (0.10, False) if c == "S00" else (0.02, False)

    def split(self, c, d0, d1):
        return 1.0


tidx = [trade_index(q, cal) for q in Q]
port = [{"S00": 0.2, "S01": 0.2, "S02": 0.2, "S04": 0.2, "S05": 0.2}] * len(Q)
res = B.evaluate(port, FakePx(), cal, tidx, cost=0.0005)
r0, r1 = res[0], res[1]
check("coverage = priced weight / total weight", abs(r0["cov"] - 0.8) < 1e-12)
gross = (0.2 * 0.10 + 0.2 * -0.30 + 0.4 * 0.02) / 0.8
check("first period pays cost on the full purchase", abs(r0["r"] - (gross - 0.0005 * 1.0)) < 1e-12 and abs(r0["turn"] - 1) < 1e-12)
check("no turnover, no cost, when the portfolio does not change", abs(r1["r"] - gross) < 1e-12 and r1["turn"] == 0)
check("missing names losing 50% each quarter", abs(r1["r_m50q"] - (0.8 * gross + 0.2 * -0.5)) < 1e-12)
check("missing names losing 50% over a year", abs(r1["r_m50y"] - (0.8 * gross + 0.2 * -(1 - 0.5 ** 0.25))) < 1e-12)
check("names that stop trading re-run as a 50% loss", abs(r1["r_end50"] - (0.2 * 0.10 + 0.2 * -0.5 + 0.4 * 0.02) / 0.8) < 1e-12)
check("portfolios with fewer than 5 names are skipped", B.evaluate([{"S00": 1.0}] * len(Q), FakePx(), cal, tidx)[0] is None)
bench = B.evaluate([{n: 1 / 10 for n in names[10:20]}] * len(Q), FakePx(), cal, tidx, 0.0)
S = B.summarize(res, bench, [0.01] * (len(Q) - 1))
check("a rule under 90% coverage is reported as not measurable", S["all"]["reportable"] == 0 and not S["all"]["measurable"])
full = B.evaluate([{"S00": 0.2, "S04": 0.2, "S05": 0.2, "S06": 0.2, "S07": 0.2}] * len(Q), FakePx(), cal, tidx, 0.0)
S2 = B.summarize(full, bench, [0.01] * (len(Q) - 1))
check("excess over the comparison basket has the known value", S2["all"]["measurable"] and abs(S2["all"]["excess_q"] - 0.016) < 1e-12)
check("yearly return compounds the quarterly one", abs(S2["all"]["ret_yr"] - (1.036 ** 4 - 1)) < 1e-9)
check("verdict refuses to pass a rule that cannot be measured",
      B.verdict(S, {}, [], None, 0, None) == "CANNOT BE MEASURED (coverage)")
up, down = B.share_change(book, Q[3], Q[2], cal[deadline_day(Q[3], cal)], "M1")
check("share-change legs: full exits count as 'fell by half or more'", names[2] in down and not up)

print(f"\nALL {ok} SELF-TESTS PASSED (made-up data only)")
