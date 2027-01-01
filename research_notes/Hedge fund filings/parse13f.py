"""Turn the text of one 13F-HR filing into share lines. Handles the XML tables (2013 on) and the older typed tables.

A filing is ACCEPTED only if the sum of parsed values is within 5% of the total the filing itself reports
(PLAN section 3). Everything else is counted as rejected, never guessed.
"""
import re
import statistics

TAG = lambda t: re.compile(r"<(?:\w+:)?%s>\s*(.*?)\s*</(?:\w+:)?%s>" % (t, t), re.S | re.I)
INFO = TAG("infoTable")
F = {k: TAG(k) for k in ("nameOfIssuer", "titleOfClass", "cusip", "value", "sshPrnamt", "sshPrnamtType", "putCall", "tableValueTotal")}
CUSIP = re.compile(r"(?<![0-9A-Za-z])([0-9A-Z]{6})[ -]?([0-9A-Z]{2})[ -]?([0-9])(?![0-9A-Za-z])")
NUM = re.compile(r"^\$?\(?[\d,]+(?:\.\d+)?\)?$")
TOTAL = re.compile(r"Information\s+Table\s+Value\s+Total:?\s*\$?\s*([\d,]+(?:\.\d+)?)", re.I)
# share lines only: these words in the class or issuer text mark something that is not an ordinary share
NOT_SHARE = re.compile(r"\b(NOTE|NOTES|DBCV|DEB|DEBT|BOND|SDCV|CONV|PFD|PREF|PREFERRED|WT|WTS|WARRANT|WARRANTS|RIGHT|RIGHTS|UNIT|UNITS|"
                       r"ETF|ETN|ISHARES|SPDR|VANGUARD|POWERSHARES|PROSHARES|SELECT SECTOR|INDEX FD|INDEX FUND|TR UNIT|DEP RCPT|MIDCAP SPDR)\b", re.I)


def cusip_ok(c):
    """CUSIP check digit (rejects most strings that merely look like a CUSIP)."""
    if len(c) != 9 or sum(ch.isdigit() for ch in c) < 3:
        return False
    s = 0
    for i, ch in enumerate(c[:8]):
        v = int(ch) if ch.isdigit() else ord(ch) - 55
        if i % 2:
            v *= 2
        s += v // 10 + v % 10
    return (10 - s % 10) % 10 == int(c[8])


def num(t):
    return float(t.strip("$()").replace(",", ""))


def parse_xml(text):
    rows = []
    for m in INFO.finditer(text):
        b = m.group(1)
        g = lambda k: (F[k].search(b).group(1) if F[k].search(b) else "")
        try:
            rows.append({"cusip": g("cusip").upper().replace(" ", "").zfill(9), "name": g("nameOfIssuer"), "cls": g("titleOfClass"),
                         "value": num(g("value")), "shares": num(g("sshPrnamt")), "type": g("sshPrnamtType").upper() or "SH",
                         "pc": g("putCall").upper()})
        except ValueError:
            continue
    t = F["tableValueTotal"].search(text)
    return rows, (num(t.group(1)) if t else None)


def parse_text(text):
    rows = []
    for line in text.replace("\t", "  ").splitlines():
        for m in CUSIP.finditer(line):
            c = "".join(m.groups())
            if not cusip_ok(c):
                continue
            toks = line[m.end():].split()
            nums = [num(t) for t in toks if NUM.match(t)]
            if len(nums) < 2:
                break
            up = [t.upper() for t in toks] + line[:m.start()].upper().split()
            head = re.split(r"\s{2,}", line[:m.start()].strip(), maxsplit=1)
            rows.append({"cusip": c, "name": head[0], "cls": head[1] if len(head) > 1 else "", "value": nums[0], "shares": nums[1],
                         "type": "PRN" if "PRN" in toks[:6] else "SH", "pc": "PUT" if "PUT" in up else "CALL" if "CALL" in up else ""})
            break
    t = TOTAL.search(text)
    return rows, (num(t.group(1)) if t else None)


def parse(text):
    """Returns (share_lines, info). share_lines: {cusip: [value in $ thousands, shares, name]}. info['ok'] says accepted or not."""
    is_xml = bool(INFO.search(text))
    rows, total = parse_xml(text) if is_xml else parse_text(text)
    info = {"format": "xml" if is_xml else "text", "rows": len(rows), "reported_total": total, "ok": False, "why": ""}
    if not rows:
        info["why"] = "no rows parsed"
        return {}, info
    s = sum(r["value"] for r in rows)
    info["parsed_total"] = s
    if total is None or total <= 0:
        info["why"] = "filing states no table total"
        return {}, info
    scale = 1.0
    for k in (1.0, 1e-3, 1e3):                      # table and total sometimes use different units (dollars against thousands)
        if abs(s * k - total) <= 0.05 * total:
            scale = k
            break
    else:
        info["why"] = f"parsed sum {s:.0f} against reported total {total:.0f}"
        return {}, info
    px = [r["value"] * scale * 1000 / r["shares"] for r in rows if r["shares"] > 0 and r["type"] == "SH" and not r["pc"]]
    if px and statistics.median(px) > 5000:         # whole table in dollars, not thousands
        scale *= 1e-3
    info["scale"] = scale
    out = {}
    for r in rows:
        if r["pc"] or r["type"] != "SH" or r["shares"] <= 0 or r["value"] <= 0 or NOT_SHARE.search(r["cls"] + " " + r["name"]):
            continue
        o = out.setdefault(r["cusip"], [0.0, 0.0, r["name"]])
        o[0] += r["value"] * scale
        o[1] += r["shares"]
    info["ok"], info["kept"] = True, len(out)
    return out, info
