"""The fixed manager list of PLAN.md section 2. Written before any test; do not edit after results exist.

Each entry: id, list (A = famous today, B = famous in 2000, R = reserve), group, display name,
queries (typed into the regulator's public name lookup) and a pattern the filer name must match.

EXTRA_FILERS: filer IDs the name lookup does not return (it lists only current entity names). They were found with
the regulator's full-text search restricted to 13F-HR filings, before any holdings or prices were looked at:
- Janus filed as JANUS CAPITAL CORP / JANUS CAPITAL MANAGEMENT LLC under ID 812295.
- Bill Miller's units (Legg Mason Funds Management, Legg Mason Capital Management) filed only notices (13F-NT) that
  point to the parent's combined report, so the parent LEGG MASON INC (704051) is used. It is diluted by other units.
- Alliance Capital likewise filed notices pointing to its parent AXA (898427, 888002) until 2010; its own reports
  (as AllianceBernstein) start with the quarter ending 2010-12-31. The AXA report is diluted by other AXA units.
- Pilgrim Baxter (reserve) filed under ID 810717.
"""

EXTRA_FILERS = {"B02": ["812295"], "B03": ["704051"], "B04": ["898427", "888002"], "R01": ["810717"]}

MANAGERS = [
    # ---- List A: long-term stock pickers
    ("A01", "A", "picker", "Berkshire Hathaway", ["berkshire hathaway inc"], r"^BERKSHIRE HATHAWAY INC"),
    ("A02", "A", "picker", "Baupost Group", ["baupost group"], r"BAUPOST GROUP"),
    ("A03", "A", "picker", "Ruane, Cunniff & Goldfarb", ["ruane cunniff"], r"RUANE,? CUNNIFF"),
    ("A04", "A", "picker", "Southeastern Asset Management", ["southeastern asset management"], r"^SOUTHEASTERN ASSET MANAGEMENT"),
    ("A05", "A", "picker", "Davis Selected Advisers", ["davis selected advisers"], r"DAVIS SELECTED ADVISERS"),
    ("A06", "A", "picker", "Dodge & Cox", ["dodge cox"], r"^DODGE & COX$"),
    ("A07", "A", "picker", "Tweedy, Browne", ["tweedy browne"], r"TWEEDY,? BROWNE CO"),
    ("A08", "A", "picker", "Fairholme Capital Management", ["fairholme capital"], r"FAIRHOLME CAPITAL MANAGEMENT"),
    ("A09", "A", "picker", "Markel", ["markel corp", "markel group"], r"^MARKEL (CORP|GROUP)"),
    ("A10", "A", "picker", "Greenlight Capital", ["greenlight capital"], r"^GREENLIGHT CAPITAL"),
    ("A11", "A", "picker", "Appaloosa Management", ["appaloosa"], r"^APPALOOSA (MANAGEMENT|LP|L\.P)"),
    ("A12", "A", "picker", "Lone Pine Capital", ["lone pine capital"], r"^LONE PINE CAPITAL"),
    ("A13", "A", "picker", "Viking Global Investors", ["viking global"], r"^VIKING GLOBAL INVESTORS"),
    ("A14", "A", "picker", "Tiger Global Management", ["tiger global management"], r"^TIGER GLOBAL MANAGEMENT"),
    ("A15", "A", "picker", "Maverick Capital", ["maverick capital"], r"^MAVERICK CAPITAL"),
    ("A16", "A", "picker", "Paulson & Co", ["paulson co"], r"^PAULSON & CO"),
    ("A17", "A", "picker", "Soros Fund Management", ["soros fund management"], r"^SOROS FUND MANAGEMENT"),
    # ---- List A: activists
    ("A18", "A", "activist", "Icahn", ["icahn carl", "icahn capital"], r"^ICAHN (CARL|CAPITAL)"),
    ("A19", "A", "activist", "Pershing Square Capital Management", ["pershing square capital"], r"^PERSHING SQUARE CAPITAL MANAGEMENT"),
    ("A20", "A", "activist", "Third Point", ["third point"], r"^THIRD POINT LLC"),
    ("A21", "A", "activist", "ValueAct Capital", ["valueact"], r"^VALUEACT (CAPITAL|HOLDINGS)"),
    ("A22", "A", "activist", "Trian Fund Management", ["trian fund management"], r"^TRIAN FUND MANAGEMENT"),
    ("A23", "A", "activist", "Elliott Management", ["elliott management", "elliott associates", "elliott investment management"],
     r"^ELLIOTT (MANAGEMENT|ASSOCIATES|INVESTMENT MANAGEMENT)"),
    ("A24", "A", "activist", "JANA Partners", ["jana partners"], r"^JANA PARTNERS"),
    # ---- List A: large quant firms
    ("A25", "A", "quant", "Renaissance Technologies", ["renaissance technologies"], r"^RENAISSANCE TECHNOLOGIES (LLC|CORP)"),
    ("A26", "A", "quant", "D. E. Shaw & Co", ["d e shaw co", "shaw d e"], r"(D\.? ?E\.? ?SHAW & CO|SHAW D ?E & CO)"),
    ("A27", "A", "quant", "Two Sigma Investments", ["two sigma investments"], r"^TWO SIGMA INVESTMENTS"),
    ("A28", "A", "quant", "AQR Capital Management", ["aqr capital management"], r"^AQR CAPITAL MANAGEMENT"),
    ("A29", "A", "quant", "Citadel Advisors", ["citadel advisors", "citadel limited partnership", "citadel investment group", "citadel"],
     r"^CITADEL (ADVISORS|LIMITED PARTNERSHIP|INVESTMENT GROUP|L ?P)"),
    ("A30", "A", "quant", "Bridgewater Associates", ["bridgewater associates"], r"^BRIDGEWATER ASSOCIATES"),
    # ---- List B: famous in 2000, whatever happened later
    ("B01", "B", "famous2000", "Tiger Management", ["tiger management"], r"^TIGER MANAGEMENT (L\.?L\.?C|CORP)"),
    ("B02", "B", "famous2000", "Janus Capital", ["janus capital"], r"^JANUS CAPITAL (CORP|MANAGEMENT|GROUP)"),
    ("B03", "B", "famous2000", "Legg Mason Funds/Capital Management", ["legg mason funds management", "legg mason capital management"],
     r"^LEGG MASON (FUNDS|CAPITAL) MANAGEMENT"),
    ("B04", "B", "famous2000", "Alliance Capital Management", ["alliance capital management", "alliancebernstein"],
     r"^ALLIANCE ?(CAPITAL MANAGEMENT|BERNSTEIN)"),
    ("B05", "B", "famous2000", "Munder Capital Management", ["munder capital management"], r"^MUNDER CAPITAL MANAGEMENT"),
    ("B06", "B", "famous2000", "Firsthand Capital Management", ["firsthand capital management"], r"^FIRSTHAND CAPITAL MANAGEMENT"),
    ("B07", "B", "famous2000", "Oak Associates", ["oak associates"], r"^OAK ASSOCIATES"),
    ("B08", "B", "famous2000", "Marsico Capital Management", ["marsico capital management"], r"^MARSICO CAPITAL MANAGEMENT"),
    ("B09", "B", "famous2000", "Van Wagoner Capital Management", ["van wagoner capital"], r"^VAN WAGONER CAPITAL MANAGEMENT"),
    ("B10", "B", "famous2000", "Amerindo Investment Advisors", ["amerindo investment advisors"], r"^AMERINDO INVESTMENT ADVISORS"),
    # ---- Reserves for List B, used in this order only if a B name has no 13F filings at all
    ("R01", "R", "reserve", "Pilgrim Baxter & Associates", ["pilgrim baxter"], r"^PILGRIM BAXTER"),
    ("R02", "R", "reserve", "Strong Capital Management", ["strong capital management"], r"^STRONG CAPITAL MANAGEMENT"),
]
