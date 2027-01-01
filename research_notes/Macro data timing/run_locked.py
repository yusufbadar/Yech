#!/usr/bin/env python3
"""Scores the three rules named in PLAN.md section 11 (and HOLD) on a date range. Nothing is fitted here.

    python3 run_locked.py FROM TO DATA_DIR [--all]        dates as YYYYMMDD

Days scored: FROM..TO. Earlier data is warm-up only. --all also lists every one of the 104 pre-declared rules.
Data versions: V = each month's numbers exactly as first published (what an investor saw), P = revised numbers with the
proper publication delay. V is the honest one.
"""
import sys
import numpy as np
import pandas as pd
import macro as M

FROM, TO, DDIR = sys.argv[1], sys.argv[2], sys.argv[3]
ALL = '--all' in sys.argv
D = M.Data(DDIR)
f, t = pd.Timestamp(FROM), pd.Timestamp(TO)
up = M.trend_up(D, 10)
SIG = {'V': M.build_signals(D, 'V', neighbours=False), 'P': M.build_signals(D, 'P', neighbours=False)}
c = D.mret.c
days = (D.cal >= f) & (D.cal <= t)
if days.sum() < 40:
    sys.exit(f'only {int(days.sum())} trading days between {FROM} and {TO} in {DDIR}')
# holding months that lie wholly inside the range (for the t-values; one number per month)
k = np.arange(len(D.months))
start = D.F.shift(-1)             # trade day of decision month m
end = D.F.shift(-2).fillna(D.cal[-1])
idx = D.months[((start >= f) & (end <= t) & D.mret.s.notna()).values]
print(f'data {DDIR}: prices to {D.cal[-1].date()}; scored days {D.cal[days][0].date()}..{D.cal[days][-1].date()} ({int(days.sum())}); '
      f'whole holding months {idx[0]}..{idx[-1]} ({len(idx)}); repaired fund days {D.repaired}')
print(f'first-release data from: {SIG["V"].attrs["vintage_from"]}\n')


def line(name, pos, rule='SC'):
    alt = M.ALT[rule]
    r = M.daily_ret(D, pos, alt).values[days]
    st = M.stats(r, D.ret.c.values[days])
    r2 = M.daily_ret(D, pos, alt, 2 * M.COST).values[days]
    y = (M.monthly_ret(D, pos, alt) - c)[idx].values
    h = (D.mret.s - c)[idx].values
    tr = (M.monthly_ret(D, up.fillna(1.0), alt) - c)[idx].values
    o = dict(rule=name, cagr=st['cagr'], vol=st['vol'], sharpe=st['sharpe'], maxdd=st['maxdd'],
             cagr_2xcost=(np.prod(1 + r2) ** (252 / len(r2)) - 1) * 100, in_stocks=pos.reindex(idx).mean() * 100,
             switches=int((pos.reindex(idx).diff().abs() > 0).sum()))
    if name != 'HOLD VFINX' and len(idx) >= 24 and np.std(y - h) > 0:
        X = [h] + ([(D.mret.b - c)[idx].values] if alt == 'b' else [])
        a, tt, _ = M.ols_alpha(y, np.column_stack(X)); o['alpha_vs_hold'] = a * 1200; o['t_vs_hold'] = tt
        if not name.startswith('TREND10') and np.std(y - tr) > 0:
            a, tt, _ = M.ols_alpha(y, np.column_stack(X + [tr])); o['alpha_vs_hold_and_trend'] = a * 1200; o['t_vs_hold_and_trend'] = tt
    return o


rows = [line('HOLD VFINX', pd.Series(1.0, index=D.months)), line('TREND10 (benchmark rule)', up.fillna(1.0))]
for ver in ('V', 'P'):
    rows.append(line(f'UNRATE_MA SC+T [{ver}]', M.position(SIG[ver]['UNRATE_MA'], 'SC+T', up), 'SC+T'))
    rows.append(line(f'ALL>=4 SC+T [{ver}]', M.position(SIG[ver]['ALL>=4'], 'SC+T', up), 'SC+T'))
pd.set_option('display.width', 250); pd.set_option('display.max_columns', 30)
print(pd.DataFrame(rows).round(2).to_string(index=False))
print('\ncagr = % a year after 0.03% a side; maxdd = worst drop %; in_stocks = % of months; alpha in % a year with its t-value: against holding,\n'
      'and against holding plus TREND10 ("does the macro part add anything to the price trend?"). None of these rules passed on 1980-2016.')
last = D.months[-1]
print(f'\nstate at the last decision day in the data ({D.D[last].date()}): price trend {"UP" if up[last] == 1 else "DOWN"}; '
      f'unemployment above its 12-month average: {"yes" if SIG["V"]["UNRATE_MA"][last] == 1 else "no"}; '
      f'warnings on: {int(SIG["V"]["ALL#"][last])} of 13 ({", ".join(s for s in M.MAIN if SIG["V"][s][last] == 1) or "none"})')
if ALL:
    rows = []
    for rule in M.RULES:
        if rule.startswith('SB') and D.mret.b[idx].isna().any():
            continue
        for s in M.MAIN + M.COMBOS:
            o = line(f'{s} {rule}', M.position(SIG['V'][s], rule, up), rule)
            rows.append(o)
    print('\nall pre-declared rules, first-release data:\n')
    print(pd.DataFrame(rows).round(2).to_string(index=False))
