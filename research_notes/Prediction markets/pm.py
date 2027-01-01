"""Shared pieces: series list, the three periods and their lock, the fee, the loader, day-clustered statistics.

Rules this file enforces (see PLAN.md):
  - a contract belongs to the period of its close time;
  - nothing closing at or after the LOCK start can be loaded, by anyone except run_locked.py;
  - prices used anywhere are quotes (bid, ask), never the last traded price.
"""
import glob
import json
import math
import os

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.environ.get("PM_DATA", os.path.join(HERE, "data"))   # never committed (data/ is in .gitignore)
OUT = os.environ.get("PM_OUT", os.path.join(HERE, "out"))
SPLIT_FILE = os.environ.get("PM_SPLIT", os.path.join(HERE, "split.json"))
FEES_FILE = os.path.join(HERE, "fees.json")

T1 = "2026-12-31T00:00:00Z"          # end of history, fixed in PLAN.md before any data

# Candidate series by category. Names are recollection, checked against the exchange by `fetch.py span`.
SERIES = {
    "fed": ["KXFED", "KXFEDDECISION", "FED", "FEDDECISION"],
    "inflation": ["KXCPI", "KXCPIYOY", "KXCPICORE", "KXCPICOREYOY", "CPI", "CPIYOY", "CPICORE", "CPICOREYOY", "KXPCECORE"],
    "jobs": ["KXPAYROLLS", "KXU3", "KXJOBLESSCLAIMS", "PAYROLLS", "U3", "JOBLESS"],
    "index": ["KXINX", "KXINXU", "KXNASDAQ100", "KXNASDAQ100U", "INX", "INXD", "INXW", "INXU",
              "NASDAQ100", "NASDAQ100D", "NASDAQ100W", "NASDAQ100U"],
    "weather": ["KXHIGHNY", "KXHIGHCHI", "KXHIGHMIA", "KXHIGHAUS", "KXHIGHLAX", "KXHIGHDEN", "KXHIGHPHIL",
                "HIGHNY", "HIGHCHI", "HIGHMIA", "HIGHAUS"],
}
# Dropped by plan amendment A6 (rate limit): crypto (KXBTC, KXBTCD, KXETH, KXETHD, ...) and sports game series.
# Events per series per period actually requested (A6), in hash order; anything not listed is not requested.
TARGETS = {
    "KXHIGHNY": 8, "KXHIGHCHI": 8, "KXHIGHMIA": 8, "KXHIGHAUS": 8, "KXHIGHLAX": 8, "KXHIGHDEN": 8, "KXHIGHPHIL": 8,
    "KXINX": 18, "KXNASDAQ100": 14, "KXINXU": 6, "KXNASDAQ100U": 6,
    "KXCPI": 12, "KXCPIYOY": 12,
    "KXPAYROLLS": 12, "KXU3": 12, "KXJOBLESSCLAIMS": 12,
    "KXFED": 12, "KXFEDDECISION": 12,
}
CATS = list(SERIES)
SNAP_HOURS = [1, 2, 5, 6, 23, 24, 25, 167, 168]     # hours before close at which a quote snapshot is kept
MAX_AGE_H = {1: 3, 2: 3, 5: 3, 6: 3}                   # oldest bar allowed for a snapshot; 24 h for the rest
EVENT_CAP = 200                                   # events per series per period (PLAN.md section 4)
TRADE_EVENTS = 8                                  # events per category per period whose trades are read


class LockError(RuntimeError):
    """Raised whenever locked-quarter data is asked for or found."""


# ---------------------------------------------------------------- time and periods
def ts(iso):
    """ISO-8601 UTC string -> unix seconds."""
    from datetime import datetime, timezone
    s = iso.replace("Z", "+00:00")
    return int(datetime.fromisoformat(s).astimezone(timezone.utc).timestamp())


def make_split(t0, t1=None):
    """The rule of PLAN.md section 3: first half, next quarter, newest quarter."""
    t1 = ts(T1) if t1 is None else t1
    span = t1 - t0
    return {"t0": int(t0), "confirm_start": int(t0 + 0.50 * span), "lock_start": int(t0 + 0.75 * span), "t1": int(t1)}


def load_split():
    if not os.path.exists(SPLIT_FILE):
        raise SystemExit("split.json is missing: run `python3 fetch.py span` first (it fixes the three periods).")
    with open(SPLIT_FILE) as f:
        return json.load(f)


def period_of(close_ts, split):
    if close_ts >= split["lock_start"]:
        return "lock"
    if close_ts >= split["confirm_start"]:
        return "confirm"
    if close_ts >= split["t0"]:
        return "discover"
    return "before"


# ---------------------------------------------------------------- loader with the lock
def _records(pattern):
    for path in sorted(glob.glob(os.path.join(DATA, pattern))):
        with open(path) as f:
            for line in f:
                if line.strip():
                    yield json.loads(line)


def load(period, split=None, kind="markets", _coordinator=False):
    """Contracts (or trade tapes) of one period: 'discover' or 'confirm'.

    Refuses the locked quarter: asking for it raises, and so does any record on disk that closes inside it.
    run_locked.py is the only caller allowed to pass _coordinator=True, and it also needs PM_RUN_LOCKED=1.
    """
    split = split or load_split()
    unlocked = _coordinator and os.environ.get("PM_RUN_LOCKED") == "1"
    if period not in ("discover", "confirm", "lock"):
        raise ValueError("period must be 'discover' or 'confirm'")
    if period == "lock" and not unlocked:
        raise LockError("The newest quarter is locked. Only the coordinator opens it, with run_locked.py.")
    out = []
    for r in _records(kind + "_*.jsonl"):
        p = period_of(r["close_ts"], split)
        if p == "lock" and not unlocked:
            raise LockError("Locked-quarter record found on disk (%s closes %d >= lock start %d). "
                            "Delete the data folder and download again." % (r.get("ticker"), r["close_ts"], split["lock_start"]))
        if p == period:
            out.append(r)
    return out


# ---------------------------------------------------------------- fee
def load_fees():
    with open(FEES_FILE) as f:
        return json.load(f)


def fee_cents(price_cents, mult=1.0, fees=None, scale=1.0):
    """Taker fee per contract, in cents, for an order of fees['order_size'] contracts at price_cents.

    Formula: k x contracts x P x (1 - P) dollars, rounded UP per order to fees['rounding_dollars'].
    k comes from fees.json, which says how far it has been checked against the exchange's own pages.
    `mult` is the series' own fee multiplier as the exchange's series data reports it. `scale`=2 gives double fee.
    """
    fees = fees or load_fees()
    p = min(max(price_cents / 100.0, 0.0), 1.0)
    n = fees["order_size"]
    step = 100 * fees.get("rounding_dollars", 0.01)             # rounding step in cents (0.01 cent for a direct member)
    order_fee_cents = math.ceil(fees["taker_k"] * (mult or 1.0) * n * p * (1 - p) * 100 / step - 1e-9) * step
    return scale * order_fee_cents / n


# ---------------------------------------------------------------- quotes
def max_age(h):
    """Oldest bar allowed for a snapshot at h hours. PM_NO_AGE=1 lifts the limit (sensitivity run only, see RESULTS)."""
    return 1e9 if os.environ.get("PM_NO_AGE") == "1" else MAX_AGE_H.get(h, 24)


def quote(rec, h):
    """(bid, ask) in cents at h hours before close, or None if the snapshot is missing, stale or one-sided."""
    s = rec["snaps"].get(str(h))
    if not s:
        return None
    bid, ask, age = s[0], s[1], s[2]
    if bid is None or ask is None or age is None:
        return None
    if age > max_age(h) or bid < 1 or ask > 99 or ask <= bid:
        return None
    return bid, ask


def loose_quote(rec, h):
    """Like quote() but a missing bid counts as 0 and a missing ask as 100 (amendment A2). None if the bar is
    missing or stale, or if both sides are missing."""
    s = rec["snaps"].get(str(h))
    if not s or s[2] is None or s[2] > max_age(h):
        return None
    bid, ask = s[0], s[1]
    if (bid is None or bid < 1) and (ask is None or ask > 99):
        return None
    bid = 0.0 if bid is None or bid < 1 else bid
    ask = 100.0 if ask is None or ask > 99 else ask
    if ask < bid:
        return None
    return bid, ask


# ---------------------------------------------------------------- statistics
def day_stats(rows):
    """rows: iterable of (day, event, value). One number per event, then one per day, then mean and t over days."""
    ev = {}
    for day, event, v in rows:
        a = ev.setdefault((day, event), [0.0, 0])
        a[0] += v
        a[1] += 1
    days = {}
    for (day, _), (s, n) in ev.items():
        a = days.setdefault(day, [0.0, 0])
        a[0] += s / n
        a[1] += 1
    vals = [s / n for s, n in days.values()]
    return mean_t(vals, n_events=len(ev))


def mean_t(vals, n_events=None):
    n = len(vals)
    if n == 0:
        return {"mean": None, "t": None, "days": 0, "events": n_events or 0}
    m = sum(vals) / n
    if n < 2:
        return {"mean": m, "t": None, "days": n, "events": n_events or n}
    var = sum((v - m) ** 2 for v in vals) / (n - 1)
    se = math.sqrt(var / n)
    t = m / se if se > 0 else None
    return {"mean": m, "t": t, "days": n, "events": n_events or n}


def day_values(rows):
    """Same clustering as day_stats but returns the list of day numbers (for the sign-flip luck check)."""
    ev = {}
    for day, event, v in rows:
        a = ev.setdefault((day, event), [0.0, 0])
        a[0] += v
        a[1] += 1
    days = {}
    for (day, _), (s, n) in ev.items():
        a = days.setdefault(day, [0.0, 0])
        a[0] += s / n
        a[1] += 1
    return [s / n for s, n in days.values()]
