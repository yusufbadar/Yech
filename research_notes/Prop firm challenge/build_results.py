"""
build_results.py: writes RESULTS.md from RESULTS.template.md.
Every simulated number in RESULTS.md is pulled from out/ (tables written by tables.py, values in out/values.json),
so nothing is typed by hand. Placeholders in the template:
  {{T:name}}              the table out/name.md
  {{T:name|A;B}}          same, keeping only rows whose first cell starts with A or with B
  {{v:key}}               one value from out/values.json
  {{FIRMS}}               sections A to E of FIRMS.md (the firm facts, with their page addresses)
Usage: python3 build_results.py
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
V = json.load(open(os.path.join(OUT, "values.json")))


def tab(name, keep=None):
    lines = open(os.path.join(OUT, name + ".md")).read().rstrip("\n").split("\n")
    if not keep:
        return "\n".join(lines)
    pre = [k.strip() for k in keep.split(";")]
    out, seen_header = [], 0
    for ln in lines:
        if not ln.startswith("|"):
            out.append(ln); seen_header = 0
            continue
        seen_header += 1
        first = ln.split("|")[1].strip()
        if seen_header <= 2 or any(first.startswith(p) for p in pre):
            out.append(ln)
    return "\n".join(out)


def firms():
    s = open(os.path.join(HERE, "FIRMS.md")).read()
    a, b = s.index("## A. "), s.index("## F. ")
    body = s[a:b].rstrip()
    return re.sub(r"^## ", "### ", body, flags=re.M)


def sub(m):
    kind, _, arg = m.group(1).partition(":")
    if kind == "FIRMS":
        return firms()
    if kind == "v":
        if arg not in V or V[arg] is None:
            sys.exit(f"missing value {arg}")
        return str(V[arg])
    if kind == "T":
        name, _, keep = arg.partition("|")
        return tab(name, keep or None)
    sys.exit(f"unknown placeholder {m.group(0)}")


src = open(os.path.join(HERE, "RESULTS.template.md")).read()
res = re.sub(r"\{\{([^{}]+)\}\}", sub, src)
open(os.path.join(HERE, "RESULTS.md"), "w").write(res)
print(f"RESULTS.md written ({len(res.splitlines())} lines)")
