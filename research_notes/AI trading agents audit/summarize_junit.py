#!/usr/bin/env python3
"""Print pass/fail/skip counts from a pytest junit file, with failures and skips grouped by cause."""
import collections, re, sys
import xml.etree.ElementTree as ET

root = ET.parse(sys.argv[1]).getroot()
suite = root if root.tag == "testsuite" else root.find("testsuite")
n = {k: int(float(suite.get(k, 0))) for k in ("tests", "failures", "errors", "skipped")}
passed = n["tests"] - n["failures"] - n["errors"] - n["skipped"]
print(f"collected {n['tests']}  passed {passed}  failed {n['failures']}  errors {n['errors']}  "
      f"skipped {n['skipped']}  time {float(suite.get('time', 0)):.0f}s")
fails, skips = collections.Counter(), collections.Counter()
names = collections.defaultdict(list)
for case in suite.iter("testcase"):
    for kind in ("failure", "error"):
        e = case.find(kind)
        if e is not None:
            msg = re.sub(r"/\S+", "<path>", (e.get("message") or "").replace("\n", " "))[:100]
            fails[msg] += 1
            names[msg].append(f"{case.get('classname', '').split('.')[-1]}::{case.get('name')}")
    e = case.find("skipped")
    if e is not None:
        skips[re.sub(r"/\S+", "<path>", (e.get("message") or ""))[:80]] += 1
if fails:
    print("failures by cause:")
    for msg, k in fails.most_common():
        print(f"  {k:4d} x {msg}")
        for name in names[msg][:3]:
            print(f"           {name[:110]}")
print("most common skip reasons:")
for msg, k in skips.most_common(8):
    print(f"  {k:4d} x {msg}")
