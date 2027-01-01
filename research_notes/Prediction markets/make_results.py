#!/usr/bin/env python3
"""Writes RESULTS.md from the output files, so that no figure in it is typed by hand.

    python3 make_results.py        # after analyze.py (and the PM_NO_AGE=1 sensitivity run into out_noage/)
"""
import json
import os
import shutil
import time

import pm
from analyze import f, pct

R = json.load(open(os.path.join(pm.HERE, "out", "results.json")))
N = json.load(open(os.path.join(pm.HERE, "out_noage", "results.json")))
D, C, V, P = R["discover"], R["confirm"], R["verdict"], R["luck"]["p"]
split = R["counts"]["split"]
census = R["counts"].get("census", {})
day = lambda t: time.strftime("%Y-%m-%d", time.gmtime(t))
if os.path.exists(os.path.join(pm.DATA, "peek.json")):
    shutil.copy(os.path.join(pm.DATA, "peek.json"), os.path.join(pm.HERE, "out", "peek.json"))
peek = json.load(open(os.path.join(pm.HERE, "out", "peek.json")))
bars = json.load(open(os.path.join(pm.HERE, "out", "bar_semantics.json")))
fees = R["fees"]


def section(path, title_start):
    """Lines of one markdown table (the first table after a heading that starts with title_start)."""
    out, on = [], False
    for line in open(path).read().split("\n"):
        if line.startswith("#"):
            if on and out:
                break
            on = line.lstrip("# ").startswith(title_start)
        elif on and line.startswith("|"):
            out.append(line)
    return out


def sample_counts():
    """Contracts, events, days and usable quotes per category and period, straight from the data on disk."""
    rows = []
    sp = pm.load_split()
    tot = {}
    for per in ("discover", "confirm"):
        recs = pm.load(per, sp)
        for cat in pm.CATS + ["all"]:
            rs = [r for r in recs if cat == "all" or r["cat"] == cat]
            q = [sum(1 for r in rs if pm.quote(r, h)) for h in (1, 24, 168)]
            tot[(per, cat)] = (len(rs), len({r["event"] for r in rs}), len({r["close_ts"] // 86400 for r in rs}), q,
                               sum(1 for r in rs if r["result"] not in (0, 1)))
    for cat in pm.CATS + ["all"]:
        d, c = tot[("discover", cat)], tot[("confirm", cat)]
        rows.append("| %s | %d / %d | %d / %d | %d / %d | %d / %d | %d / %d | %d / %d |" % (
            cat, d[0], c[0], d[1], c[1], d[2], c[2], d[3][0], c[3][0], d[3][1], c[3][1], d[3][2], c[3][2]))
    return rows, tot


rows_sample, tot = sample_counts()
_sp = pm.load_split()
_all = pm.load("discover", _sp) + pm.load("confirm", _sp)
life = {}
for _name, _pick in (("weather", lambda r: r["cat"] == "weather"),
                     ("index_daily", lambda r: r["series"] in ("KXINX", "KXNASDAQ100")),
                     ("index_hourly", lambda r: r["series"] in ("KXINXU", "KXNASDAQ100U"))):
    _v = sorted((r["close_ts"] - r["open_ts"]) / 3600 for r in _all if _pick(r) and r.get("open_ts"))
    life[_name] = (round(_v[len(_v) // 2]) if _v else 0, len(_v))
fee_at = lambda price: pm.fee_cents(price, 1, fees, 1)
n_contracts = tot[("discover", "all")][0] + tot[("confirm", "all")][0]
n_events = tot[("discover", "all")][1] + tot[("confirm", "all")][1]
n_void = tot[("discover", "all")][4] + tot[("confirm", "all")][4]
run = census.get("_run", {})
ev_window = {p: sum(v.get("%s|events_in_window" % p, 0) for k, v in census.items() if not k.startswith("_")) for p in ("discover", "confirm")}
ev_sampled = {p: sum(v.get("%s|events_sampled" % p, 0) for k, v in census.items() if not k.startswith("_")) for p in ("discover", "confirm")}
empty = sum(len(x) for k, v in census.items() if not k.startswith("_") for kk, x in v.items() if isinstance(x, list))

L24, F24 = "C|all|24h|L", "C|all|24h|F"
passed = [t for t, v in V.items() if v == "PASS"]
real_not_usable = [t for t, v in V.items() if v.startswith("real")]
too_few = sum(1 for v in V.values() if v.startswith("too few"))
failed = sum(1 for v in V.values() if v.startswith("fail"))
s3_trades = sum((D[t].get("large_trades") or 0) + (C[t].get("large_trades") or 0) for t in D if t.startswith("S3") and not t.endswith("all"))
cal = R["calibration"]


def bucket(period, h, name):
    for r in cal[period][str(h)]["all"]:
        if r["bucket"] == name:
            return r
    return None


def cheap_lines():
    out = []
    for name in ("0-5", "5-10", "10-15"):
        d, c = bucket("discover", 24, name), bucket("confirm", 24, name)
        out.append("| %s | %d / %d | %s / %s | %s / %s | %s / %s | %s / %s |" % (
            name, d["contracts"], c["contracts"], f(d["mid"], 1), f(c["mid"], 1), f(d["win"], 1), f(c["win"], 1),
            f(d["yes_net"]), f(c["yes_net"]), f(d["no_net"]), f(c["no_net"])))
    return out


lk = R["luck"]
esc = lambda tid: tid.replace("|", "\\|")      # a pipe inside a markdown table cell must be escaped
T = []
w = T.append
w("**DATA REACHED AFTER A DELAY, SAMPLE MUCH SMALLER THAN PLANNED.** The exchange's hosts were blocked when this session "
  "started (2026-12-31) and were allowed later. The exchange then refused most requests, because its request budget is per "
  "network address and other clients behind this session's address were using it up, so only %d contracts from %d events "
  "could be read (the plan allowed up to %d events per series and period). The fee schedule PDF and the legal terms sit behind a browser check "
  "on the main site and were NOT read; the fee used is confirmed only by a worked example in the API manual. "
  "No stock, index or futures price was downloaded or used." % (n_contracts, n_events, pm.EVENT_CAP))
w("")
w("# Prediction markets: are the prices fair after fees?")
w("")
w("Nothing here is advice on whether to trade. This is a regulated event-contract market and whether a person may use it "
  "depends on where they live.")
w("")
w("## Verdict")
w("")
w("1. **Nothing usable was found.** Of %d planned tests, %d passed; %d failed and %d had too few days to judge. In this sample the "
  "quoted prices were about right: contracts quoted at 15 cents or less one day before close settled within %s cents of their "
  "quote (DISCOVER) and %s cents (CONFIRM), and a small order on either side of them lost money after the spread and the fee."
  % (len(V), len(passed), failed, too_few, f(abs(D[L24]["mean"])), f(abs(C[L24]["mean"]))))
w("2. **The one lead did not hold up.** Near-certain contracts (quoted at 85 or more one day before close) won more often than "
  "priced in DISCOVER (+%s cents), but only +%s in CONFIRM (t %s, below the mark of 2), and results redrawn from exactly fair "
  "prices were that lopsided %s of the time in DISCOVER and %s in CONFIRM. The sets of range contracts did not offer a "
  "sure thing, and there was no usable drift in the final hours."
  % (f(D[F24]["mean"]), f(C[F24]["mean"]), f(C[F24]["t"]), pct(P[F24]["discover"]), pct(P[F24]["confirm"])))
w("3. **How sure:** sure that this sample shows no edge a small trader could use at quoted prices; NOT sure that none exists, "
  "because the sample is small (%d and %d days with usable quotes in the two periods for the biggest pooled test), two "
  "categories (crypto, sports) were never read, and the rate-decision, inflation and jobs categories have too few release "
  "days to judge on their own." % (D[L24]["days"], C[L24]["days"]))
w("")
w("## What was collected")
w("")
w("- Periods, fixed before any price was read (`split.json`): DISCOVER %s to %s, CONFIRM %s to %s, LOCK from %s (never "
  "requested; the loader refuses it)." % (day(split["t0"]), day(split["confirm_start"]), day(split["confirm_start"]),
                                          day(split["lock_start"]), day(split["lock_start"])))
w("- %d contracts in %d events, every strike of each sampled event, chosen by a fixed hash order: %d of %d events in the "
  "DISCOVER window of the listed series and %d of %d in CONFIRM. Requests that got through: %d; refused by the rate limit: %d."
  % (n_contracts, n_events, ev_sampled["discover"], ev_window["discover"], ev_sampled["confirm"], ev_window["confirm"],
     run.get("requests_ok", 0), run.get("refused", 0)))
w("- Voided or unsettled contracts among the sampled events: %d. Sampled events that came back empty: %d. (The archive the "
  "old contracts are read from lists settled contracts; a market that was delisted before settling would not appear in it, "
  "so this count cannot rule such markets out.)" % (n_void, empty))
w("- A price here is always a quote: the best bid and best ask at the end of the last hourly bar before the snapshot time. "
  "Most contracts are strikes far from the action with no two-sided quote, so the usable sample is much smaller than the "
  "contract count:")
w("")
w("| Category | Contracts D / C | Events D / C | Days D / C | Usable quotes 1 hour before close D / C | 1 day D / C | 1 week D / C |")
w("|---|---|---|---|---|---|---|")
T.extend(rows_sample)
w("")
w("D = DISCOVER, C = CONFIRM. Median time a contract was open: weather %d hours (%d contracts), index daily ranges %d hours "
  "(%d contracts), index hourly above/below ladders %d hour (%d contracts). So neither category has a 1-week snapshot, the "
  "hourly ladders add almost nothing to any snapshot, weather contracts have almost no two-sided quotes 1 hour before close, "
  "and for the index daily ranges the \"1 day before close\" snapshot is the quote soon after the contract opened, when "
  "spreads are at their widest."
  % (life["weather"] + life["index_daily"] + life["index_hourly"]))
w("")
w("## Scoreboard")
w("")
w("Test count: %d, fixed in `PLAN.md` before any result (60 by category plus 12 pooled). Pass mark: |t| of 3.5 in DISCOVER, "
  "same sign and |t| of 2 in CONFIRM, at least 30 days in each, positive after fee and at double fee, neighbours and "
  "one-bar-late agree, luck check beaten." % len(V))
w("")
T.extend(open(os.path.join(pm.HERE, "out", "scoreboard.md")).read().split("\n# Scoreboard\n")[1].split("\n## Counts")[0].strip().split("\n"))
w("")
w("Reading the luck table: with results redrawn from exactly fair prices, %s of the 36 calibration tests reach the discovery "
  "mark on average and %s are also confirmed (worst re-runs: %d and %d). The real data has %d at the discovery mark and %d "
  "confirmed, which is inside what luck alone produces."
  % (f(lk["C"]["discovery"]["mean"]), f(lk["C"]["confirmed"]["mean"]), lk["C"]["discovery"]["max"], lk["C"]["confirmed"]["max"],
     R["real_counts"]["C"]["discovery"], R["real_counts"]["C"]["confirmed"]))
w("")
w("## Calibration after fees (all five categories pooled)")
w("")
w("Do contracts priced at 5 cents win 5% of the time? Within this sample's noise, yes. The tables for each category are in "
  "`out/calibration.md`; most of their buckets hold a handful of contracts.")
for per in ("discover", "confirm"):
    for h, name in ((24, "1 day"), (1, "1 hour"), (168, "1 week")):
        rows = section(os.path.join(pm.HERE, "out", "calibration.md"), "%s, %s before close, all" % (per.upper(), name))
        if rows:
            w("")
            w("**%s, %s before close**" % (per.upper(), name))
            w("")
            T.extend(rows)
w("")
w("Win % should equal the mean mid. Diff = win % minus mid. Luck p = how often fair prices would give a Diff at least that "
  "large; small values (under 0.01) would be the interesting ones, and a t-value next to a bucket where every contract won "
  "or every contract lost means nothing. The last two columns are cents per contract for a small order after the fee.")
w("")
w("The cheap end, one day before close, is the classic place to look for overpriced longshots:")
w("")
w("| YES mid, cents | Contracts D / C | Mean mid D / C | Win % D / C | Buy YES at the ask, after fee D / C | Buy NO at 100 - bid, after fee D / C |")
w("|---|---|---|---|---|---|")
T.extend(cheap_lines())
w("")
w("Both sides lose after costs in almost every cell: whatever bias exists is smaller than the fee plus half the spread "
  "(about %s cents for this leg), so it is not usable." % f((D[L24].get("fee") or 0) + (D[L24].get("half_spread") or 0)))
w("")
w("## Structure tests")
w("")
s1 = "S1|all|24h"
w("- **Do the range contracts of one event add up to more than 100 cents?** At quoted prices a small trader faces the "
  "opposite problem. One day before close, buying one of every strike cost %s cents on average in DISCOVER and %s in "
  "CONFIRM for a payout of 100, and selling one of every strike brought in %s and %s. Selling the set locked in a profit "
  "after fees in %s of %d DISCOVER events and %s of %d CONFIRM events, and in %s and %s at double fee; buying the set never did."
  % (f(D[s1]["sum_ask_mean"], 1), f(C[s1]["sum_ask_mean"], 1), f(D[s1]["sum_bid_mean"], 1), f(C[s1]["sum_bid_mean"], 1),
     pct(D[s1]["sell"]["share_pos"]), D[s1]["sell"]["n"], pct(C[s1]["sell"]["share_pos"]), C[s1]["sell"]["n"],
     pct(D[s1]["sell"]["share_pos2"]), pct(C[s1]["sell"]["share_pos2"])))
lad = {p: (sum(X["S1|%s|24h" % c]["ladder"]["pairs"] for c in pm.CATS), sum(X["S1|%s|24h" % c]["ladder"]["crossed"] for c in pm.CATS))
       for p, X in (("d", D), ("c", C))}
w("- **Threshold ladders** (\"above X\" contracts of one event, one day before close): adjacent strikes whose quotes were out of "
  "order (the harder one bid above the easier one's ask): %d of %d pairs in DISCOVER, %d of %d in CONFIRM."
  % (lad["d"][1], lad["d"][0], lad["c"][1], lad["c"][0]))
w("- **Drift in the final hours.** Favourites (quoted 60 or more) moved %s cents from 24 hours to 1 hour before close in "
  "DISCOVER (t %s) and %s in CONFIRM (t %s); from 6 hours to 1 hour, %s (t %s) and %s (t %s). Buying at the ask and "
  "selling at the bid over those windows lost %s and %s cents after fees (24 to 1 hour). No drift, and the round trip costs more "
  "than any drift could pay. (Contracts counted: %d and %d; left out because they had no quote at all 1 hour before close: %d and %d.)" % (
      f(D["S2|all|24-1h"]["mean"]), f(D["S2|all|24-1h"]["t"]), f(C["S2|all|24-1h"]["mean"]), f(C["S2|all|24-1h"]["t"]),
      f(D["S2|all|6-1h"]["mean"]), f(D["S2|all|6-1h"]["t"]), f(C["S2|all|6-1h"]["mean"]), f(C["S2|all|6-1h"]["t"]),
      f(-D["S2|all|24-1h"]["net"]), f(-C["S2|all|24-1h"]["net"]),
      D["S2|all|24-1h"]["contracts"], C["S2|all|24-1h"]["contracts"],
      D["S2|all|24-1h"]["dropped_no_end_quote"], C["S2|all|24-1h"]["dropped_no_end_quote"]))
s3 = "S3|all"
w("- **Large trades.** Trade prints were read for the first 8 events per category and period. Prints that met the plan's "
  "definition of a large trade (200 contracts or more, 10 times the contract's usual print, moving the price 3 cents): %d in "
  "DISCOVER and %d in CONFIRM, on %d and %d days. Price coming back within the hour (above zero = it came back, below zero = it kept going): %s cents (t %s) and %s cents "
  "(t %s); trading against the large trade after costs: %s and %s cents. "
  "%s" % ((D[s3].get("large_trades") or 0), (C[s3].get("large_trades") or 0), D[s3]["days"], C[s3]["days"],
          f(D[s3]["mean"]), f(D[s3]["t"]), f(C[s3]["mean"]), f(C[s3]["t"]), f(D[s3].get("net")), f(C[s3].get("net")),
          "Too few to judge." if V[s3].startswith("too few") else "Verdict: %s." % V[s3]))
w("")
w("## Costs")
w("")
w("- Fee: taker fee per contract = 0.07 x price x (1 - price) x the series' fee multiplier (%s for every contract sampled; fee types in the sample: %s), "
  "so %s cents at a price of 50 and %s cents at 5 or 95. Source: the series data (`fee_type` quadratic, "
  "`fee_multiplier`) and one worked example in the API manual's fee-rounding page; the fee schedule PDF itself was not "
  "readable. Past fee levels may have differed; today's formula is applied to every period. Results are also shown at double fee."
  % (" or ".join(sorted({"%g" % r["fee_mult"] for r in _all})), ", ".join(sorted({str(r["fee_type"]) for r in _all})),
     f(fee_at(50)), f(fee_at(5))))
w("- Spread: taken from the data, per contract. For the pooled one-day legs the average fee plus half the quoted spread was "
  "%s cents (cheap YES) and %s cents (dear YES) in DISCOVER." % (
      f((D[L24].get("fee") or 0) + (D[L24].get("half_spread") or 0)), f((D[F24].get("fee") or 0) + (D[F24].get("half_spread") or 0))))
w("- Hourly bars carry no order size. Every \"after fee\" figure assumes a small order filled at the best quote, which is "
  "the most favourable assumption; a larger order would do worse. Series marked `quadratic_with_maker_fees` also charge "
  "resting orders a fee that was not read; only taker orders are costed here.")
w("")
w("## Frozen rules")
w("")
w("No rule passed, so there is no BUY or SELL signal to trade. Three statements are frozen so the coordinator can check them "
  "on the locked quarter with one command. They cannot be coded as order signals in TradingView Pine: these contracts are "
  "not chart symbols there. At most they are a note to STAY OUT.")
w("")
w("| # | Signal | Exact rule | Test id | What it showed here | Holds in the locked quarter if |")
w("|---|---|---|---|---|---|")
w("| 1 | STAY OUT | Do not sell cheap contracts: for a contract whose YES mid is 15 cents or less 24 hours before close, "
  "buying NO at 100 minus the bid and holding to settlement, after the fee. All five categories pooled. | `%s` | %s / %s "
  "cents per contract (D / C) | the after-fee result is zero or negative, or its t is below 2 |" % (esc(L24), f(D[L24]["net"]), f(C[L24]["net"])))
w("| 2 | BUY, candidate that FAILED confirmation here | For a contract whose YES mid is 85 or more 24 hours before close, buy "
  "YES at the ask and hold to settlement, after the fee. Pooled. | `%s` | +%s / +%s cents (D / C), CONFIRM t %s | the "
  "after-fee result is above zero with t of 2 or more. Expect it to fail. |" % (esc(F24), f(D[F24]["net"]), f(C[F24]["net"]), f(C[F24]["t"])))
w("| 3 | STAY OUT | Do not trade the whole set: 24 hours before close, selling one of every strike of a mutually exclusive "
  "event at the bid (or buying one of every strike at the ask), after fees. Pooled. | `%s` | locked-in profit in %s / %s of "
  "events (D / C) | that share stays below 5%% |" % (esc(s1), pct(D[s1]["sell"]["share_pos"]), pct(C[s1]["sell"]["share_pos"])))
w("")
w("`python3 run_locked.py START END` (UTC dates, start inclusive, end exclusive; the locked quarter is %s to 2026-12-31) "
  "downloads the same hash-ordered sample for that range into `data_locked/` and prints one line per rule. It was never "
  "run by this session. It needs the exchange's hosts to be reachable and will be slow for the same rate-limit reason."
  % day(split["lock_start"]))
w("")
w("The stock link was not tested (prices are locked). `python3 run_locked_stock_link.py PRICES.csv [--bar-time start|end]` "
  "is written and was not run on any market data: it tests whether hourly changes in rate-decision and inflation contract "
  "quotes lead or lag index moves (lags -6 to +6 hours, first half against second half, slid-in-time luck check). Its "
  "arithmetic was checked on made-up series only (`--selftest`).")
w("")
w("## How it could be wrong")
w("")
nl, nf = N["discover"][L24], N["discover"][F24]
w("1. **The sample is small and not what was planned.** The plan wanted up to 200 events per series and period in seven "
  "categories; the rate limit left %d events in five. A bias of one or two cents on cheap contracts, or one confined to a "
  "category that was dropped (crypto, sports) or thinly covered, would not show up here. \"Nothing found\" means \"nothing "
  "big enough to see in %d and %d days\", not \"proven fair\"." % (n_events, D[L24]["days"], C[L24]["days"]))
w("2. **Quotes without size, and a strict staleness rule.** An hourly bar's closing bid and ask say nothing about how many "
  "contracts stood there. A re-read of %d contracts showed that after a gap in the bars the quote resumed exactly where it "
  "left off in %d of %d cases, so a missing hour means an unchanged quote and the plan's age limit threw away good "
  "snapshots. Without the age limit (a check added after the first results, `out_noage/`), the pooled one-day legs read "
  "%s cents (cheap YES, %d days) and +%s cents (dear YES, %d days) in DISCOVER: the same picture."
  % (bars["contracts"], bars["gap_same"], bars["gap_pairs"], f(nl["mean"]), nl["days"], f(nf["mean"]), nf["days"]))
w("3. **Fee and terms were only partly checked, and the t-values mislead.** The fee coefficient rests on one worked example, "
  "not on the schedule; maker fees, fee changes over time and any series-specific table were not read, and neither were the "
  "legal terms for data use (a person should read both in a browser). Separately, several rows above show large t-values on a "
  "few days where every cheap contract lost or every dear one won; the luck p column, added after seeing them, shows fair "
  "prices produce exactly that. Anyone quoting those t-values as evidence of a bias would be wrong.")
w("")
w("Also worth knowing: the rate-decision, inflation and jobs categories can never reach 30 release days in CONFIRM with this "
  "split; the peek test rebuilt %d snapshots from shortened history with %d mismatches; the self-check (`selftest.py`) uses "
  "made-up data only." % (peek["checked"], peek["mismatches"]))
w("")
w("## Sources")
w("")
w("| What | Where | Status |")
w("|---|---|---|")
w("| Reading market data without an account | https://docs.kalshi.com/getting_started/quick_start_market_data.md | read 2026-12-31: the guide's requests \"do not require authentication\" |")
w("| Rate limits | https://docs.kalshi.com/getting_started/rate_limits.md | read: \"Unauthenticated public requests are subject to separate limits. Authenticate requests where supported and back off on 429.\" No figure is published for unauthenticated clients; the downloader kept to about one attempt a second while refused and never more than 4 a second |")
w("| Hosts | https://docs.kalshi.com/getting_started/api_environments.md | read: `api.elections.kalshi.com/trade-api/v2` is the shared production host |")
w("| Archive of old contracts | https://docs.kalshi.com/getting_started/historical_data.md | read |")
w("| Fee formula pieces | https://docs.kalshi.com/getting_started/fee_rounding.md and https://docs.kalshi.com/api-reference/market/get-series.md | read: worked example equals 0.07 x P x (1 - P); series carry `fee_type` and `fee_multiplier` |")
w("| Fee schedule | https://kalshi.com/docs/kalshi-fee-schedule.pdf | NOT READ: the site answers automated requests with a browser check, which was not worked around |")
w("| Legal terms for API and data use | https://kalshi.com/developer-agreement | NOT READ: same browser check. A person should read it |")
w("")
w("Raw data is not in git. Only aggregate tables are published here.")
w("")
w("## Rerun")
w("")
w("`./run_all.sh` reruns everything (self-check, periods, download, trades, peek test, bar check, tests, this file). The "
  "download takes hours because of the rate limit. Files: `PLAN.md` (written first; amendments A1 to A9 are dated, and A9 "
  "says what was added after results were seen), `pm.py`, `fetch.py`, `analyze.py`, `check_bars.py`, `make_results.py`, "
  "`selftest.py`, `run_locked.py`, `run_locked_stock_link.py`, `split.json`, `series.json`, `fees.json`, `sources.json`, "
  "`frozen_rules.json`, and the tables in `out/` and `out_noage/`.")
with open(os.path.join(pm.HERE, "RESULTS.md"), "w") as fh:
    fh.write("\n".join(T) + "\n")
print("RESULTS.md written:", len(T), "lines; passed:", passed, "real-not-usable:", real_not_usable)
