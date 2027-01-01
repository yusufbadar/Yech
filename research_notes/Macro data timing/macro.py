"""Library for the macro timing study: data loading, signals in four information versions, engine, statistics.

Time convention (the whole study hangs on it):
  decision month m   = information available on the last trading day of calendar month m
  the trade          = at the first close of month m+1
  holding month of m = from the first close of month m+1 to the first close of month m+2
A position series is indexed by decision month. Nothing indexed m may use anything published after the last trading day of m.
"""
import os, re, json
import numpy as np
import pandas as pd

COST = 0.0003  # per side, funds (rulebook)

# ------------------------------------------------------------------ loading

def _price(ddir, sym):
    f = f'{ddir}/prices/{re.sub(r"[^\w-]", "_", sym)}.json'
    b = json.load(open(f))['b']
    df = pd.DataFrame(b, columns=['ymd', 'o', 'h', 'l', 'c', 'adj', 'v'])
    df.index = pd.to_datetime(df.ymd.astype(str), format='%Y%m%d')
    return df[~df.index.duplicated()]


def _fred(ddir, sid):
    f = f'{ddir}/fred/{sid}.csv'
    if not os.path.exists(f):
        return None
    s = pd.read_csv(f, parse_dates=['date']).set_index('date')['value'].astype(float)
    return s


def _alfred(ddir, sid):
    f = f'{ddir}/alfred/{sid}.csv'
    if not os.path.exists(f):
        return None
    df = pd.read_csv(f, parse_dates=['obs_date', 'published']).sort_values(['obs_date', 'published'])
    return df.reset_index(drop=True)


class Data:
    """Everything on disk, plus the market calendar and the month bookkeeping."""

    MONTHLY = ['GS10', 'TB3MS', 'BAA', 'AAA', 'UNRATE', 'INDPRO', 'HOUST', 'RSAFS', 'RETAIL', 'CPIAUCSL', 'M2SL', 'USREC']
    WEEKLY = ['ICSA', 'NFCI', 'ANFCI']
    VINT = ['UNRATE', 'INDPRO', 'HOUST', 'RETAIL', 'RSAFS', 'CPIAUCSL', 'M2SL', 'ICSA', 'NFCI']

    def __init__(self, ddir, cal_from='1960-01-04', repair=True):
        self.ddir = ddir
        g = _price(ddir, '^GSPC')
        cal = g.index[g.index >= cal_from]
        self.cal = cal
        d = pd.DataFrame(index=cal)
        d['gspc'] = g.c.reindex(cal)
        for nm, sym in [('vfinx', 'VFINX'), ('vustx', 'VUSTX'), ('vfitx', 'VFITX'), ('spy', 'SPY')]:
            p = _price(ddir, sym).adj
            first = p.index[0]
            d[nm] = p.reindex(cal).ffill().where(cal >= first)
        d['irx'] = _price(ddir, '^IRX').c.reindex(cal).ffill()
        dx = _price(ddir, 'DX-Y.NYB').c
        d['dxy'] = dx.reindex(cal).ffill().where(cal >= dx.index[0])
        self.px = d
        self.fund_start = _price(ddir, 'VFINX').index[0]
        r = pd.DataFrame(index=cal)
        r['px'] = d.gspc.pct_change()                      # S&P 500 price only (no dividends)
        r['s'] = d.vfinx.pct_change().fillna(r['px'])      # VFINX with dividends; index price before the fund exists
        r['b'] = d.vustx.pct_change()
        r['b2'] = d.vfitx.pct_change()
        r['spy'] = d.spy.pct_change()
        r['c'] = (d.irx.clip(lower=0) / 100 / 252).fillna(0.0)
        r['s_raw'] = r['s']
        self.repaired = {'VFINX': [], 'bonds': []}
        if repair:
            # PLAN A2: year-end payouts Yahoo's adjustment does not know (fund falls > 1 point against the index, not undone next to it)
            g = d.vfinx.pct_change() - r['px']
            bad = (g < -0.01) & ((g + g.shift(-1).fillna(0)) < -0.01) & ((g + g.shift(1).fillna(0)) < -0.01)
            r.loc[bad, 's'] = r.loc[bad, 'px']
            self.repaired['VFINX'] = [str(x.date()) for x in r.index[bad]]
            # PLAN A3: the same in the two Treasury funds, judged against each other
            e = r['b2'] - 0.45 * r['b']
            bad = (e.abs() > 0.02) & ((e + e.shift(-1).fillna(0)).abs() > 0.02) & ((e + e.shift(1).fillna(0)).abs() > 0.02)
            for day in r.index[bad]:
                if abs(r.at[day, 'b']) > 0.02:
                    r.at[day, 'b'] = r.at[day, 'b2'] / 0.45
                else:
                    r.at[day, 'b2'] = r.at[day, 'b'] * 0.45
                self.repaired['bonds'].append(str(day.date()))
        self.ret = r
        self.fred = {s: _fred(ddir, s) for s in self.MONTHLY + self.WEEKLY}
        self.alf = {s: _alfred(ddir, s) for s in self.VINT}
        self._months()

    def _months(self):
        cal = self.cal
        per = cal.to_period('M')
        self.months = per.unique()
        k = pd.Series(np.arange(len(self.months)), index=self.months)
        mi = k.reindex(per).values                     # month number of every trading day
        self.mi = mi
        first = np.r_[True, mi[1:] != mi[:-1]]
        last = np.r_[mi[1:] != mi[:-1], True]
        self.F = pd.Series(cal[first], index=self.months)   # first trading day of each month
        self.D = pd.Series(cal[last], index=self.months)    # last trading day = decision day
        self.hid = np.where(first, mi - 2, mi - 1)          # decision month whose position is held over each day's return
        self.trade_idx = np.flatnonzero(first)              # row of F[m]; the trade of decision month m is at F[m+1]
        h = pd.Series(self.hid, index=cal)
        ok = h >= 0
        mret = {}
        for c in ['s', 's_raw', 'px', 'b', 'b2', 'c']:
            x = (1 + self.ret[c]).where(ok)
            g = x.groupby(h).prod(min_count=1) - 1
            if c in ('b', 'b2'):   # a holding month counts only if the fund existed for all of it
                nn = self.ret[c].notna().groupby(h).min()
                g = g.where(nn.astype(bool))
            g = g[g.index >= 0]
            mret[c] = pd.Series(g.values, index=self.months[g.index.astype(int)]).reindex(self.months)
        self.mret = pd.DataFrame(mret)                      # holding-month returns, indexed by decision month
        # month-end total-return index for the price trend (dividends included from 1980)
        self.tri = (1 + self.ret['s'].fillna(0)).cumprod()
        self.tri_m = pd.Series(self.tri[self.D.values].values, index=self.months)
        self.gspc_m = pd.Series(self.px.gspc[self.D.values].values, index=self.months)

    # -------- truncated copy for the peek test: nothing published after decision day D[c] survives
    def cut(self, c):
        n = object.__new__(Data)
        n.ddir = self.ddir
        Dc = self.D[c]
        n.cal = self.cal[self.cal <= Dc]
        n.px = self.px.loc[:Dc]
        n.ret = self.ret.loc[:Dc]
        n.fund_start = self.fund_start
        n.repaired = self.repaired
        n.fred = {}
        for s, x in self.fred.items():
            if x is None:
                n.fred[s] = None
            elif s in self.WEEKLY:
                n.fred[s] = x[x.index <= Dc - pd.Timedelta(days=PUBLAG_DAYS)]
            elif s in MARKET_MONTHLY:
                n.fred[s] = x[x.index.to_period('M') <= c]
            else:
                n.fred[s] = x[x.index.to_period('M') <= c - 1]
        n.alf = {s: (None if a is None else a[a.published <= Dc]) for s, a in self.alf.items()}
        n._months()
        return n


MARKET_MONTHLY = ['GS10', 'TB3MS', 'BAA', 'AAA']   # monthly averages of market yields: known when the month ends, never revised
PUBLAG_DAYS = 5                                     # weekly numbers: published the Thursday (claims) / Wednesday (NFCI) after the week ends

# ------------------------------------------------------------------ signal definitions (PLAN.md section 3)
# name -> (family, main parameter, neighbour parameters). The first neighbour list entry order is the order of the plan.
SPEC = {
    'CURVE':       ('market',  0.0,  [0.5, 0.25, -0.25, 'any6']),
    'CREDIT':      ('market',  12,   [6, 9, 18, 24, 'baa10']),
    'DOLLAR':      ('market',  12,   [6, 9, 18, 24]),
    'FCI':         ('weekly',  0.0,  [-0.25, 0.25, 'anfci', 'ma52']),
    'CLAIMS':      ('weekly',  0.10, [0.0, 0.05, 0.15, 0.20]),
    'UNRATE_MA':   ('monthly', 12,   [6, 9, 18, 24]),
    'UNRATE_RISE': ('monthly', 0.5,  [0.3, 0.4, 0.6, 0.7]),
    'INDPRO':      ('monthly', 12,   [3, 6, 9, 18]),
    'HOUSING':     ('monthly', 0.10, [0.0, 0.05, 0.15, 0.20]),
    'RETAIL':      ('monthly', 0.0,  [-0.02, -0.01, 0.01, 0.02]),
    'MONEY':       ('monthly', 0.0,  [-0.02, -0.01, 0.01, 0.02]),
    'REALRATE':    ('mixed',   2.0,  [1.0, 1.5, 2.5, 3.0]),
    'INFLATION':   ('monthly', 1.0,  [0.0, 0.5, 1.5, 2.0]),
}
MAIN = list(SPEC)
ECON = MAIN[4:]
FIN = MAIN[:4]
COMBOS = [f'ALL>={k}' for k in range(2, 8)] + [f'ECON>={k}' for k in range(1, 5)] + [f'FIN>={k}' for k in range(1, 4)]
MODES = {'L0': 'no delay (cheat)', 'P': 'proper delay', 'LATE': 'one more month', 'V': 'as first published (vintage)'}


def mper(s):
    """monthly FRED series -> indexed by month period"""
    x = s.copy()
    x.index = x.index.to_period('M')
    return x


def bey(d):
    """3-month bill: discount yield (percent) -> bond-equivalent yield (percent)"""
    return 100 * 365 * (d / 100) / (360 - 91 * (d / 100))


def infl12(cpi):
    return 100 * (cpi / cpi.shift(12) - 1)


def retail_nominal(rsafs, retail):
    """RSAFS from 1992; before that the discontinued RETAIL series scaled to meet it in the first common month."""
    if rsafs is None or len(rsafs) == 0:
        return retail
    if retail is None or len(retail) == 0:
        return rsafs
    j = rsafs.index.intersection(retail.index)
    if len(j) == 0:
        return rsafs
    k = rsafs[j[0]] / retail[j[0]]
    return pd.concat([retail[retail.index < j[0]] * k, rsafs]).sort_index()


# each indicator takes the raw series (monthly, by period) and a parameter and returns a 0/1 series in DATA-month time
def ind_unrate_ma(u, n):   return (u > u.rolling(n).mean()).where(u.rolling(n).count() == n)
def ind_unrate_rise(u, th):
    u3 = u.rolling(3).mean(); low = u3.shift(1).rolling(12).min()
    return ((u3 - low) >= th - 1e-9).where(low.notna())
def ind_indpro(x, n):      return (x < x.shift(n)).where(x.shift(n).notna())
def ind_housing(h, th):
    h3 = h.rolling(3).mean(); g = h3 / h3.shift(12) - 1
    return (g < -th).where(g.notna())
def ind_yoy_below(x, th):
    g = x / x.shift(12) - 1
    return (g < th).where(g.notna())
def ind_inflation(cpi, th):
    i = infl12(cpi); a = i - i.shift(12)
    return (a > th).where(a.notna())
def ind_above_ma(x, n):    return (x > x.rolling(n).mean()).where(x.rolling(n).count() == n)


def weekly_asof(x, days, lag_days):
    """for each decision day: position of the last weekly observation whose week ended at least lag_days earlier"""
    return np.searchsorted(x.index.values, (pd.DatetimeIndex(days) - pd.Timedelta(days=lag_days)).values, side='right') - 1


def asof(alf, day):
    """the series exactly as it had been published by `day` (latest published value of every observation)"""
    sub = alf[alf.published <= day]
    if len(sub) == 0:
        return None
    sub = sub[~sub.obs_date.duplicated(keep='last')]
    return pd.Series(sub.value.values, index=sub.obs_date.values)


def build_signals(D, mode='P', neighbours=True):
    """-> DataFrame indexed by decision month; columns = main signals (name), neighbours (name|param), combos.
    1 = warning, 0 = no warning, NaN = series not available yet (treated as no warning by the rules)."""
    M = D.months
    out = {}
    lag = {'L0': 0, 'P': 1, 'LATE': 2, 'V': 1}[mode]          # months of delay for released monthly statistics
    mlag = {'L0': 0, 'P': 0, 'LATE': 1, 'V': 0}[mode]         # market-priced series
    f = {k: (mper(v) if (v is not None and k in D.MONTHLY) else v) for k, v in D.fred.items()}

    def put(name, par, main, ser, shift):
        s = ser.reindex(M).shift(shift) if shift else ser.reindex(M)
        out[name if par == main else f'{name}|{par}'] = s.astype(float)

    def pars(name):
        fam, main, nb = SPEC[name]
        return main, ([main] + nb if neighbours else [main])

    # 1 CURVE
    spread = f['GS10'] - bey(f['TB3MS'])
    main, ps = pars('CURVE')
    for p in ps:
        if p == 'any6':
            x = (spread < 0).astype(float).rolling(6).max().where(spread.rolling(6).count() == 6)
        else:
            x = (spread < p).where(spread.notna())
        put('CURVE', p, main, x, mlag)
    # 2 CREDIT
    cs = f['BAA'] - f['AAA']
    main, ps = pars('CREDIT')
    for p in ps:
        x = ind_above_ma(f['BAA'] - f['GS10'], 12) if p == 'baa10' else ind_above_ma(cs, p)
        put('CREDIT', p, main, x, mlag)
    # 3 DOLLAR (month-end close of the dollar index)
    dm = pd.Series(D.px.dxy[D.D.values].values, index=M)
    main, ps = pars('DOLLAR')
    for p in ps:
        put('DOLLAR', p, main, ind_above_ma(dm, p), mlag)
    # weekly series: which decision day's information is used
    wk_days = D.D.values
    wk_lag = 0 if mode == 'L0' else PUBLAG_DAYS
    wk_shift = 1 if mode == 'LATE' else 0
    # 4 FCI
    main, ps = pars('FCI')
    nf, an = f.get('NFCI'), f.get('ANFCI')
    for p in ps:
        src = an if p == 'anfci' else nf
        if src is None or len(src) == 0:
            continue
        if p == 'ma52':
            w = (src > src.rolling(52).mean()).where(src.rolling(52).count() == 52)
        elif p == 'anfci':
            w = (src > 0).astype(float)
        else:
            w = (src > p).astype(float)
        i = weekly_asof(src, wk_days, wk_lag)
        x = pd.Series(np.where(i >= 0, w.values[np.clip(i, 0, None)], np.nan), index=M)
        put('FCI', p, main, x, wk_shift)
    # 5 CLAIMS
    main, ps = pars('CLAIMS')
    ic = f.get('ICSA')
    a4 = ic.rolling(4).mean(); g = a4 / a4.shift(52) - 1
    i = weekly_asof(ic, wk_days, wk_lag)
    gm = pd.Series(np.where(i >= 0, g.values[np.clip(i, 0, None)], np.nan), index=M)
    for p in ps:
        put('CLAIMS', p, main, (gm >= p - 1e-12).where(gm.notna()), wk_shift)
    # 6-11, 13: released monthly statistics
    cpi = f['CPIAUCSL']
    rn = retail_nominal(f.get('RSAFS'), f.get('RETAIL'))
    table = [('UNRATE_MA', lambda p: ind_unrate_ma(f['UNRATE'], p)),
             ('UNRATE_RISE', lambda p: ind_unrate_rise(f['UNRATE'], p)),
             ('INDPRO', lambda p: ind_indpro(f['INDPRO'], p)),
             ('HOUSING', lambda p: ind_housing(f['HOUST'], p)),
             ('RETAIL', lambda p: ind_yoy_below((rn / cpi).dropna(), p)),
             ('MONEY', lambda p: ind_yoy_below((f['M2SL'] / cpi).dropna(), p)),
             ('INFLATION', lambda p: ind_inflation(cpi, p))]
    for name, fn in table:
        main, ps = pars(name)
        for p in ps:
            put(name, p, main, fn(p), lag)
    # 12 REALRATE: bill of the decision month (market) minus the latest CPI inflation the investor can know
    main, ps = pars('REALRATE')
    rr = f['TB3MS'].reindex(M).shift(mlag) - infl12(cpi).reindex(M).shift(lag)
    for p in ps:
        put('REALRATE', p, main, (rr > p).where(rr.notna()), 0)
    S = pd.DataFrame(out, index=M)
    cover = {}
    if mode == 'V':
        S, cover = _vintage_overlay(D, S)
    add_combos(S)
    S.attrs['vintage_from'] = cover
    return S


def add_combos(S):
    m = S[MAIN].fillna(0)
    for nm, cols in (('ALL', MAIN), ('ECON', ECON), ('FIN', FIN)):
        cnt = m[cols].sum(axis=1)
        S[f'{nm}#'] = cnt
        for c in COMBOS:
            if c.startswith(nm + '>='):
                S[c] = (cnt >= int(c.split('>=')[1])).astype(float)
    return S


def _vintage_overlay(D, S):
    """Replace the main signals of revised, late-published series by what the vintage of each decision day says.
    Months before a series has vintages keep the proper-delay value. Returns the first vintage month per signal."""
    M = D.months
    f = D.fred
    tb3 = mper(f['TB3MS']).reindex(M)
    cover = {}
    vals = {k: np.full(len(M), np.nan) for k in ['UNRATE_MA', 'UNRATE_RISE', 'INDPRO', 'HOUSING', 'RETAIL', 'MONEY',
                                                'REALRATE', 'INFLATION', 'CLAIMS', 'FCI']}

    def monthly(sid, day, m, need):
        a = D.alf.get(sid)
        if a is None:
            return None
        x = asof(a, day)
        if x is None:
            return None
        x.index = pd.PeriodIndex(x.index, freq='M')
        if len(x) < need or x.index[-1] < m - 3:      # too short, or stale (discontinued series)
            return None
        return x.iloc[-80:]

    def last(ser):
        v = ser.iloc[-1]
        return np.nan if pd.isna(v) else float(v)

    for k, m in enumerate(M):
        day = D.D[m]
        if day < pd.Timestamp('1960-01-01'):
            continue
        u = monthly('UNRATE', day, m, 16)
        if u is not None:
            vals['UNRATE_MA'][k] = last(ind_unrate_ma(u, 12))
            vals['UNRATE_RISE'][k] = last(ind_unrate_rise(u, 0.5))
        ip = monthly('INDPRO', day, m, 13)
        if ip is not None:
            vals['INDPRO'][k] = last(ind_indpro(ip, 12))
        h = monthly('HOUST', day, m, 15)
        if h is not None:
            vals['HOUSING'][k] = last(ind_housing(h, 0.10))
        cpi = monthly('CPIAUCSL', day, m, 25)
        if cpi is not None:
            vals['INFLATION'][k] = last(ind_inflation(cpi, 1.0))
            i12 = infl12(cpi).iloc[-1]
            if not pd.isna(i12) and not pd.isna(tb3.iloc[k]):
                vals['REALRATE'][k] = float(tb3.iloc[k] - i12 > 2.0)
            m2 = monthly('M2SL', day, m, 13)
            if m2 is not None:
                x = (m2 / cpi).dropna()
                if len(x) >= 13:
                    vals['MONEY'][k] = last(ind_yoy_below(x, 0.0))
            rn = monthly('RSAFS', day, m, 13)
            if rn is None:
                rn = monthly('RETAIL', day, m, 13)
            if rn is not None:
                x = (rn / cpi).dropna()
                if len(x) >= 13:
                    vals['RETAIL'][k] = last(ind_yoy_below(x, 0.0))
        a = D.alf.get('ICSA')
        if a is not None:
            x = asof(a, day)
            if x is not None and len(x) >= 56 and x.index[-1] >= day - pd.Timedelta(days=21):
                v = x.values
                vals['CLAIMS'][k] = float(v[-4:].mean() / v[-56:-52].mean() - 1 >= 0.10 - 1e-12)
        a = D.alf.get('NFCI')
        if a is not None:
            x = asof(a, day)
            if x is not None and x.index[-1] >= day - pd.Timedelta(days=21):
                vals['FCI'][k] = float(x.values[-1] > 0)
    for name, v in vals.items():
        v = pd.Series(v, index=M)
        if v.notna().any():
            cover[name] = str(v.first_valid_index())
            S[name] = v.where(v.notna(), S[name])
    return S, cover


def trend_up(D, n=10):
    """price trend: month-end total-return close above the average of the last n month-end closes (current included)"""
    t = D.tri_m
    return (t > t.rolling(n).mean()).where(t.rolling(n).count() == n).astype(float)


# ------------------------------------------------------------------ rules -> positions (share in stocks, by decision month)

def position(W, rule, up):
    w = W.fillna(0)
    if rule in ('SC', 'SB'):
        return 1 - w
    if rule in ('SC+T', 'SB+T'):
        return 1 - w * (1 - up.reindex(w.index).fillna(1))
    raise ValueError(rule)


ALT = {'SC': 'c', 'SC+T': 'c', 'SB': 'b', 'SB+T': 'b'}
RULES = ['SC', 'SC+T', 'SB', 'SB+T']

# ------------------------------------------------------------------ engine

def monthly_ret(D, pos, alt='c', cost=COST, stock='s'):
    """rule return per holding month, by decision month (used for every t-value and for the luck check)"""
    sides = 1 if alt == 'c' else 2
    p = pos.reindex(D.months)
    return p * D.mret[stock] + (1 - p) * D.mret[alt] - cost * sides * (p - p.shift(1)).abs().fillna(0)


def daily_ret(D, pos, alt='c', cost=COST, stock='s'):
    """daily net return series of a rule (used for return per year, volatility, Sharpe, worst drop)"""
    p = pos.reindex(D.months).values.astype(float)
    hid = D.hid
    w = np.where(hid >= 0, p[np.clip(hid, 0, None)], np.nan)
    r = w * D.ret[stock].values + (1 - w) * D.ret[alt].values
    sides = 1 if alt == 'c' else 2
    dp = np.abs(np.diff(p, prepend=np.nan))
    ti = D.trade_idx                       # ti[k] = row of the first trading day of month k; trade of decision m is at ti[m+1]
    c = np.zeros(len(r))
    c[ti[1:]] = np.nan_to_num(dp[:-1]) * cost * sides
    return pd.Series(r - c, index=D.cal)


def day_mask(D, m0, m1):
    """trading days that belong to the holding months of decision months m0..m1"""
    k0 = D.months.get_loc(m0); k1 = D.months.get_loc(m1)
    return (D.hid >= k0) & (D.hid <= k1)


def stats(r, cash):
    """same definitions as yq.js stats(): r and cash are daily arrays over the scored days"""
    r = np.asarray(r, float); cash = np.asarray(cash, float)
    n = len(r)
    eq = np.cumprod(1 + r)
    pk = np.maximum.accumulate(np.maximum(eq, 1.0))
    e = r - cash
    sd = e.std()
    return dict(years=n / 252, cagr=(eq[-1] ** (252 / n) - 1) * 100, vol=sd * np.sqrt(252) * 100,
                sharpe=e.mean() / sd * np.sqrt(252) if sd > 0 else np.nan, maxdd=(eq / pk - 1).min() * 100)


def ols_alpha(y, X):
    """y on [1, X]: -> alpha, t(alpha), betas. Plain least squares, as yq.js alpha()."""
    y = np.asarray(y, float); X = np.asarray(X, float).reshape(len(y), -1)
    A = np.column_stack([np.ones(len(y)), X])
    XtXi = np.linalg.inv(A.T @ A)
    b = XtXi @ A.T @ y
    res = y - A @ b
    s2 = res @ res / (len(y) - A.shape[1])
    return b[0], b[0] / np.sqrt(s2 * XtXi[0, 0]), b[1:]


def welch(a, b):
    a = np.asarray(a, float); b = np.asarray(b, float)
    if len(a) < 3 or len(b) < 3:
        return np.nan, np.nan
    d = a.mean() - b.mean()
    return d, d / np.sqrt(a.var(ddof=1) / len(a) + b.var(ddof=1) / len(b))


def robust_t(y, X, j=1):
    """least squares with heteroskedasticity-robust (HC1) t of coefficient j"""
    y = np.asarray(y, float); A = np.column_stack([np.ones(len(y)), np.asarray(X, float).reshape(len(y), -1)])
    XtXi = np.linalg.inv(A.T @ A)
    b = XtXi @ A.T @ y
    u = y - A @ b
    V = XtXi @ (A.T * u ** 2) @ A @ XtXi * len(y) / (len(y) - A.shape[1])
    return b[j], b[j] / np.sqrt(V[j, j])


def halves(idx):
    n = len(idx) // 2
    return idx[:n], idx[n:]
