#!/usr/bin/env python3
"""Read-only downloader for the exchange's PUBLIC market-data interface. No account, no key, no order, ever.

    python3 fetch.py probe      # 4 requests; prints field NAMES only, to check the interface against this code
    python3 fetch.py span       # finds the earliest settled contract, writes split.json (the three periods), series.json
    python3 fetch.py download   # contracts closing before the LOCK start: quote snapshots + how each settled
    python3 fetch.py trades     # trade prints for the S3 sample
    python3 fetch.py peek       # peek test: rebuilds 200 snapshots from price history cut at the snapshot time

!! UNVERIFIED !!  On 2026-12-31 the API host and its manual were both blocked for the session that wrote this file, so
every path, parameter and field name below is written from recollection and has never met a real response. Run `probe`
first and fix the names in the "INTERFACE" block if they differ. Nothing here should be trusted until that has been done.

Safety built in:
  - refuses to start until sources.json says the terms for automated reading were read (terms_read: true);
  - at most 4 requests a second on one connection, backs off on HTTP 429, stops on 401/403 ("needs a login": stop);
  - only asks for contracts closing before the LOCK start, and drops anything later that arrives anyway;
  - strike levels, titles and settlement values are thrown away before writing: only the strike's rank is kept,
    so no index, rate or price LEVEL of anything reaches the disk.
"""
import hashlib
import json
import os
import random
import ssl
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

import pm

# ------------------------------------------------------------------ INTERFACE (unverified, see above)
BASE = "https://api.elections.kalshi.com/trade-api/v2"
P_SERIES = "/series/{series}"
P_MARKETS = "/markets"                                  # params: series_ticker, min_close_ts, max_close_ts, limit, cursor
P_EVENTS = "/events"                                    # params: series_ticker, limit, cursor
P_CANDLES = "/series/{series}/markets/{ticker}/candlesticks"      # params: start_ts, end_ts, period_interval (minutes)
P_CANDLES_BATCH = "/markets/candlesticks"               # params: market_tickers (comma list), start_ts, end_ts, period_interval
P_TRADES = "/markets/trades"                            # params: ticker, limit, cursor
P_HIST_CUTOFF = "/historical/cutoff"                    # older contracts may live under /historical/...
P_HIST_MARKETS = "/historical/markets"
P_HIST_CANDLES = "/historical/markets/{ticker}/candlesticks"
P_HIST_TRADES = "/historical/trades"
MARKETS_PAGE, EVENTS_PAGE, TRADES_PAGE, BATCH_TICKERS = 1000, 200, 1000, 50
# ------------------------------------------------------------------

AGENT = "research-reader/1.0 (read-only public market data)"     # generic; nothing personal is ever sent
MIN_GAP = 0.25                                           # seconds between requests = 4 a second
SAFE_PROBE_BEFORE = pm.ts("2025-01-01T00:00:00Z")        # older than any possible LOCK start (see probe)
_last = [0.0]
_ctx = ssl.create_default_context()
_fails = [0]


class NotFound(Exception):
    pass


def get(path, params=None):
    url = BASE + path + ("?" + urllib.parse.urlencode({k: v for k, v in (params or {}).items() if v is not None}) if params else "")
    for attempt in range(6):
        wait = MIN_GAP - (time.time() - _last[0])
        if wait > 0:
            time.sleep(wait)
        _last[0] = time.time()
        try:
            req = urllib.request.Request(url, headers={"User-Agent": AGENT, "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=60, context=_ctx) as r:
                _fails[0] = 0
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code == 404:
                raise NotFound(path)
            if e.code in (401, 403):
                raise SystemExit("HTTP %d on %s: reading needs a login or is not allowed. Stopping, as the plan says." % (e.code, path))
            if e.code == 429:
                time.sleep(float(e.headers.get("Retry-After") or 10 * 2 ** attempt))
                continue
            err = "HTTP %d" % e.code
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            err = str(e)
            if "403" in err:
                raise SystemExit("The network refused the exchange's host (%s). Nothing was read." % err)
        _fails[0] += 1
        if _fails[0] >= 5:
            raise SystemExit("5 failures in a row (%s). Stopping." % err)
        time.sleep(2 * 2 ** attempt)
    raise SystemExit("Gave up on " + path)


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
    """Price in cents from either a dollar-string field (key + '_dollars') or an integer-cent field."""
    if not isinstance(d, dict):
        return None
    v = d.get(key + "_dollars")
    if v not in (None, ""):
        return float(v) * 100
    v = d.get(key)
    return None if v in (None, "") else float(v)


def count(d, key):
    v = d.get(key + "_fp")
    return float(v) if v not in (None, "") else float(d.get(key) or 0)


def slim(m):
    """The few fields kept in memory per contract. Strike numbers are used only to rank and are never written."""
    res = (m.get("result") or "").lower()
    return {"ticker": m["ticker"], "event": m.get("event_ticker"), "status": (m.get("status") or "").lower(),
            "result": 1 if res == "yes" else 0 if res == "no" else None, "raw_result": res or "none",
            "close_ts": pm.ts(m["close_time"]), "open_ts": pm.ts(m["open_time"]) if m.get("open_time") else None,
            "vol": count(m, "volume"), "stype": m.get("strike_type"),
            "_key": (m.get("floor_strike") if m.get("floor_strike") is not None else float("-inf"),
                     m.get("cap_strike") if m.get("cap_strike") is not None else float("inf"), m["ticker"])}


def list_markets(series, lo, hi, historical):
    """Contracts of a series closing in [lo, hi). Anything outside is dropped here, before it can be stored."""
    seen, late = {}, 0
    for path in [P_MARKETS] + ([P_HIST_MARKETS] if historical else []):
        try:
            for m in paged(path, {"series_ticker": series, "min_close_ts": lo, "max_close_ts": hi - 1, "limit": MARKETS_PAGE}, "markets"):
                s = slim(m)
                if not (lo <= s["close_ts"] < hi):
                    late += 1
                    continue
                seen[s["ticker"]] = s
        except NotFound:
            pass
    if late:
        print("   note: %s returned %d contracts outside the asked window (dropped, never stored)" % (series, late))
    return list(seen.values())


def candles(series, ticker, start, end):
    for path in (P_CANDLES.format(series=series, ticker=ticker), P_HIST_CANDLES.format(ticker=ticker)):
        try:
            return get(path, {"start_ts": start, "end_ts": end, "period_interval": 60}).get("candlesticks") or []
        except NotFound:
            continue
    return []


_batch_ok = [None]


def candles_many(series, tickers, start, end):
    """Hourly bars for several contracts of one event. Uses the multi-contract endpoint if it exists."""
    out = {}
    if _batch_ok[0] is not False:
        try:
            for i in range(0, len(tickers), BATCH_TICKERS):
                page = get(P_CANDLES_BATCH, {"market_tickers": ",".join(tickers[i:i + BATCH_TICKERS]), "start_ts": start,
                                             "end_ts": end, "period_interval": 60})
                for row in page.get("markets") or []:
                    out[row.get("market_ticker") or row.get("ticker")] = row.get("candlesticks") or []
            _batch_ok[0] = True
        except NotFound:
            _batch_ok[0] = False
            out = {}
    for t in tickers:
        if t not in out or (_batch_ok[0] and not out[t]):
            out[t] = candles(series, t, start, end)
    return out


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
            snaps[str(h)] = [bid if bid and bid > 0 else None, ask if ask and ask < 100 else None,
                             round((target - pick["end_period_ts"]) / 3600.0, 3), count(pick, "volume")]
    return snaps


def hkey(s):
    return hashlib.sha1(s.encode()).hexdigest()


# ------------------------------------------------------------------ commands
def probe():
    def names(x, depth=0):
        if isinstance(x, dict):
            return {k: names(v, depth + 1) if depth < 2 else type(v).__name__ for k, v in x.items()}
        if isinstance(x, list):
            return [names(x[0], depth + 1)] if x else []
        return type(x).__name__
    print("series:", json.dumps(names(get(P_SERIES.format(series="KXHIGHNY")))))
    page = get(P_MARKETS, {"series_ticker": "KXHIGHNY", "max_close_ts": SAFE_PROBE_BEFORE, "limit": 1})
    print("markets:", json.dumps(names(page)))
    try:
        print("historical cutoff:", json.dumps(names(get(P_HIST_CUTOFF))))
    except NotFound:
        print("historical cutoff: not found")
    if page.get("markets"):
        m = page["markets"][0]
        c = pm.ts(m["close_time"])
        print("candles:", json.dumps(names(candles("KXHIGHNY", m["ticker"], c - 6 * 3600, c)[:1])))


def has_historical():
    try:
        get(P_HIST_CUTOFF)
        return True
    except NotFound:
        return False


def span():
    """T0 = earliest close among settled contracts. Reads year windows from 2021 on and stops at the first that has any,
    so nothing newer than T0's year is even asked for."""
    if os.path.exists(pm.SPLIT_FILE):
        raise SystemExit("split.json already exists. The three periods are fixed once; delete nothing.")
    hist = has_historical()
    info, t0 = {}, None
    for cat, names in pm.SERIES.items():
        for s in names:
            try:
                meta = get(P_SERIES.format(series=s)).get("series") or {}
            except NotFound:
                info[s] = {"cat": cat, "exists": False}
                continue
            info[s] = {"cat": cat, "exists": True, "fee_type": meta.get("fee_type"), "fee_mult": meta.get("fee_multiplier")}
    for year in range(2021, 2027):
        lo, hi = pm.ts("%d-01-01T00:00:00Z" % year), min(pm.ts("%d-01-01T00:00:00Z" % (year + 1)), pm.ts(pm.T1))
        for s, v in info.items():
            if not v["exists"]:
                continue
            closes = [m["close_ts"] for m in list_markets(s, lo, hi, hist) if m["result"] is not None]
            if closes:
                v["first_close_in_t0_year"] = min(closes)
                t0 = min(closes) if t0 is None else min(t0, min(closes))
        if t0 is not None:
            break
    if t0 is None:
        raise SystemExit("No settled contract found in any candidate series. Nothing written.")
    split = pm.make_split(t0)
    with open(pm.SPLIT_FILE, "w") as f:
        json.dump(split, f, indent=1)
    with open(os.path.join(pm.HERE, "series.json"), "w") as f:
        json.dump(info, f, indent=1)
    print("split:", {k: time.strftime("%Y-%m-%d", time.gmtime(v)) for k, v in split.items()})
    print("missing series:", [s for s, v in info.items() if not v["exists"]])


def download(windows=None, out_dir=None, cap=None):
    """windows: list of (name, lo, hi). Default: DISCOVER and CONFIRM. Never reaches the LOCK start unless run_locked.py
    passes its own window."""
    split = pm.load_split()
    out_dir = out_dir or pm.DATA
    os.makedirs(out_dir, exist_ok=True)
    if windows is None:
        windows = [("discover", split["t0"], split["confirm_start"]), ("confirm", split["confirm_start"], split["lock_start"])]
        limit = split["lock_start"]
    else:
        limit = max(w[2] for w in windows)
    with open(os.path.join(pm.HERE, "series.json")) as f:
        info = json.load(f)
    hist = has_historical()
    census_path = os.path.join(out_dir, "census.json")
    census = json.load(open(census_path)) if os.path.exists(census_path) else {}
    for s, v in info.items():
        out = os.path.join(out_dir, "markets_%s.jsonl" % s)
        if not v["exists"] or os.path.exists(out):
            continue
        mx = {}
        for e in paged(P_EVENTS, {"series_ticker": s, "limit": EVENTS_PAGE}, "events"):
            mx[e["event_ticker"]] = bool(e.get("mutually_exclusive"))
        lines, cs = [], {}
        for name, lo, hi in windows:
            ms = list_markets(s, lo, min(hi, limit), hist)
            events = {}
            for m in ms:
                events.setdefault(m["event"], []).append(m)
                k = "%s|%s|%s" % (name, m["status"], m["raw_result"])
                cs[k] = cs.get(k, 0) + 1
            use_cap = cap or (pm.EVENT_CAP if _batch_ok[0] is not False else 75)
            chosen = sorted(events, key=hkey)[:use_cap]
            cs["%s|events_total" % name], cs["%s|events_sampled" % name] = len(events), len(chosen)
            for ev in chosen:
                group = sorted(events[ev], key=lambda m: m["_key"])
                close_max = max(m["close_ts"] for m in group)
                bars = candles_many(s, [m["ticker"] for m in group], min(m["close_ts"] for m in group) - 170 * 3600, close_max)
                for rank, m in enumerate(group):
                    if m["close_ts"] >= limit:
                        continue                       # belt and braces: nothing from the lock is ever written
                    lines.append(json.dumps({
                        "series": s, "cat": v["cat"], "event": ev, "ticker": m["ticker"], "rank": rank, "n_event": len(group),
                        "mx": mx.get(ev, False), "stype": m["stype"], "open_ts": m["open_ts"], "close_ts": m["close_ts"],
                        "result": m["result"], "status": m["status"], "vol": m["vol"], "fee_type": v.get("fee_type"),
                        "fee_mult": v.get("fee_mult"), "snaps": snapshots(bars.get(m["ticker"]) or [], m["close_ts"])}))
        with open(out + ".tmp", "w") as f:
            f.write("\n".join(lines) + ("\n" if lines else ""))
        os.replace(out + ".tmp", out)
        census[s] = cs
        with open(census_path, "w") as f:
            json.dump(census, f, indent=1)
        print("%-14s %6d contracts written   %s" % (s, len(lines), cs))
    print("multi-contract price-history endpoint available:", _batch_ok[0])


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
                    for path in (P_TRADES, P_HIST_TRADES):
                        try:
                            params = {"ticker": r["ticker"], "limit": TRADES_PAGE}
                            for i, t in enumerate(paged(path, params, "trades")):
                                side = (t.get("taker_side") or "").lower()
                                prints.append([pm.ts(t["created_time"]), cents(t, "yes_price"), count(t, "count"),
                                               1 if side == "yes" else -1])
                                if i + 1 >= 5 * TRADES_PAGE:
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
            print("trades %-10s %-8s %d tapes" % (cat, period, len(lines)))


def peek():
    """Each stored snapshot must equal the one rebuilt from price history that ends at the snapshot time."""
    split = pm.load_split()
    recs = pm.load("discover", split) + pm.load("confirm", split)
    random.Random(7).shuffle(recs)
    checked = bad = 0
    for r in recs[:200]:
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
    {"probe": probe, "span": span, "download": download, "trades": trades, "peek": peek}[cmd]()
