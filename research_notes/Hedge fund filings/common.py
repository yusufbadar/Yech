"""Shared helpers: polite HTTP with a disk cache, dates, the filing deadline."""
import datetime as dt
import gzip
import hashlib
import json
import os
import time
import urllib.error
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.environ.get("FF_DATA", os.path.join(HERE, "data"))          # never committed (data/ is git-ignored)
OUT = os.environ.get("FF_OUT", os.path.join(HERE, "out"))             # small result tables, committed
END = int(os.environ.get("YQ_END", "20161231"))                       # nothing after this date is ever requested or kept
END_ISO = f"{END // 10000:04d}-{END // 100 % 100:02d}-{END % 100:02d}"

# The regulator asks automated clients to declare themselves. The default is a generic client name with no
# personal details. Whoever reruns this can set EDGAR_UA to their own declared name and contact.
EDGAR_UA = os.environ.get("EDGAR_UA", "independent-research-13F-study generic-client (automated, low rate)")
_last = {}


class Blocked(Exception):
    pass


def http(url, cache_as, ua=EDGAR_UA, min_gap=0.25, data=None, headers=None, tries=3):
    """GET (or POST when data is given) with an on-disk cache. Raises Blocked on 403."""
    path = os.path.join(DATA, cache_as) if cache_as else None      # cache_as=None: the raw response never touches the disk
    if path and os.path.exists(path):
        with open(path, "rb") as f:
            return f.read()
    host = url.split("/")[2]
    for k in range(tries):
        wait = _last.get(host, 0) + min_gap - time.time()
        if wait > 0:
            time.sleep(wait)
        _last[host] = time.time()
        h = {"User-Agent": ua, "Accept-Encoding": "gzip"}
        h.update(headers or {})
        try:
            with urllib.request.urlopen(urllib.request.Request(url, data=data, headers=h), timeout=60) as r:
                body = r.read()
                if r.headers.get("Content-Encoding") == "gzip":
                    body = gzip.decompress(body)
            if path:
                os.makedirs(os.path.dirname(path), exist_ok=True)
                with open(path, "wb") as f:
                    f.write(body)
            return body
        except urllib.error.HTTPError as e:
            if e.code == 403:
                raise Blocked(f"403 from {host}")
            if e.code == 404:
                return None
            time.sleep(3 * (k + 1))
        except Exception:
            time.sleep(3 * (k + 1))
    return None


def key(s):
    return hashlib.sha1(s.encode()).hexdigest()[:16]


def ymd(d):
    return d.year * 10000 + d.month * 100 + d.day


def to_date(n):
    return dt.date(n // 10000, n // 100 % 100, n % 100)


def quarter_ends(first=19981231, last=None):
    """Quarter-end dates (yyyymmdd ints) whose filing deadline falls on or before END."""
    out, y, m = [], first // 10000, first // 100 % 100
    while True:
        nxt = dt.date(y + (m == 12), m % 12 + 1, 1)
        q = ymd(nxt - dt.timedelta(days=1))
        if ymd(to_date(q) + dt.timedelta(days=45)) > (last or END):
            return out
        out.append(q)
        m += 3
        if m > 12:
            m -= 12
            y += 1


def deadline_day(q, cal):
    """First market day on or after quarter end + 45 days (the filing deadline rolled past weekends and holidays)."""
    d = ymd(to_date(q) + dt.timedelta(days=45))
    for i, c in enumerate(cal):
        if c >= d:
            return i
    return None


def trade_index(q, cal, late=0):
    """Index of the first market close AFTER the deadline day (plus `late` extra market days)."""
    i = deadline_day(q, cal)
    if i is None or i + 1 + late >= len(cal):
        return None
    return i + 1 + late


def save(name, obj):
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, name), "w") as f:
        json.dump(obj, f, indent=1)


def tstat(xs):
    n = len(xs)
    if n < 3:
        return float("nan")
    m = sum(xs) / n
    v = sum((x - m) ** 2 for x in xs) / (n - 1)
    return m / (v / n) ** 0.5 if v > 0 else float("nan")
