# python3 check_independent.py <dataDir>
# A second, independent computation of the headline row (rule 1 on list A, raw returns), written without the shared engine:
# it reads the downloaded price files and events.json directly. Should print the same trade count and raw averages as
# the two "RULE 1" list A rows in out/frozen_2003_2016.txt.
import json, os, re, sys, bisect
import numpy as np
D = sys.argv[1] if len(sys.argv) > 1 else 'data'
here = os.path.dirname(os.path.abspath(__file__))
U = re.search(r"stock:'([^']+)'", open(os.path.join(here, '..', 'Quant ideas backtest', 'universe.js')).read()).group(1).split()
ev = json.load(open(os.path.join(D, 'events.json')))
cal = [b[0] for b in json.load(open(os.path.join(D, '_GSPC.json')))['b'] if 19800101 <= b[0] <= 20161231]
r1, r3 = [], []
for s in U:
    f = os.path.join(D, s.replace('.', '_') + '.json')
    if not os.path.exists(f):
        continue
    b = [x for x in json.load(open(f))['b'] if x[0] <= 20161231]
    k = np.array([x[5] / x[4] for x in b]); o = np.array([x[1] for x in b]) * k; c = np.array([x[5] for x in b])
    pos = {x[0]: i for i, x in enumerate(b)}
    ret = np.full(len(c), np.nan); ret[1:] = c[1:] / c[:-1] - 1
    for e in ev:
        if e['s'] != s:
            continue
        t = bisect.bisect_left(cal, e['nyDay'])
        if t < len(cal) and cal[t] == e['nyDay'] and e['nyMin'] >= 960:
            t += 1                                   # accepted after the close: the reaction is the next bar
        if t >= len(cal) or cal[t] not in pos or cal[t] < 20030401:
            continue
        i = pos[cal[t]]
        if i < 80 or i + 3 >= len(c):
            continue
        z = ret[i] / np.std(ret[i - 60:i])
        if z >= 2:
            r1.append(c[i + 1] / o[i + 1] - 1); r3.append(c[i + 3] / o[i + 1] - 1)
print('independent check, list A, big-up reports: trades %d | raw next open to next close %.2f%% | raw next open to close of day 3 %.2f%% (median %.2f%%)'
      % (len(r1), 100 * np.mean(r1), 100 * np.mean(r3), 100 * np.median(r3)))
