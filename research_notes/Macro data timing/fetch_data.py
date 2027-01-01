#!/usr/bin/env python3
"""Download everything this topic needs. No key, no login.

    python3 fetch_data.py <dir> [END=20161231]

Prices:   Yahoo public chart endpoint (the same one as Quant ideas backtest/fetch.js). The request itself stops at END,
          so later bars are never downloaded, let alone written.
Economy:  St. Louis Fed.
          fred/<ID>.csv    the series as it stood on END (ALFRED vintage END; if ALFRED has no vintage, today's FRED values
                           cut at END, and that is written to SOURCES.txt)
          alfred/<ID>.csv  every value ever published up to END with the day it was published (realtime_start):
                           the first-release / vintage history
Nothing with a date after END is kept: observations, vintages and revision dates are all cut at END.
"""
import sys, os, re, io, json, time, zipfile, datetime as dt
import urllib.request, urllib.parse

OUT = sys.argv[1] if len(sys.argv) > 1 else 'data'
END = int(sys.argv[2]) if len(sys.argv) > 2 else int(os.environ.get('YQ_END', 20161231))
END_ISO = f'{END // 10000:04d}-{END // 100 % 100:02d}-{END % 100:02d}'

PRICES = ['VFINX', '^GSPC', 'VUSTX', 'VFITX', '^IRX', 'DX-Y.NYB', 'SPY']
# series taken as they stood on END
FRED = ['GS10', 'TB3MS', 'BAA', 'AAA', 'ICSA', 'UNRATE', 'INDPRO', 'HOUST', 'RSAFS', 'RETAIL', 'CPIAUCSL', 'M2SL',
        'NFCI', 'ANFCI', 'USREC']
# series whose whole publication history is wanted (they are released late and revised)
VINTAGE = ['UNRATE', 'INDPRO', 'HOUST', 'RETAIL', 'RSAFS', 'CPIAUCSL', 'M2SL', 'ICSA', 'NFCI']
UA = {'User-Agent': 'Mozilla/5.0'}
log = []


def get(url, data=None, tries=4, headers=None):
    # Yahoo wants a browser-like client name; the Fed's server drops those and answers the plain library default
    if headers is None:
        headers = UA if 'yahoo' in url else {}
    last = None
    for k in range(tries):
        try:
            req = urllib.request.Request(url, data=data, headers=headers)
            with urllib.request.urlopen(req, timeout=180) as r:
                return r.status, r.read()
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return 404, b''
            last = e
        except Exception as e:  # network hiccup: wait and retry
            last = e
        time.sleep(2 * (k + 1))
    raise RuntimeError(f'failed {url}: {last}')


def yahoo(sym):
    f = f'{OUT}/prices/{re.sub(r"[^\w-]", "_", sym)}.json'
    if os.path.exists(f):
        return
    p2 = int(dt.datetime(END // 10000, END // 100 % 100, END % 100, tzinfo=dt.timezone.utc).timestamp()) + 86400
    url = (f'https://query1.finance.yahoo.com/v8/finance/chart/{urllib.parse.quote(sym)}'
           f'?period1=-1500000000&period2={p2}&interval=1d&events=div%2Csplit')
    st, raw = get(url)
    if st != 200:
        raise RuntimeError(f'yahoo {sym} {st}')
    j = json.loads(raw)['chart']['result'][0]
    q = j['indicators']['quote'][0]
    adj = (j['indicators'].get('adjclose') or [{}])[0].get('adjclose') or []
    ts = j.get('timestamp') or []
    g = j['meta'].get('gmtoffset') or 0
    o = []
    for t in range(len(ts)):
        c = q['close'][t]
        if c is None or not c > 0:
            continue
        d = dt.datetime.fromtimestamp(ts[t] + g, dt.timezone.utc)
        ymd = d.year * 10000 + d.month * 100 + d.day
        if ymd > END:
            continue
        op = q['open'][t] if (q['open'][t] or 0) > 0 else c
        hi = q['high'][t] if (q['high'][t] or 0) > 0 else c
        lo = q['low'][t] if (q['low'][t] or 0) > 0 else c
        a = adj[t] if t < len(adj) and (adj[t] or 0) > 0 else c
        o.append([ymd, op, max(hi, op, c), min(lo, op, c), c, a, q['volume'][t] or 0])
    if not o:
        raise RuntimeError(f'yahoo {sym}: no bars')
    json.dump({'c': 'macro', 's': sym, 'b': o}, open(f, 'w'))
    log.append(f'price {sym}: Yahoo chart, {o[0][0]}..{o[-1][0]}, {len(o)} bars')


def fred_asof_end(sid):
    f = f'{OUT}/fred/{sid}.csv'
    if os.path.exists(f):
        return
    st, raw = get(f'https://alfred.stlouisfed.org/graph/alfredgraph.csv?id={sid}&vintage_date={END_ISO}&coed={END_ISO}')
    src = f'ALFRED vintage {END_ISO}'
    if st != 200 or b'observation_date' not in raw[:40]:
        st, raw = get(f'https://fred.stlouisfed.org/graph/fredgraph.csv?id={sid}&coed={END_ISO}')
        src = f"FRED today's values cut at {END_ISO} (no ALFRED vintage; revisions after {END_ISO} are inside)"
        if st != 200 or b'observation_date' not in raw[:40]:
            log.append(f'series {sid}: NOT AVAILABLE ({st})')
            return
    rows = ['date,value']
    for ln in raw.decode().strip().split('\n')[1:]:
        d, v = ln.split(',')[:2]
        if d <= END_ISO and v not in ('', '.'):
            rows.append(f'{d},{v}')
    open(f, 'w').write('\n'.join(rows) + '\n')
    log.append(f'series {sid}: {src}, {rows[1].split(",")[0]}..{rows[-1].split(",")[0]}, {len(rows) - 1} obs')


def alfred_history(sid):
    f = f'{OUT}/alfred/{sid}.csv'
    if os.path.exists(f):
        return
    url = f'https://alfred.stlouisfed.org/series/downloaddata?seid={sid}'
    st, page = get(url)
    if st != 200:
        log.append(f'vintages {sid}: NOT AVAILABLE ({st})')
        return
    page = page.decode(errors='replace')
    vint = sorted(set(v for v in re.findall(r'<option value="(\d{4}-\d{2}-\d{2})"', page) if v <= END_ISO))
    m = re.search(r'name="form\[obs_start_date\]"[^>]*value="(\d{4}-\d{2}-\d{2})"', page)
    if not vint or not m:
        log.append(f'vintages {sid}: none on or before {END_ISO}')
        return
    m2 = re.search(r'name="form\[obs_end_date\]"[^>]*value="(\d{4}-\d{2}-\d{2})"', page)
    obs_end = min(END_ISO, m2.group(1)) if m2 else END_ISO   # a discontinued series refuses an end date after its last number
    rows = {}
    for i in range(0, len(vint), 400):  # in chunks, so a long list of weekly vintages cannot overflow the form
        form = [('form[units]', 'lin'), ('form[obs_start_date]', m.group(1)), ('form[obs_end_date]', obs_end),
                ('form[file_type]', '1'), ('form[file_format]', 'csv'), ('form[download_data]', '')]
        form += [('form[selected_vintage_dates][]', v) for v in vint[i:i + 400]]
        st, raw = get(url, data=urllib.parse.urlencode(form).encode(),
                      headers={'Content-Type': 'application/x-www-form-urlencoded'})
        if st != 200 or raw[:2] != b'PK':
            raise RuntimeError(f'alfred {sid}: unexpected answer {st}')
        z = zipfile.ZipFile(io.BytesIO(raw))
        name = [n for n in z.namelist() if n.endswith('.csv')][0]
        for ln in z.read(name).decode().strip().split('\n')[1:]:
            p = ln.split(',')
            if len(p) < 3 or p[1] in ('', '.') or p[0] > END_ISO or p[2] > END_ISO:
                continue
            rows[(p[0], p[2])] = p[1]  # realtime_end is dropped on purpose: it can name a revision day after END
        time.sleep(0.5)
    out = ['obs_date,value,published'] + [f'{k[0]},{v},{k[1]}' for k, v in sorted(rows.items())]
    open(f, 'w').write('\n'.join(out) + '\n')
    log.append(f'vintages {sid}: ALFRED download form, {len(vint)} vintages {vint[0]}..{vint[-1]}, {len(rows)} published values')


if __name__ == '__main__':
    for d in ('prices', 'fred', 'alfred'):
        os.makedirs(f'{OUT}/{d}', exist_ok=True)
    try:
        for s in PRICES:
            yahoo(s); time.sleep(0.3)
        for s in FRED:
            fred_asof_end(s); time.sleep(0.3)
        for s in VINTAGE:
            alfred_history(s); time.sleep(0.3)
    finally:
        if log:
            with open(f'{OUT}/SOURCES.txt', 'a') as fh:
                fh.write(f'# fetched {dt.datetime.now(dt.timezone.utc):%Y-%m-%d %H:%M} UTC, END={END}\n' + '\n'.join(log) + '\n')
        print('\n'.join(log) if log else 'everything already on disk', flush=True)
