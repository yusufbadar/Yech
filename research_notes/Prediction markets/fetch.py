#!/usr/bin/env python3
"""Read-only downloader for the exchange's PUBLIC market-data interface. No account, no key, no order, ever.

    python3 fetch.py probe      # a few requests; prints field NAMES only, to check the interface against this code
    python3 fetch.py span       # finds the earliest settled contract, writes split.json (the three periods), series.json
    python3 fetch.py download   # contracts closing before the LOCK start: quote snapshots + how each settled
    python3 fetch.py trades     # trade prints for the S3 sample
    python3 fetch.py peek       # peek test: rebuilds 200 snapshots from price history cut at the snapshot time

Interface facts below were read on 2026-12-31 from the exchange's API manual (docs.kalshi.com, pages listed in
sources.json): market data needs no authentication; settled contracts older than the "historical cutoff" are served
only by /historical/... paths, one contract per price-history request; /historical/markets cannot be filtered by time,
so events are listed first (names and dates only, no prices) and contracts are then asked for event by event.

Safety built in:
  - refuses to start until sources.json records what was read about automated reading (terms_read: true);
  - at most 4 requests a second on one connection, slower when the rate-limit headers say so, backs off on HTTP 429,
    stops on 401/403 ("needs a login": stop);
  - only asks for events dated before the LOCK start, and drops any contract closing later that arrives anyway;
  - strike levels, titles and settlement values are thrown away before writing: only the strike's rank is kept,
    so no index, rate or price LEVEL of anything reaches the disk.
"""
import hashlib
import json
import os
import random
import re
import ssl
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

import pm

# ------------------------------------------------------------------ INTERFACE (from the API manual, 2026-12-31)
BASE = "https://api.elections.kalshi.com/trade-api/v2"   # the documented shared production host
P_SERIES = "/series/{series}"
P_MARKETS = "/markets"                                  # params: event_ticker, limit (max 1000), cursor
P_EVENTS = "/events"                                    # params: series_ticker, limit (max 200), cursor
P_CANDLES = "/series/{series}/markets/{ticker}/candlesticks"      # params: start_ts, end_ts, period_interval (minutes)
P_TRADES = "/markets/trades"                            # params: ticker, limit (max 1000), cursor
P_HIST_CUTOFF = "/historical/cutoff"
P_HIST_MARKETS = "/historical/markets"                  # params: event_ticker, limit, cursor (no time filter exists)
P_HIST_CANDLES = "/historical/markets/{ticker}/candlesticks"
P_HIST_TRADES = "/historical/trades"
MARKETS_PAGE, EVENTS_PAGE, TRADES_PAGE = 1000, 200, 1000
# ------------------------------------------------------------------

AGENT = "research-reader/1.0 (read-only public market data)"     # generic; nothing personal is ever sent
MIN_GAP = 0.25                                           # seconds between requests = 4 a second
SAFE_PROBE_BEFORE = pm.ts("2025-01-01T00:00:00Z")        # older than any possible LOCK start (see probe)
_last = [0.0]
_ctx = ssl.create_default_context()
_fails = [0]
_count = [0]
_limited = [0]
_t0 = time.time()


class NotFound(Exception):
    pass


def get(path, params=None):
    url = BASE + path + ("?" + urllib.parse.urlencode({k: v for k, v in (params or {}).items() if v is not None}) if params else "")
    attempt = waits = 0
    while True:
        wait = MIN_GAP - (time.time() - _last[0])
        if wait > 0:
            time.sleep(wait)
        _last[0] = time.time()
        try:
            req = urllib.request.Request(url, headers={"User-Agent": AGENT, "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=60, context=_ctx) as r:
                _fails[0] = 0
                _count[0] += 1
                left, cost = r.headers.get("x-ratelimit-remaining"), r.headers.get("x-ratelimit-cost")
                if left is not None and cost is not None and float(left) < 3 * float(cost):
                    time.sleep(1.0)                      # the bucket is nearly empty: let it refill
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code in (400, 404):                     # 400: e.g. the live price-history path asked about an archived contract
                raise NotFound(path)
            if e.code in (401, 403):
                raise SystemExit("HTTP %d on %s: reading needs a login or is not allowed. Stopping, as the plan says." % (e.code, path))
            if e.code == 429:
                # The budget is per network address and refills within about 3 seconds (x-ratelimit-reset). Other clients
                # behind the same address can keep it empty, so wait for the refill and try again, patiently.
                _limited[0] += 1
                waits += 1
                if waits > 400:
                    raise SystemExit("Rate-limited 400 times in a row on %s. Stopping." % path)
                if e.headers.get("Retry-After"):
                    time.sleep(float(e.headers["Retry-After"]))
                else:
                    time.sleep(0.7 + 0.6 * random.random())    # about one attempt a second while refused (A7)
                continue
            err = "HTTP %d" % e.code
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            err = str(e)
            if "403" in err:
                raise SystemExit("The network refused the exchange's host (%s). Nothing was read." % err)
        _fails[0] += 1
        attempt += 1
        if _fails[0] >= 5:
            raise SystemExit("5 failures in a row (%s). Stopping." % err)
        time.sleep(2 * 2 ** attempt)


def paged(path, params, key):
    params = dict(params)
    while True:
        page = get(path, params)
        rows = page.get(key) or []
        for r in rows:
            yield r
        cur = page.get("cursor")
        if not cur or not rows:
            return
        params["cursor"] = cur


def gate():
    with open(os.path.join(pm.HERE, "sources.json")) as f:
        s = json.load(f)
    if not s.get("terms_read"):
        raise SystemExit("sources.json says the terms for automated reading have not been read. Read them, record what "
                         "they say and the URL in sources.json, set terms_read to true, then run again.")
    if s.get("rate_limit_per_second"):
        global MIN_GAP
        MIN_GAP = max(MIN_GAP, 2.0 / float(s["rate_limit_per_second"]))      # half the published limit, never above 4/s


# ------------------------------------------------------------------ field helpers
def cents(d, key):
    """Price in cents. The live paths name the field key + '_dollars', the historical paths just key; both hold dollars."""
    if not isinstance(d, dict):
        return None
    v = d.get(key + "_dollars")
    if v in (None, ""):
        v = d.get(key)
    return None if v in (None, "") else float(v) * 100


def count(d, key):
    v = d.get(key + "_fp")
    if v in (None, ""):
        v = d.get(key)
    return float(v) if v not in (None, "") else 0.0


def slim(m):
    """The few fields kept in memory per contract. Strike numbers are used only to rank and are never written."""
    res = (m.get("result") or "").lower()
    return {"ticker": m["ticker"], "event": m.get("event_ticker"), "status": (m.get("status") or "").lower(),
            "result": 1 if res == "yes" else 0 if res == "no" else None, "raw_result": res or "none",
            "close_ts": pm.ts(m["close_time"]), "open_ts": pm.ts(m["open_time"]) if m.get("open_time") else None,
            "vol": count(m, "volume"), "stype": m.get("strike_type"),
            "_key": (m.get("floor_strike") if m.get("floor_strike") is not None else float("-inf"),
                     m.get("cap_strike") if m.get("cap_strike") is not None else float("inf"), m["ticker"])}


MONTHS = {m: i + 1 for i, m in enumerate("JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC".split())}


def event_dates(e):
    """(likely date, latest conceivable close) of an event as unix seconds, from its strike date or its ticker
    (..-24JUN05.., ..-24JUN..). None if neither can be read; such events are counted and skipped."""
    if e.get("strike_date"):
        t = pm.ts(e["strike_date"])
        return t, t + 2 * 86400
    m = re.search(r"-(\d{2})([A-Z]{3})(\d{2})?", e["event_ticker"])
    if not m or m.group(2) not in MONTHS:
        return None
    import calendar
    y, mo = 2000 + int(m.group(1)), MONTHS[m.group(2)]
    if m.group(3) and 1 <= int(m.group(3)) <= calendar.monthrange(y, mo)[1]:
        t = calendar.timegm((y, mo, int(m.group(3)), 12, 0, 0))
        return t, t + 2 * 86400
    t = calendar.timegm((y, mo, 15, 12, 0, 0))               # month only: the close can fall in the following month
    return t, t + 62 * 86400


def list_events(series):
    """Every event of a series: name, dates, the mutually-exclusive flag, fee overrides. No prices are in this listing."""
    out = []
    for e in paged(P_EVENTS, {"series_ticker": series, "limit": EVENTS_PAGE}, "events"):
        d = event_dates(e)
        out.append({"event": e["event_ticker"], "date": d[0] if d else None, "latest": d[1] if d else None,
                    "mx": bool(e.get("mutually_exclusive")), "fee_type": e.get("fee_type_override") or None,
                    "fee_mult": e.get("fee_multiplier_override")})
    return out


def event_markets(event, historical_first=True):
    """All contracts of one event, from the historical store or the live one."""
    for path in ((P_HIST_MARKETS, P_MARKETS) if historical_first else (P_MARKETS, P_HIST_MARKETS)):
        try:
            ms = [slim(m) for m in paged(path, {"event_ticker": event, "limit": MARKETS_PAGE}, "markets")]
        except NotFound:
            ms = []
        if ms:
            return ms
    return []


def candles(series, ticker, start, end, historical_first=True):
    paths = [P_HIST_CANDLES.format(ticker=ticker), P_CANDLES.format(series=series, ticker=ticker)]
    for path in (paths if historical_first else paths[::-1]):
        try:
            got = get(path, {"start_ts": start, "end_ts": end, "period_interval": 60}).get("candlesticks") or []
        except NotFound:
            got = []
        if got:
            return got
    return []


def snapshots(bars, close_ts):
    """Quote at each planned hour before close: the last hourly bar ending at or before close - h."""
    bars = sorted(bars, key=lambda b: b["end_period_ts"])
    snaps = {}
    for h in pm.SNAP_HOURS:
        target, pick = close_ts - 3600 * h, None
        for b in bars:
            if b["end_period_ts"] <= target:
                pick = b
            else:
                break
        if pick is not None:
            bid, ask = cents(pick.get("yes_bid"), "close"), cents(pick.get("yes_ask"), "close")
            snaps[str(h)] = [round(bid, 4) if bid and bid > 0 else None, round(ask, 4) if ask and ask < 100 else None,
                             round((target - pick["end_period_ts"]) / 3600.0, 3), count(pick, "volume")]
    return snaps


def hkey(s):
    return hashlib.sha1(s.encode()).hexdigest()


def cutoff_ts():
    try:
        return pm.ts(get(P_HIST_CUTOFF)["market_settled_ts"])
    except NotFound:
        return 0


# ------------------------------------------------------------------ commands
def probe():
    def names(x, depth=0):
        if isinstance(x, dict):
            return {k: names(v, depth + 1) if depth < 2 else type(v).__name__ for k, v in x.items()}
        if isinstance(x, list):
            return [names(x[0], depth + 1)] if x else []
        return type(x).__name__
    print("series:", json.dumps(names(get(P_SERIES.format(series="KXHIGHNY")))))
    print("historical cutoff:", json.dumps(get(P_HIST_CUTOFF)))
    old = "KXHIGHNY-25JAN15"                              # an event older than any possible LOCK start
    for path in (P_HIST_MARKETS, P_MARKETS):
        page = get(path, {"event_ticker": old, "limit": 1})
        print(path, "->", json.dumps(names(page)))
        if page.get("markets"):
            m = page["markets"][0]
            c = pm.ts(m["close_time"])
            print("candles:", json.dumps(names(candles("KXHIGHNY", m["ticker"], c - 6 * 3600, c)[:1])))
            try:
                print("trades:", json.dumps(names(get(P_HIST_TRADES, {"ticker": m["ticker"], "limit": 1}))))
            except NotFound:
                print("trades: not found")
            break


def series_info():
    path = os.path.join(pm.HERE, "series.json")
    if os.path.exists(path):
        with open(path) as f:
            return json.load(f)
    info = {}
    for cat, names in pm.SERIES.items():
        for s in names:
            try:
                meta = get(P_SERIES.format(series=s)).get("series") or {}
                info[s] = {"cat": cat, "exists": True, "fee_type": meta.get("fee_type"), "fee_mult": meta.get("fee_multiplier")}
            except NotFound:
                info[s] = {"cat": cat, "exists": False}
    with open(path, "w") as f:
        json.dump(info, f, indent=1)
    return info


def events_of(series):
    """Event list of a series, cached in the data folder (names and dates only)."""
    os.makedirs(pm.DATA, exist_ok=True)
    path = os.path.join(pm.DATA, "events_%s.json" % series)
    if os.path.exists(path):
        with open(path) as f:
            return json.load(f)
    ev = list_events(series)
    with open(path, "w") as f:
        json.dump(ev, f)
    return ev


def span():
    """T0 = earliest close among settled contracts: for every series, the contracts of its 3 earliest-dated events."""
    if os.path.exists(pm.SPLIT_FILE):
        raise SystemExit("split.json already exists. The three periods are fixed once; delete nothing.")
    info, t0, first = series_info(), None, {}
    for s, v in info.items():
        if not v["exists"] or s not in pm.TARGETS:
            continue
        ev = sorted((e for e in events_of(s) if e["date"]), key=lambda e: e["date"])
        v["events_listed"] = len(ev)
        for e in ev[:3]:
            closes = [m["close_ts"] for m in event_markets(e["event"]) if m["result"] is not None]
            if closes:
                first[s] = min(first.get(s, min(closes)), min(closes))
        if s in first:
            t0 = first[s] if t0 is None else min(t0, first[s])
            print("%-14s %6d events, first settled contract closes %s   [%d requests ok, %d refused so far, %.0f s]" % (
                s, len(ev), time.strftime("%Y-%m-%d", time.gmtime(first[s])), _count[0], _limited[0], time.time() - _t0), flush=True)
        else:
            print("%-14s %6d events, no settled contract in its earliest events" % (s, len(ev)), flush=True)
    if t0 is None:
        raise SystemExit("No settled contract found in any candidate series. Nothing written.")
    split = pm.make_split(t0)
    with open(pm.SPLIT_FILE, "w") as f:
        json.dump(split, f, indent=1)
    with open(os.path.join(pm.HERE, "series.json"), "w") as f:
        json.dump(info, f, indent=1)
    print("split:", {k: time.strftime("%Y-%m-%d", time.gmtime(v)) for k, v in split.items()})
    print("missing series:", [s for s, v in info.items() if not v["exists"]])


def download(windows=None, out_dir=None, hours=4.0):
    """windows: list of (name, lo, hi). Default: DISCOVER and CONFIRM. Never reaches the LOCK start unless run_locked.py
    passes its own window.

    Takes pm.TARGETS[series] hash-sorted events per series and window, in three passes (a third of each target per pass)
    so that stopping at the time limit leaves a balanced sample. Each event is written whole or not at all; a rerun
    skips events already on disk."""
    split = pm.load_split()
    out_dir = out_dir or pm.DATA
    os.makedirs(out_dir, exist_ok=True)
    if windows is None:
        windows = [("discover", split["t0"], split["confirm_start"]), ("confirm", split["confirm_start"], split["lock_start"])]
    info, cut, deadline = series_info(), cutoff_ts(), time.time() + hours * 3600
    census_path = os.path.join(out_dir, "census.json")
    census = json.load(open(census_path)) if os.path.exists(census_path) else {}
    done = {}
    for s in pm.TARGETS:
        path = os.path.join(out_dir, "markets_%s.jsonl" % s)
        done[s] = set()
        if os.path.exists(path):
            with open(path) as f:
                done[s] = {json.loads(line)["event"] for line in f if line.strip()}
    stopped = False
    for p in range(3):
        for s, n in pm.TARGETS.items():
            v = info.get(s) or {}
            if not v.get("exists"):
                continue
            events = events_of(s)
            cs = census.setdefault(s, {})
            cs["events_without_date"] = sum(1 for e in events if not e["date"])
            for name, lo, hi in windows:
                # an event is asked for only if even its latest conceivable close is before the window's end
                pool = sorted((e for e in events if e["date"] and lo <= e["date"] and e["latest"] < hi), key=lambda e: hkey(e["event"]))
                cs["%s|events_in_window" % name] = len(pool)
                for e in pool[:n][p * n // 3:(p + 1) * n // 3]:
                    if e["event"] in done[s] or e["event"] in cs.get("%s|empty_events" % name, []):
                        continue
                    if time.time() > deadline:
                        stopped = True
                        break
                    ms = event_markets(e["event"], historical_first=e["date"] < cut)
                    group, lines = sorted(ms, key=lambda m: m["_key"]), []
                    for rank, m in enumerate(group):
                        k = "%s|%s|%s" % (name, m["status"], m["raw_result"])
                        cs[k] = cs.get(k, 0) + 1
                        if not (lo <= m["close_ts"] < hi):
                            cs["%s|dropped_outside_window" % name] = cs.get("%s|dropped_outside_window" % name, 0) + 1
                            continue                   # belt and braces: nothing from the lock is ever written
                        bars = candles(s, m["ticker"], m["close_ts"] - 170 * 3600, m["close_ts"], historical_first=m["close_ts"] < cut)
                        lines.append(json.dumps({
                            "series": s, "cat": v["cat"], "event": e["event"], "ticker": m["ticker"], "rank": rank,
                            "n_event": len(group), "mx": e["mx"], "stype": m["stype"], "open_ts": m["open_ts"],
                            "close_ts": m["close_ts"], "result": m["result"], "status": m["status"], "vol": m["vol"],
                            "fee_type": e["fee_type"] or v.get("fee_type"),
                            "fee_mult": e["fee_mult"] if e["fee_mult"] is not None else v.get("fee_mult"),
                            "snaps": snapshots(bars, m["close_ts"])}))
                    if lines:
                        with open(os.path.join(out_dir, "markets_%s.jsonl" % s), "a") as f:
                            f.write("\n".join(lines) + "\n")
                        done[s].add(e["event"])
                        cs["%s|events_sampled" % name] = cs.get("%s|events_sampled" % name, 0) + 1
                    else:
                        cs.setdefault("%s|empty_events" % name, []).append(e["event"])
                    with open(census_path, "w") as f:
                        json.dump(census, f, indent=1)
                if stopped:
                    break
            print("pass %d %-14s %4d events on disk   [%d requests ok, %d refused, %.0f min]" % (
                p + 1, s, len(done[s]), _count[0], _limited[0], (time.time() - _t0) / 60), flush=True)
            if stopped:
                break
        if stopped:
            break
    census["_run"] = {"stopped_at_time_limit": stopped, "passes_started": p + 1, "requests_ok": _count[0], "refused": _limited[0]}
    with open(census_path, "w") as f:
        json.dump(census, f, indent=1)
    print("download finished; stopped at the time limit:", stopped, flush=True)


def trades(out_dir=None, groups=None):
    """Trade prints for the first TRADE_EVENTS hash-sorted events per category and period (test S3).
    groups: {name: contracts}; default DISCOVER and CONFIRM through the locking loader."""
    out_dir = out_dir or pm.DATA
    if groups is None:
        split = pm.load_split()
        groups = {p: pm.load(p, split) for p in ("discover", "confirm")}
    for period, recs in groups.items():
        for cat in pm.CATS:
            out = os.path.join(out_dir, "trades_%s_%s.jsonl" % (cat, period))
            if os.path.exists(out):
                continue
            evs = {}
            for r in recs:
                if r["cat"] == cat:
                    evs.setdefault(r["event"], []).append(r)
            lines = []
            for ev in sorted(evs, key=hkey)[:pm.TRADE_EVENTS]:
                for r in evs[ev]:
                    prints = []
                    for path in (P_HIST_TRADES, P_TRADES):
                        try:
                            for i, t in enumerate(paged(path, {"ticker": r["ticker"], "limit": TRADES_PAGE}, "trades")):
                                side = (t.get("taker_outcome_side") or t.get("taker_side") or "").lower()
                                if t.get("is_block_trade"):
                                    continue             # negotiated off-book prints are not order-book trades
                                prints.append([pm.ts(t["created_time"]), cents(t, "yes_price"), count(t, "count"),
                                               1 if side == "yes" else -1])
                                if i + 1 >= TRADES_PAGE:      # newest 1,000 prints only (A6)
                                    break
                        except NotFound:
                            pass
                        if prints:
                            break
                    if len(prints) < 3:
                        continue
                    prints.sort()
                    bars = candles(r["series"], r["ticker"], prints[0][0] - 3600, r["close_ts"])
                    lines.append(json.dumps({"cat": cat, "event": ev, "ticker": r["ticker"], "close_ts": r["close_ts"],
                                             "fee_mult": r.get("fee_mult"), "prints": prints,
                                             "bars": [[b["end_period_ts"], cents(b.get("yes_bid"), "close"),
                                                       cents(b.get("yes_ask"), "close")] for b in bars]}))
            with open(out + ".tmp", "w") as f:
                f.write("\n".join(lines) + ("\n" if lines else ""))
            os.replace(out + ".tmp", out)
            print("trades %-10s %-8s %d tapes, %d requests so far" % (cat, period, len(lines), _count[0]), flush=True)


def peek():
    """Each stored snapshot must equal the one rebuilt from price history that ends at the snapshot time."""
    split = pm.load_split()
    recs = pm.load("discover", split) + pm.load("confirm", split)
    random.Random(7).shuffle(recs)
    checked = bad = 0
    for r in recs[:30]:                                   # 30 contracts (A6)
        for h in (1, 24, 168):
            s = r["snaps"].get(str(h))
            if not s:
                continue
            target = r["close_ts"] - 3600 * h
            again = snapshots(candles(r["series"], r["ticker"], target - 170 * 3600, target), target + 3600 * h).get(str(h))
            checked += 1
            if not again or again[:2] != s[:2]:
                bad += 1
    print("peek test: %d snapshots rebuilt from shortened history, %d mismatches (must be 0)" % (checked, bad))
    with open(os.path.join(pm.DATA, "peek.json"), "w") as f:
        json.dump({"checked": checked, "mismatches": bad}, f)


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd not in ("probe", "span", "download", "trades", "peek"):
        raise SystemExit(__doc__)
    gate()
    if cmd == "download" and "--hours" in sys.argv:
        download(hours=float(sys.argv[sys.argv.index("--hours") + 1]))
    else:
        {"probe": probe, "span": span, "download": download, "trades": trades, "peek": peek}[cmd]()
