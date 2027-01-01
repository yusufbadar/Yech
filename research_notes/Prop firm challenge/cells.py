"""
cells.py: runs simulator cells in parallel, with fixed seeds, for tables.py.

A cell is one (rule set, phase, trade model, risk size) run. The seed of a cell does not depend on the edge,
so two edges are compared on the same random draws (smoother curves, exact reruns).
"""
import json, os, zlib, pickle, math
from multiprocessing import Pool
import numpy as np
from propsim import Binary, Dist, run_phase, eval_summary, funded_summary
import nq_approx

SEED = 20261231
HERE = os.path.dirname(os.path.abspath(__file__))
RULES = json.load(open(os.path.join(HERE, "rules.json")))
SETS = {s["id"]: s for s in RULES["sets"]}
HORIZON = 252
_CAL = None


def key(spec):
    return json.dumps(spec, sort_keys=True)


def _model(m):
    global _CAL
    if m["kind"] == "bin":
        return Binary(m["e"], m.get("b", 1.0), m.get("streak", False))
    if _CAL is None:
        _CAL = nq_approx.load()
    if m["variant"] == "B":
        return Dist(nq_approx.sampler_B(_CAL["B"], m["contracts"], m.get("edge_scale", 1.0)), _CAL["B"]["trades_per_day"],
                    sigma=_CAL["B"]["sd_trade_pct"] / 100 * nq_approx.MNQ_NOTIONAL * m["contracts"])
    return Dist(nq_approx.sampler_A(_CAL["A"], m["contracts"], m.get("edge_scale", 1.0)), 1.0,
                sigma=_CAL["A"]["sd_day_pct"] / 100 * nq_approx.MNQ_NOTIONAL * m["contracts"])


def run_cell(spec):
    """spec: {set, phase: eval|funded, model: {...}, r, tpd, n, keep (funded), horizon (funded)}"""
    s = SETS[spec["set"]]
    m = dict(spec["model"])
    seed_key = dict(spec); seed_key["model"] = {k: v for k, v in m.items() if k not in ("e", "edge_scale")}
    rng = np.random.default_rng([SEED, zlib.crc32(key(seed_key).encode())])
    model = _model(m)
    if spec["phase"] == "eval":
        ev = run_phase(s["eval"], model, spec["n"], rng, "eval", r=spec.get("r", 0.1), tpd=spec.get("tpd", 2))
        out = eval_summary(ev, s["fees"])
    else:
        hz = spec.get("horizon", HORIZON)
        fu = run_phase(s["funded"], model, spec["n"], rng, "funded", r=spec.get("r", 0.1), tpd=spec.get("tpd", 2),
                       horizon=hz, keep_cushion=spec.get("keep", 1.0))
        out = funded_summary(fu, s["fees"], hz)
    return key(spec), out


class Runner:
    def __init__(self, cache_path=None, procs=None):
        self.cache_path = cache_path
        self.cache = {}
        if cache_path and os.path.exists(cache_path):
            self.cache = pickle.load(open(cache_path, "rb"))
        self.procs = procs or os.cpu_count()

    def run(self, specs):
        todo, seen = [], set()
        for sp in specs:
            k = key(sp)
            if k not in self.cache and k not in seen:
                seen.add(k); todo.append(sp)
        if todo:
            with Pool(self.procs) as pool:
                for k, out in pool.imap_unordered(run_cell, todo, chunksize=4):
                    self.cache[k] = out
            if self.cache_path:
                pickle.dump(self.cache, open(self.cache_path, "wb"))
        return [self.cache[key(sp)] for sp in specs]

    def get(self, spec):
        return self.run([spec])[0]


def ev_spec(set_id, model, r, n, tpd=2):
    return {"set": set_id, "phase": "eval", "model": model, "r": r, "tpd": tpd, "n": n}


def fu_spec(set_id, model, r, n, keep, tpd=2, horizon=HORIZON):
    return {"set": set_id, "phase": "funded", "model": model, "r": r, "tpd": tpd, "n": n, "keep": keep, "horizon": horizon}


def combine(es, fs, fees):
    """money per funded account and per attempt, from an eval summary and a funded summary"""
    net_funded = fs["pay_mean"] - fees.get("activation", 0.0) - fs["funded_fees"]
    if es["P"] <= 0:
        return {"net_funded": net_funded, "ev_pass": float("-inf"), "ev_attempt": -float(fees["price"]), "cost_pass": float("inf")}
    ev_pass = net_funded - es["eval_cost"]
    return {"net_funded": net_funded, "ev_pass": ev_pass, "ev_attempt": ev_pass * es["P"],
            "cost_pass": es["eval_cost"] + fees.get("activation", 0.0)}
