#!/usr/bin/env python3
"""Runs everything in PLAN.md and writes results/ (csv tables and report.md).   python3 run_all.py [data_dir]"""
import sys, os, time
import numpy as np
import pandas as pd
import macro as M

DDIR = sys.argv[1] if len(sys.argv) > 1 else 'data'
OUT = 'results'
os.makedirs(OUT, exist_ok=True)
T0 = time.time()
rep = []


def say(*a):
    s = ' '.join(str(x) for x in a)
    print(s, flush=True)
    rep.append(s)


def md(df, floatfmt='{:.2f}'):
    """small markdown table writer (no extra packages)"""
    cols = [str(c) for c in df.columns]
    lines = ['| ' + ' | '.join(cols) + ' |', '|' + '|'.join(['---'] * len(cols)) + '|']
    for _, r in df.iterrows():
        cells = []
        for v in r.values:
            if isinstance(v, (float, np.floating)):
                cells.append('' if np.isnan(v) else floatfmt.format(v))
            else:
                cells.append(str(v))
        lines.append('| ' + ' | '.join(cells) + ' |')
    return '\n'.join(lines)


D = M.Data(DDIR)
Draw = M.Data(DDIR, repair=False)
up = M.trend_up(D, 10)
c = D.mret.c
hx = D.mret.s - c

# ------------------------------------------------------------------ samples
valid = D.mret.s.notna() & up.notna()
fund_month = D.fund_start.to_period('M')
sc_idx = D.months[(valid & (D.months >= fund_month + 9)).values]            # VFINX has 10 month-end closes
sb_idx = D.months[(valid & D.mret.b.notna() & (D.months >= fund_month + 9)).values]
sec_idx = D.months[(valid & (D.months >= pd.Period('1967-12', 'M'))).values]  # secondary: index price before the fund
IDX = {'SC': sc_idx, 'SC+T': sc_idx, 'SB': sb_idx, 'SB+T': sb_idx}


def periods(idx):
    a, b = M.halves(idx)
    return [('disc', a), ('conf', b), ('full', idx)]


say('# Macro data timing: machine report\n')
say(f'data folder {DDIR}; decision months {D.months[0]}..{D.months[-1]}; repaired days {D.repaired}')
for nm, idx in (('stocks-or-cash (primary)', sc_idx), ('stocks-or-bonds (primary)', sb_idx), ('secondary, index price before 1980', sec_idx)):
    a, b = M.halves(idx)
    say(f'- sample {nm}: decision months {idx[0]}..{idx[-1]} ({len(idx)} months); discovery {a[0]}..{a[-1]}, confirmation {b[0]}..{b[-1]}')
say('- a decision month m is traded at the first close of month m+1 and held to the first close of month m+2')

# ------------------------------------------------------------------ signals in four versions
t = time.time()
SIG = {m: M.build_signals(D, m, neighbours=(m == 'P')) for m in M.MODES}
say(f'\nsignals built in {time.time() - t:.0f}s; first month with vintage (first-release) data per signal: {SIG["V"].attrs["vintage_from"]}')
ALLSIG = M.MAIN + M.COMBOS


def tpos(alt_rule):
    return up.fillna(1.0)


def headline(rule):
    return 1 if rule.endswith('+T') else 0     # index into the (alone, given trend) pair


def regressors(rule, ix, cost=M.COST, stock='s', old_bench=False):
    """what a rule is measured against (PLAN section 7 with correction A6):
       SC   -> HOLD stocks            SC+T -> HOLD stocks + TREND10 (stocks or cash)
       SB   -> HOLD stocks + HOLD bonds (a fixed mix)      SB+T -> those two + TREND10 (stocks or bonds)"""
    alt = M.ALT[rule]
    cols = [(D.mret[stock] - c)[ix].values]
    if alt == 'b' and not old_bench:
        cols.append((D.mret.b - c)[ix].values)
    if rule.endswith('+T'):
        cols.append((M.monthly_ret(D, up.fillna(1.0), alt, cost, stock) - c)[ix].values)
    return np.column_stack(cols)


def alpha_pack(pos, rule, idx, cost=M.COST, stock='s', old_bench=False):
    """per period: (alpha % a year, t) of the rule against its benchmark set"""
    y = M.monthly_ret(D, pos, M.ALT[rule], cost, stock) - c
    out = {}
    for nm, ix in periods(idx):
        a, t_, _ = M.ols_alpha(y[ix].values, regressors(rule, ix, cost, stock, old_bench))
        out[nm] = (a * 1200, t_)
    return out


def daily_pack(pos, rule, idx, cost=M.COST, stock='s'):
    alt = M.ALT[rule]
    r = M.daily_ret(D, pos, alt, cost, stock).values
    out = {}
    for nm, ix in periods(idx):
        mk = M.day_mask(D, ix[0], ix[-1])
        st = M.stats(r[mk], D.ret.c.values[mk])
        p = pos.reindex(ix)
        st['in_stocks'] = p.mean() * 100
        st['switches_yr'] = (p.diff().abs() > 0).sum() / (len(ix) / 12)
        out[nm] = st
    return out


# ------------------------------------------------------------------ benchmarks
say('\n## Benchmarks\n')
rows = []
one = pd.Series(1.0, index=D.months)
zero = pd.Series(0.0, index=D.months)


def bench_row(name, pos, rule, idx, stock='s', DD=D):
    alt = M.ALT[rule]
    r = M.daily_ret(DD, pos, alt, M.COST, stock).values
    y = M.monthly_ret(DD, pos, alt, M.COST, stock) - c
    out = []
    for nm, ix in periods(idx):
        mk = M.day_mask(DD, ix[0], ix[-1])
        st = M.stats(r[mk], DD.ret.c.values[mk])
        a, tt, _ = M.ols_alpha(y[ix].values, hx[ix].values) if not (name.startswith('HOLD VFINX') or name == 'T-bills') else (np.nan, np.nan, None)
        out.append(dict(rule=name, sample=f'{ix[0]}..{ix[-1]}', period=nm, cagr=st['cagr'], vol=st['vol'], sharpe=st['sharpe'],
                        maxdd=st['maxdd'], in_stocks=pos.reindex(ix).mean() * 100, alpha_yr=a * 1200 if a == a else np.nan, t=tt))
    return out


for nm, idx, rule in (('SC', sc_idx, 'SC'), ('SB', sb_idx, 'SB')):
    rows += bench_row('HOLD VFINX', one, 'SC', idx)
    if nm == 'SC':
        rows += bench_row('HOLD VFINX as Yahoo gives it (unrepaired)', one, 'SC', idx, DD=Draw)
        rows += bench_row('T-bills', zero, 'SC', idx)
    else:
        rows += bench_row('HOLD VUSTX', zero, 'SB', idx)
    for n in (10, 8, 12):
        rows += bench_row(f'TREND{n} stocks-or-{"cash" if nm == "SC" else "bonds"}', M.trend_up(D, n).fillna(1.0), rule, idx)
B = pd.DataFrame(rows)
B.to_csv(f'{OUT}/benchmarks.csv', index=False)
say(md(B))

# ------------------------------------------------------------------ luck machinery (time-slid signals)


def ols_rows(Y, X):
    """vectorised: each row of Y regressed on [1, X] -> alpha, t"""
    A = np.column_stack([np.ones(X.shape[0]), X])
    XtXi = np.linalg.inv(A.T @ A)
    Bc = Y @ (XtXi @ A.T).T
    res = Y - Bc @ A.T
    s2 = (res ** 2).sum(1) / (A.shape[0] - A.shape[1])
    return Bc[:, 0], Bc[:, 0] / np.sqrt(s2 * XtXi[0, 0])


def slid(W, rule, idx, shifts, cost=M.COST):
    """rule results with the warning series rotated by each shift (shift 0 = real). -> alpha_disc, alpha_conf, t_full"""
    alt = M.ALT[rule]
    N = len(idx)
    w = W.reindex(idx).fillna(0).values
    S = D.mret.s[idx].values; A = D.mret[alt][idx].values; C = c[idx].values
    U = up.reindex(idx).fillna(1).values
    I = (np.arange(N)[None, :] - np.asarray(shifts)[:, None]) % N
    Wm = w[I]
    pos = 1 - Wm if rule in ('SC', 'SB') else 1 - Wm * (1 - U)
    dp = np.abs(pos - np.roll(pos, 1, axis=1)); dp[:, 0] = 0
    sides = 1 if alt == 'c' else 2
    Y = pos * S + (1 - pos) * A - cost * sides * dp - C
    H = S - C
    dU = np.abs(U - np.roll(U, 1)); dU[0] = 0
    TR = U * S + (1 - U) * A - cost * sides * dU - C
    cols = [H]
    if alt == 'b':
        cols.append(A - C)
    if rule.endswith('+T'):
        cols.append(TR)
    X = np.column_stack(cols)
    n = N // 2
    a1, _ = ols_rows(Y[:, :n], X[:n])
    a2, _ = ols_rows(Y[:, n:], X[n:])
    af, tf = ols_rows(Y, X)
    return a1, a2, tf, af


# ------------------------------------------------------------------ the 104 pre-declared tests
say('\n## Scoreboard\n')
say('t = t-value of the alpha against the benchmark set of the rule: SC against HOLD; SC+T against HOLD and TREND10; SB against HOLD stocks and HOLD bonds; '
    'SB+T against those two and TREND10 stocks-or-bonds. "P" = proper-delay data, "V" = first-release (vintage) data. '
    'luck = share of time-slid runs of the same rule that do at least as well.\n')
P = SIG['P']; V = SIG['V']
rows = []
luck_store = {'P': {}, 'V': {}}
for rule in M.RULES:
    idx = IDX[rule]
    N = len(idx)
    shifts = np.arange(12, N - 11)
    for s in ALLSIG:
        res = {}
        for ver in ('P', 'V'):
            W = SIG[ver][s]
            pos = M.position(W, rule, up)
            ap = alpha_pack(pos, rule, idx)
            a1, a2, tf, af = slid(W, rule, idx, np.r_[0, shifts])
            luck_store[ver][(rule, s)] = (a1, a2, tf)
            res[ver] = dict(pos=pos, ap=ap, dp=daily_pack(pos, rule, idx), luck=float((tf[1:] >= tf[0] - 1e-12).mean()))
        W = P[s]; pos = res['P']['pos']; ap = res['P']['ap']; dp_ = res['P']['dp']; apv = res['V']['ap']
        ap2 = alpha_pack(pos, rule, idx, cost=2 * M.COST)                      # double cost
        apl = alpha_pack(pos.shift(1).fillna(1.0), rule, idx)                  # one bar late (whole position a month later)
        dp2 = daily_pack(pos, rule, idx, cost=2 * M.COST)
        if s in M.MAIN:
            nb = [f'{s}|{p_}' for p_ in M.SPEC[s][2] if f'{s}|{p_}' in P.columns]
        else:
            nm_, k = s.split('>='); k = int(k)
            nb = [x for x in (f'{nm_}>={k - 1}', f'{nm_}>={k + 1}') if x in P.columns]
        nb_ok = 0
        for x in nb:
            q = alpha_pack(M.position(P[x], rule, up), rule, idx)
            nb_ok += int(q['disc'][0] > 0 and q['conf'][0] > 0)
        ver_ = {}
        for mode in ('L0', 'LATE'):
            pm = M.position(SIG[mode][s], rule, up)
            ver_[mode] = (alpha_pack(pm, rule, idx), daily_pack(pm, rule, idx))
        both = lambda pk: pk['disc'][0] > 0 and pk['conf'][0] > 0
        c1 = both(ap) and both(apv)
        tmin = min(ap['full'][1], apv['full'][1])
        c3 = res['P']['luck'] < 0.05 and res['V']['luck'] < 0.05
        c4 = both(ap2) and both(apl)
        c5 = (nb_ok / len(nb) >= 0.75) if s in M.MAIN else (nb_ok == len(nb))
        verdict = 'PASS' if (c1 and tmin >= 3.5 and c3 and c4 and c5) else ('watch' if (c1 and tmin >= 2 and c3 and c4 and c5) else 'fail')
        why = [] if verdict != 'fail' else [x for x, ok in (('halves', c1), ('t<2', tmin >= 2), ('luck', c3), ('cost/late', c4), ('neighbours', c5)) if not ok]
        o = dict(signal=s, rule=rule, warn_pct=W.reindex(idx).fillna(0).mean() * 100,
                 t_disc=ap['disc'][1], t_conf=ap['conf'][1], t_full=ap['full'][1], alpha_full=ap['full'][0],
                 V_t_disc=apv['disc'][1], V_t_conf=apv['conf'][1], V_t_full=apv['full'][1], V_alpha_full=apv['full'][0],
                 luck_P=res['P']['luck'], luck_V=res['V']['luck'], nb_ok=f'{nb_ok}/{len(nb)}',
                 cost2x_late_ok='yes' if c4 else 'no', verdict=verdict, failed_on=' '.join(why),
                 cagr=dp_['full']['cagr'], cagr_2xcost=dp2['full']['cagr'], vol=dp_['full']['vol'], sharpe=dp_['full']['sharpe'],
                 maxdd=dp_['full']['maxdd'], in_stocks=dp_['full']['in_stocks'], switches_yr=dp_['full']['switches_yr'],
                 cagr_disc=dp_['disc']['cagr'], cagr_conf=dp_['conf']['cagr'],
                 V_cagr=res['V']['dp']['full']['cagr'], V_maxdd=res['V']['dp']['full']['maxdd'], V_in_stocks=res['V']['dp']['full']['in_stocks'],
                 alpha_2xcost=ap2['full'][0], t_2xcost=ap2['full'][1], alpha_late=apl['full'][0], t_late=apl['full'][1],
                 L0_cagr=ver_['L0'][1]['full']['cagr'], L0_alpha=ver_['L0'][0]['full'][0], L0_t=ver_['L0'][0]['full'][1],
                 LATE_cagr=ver_['LATE'][1]['full']['cagr'], LATE_alpha=ver_['LATE'][0]['full'][0], LATE_t=ver_['LATE'][0]['full'][1])
        if rule in ('SC', 'SB'):       # extra information: the plain rule measured with TREND10 added to its benchmark set
            y = M.monthly_ret(D, pos, M.ALT[rule]) - c
            a_, t_, _ = M.ols_alpha(y[idx].values, regressors(rule + '+T', idx))
            o['t_given_trend'] = t_
        if rule.startswith('SB'):      # the plan's original, too easy benchmark, for the record (correction A6)
            o['t_vs_stocks_only'] = alpha_pack(pos, rule, idx, old_bench=True)['full'][1]
        rows.append(o)
SB_ = pd.DataFrame(rows)
SB_.to_csv(f'{OUT}/scoreboard.csv', index=False)
show = ['signal', 'warn_pct', 't_disc', 't_conf', 't_full', 'V_t_disc', 'V_t_conf', 'V_t_full', 'luck_P', 'luck_V', 'nb_ok', 'cost2x_late_ok',
        'alpha_full', 'cagr', 'cagr_2xcost', 'maxdd', 'in_stocks', 'verdict', 'failed_on']
for rule in M.RULES:
    say(f'\n### {rule}  (sample {IDX[rule][0]}..{IDX[rule][-1]})\n')
    say(md(SB_[SB_.rule == rule][show]))
say('\nverdict counts:', SB_.verdict.value_counts().to_dict())
x = SB_[SB_.rule.isin(['SB', 'SB+T'])]
say(f'\ncorrection A6 on record: with the plan\'s original benchmark (stocks only) the SB and SB+T rules had full-sample t of at least 2 in '
    f'{(x.t_vs_stocks_only >= 2).sum()} of {len(x)} cases and at least 3.5 in {(x.t_vs_stocks_only >= 3.5).sum()}; with the fixed-mix benchmark: '
    f'{(x.t_full >= 2).sum()} and {(x.t_full >= 3.5).sum()}. Largest old t: {x.t_vs_stocks_only.max():.2f} ({x.loc[x.t_vs_stocks_only.idxmax(), "signal"]} '
    f'{x.loc[x.t_vs_stocks_only.idxmax(), "rule"]}), which is {x.loc[x.t_vs_stocks_only.idxmax(), "t_full"]:.2f} on the corrected benchmark.')

# ------------------------------------------------------------------ the size of the cheat
say('\n## The size of the cheat: the same rule fed with data nobody had yet\n')
say('alpha in % a year against the rule\'s benchmark set. L0 = no delay (revised data, used in the month it describes), P = proper delay (revised data), '
    'LATE = one more month, V = as first published\n')
ch = SB_[['signal', 'rule', 'L0_cagr', 'cagr', 'LATE_cagr', 'V_cagr', 'L0_alpha', 'alpha_full', 'LATE_alpha', 'V_alpha_full', 'L0_t', 't_full', 'V_t_full']].copy()
ch.columns = ['signal', 'rule', 'cagr L0', 'cagr P', 'cagr LATE', 'cagr V', 'alpha L0', 'alpha P', 'alpha LATE', 'alpha V', 't L0', 't P', 't V']
ch['delay cheat (alpha L0 - P)'] = ch['alpha L0'] - ch['alpha P']
ch['revision cheat (alpha P - V)'] = ch['alpha P'] - ch['alpha V']
ch['total (alpha L0 - V)'] = ch['alpha L0'] - ch['alpha V']
ch.to_csv(f'{OUT}/cheat.csv', index=False)
say(md(ch[ch.rule.isin(['SC', 'SC+T'])]))
rel = ch[ch.signal.isin(M.ECON + [x for x in M.COMBOS if not x.startswith('FIN')])]
for rule in M.RULES:
    x = rel[rel.rule == rule]
    say(f'\n{rule}, released statistics and the counts that contain them ({len(x)} rules): average alpha L0 {x["alpha L0"].mean():.2f}, P {x["alpha P"].mean():.2f}, '
        f'V {x["alpha V"].mean():.2f} % a year; average delay cheat {x["delay cheat (alpha L0 - P)"].mean():+.2f}, revision cheat {x["revision cheat (alpha P - V)"].mean():+.2f}, '
        f'total {x["total (alpha L0 - V)"].mean():+.2f}; largest total {x["total (alpha L0 - V)"].max():+.2f} ({x.loc[x["total (alpha L0 - V)"].idxmax(), "signal"]}), '
        f'smallest {x["total (alpha L0 - V)"].min():+.2f} ({x.loc[x["total (alpha L0 - V)"].idxmin(), "signal"]}); '
        f'rules with full-sample t of at least 2: L0 {(x["t L0"] >= 2).sum()}, P {(x["t P"] >= 2).sum()}, V {(x["t V"] >= 2).sum()}')

# how different are the vintage signals from the revised ones
rows = []
for s in M.ECON + ['FCI']:
    a = SIG['V'][s].reindex(sc_idx); b = SIG['P'][s].reindex(sc_idx); z = SIG['L0'][s].reindex(sc_idx)
    ok = a.notna() & b.notna()
    rows.append(dict(signal=s, vintage_from=SIG['V'].attrs['vintage_from'].get(s, 'none'), months=int(ok.sum()),
                     differ_V_vs_P=int((a[ok] != b[ok]).sum()), differ_L0_vs_P=int((z[ok] != b[ok]).sum()),
                     warn_pct_V=a[ok].mean() * 100, warn_pct_P=b[ok].mean() * 100))
VD = pd.DataFrame(rows)
VD.to_csv(f'{OUT}/vintage_vs_revised.csv', index=False)
say('\nmonths (in the stocks-or-cash sample) where the warning differs between data versions:\n')
say(md(VD, '{:.1f}'))

# ------------------------------------------------------------------ neighbours
rows = []
for rule in M.RULES:
    idx = IDX[rule]
    for s in M.MAIN:
        for p in [M.SPEC[s][1]] + M.SPEC[s][2]:
            col = s if p == M.SPEC[s][1] else f'{s}|{p}'
            if col not in P.columns:
                continue
            pos = M.position(P[col], rule, up)
            ap = alpha_pack(pos, rule, idx)
            rows.append(dict(signal=s, setting=str(p) + (' (main)' if col == s else ''), rule=rule,
                             warn_pct=P[col].reindex(idx).fillna(0).mean() * 100,
                             t_disc=ap['disc'][1], t_conf=ap['conf'][1], t_full=ap['full'][1], alpha_full=ap['full'][0]))
NB = pd.DataFrame(rows)
NB.to_csv(f'{OUT}/neighbours.csv', index=False)
n_nb = len(NB[~NB.setting.str.contains('main')])
say(f'\n## Neighbours\n\n{n_nb} neighbour tests written to results/neighbours.csv. Share of neighbour settings with positive alpha in both halves, by rule:')
x = NB[~NB.setting.str.contains('main')]
say(md(x.assign(both=(x.t_disc > 0) & (x.t_conf > 0)).groupby('rule').both.mean().mul(100).round(0).reset_index().rename(columns={'both': '% positive in both halves'})))

# ------------------------------------------------------------------ whole-search luck check
say('\n## Luck check: the whole search re-run on time-slid signals\n')
Ns = len(sb_idx)
common = np.arange(12, Ns - 11)                   # shifts valid for both families
take = np.r_[0, 1 + np.arange(len(common))]       # shift 0 (real), then shifts 12.. (same order in every family)
say(f'"winner" = positive alpha in both halves and full-sample t at least 2 (the pass mark itself is 3.5). {len(luck_store["P"])} rules, {len(common)} slid runs '
    f'(every whole-month shift from 12 to {common[-1]}; all signals slid together, so what they share stays shared).')
lk = {'shift_months': np.r_[0, common]}
FAMS = (('all 104 rules', M.RULES), ('stocks-or-cash rules (SC, SC+T)', ('SC', 'SC+T')), ('stocks-or-bonds rules (SB, SB+T)', ('SB', 'SB+T')),
        ('macro alone (SC, SB)', ('SC', 'SB')), ('macro inside trend (SC+T, SB+T)', ('SC+T', 'SB+T')))
for ver in ('P', 'V'):
    say(f'\n**{M.MODES[ver]} data**\n')
    for fam, rules in FAMS:
        cn = np.zeros(len(take)); c15 = np.zeros(len(take)); best = np.full(len(take), -np.inf); who = None
        for (rule, s_), (a1, a2, tf) in luck_store[ver].items():
            if rule in rules:
                cn += (a1[take] > 0) & (a2[take] > 0) & (tf[take] >= 2.0)
                c15 += (a1[take] > 0) & (a2[take] > 0) & (tf[take] >= 1.5)
                if tf[0] > best[0]:
                    who = f'{s_} {rule}'
                best = np.maximum(best, tf[take])
        say(f'- {fam}: real {int(cn[0])} winners; slid average {cn[1:].mean():.1f}, 95th percentile {np.percentile(cn[1:], 95):.0f}, maximum {int(cn[1:].max())}; '
            f'share of slid runs with at least as many: {(cn[1:] >= cn[0]).mean():.3f}. '
            f'Best single t: real {best[0]:.2f} ({who}); best of each slid run: average {best[1:].mean():.2f}, 95th percentile {np.percentile(best[1:], 95):.2f}, '
            f'maximum {best[1:].max():.2f}; share of slid runs whose best is at least the real best: {(best[1:] >= best[0]).mean():.3f}')
        if fam.startswith('all'):
            say(f'  (softer mark, t at least 1.5: real {int(c15[0])}; slid average {c15[1:].mean():.1f}, 95th percentile {np.percentile(c15[1:], 95):.0f})')
            lk[f'winners_{ver}'] = cn; lk[f'best_t_{ver}'] = best
pd.DataFrame(lk).to_csv(f'{OUT}/luck_search.csv', index=False)

# ------------------------------------------------------------------ warning-month test (like with like, one number per month)
say('\n## Warning-month test: stock return minus T-bills in the holding month after a warning, against after no warning\n')
rows = []
dn = (1 - up).reindex(D.months)
for s in ALLSIG:
    for nm, ix in periods(sc_idx):
        w = P[s].reindex(ix).fillna(0)
        r = hx[ix]
        d, tw = M.welch(r[w == 0].values, r[w == 1].values)
        if w.sum() >= 5 and (1 - w).sum() >= 5 and w.std() > 0:
            b, tb = M.robust_t(r.values, np.column_stack([w.values, dn[ix].fillna(0).values]), 1)
        else:
            b, tb = np.nan, np.nan
        rows.append(dict(signal=s, period=nm, months_warning=int(w.sum()), mean_after_no_warning=r[w == 0].mean() * 100,
                         mean_after_warning=r[w == 1].mean() * 100 if w.sum() else np.nan, gap=d * 100 if d == d else np.nan, t=tw,
                         gap_given_trend=-b * 100 if b == b else np.nan, t_given_trend=-tb if tb == tb else np.nan))
WM = pd.DataFrame(rows)
WM.to_csv(f'{OUT}/warning_months.csv', index=False)
say('gap = average monthly excess return after no warning minus after a warning, in % a month; positive = the warning was right\n')
wide = WM.pivot(index='signal', columns='period', values=['gap', 't', 't_given_trend']).reindex(ALLSIG)
wide.columns = [f'{a} {b}' for a, b in wide.columns]
wide = wide[['gap disc', 't disc', 'gap conf', 't conf', 'gap full', 't full', 't_given_trend disc', 't_given_trend conf', 't_given_trend full']].reset_index()
say(md(wide))
r = hx[sc_idx]; w = dn[sc_idx].fillna(0)
for nm, ix in periods(sc_idx):
    d, tw = M.welch(hx[ix][dn[ix] == 0].values, hx[ix][dn[ix] == 1].values)
    say(f'for comparison, price trend down (TREND10) as the warning, {nm}: gap {d * 100:.2f}% a month, t {tw:.2f}, months down {int((dn[ix] == 1).sum())}')

# ------------------------------------------------------------------ recessions
say('\n## Recessions: hits, misses, false alarms\n')
rec = M.mper(D.fred['USREC']).reindex(D.months).fillna(0)
runs = []
v = rec.values
k = 0
while k < len(v):
    if v[k] == 1:
        j = k
        while j + 1 < len(v) and v[j + 1] == 1:
            j += 1
        runs.append((D.months[k - 1], D.months[j]))      # peak = month before the first recession month, trough = last
        k = j + 1
    else:
        k += 1
runs = [(p, tr_) for p, tr_ in runs if p >= pd.Period('1968-12', 'M')]
say('NBER recessions scored (peak month .. trough month): ' + ', '.join(f'{p}..{q}' for p, q in runs))
pxr = D.ret.px.values
score_from = pd.Period('1968-01', 'M')
dn_sig = (1 - up)
dn_sig[up.isna()] = np.nan
sigsets = [('P', P), ('L0', SIG['L0']), ('V', SIG['V'])]
rows = []; summ = []
names = M.MAIN + ['ALL>=2', 'ALL>=3', 'ALL>=4', 'ALL>=5', 'ECON>=2', 'ECON>=3', 'FIN>=2', 'TREND10 down']
for s in names:
    for ver, S_ in sigsets:
        if s == 'TREND10 down':
            if ver != 'P':
                continue
            W = dn_sig
        else:
            W = S_[s]
        first_ok = W.first_valid_index()
        w = W.fillna(0)
        w = w[w.index >= score_from]
        inwin = pd.Series(False, index=w.index)
        tally = dict(timely=0, late=0, miss=0, na=0)
        for (pk, tr_) in runs:
            lo = pk - 12
            if first_ok is None or first_ok > lo:
                tally['na'] += 1
                rows.append(dict(signal=s, version=ver, recession=f'{pk}..{tr_}', result='n/a (series starts later)'))
                continue
            win = w[(w.index >= lo) & (w.index <= tr_)]
            inwin[(inwin.index >= lo) & (inwin.index <= tr_)] = True
            on = win[win == 1]
            if len(on) == 0:
                res, lead, first = 'miss', np.nan, ''
            else:
                first = on.index[0]
                lead = (pk - first).n
                res = 'timely' if first <= pk + 3 else 'late'
            tally[res] += 1
            # the bear market around this recession: S&P 500 month-end price, high inside [peak-12, trough] to the low after it
            g = D.gspc_m[(D.gspc_m.index >= lo) & (D.gspc_m.index <= tr_)]
            dd_ = g / g.cummax() - 1
            lo_m = dd_.idxmin(); hi_m = g[g.index <= lo_m].idxmax()
            d0, d1 = D.D[hi_m], D.D[lo_m]
            pos = 1 - w.reindex(D.months).fillna(0)
            rr = M.daily_ret(D, pos, 'c', M.COST, 'px')
            seg = rr[(rr.index > d0) & (rr.index <= d1)]
            rows.append(dict(signal=s, version=ver, recession=f'{pk}..{tr_}', result=res, first_warning=str(first), lead_months=lead,
                             months_on_in_window=int(win.sum()), bear=f'{hi_m}..{lo_m}', hold_pct=(g[lo_m] / g[hi_m] - 1) * 100,
                             rule_pct=((1 + seg).prod() - 1) * 100))
        # false alarms: runs of warning months that touch no window
        out_on = (w == 1)
        fa_runs = 0; fa_months = 0; k = 0; vals = out_on.values; iw = inwin.values
        if first_ok is not None:
            while k < len(vals):
                if vals[k]:
                    j = k
                    while j + 1 < len(vals) and vals[j + 1]:
                        j += 1
                    if not iw[k:j + 1].any():
                        fa_runs += 1; fa_months += j - k + 1
                    k = j + 1
                else:
                    k += 1
        summ.append(dict(signal=s, version=ver, scored_from=str(max(first_ok, score_from)) if first_ok is not None else '', **tally,
                         false_alarm_runs=fa_runs, false_alarm_months=fa_months, warn_pct=w[w.index >= (first_ok or score_from)].mean() * 100))
RC = pd.DataFrame(rows); RS = pd.DataFrame(summ)
RC.to_csv(f'{OUT}/recessions_detail.csv', index=False); RS.to_csv(f'{OUT}/recessions_summary.csv', index=False)
say('\ntimely = first warning between 12 months before the peak and 3 months after it; late = later, but before the trough; '
    'false alarm = a run of warning months that touches no window from 12 months before a peak to the trough. Proper-delay data.\n')
say(md(RS[RS.version == 'P'].drop(columns=['version']), '{:.0f}'))
say('\nper recession, proper-delay data: lead of the first warning in months (positive = before the peak; "miss" = none), then the S&P 500 price fall '
    'from its month-end high to its low around the recession for holding / for the stocks-or-cash rule (price only, no dividends)\n')
x = RC[RC.version == 'P'].copy()
x['cell'] = x.apply(lambda r_: r_['result'] if r_['result'].startswith('n/a') or r_['result'] == 'miss' and pd.isna(r_.get('hold_pct'))
                    else (('miss' if r_['result'] == 'miss' else f"{r_['lead_months']:+.0f}") + f" ({r_['hold_pct']:.0f} / {r_['rule_pct']:.0f})"), axis=1)
say(md(x.pivot(index='signal', columns='recession', values='cell').reindex(names).reset_index()))
say('\nthe same leads with no-delay data (L0), to show how the cheat flatters the timing:\n')
x = RC[RC.version == 'L0'].copy()
x['cell'] = x.apply(lambda r_: r_['result'] if r_['result'].startswith('n/a') else ('miss' if r_['result'] == 'miss' else f"{r_['lead_months']:+.0f}"), axis=1)
say(md(x.pivot(index='signal', columns='recession', values='cell').reindex([n for n in names if n != 'TREND10 down']).reset_index()))
a = RC[(RC.version == 'P') & RC.lead_months.notna()].set_index(['signal', 'recession']).lead_months
b = RC[(RC.version == 'L0') & RC.lead_months.notna()].set_index(['signal', 'recession']).lead_months
j = a.index.intersection(b.index)
rel_ = [i for i in j if i[0] in M.ECON]
say(f'\naverage lead, released statistics only ({len(rel_)} signal-recession pairs): no delay {b[rel_].mean():+.1f} months, proper delay {a[rel_].mean():+.1f} months')

# ------------------------------------------------------------------ secondary sample (flagged)
say('\n## Secondary sample 1968-2016 (index price without dividends before 1980: flatters timing; not used for any pass)\n')
rows = []
pre = sec_idx[sec_idx < sc_idx[0]]
for s in ALLSIG:
    for rule in ('SC', 'SC+T'):
        o = dict(signal=s, rule=rule)
        for ver in ('P', 'V'):
            pos = M.position(SIG[ver][s], rule, up)
            y = M.monthly_ret(D, pos, 'c') - c
            for nm, ix in (('1968-80', pre), ('1980-2016', sc_idx), ('1968-2016', sec_idx)):
                a_, t_, _ = M.ols_alpha(y[ix].values, regressors(rule, ix))
                o[f'alpha {ver} {nm}'] = a_ * 1200; o[f't {ver} {nm}'] = t_
        rows.append(o)
SEC = pd.DataFrame(rows)
SEC.to_csv(f'{OUT}/secondary.csv', index=False)
say(md(SEC[['signal', 'rule', 'alpha P 1968-80', 't P 1968-80', 't V 1968-80', 't P 1980-2016', 't P 1968-2016', 't V 1968-2016']]))
for rule in ('SC', 'SC+T'):
    x = SEC[SEC.rule == rule]
    say(f'\n{rule}: rules with positive alpha in 1968-80 on proper-delay data: {(x["alpha P 1968-80"] > 0).sum()} of {len(x)}; average t in 1968-80: '
        f'{x["t P 1968-80"].mean():.2f} (vintage {x["t V 1968-80"].mean():.2f}); average t in 1980-2016: {x["t P 1980-2016"].mean():.2f}')
say(f'\nfor comparison TREND10 stocks-or-cash against HOLD: ' + ', '.join(
    f'{nm}: alpha {a_ * 1200:.2f}% a year, t {t_:.2f}' for nm, (a_, t_, _) in
    ((nm, M.ols_alpha((M.monthly_ret(D, up.fillna(1.0), "c") - c)[ix].values, hx[ix].values)) for nm, ix in (('1968-80', pre), ('1980-2016', sc_idx), ('1968-2016', sec_idx)))))

# ------------------------------------------------------------------ attacks on the best results (PLAN A9)
say('\n## Attacks on the best results\n')
targets = [(r_.signal, r_.rule) for r_ in SB_.itertuples() if r_.verdict != 'fail']
for s_ in ('ALL>=3', 'ALL>=4', 'UNRATE_MA'):
    for rule in M.RULES:
        if (s_, rule) not in targets:
            targets.append((s_, rule))
EPIS = {'1981-82': ('1981-01', '1982-12'), '1987 (Sep-Nov)': ('1987-09', '1987-11'), '2000-02': ('2000-01', '2002-12'), '2008-09': ('2008-01', '2009-12')}
rows = []
for s_, rule in targets:
    idx = IDX[rule]
    o = dict(signal=s_, rule=rule, verdict=SB_[(SB_.signal == s_) & (SB_.rule == rule)].verdict.iloc[0])
    for ver in ('P', 'V'):
        pos = M.position(SIG[ver][s_], rule, up)
        y = M.monthly_ret(D, pos, M.ALT[rule]) - c
        a_, t_, _ = M.ols_alpha(y[idx].values, regressors(rule, idx))
        o[f't {ver} all'] = t_
        for nm, (e0, e1) in list(EPIS.items()) + [('2000-02 and 2008-09', (None, None))]:
            if e1 is None:
                keep = idx[~(((idx >= '2000-01') & (idx <= '2002-12')) | ((idx >= '2008-01') & (idx <= '2009-12')))]
            else:
                keep = idx[~((idx >= e0) & (idx <= e1))]
            a_, t_, _ = M.ols_alpha(y[keep].values, regressors(rule, keep))
            o[f't {ver} w/o {nm}'] = t_
    rows.append(o)
AT = pd.DataFrame(rows)
AT.to_csv(f'{OUT}/attack_episodes.csv', index=False)
say('full-sample t of the alpha with the holding months of one episode removed (SB samples start in 1986, so "w/o 1981-82" changes nothing there). '
    'P = proper-delay data, V = first-release data\n')
say(md(AT))

say('\nleave one signal out of the count (t of the alpha, full sample; "none" = all 13 in)\n')
rows = []
for k in (3, 4):
    for rule in ('SC', 'SC+T', 'SB'):
        idx = IDX[rule]
        for drop in ['none'] + M.MAIN:
            o = dict(rule=f'ALL>={k} {rule}', left_out=drop)
            for ver in ('P', 'V'):
                cols = [x for x in M.MAIN if x != drop]
                W = (SIG[ver][cols].fillna(0).sum(axis=1) >= k).astype(float)
                pk = alpha_pack(M.position(W, rule, up), rule, idx)
                o[f't_disc {ver}'] = pk['disc'][1]; o[f't_conf {ver}'] = pk['conf'][1]; o[f't_full {ver}'] = pk['full'][1]
            rows.append(o)
LO = pd.DataFrame(rows)
LO.to_csv(f'{OUT}/attack_leave_one_out.csv', index=False)
x = LO[LO.left_out != 'none'].groupby('rule').agg(**{'lowest t P': ('t_full P', 'min'), 'highest t P': ('t_full P', 'max'), 'lowest t V': ('t_full V', 'min'),
                                                    'highest t V': ('t_full V', 'max'),
                                                    'variants positive in both halves (V), of 13': ('t_disc V', lambda z: 0)}).reset_index()
for i, r_ in x.iterrows():
    z = LO[(LO.rule == r_['rule']) & (LO.left_out != 'none')]
    x.loc[i, 'variants positive in both halves (V), of 13'] = int(((z['t_disc V'] > 0) & (z['t_conf V'] > 0)).sum())
    w = z.loc[z['t_full V'].idxmin()]
    x.loc[i, 'weakest without'] = w['left_out']
base = LO[LO.left_out == 'none'][['rule', 't_full P', 't_full V']].rename(columns={'t_full P': 'all 13 in: t P', 't_full V': 'all 13 in: t V'})
say(md(base.merge(x, on='rule')))

# what the best count rule actually does, year by year
say('\nALL>=3 stocks-or-cash, first-release data: what it does by calendar block (holding months)\n')
rows = []
W3 = SIG['V']['ALL>=3']; pos3 = M.position(W3, 'SC', up)
y3 = M.monthly_ret(D, pos3, 'c'); yt = M.monthly_ret(D, up.fillna(1.0), 'c')
for a0, a1 in (('1980-10', '1984-12'), ('1985-01', '1989-12'), ('1990-01', '1994-12'), ('1995-01', '1999-12'), ('2000-01', '2004-12'),
               ('2005-01', '2009-12'), ('2010-01', '2016-11')):
    ix = sc_idx[(sc_idx >= a0) & (sc_idx <= a1)]
    f_ = lambda r: ((1 + r[ix]).prod() ** (12 / len(ix)) - 1) * 100
    rows.append(dict(block=f'{a0}..{a1}', hold=f_(D.mret.s), tbills=f_(c), rule=f_(y3), trend10=f_(yt), rule_in_stocks_pct=pos3[ix].mean() * 100,
                     avg_warnings=SIG['V']['ALL#'][ix].mean()))
say(md(pd.DataFrame(rows)))
pd.DataFrame(rows).to_csv(f'{OUT}/attack_blocks.csv', index=False)

# ------------------------------------------------------------------ the three rules named in advance for the locked years (PLAN section 11)
say('\n## The three rules named in the plan for the locked years, in detail\n')
rows = []
FROZEN = [('TREND10', None, 'SC'), ('UNRATE_MA', 'UNRATE_MA', 'SC+T'), ('ALL>=4', 'ALL>=4', 'SC+T')]
for nm, sig_, rule in FROZEN:
    for ver in (('P',) if sig_ is None else ('P', 'V')):
        pos = up.fillna(1.0) if sig_ is None else M.position(SIG[ver][sig_], rule, up)
        for label, pp, cost in (('as planned', pos, M.COST), ('double cost', pos, 2 * M.COST), ('one bar late', pos.shift(1).fillna(1.0), M.COST)):
            dp_ = daily_pack(pp, rule, sc_idx, cost)
            y = M.monthly_ret(D, pp, 'c', cost) - c
            for per, ix in periods(sc_idx):
                ah, th_, _ = M.ols_alpha(y[ix].values, hx[ix].values)
                if sig_ is None:
                    at_, tt_ = np.nan, np.nan
                else:
                    at_, tt_, _ = M.ols_alpha(y[ix].values, regressors('SC+T', ix, cost))
                st = dp_[per]
                rows.append(dict(rule=nm if sig_ is None else f'{nm} {rule}', data=ver, variant=label, period=per, cagr=st['cagr'], vol=st['vol'], sharpe=st['sharpe'],
                                 maxdd=st['maxdd'], in_stocks=st['in_stocks'], switches_yr=st['switches_yr'], alpha_vs_hold=ah * 1200, t_vs_hold=th_,
                                 alpha_vs_hold_and_trend=at_ * 1200 if at_ == at_ else np.nan, t_vs_hold_and_trend=tt_))
FZ = pd.DataFrame(rows)
FZ.to_csv(f'{OUT}/frozen_detail.csv', index=False)
say(md(FZ[FZ.variant == 'as planned'].drop(columns=['variant'])))
say('\nfull period, double cost and one bar late:\n')
say(md(FZ[(FZ.variant != 'as planned') & (FZ.period == 'full')].drop(columns=['period'])))

# ------------------------------------------------------------------ peek test
say('\n## Peek test (signal rebuilt on data cut at 8 dates must equal the full build)\n')
cuts = [sec_idx[int(len(sec_idx) * (0.30 + 0.65 * i / 8))] for i in range(8)]
upf = up
for mode in ('P', 'V', 'L0'):
    full = M.build_signals(D, mode, neighbours=(mode == 'P'))
    bad = 0; chk = 0
    for cm in cuts:
        Dc = D.cut(cm)
        part = M.build_signals(Dc, mode, neighbours=(mode == 'P'))
        win = D.months[(D.months >= cm - 36) & (D.months <= cm)]
        a = full.reindex(win)[[x for x in full.columns if not x.endswith('#')]]
        b = part.reindex(win)[a.columns]
        neq = ~((a == b) | (a.isna() & b.isna()))
        bad += int(neq.values.sum()); chk += a.size
        if mode == 'P':
            ua = upf.reindex(win); ub = M.trend_up(Dc, 10).reindex(win)
            bad += int((~((ua == ub) | (ua.isna() & ub.isna()))).sum()); chk += len(win)
    note = {'P': 'proper delay, all 13 signals, their neighbours, the counts and the price trend',
            'V': 'vintage version', 'L0': 'no-delay version: this one cheats on purpose and MUST show mismatches (proof the test can catch a peek)'}[mode]
    say(f'- {note}: checked {chk}, mismatches {bad}')
say(f'cut months: {", ".join(str(x) for x in cuts)}')

# ------------------------------------------------------------------ count of tests
n_main = len(SB_)
n_nbt = n_nb
say(f'\n## Count of tests\n\n{n_main} pre-declared rules + {n_nbt} neighbour rules = {n_main + n_nbt} rule settings on proper-delay data; the {n_main} main rules '
    f'were also run on 3 other data versions (no delay, one more month, vintage), at double cost and one bar late; {len(SEC)} secondary-sample rows; '
    f'3 benchmark trend lengths; attack diagnostics: {len(AT)} rules x 5 episode removals x 2 data versions and {len(LO)} leave-one-out counts. Bar used: |t| 3.5.')

# ------------------------------------------------------------------ compact scoreboard for RESULTS.md and the pull request
NAME = {'SC': 'stocks or cash', 'SC+T': 'cash only if price trend is also down', 'SB': 'stocks or bonds', 'SB+T': 'bonds only if price trend is also down'}
HOLDC = {r_: B[(B.rule == 'HOLD VFINX') & (B.period == 'full') & (B['sample'] == f'{IDX[r_][0]}..{IDX[r_][-1]}')].cagr.iloc[0] for r_ in M.RULES}
lines = ['| Idea | Rule | Discovery t | Confirmation t | Full t, revised data | Full t, first-release data | Luck: share of slid runs as good (first-release) | % a year at double cost (holding) | Result |',
         '|---|---|---|---|---|---|---|---|---|']
for r_ in SB_.itertuples():
    res = {'PASS': 'PASS', 'watch': 'watch, not proven', 'fail': 'fail'}[r_.verdict]
    lines.append(f'| {r_.signal} | {NAME[r_.rule]} | {r_.t_disc:.1f} | {r_.t_conf:.1f} | {r_.t_full:.1f} | {r_.V_t_full:.1f} | {r_.luck_V:.2f} | '
                 f'{r_.cagr_2xcost:.1f} ({HOLDC[r_.rule]:.1f}) | {res} |')
open(f'{OUT}/scoreboard.md', 'w').write('\n'.join(lines) + '\n')
say(f'\nrun time {time.time() - T0:.0f}s')
open(f'{OUT}/report.md', 'w').write('\n'.join(rep) + '\n')
