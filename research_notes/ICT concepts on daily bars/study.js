// node study.js : the whole pre-registered grid (PLAN.md). Writes results/grid.json, twins.json, luck.json, wash.json.
//   grid : every signal x hold x panel x timeframe, in both periods, with the one-bar-late and after-cost figures
//   twins: every signal against "plain twin fired, ICT signal did not"
//   luck : the same grid with every signal slid in time (5 slides)
//   wash : bullish sweeps on washout days
'use strict';
const fs = require('fs'), path = require('path'), X = require('./lib.js'), E = require('./engine.js');
const OUT = (process.env.ICT_OUT || path.join(__dirname, 'results')); fs.mkdirSync(OUT, { recursive: true });
const SHIFT = { D: [311, 733, 1217, 1999, 2741], W: [61, 147, 243, 400, 548] };
const grid = [], tw = [], luck = [], wash = [], meta = [];
const r3 = x => (x == null ? null : +x.toPrecision(4)), S = s => ({ n: s.n, m: r3(s.m), t: +s.t.toFixed(2) });

function washDates() {
  const cnt = new Map(), low = new Map();
  for (const s of 'XLF XLK XLE XLV XLI XLP XLY XLU XLB'.split(' ')) { const D = X.daily(s); if (!D) return new Set(); for (let i = 0; i < D.n; i++) { const rg = D.h[i] - D.l[i]; if (!(rg > 0)) continue; const d = D.d[i]; cnt.set(d, (cnt.get(d) || 0) + 1); if ((D.c[i] - D.l[i]) / rg < 0.2) low.set(d, (low.get(d) || 0) + 1); } }
  const w = new Set(); for (const [d, c] of cnt) if (c === 9 && (low.get(d) || 0) >= 7) w.add(d); return w;
}
const WASH = washDates(), WS = ['SW5', 'SW10', 'SW20', 'SW50', 'SWPV', 'SWEQ', 'SWPW', 'SW20>IFVG', 'SW20>DISP'];

const t00 = Date.now();
for (const tf of ['D', 'W']) for (const panel of Object.keys(X.PANELS)) {
  const Pn = E.build(panel, tf), cost = X.COST[panel] || null, names = X.grid(tf);
  let dbl = 0; for (const m of Pn.mk) dbl += m.both;
  meta.push({ tf, panel, markets: Pn.mk.length, missing: X.PANELS[panel].filter(s => !Pn.mk.find(m => m.sym === s)), split: Pn.split, days: Pn.G, daysA: Pn.perG.filter(p => p === 1).length, daysB: Pn.perG.filter(p => p === 2).length, doubleBreaks: dbl });
  for (const name of names) {
    const get = m => m.sig[name], R = E.rows(Pn, get), late = E.rows(Pn, get, { late: 1 }).out;
    R.out.forEach((r, h) => grid.push({ tf, panel, sig: name, k: r.k, A: S(r.A), B: S(r.B), A1: S(r.A1), B1: S(r.B1), ent: r.ent, pd: r.pd, lateA: S(late[h].A), lateB: S(late[h].B),
      netA: cost && r3(E.net(r, 1, cost)), netB: cost && r3(E.net(r, 2, cost)), net2A: cost && r3(E.net(r, 1, cost, 2)), net2B: cost && r3(E.net(r, 2, cost, 2)), ...E.pass(r) }));
    const base = name.slice(0, -2), sd = name.slice(-2);
    for (const t of X.twins(base)) {
      const tn = t + sd; if (!Pn.mk[0] || !Pn.mk[0].sig[tn]) continue;
      const only = E.rows(Pn, m => { const a = m.sig[name], b = m.sig[tn], r = new Uint8Array(a.length); for (let i = 0; i < r.length; i++) r[i] = b[i] && !a[i] ? 1 : 0; return r; }, { e1: false });
      const full = E.rows(Pn, m => m.sig[tn], { e1: false }).out;
      for (let h = 0; h < X.HZ.length; h++) { const a = E.versus(R.acc, only.acc, h, Pn.perG, 1), b = E.versus(R.acc, only.acc, h, Pn.perG, 2);
        tw.push({ tf, panel, sig: name, twin: tn, k: X.HZ[h], A: { n: a.n, m: r3(a.m), t: +a.t.toFixed(2), wm: r3(a.wm), wt: +a.wt.toFixed(2) }, B: { n: b.n, m: r3(b.m), t: +b.t.toFixed(2), wm: r3(b.wm), wt: +b.wt.toFixed(2) }, onlyA: S(only.out[h].A), onlyB: S(only.out[h].B), twinA: S(full[h].A), twinB: S(full[h].B) }); }
    }
    for (const SH of SHIFT[tf]) E.rows(Pn, get, { shift: SH }).out.forEach(r => luck.push({ tf, panel, sig: name, k: r.k, SH, tA: +r.A.t.toFixed(2), tB: +r.B.t.toFixed(2), ...E.pass(r) }));
  }
  if (tf === 'D' && (panel === 'stock' || panel === 'eqETF') && WASH.size) {
    const mkGet = f => m => { const r = new Uint8Array(m.B.n); for (let i = 0; i < r.length; i++) r[i] = f(m, i) ? 1 : 0; return r; };
    const all = E.rows(Pn, mkGet((m, i) => WASH.has(m.B.d[i])), { e1: false });
    for (const b of WS) {
      const nm = b + '.L', on = E.rows(Pn, mkGet((m, i) => m.sig[nm][i] && WASH.has(m.B.d[i])), { e1: false }), off = E.rows(Pn, mkGet((m, i) => m.sig[nm][i] && !WASH.has(m.B.d[i])), { e1: false }), rest = E.rows(Pn, mkGet((m, i) => !m.sig[nm][i] && WASH.has(m.B.d[i])), { e1: false });
      for (let h = 0; h < X.HZ.length; h++) { const f = v => ({ n: v.n, m: r3(v.m), t: +v.t.toFixed(2), wm: r3(v.wm), wt: +v.wt.toFixed(2) });
        wash.push({ panel, sig: nm, k: X.HZ[h], onA: S(on.out[h].A), onB: S(on.out[h].B), offA: S(off.out[h].A), offB: S(off.out[h].B), allA: S(all.out[h].A), allB: S(all.out[h].B),
          vsRestA: f(E.versus(on.acc, rest.acc, h, Pn.perG, 1)), vsRestB: f(E.versus(on.acc, rest.acc, h, Pn.perG, 2)), vsOffA: f(E.versus(on.acc, off.acc, h, Pn.perG, 1)), vsOffB: f(E.versus(on.acc, off.acc, h, Pn.perG, 2)) }); }
    }
  }
  console.log(`${tf} ${panel.padEnd(8)} markets ${Pn.mk.length} split ${Pn.split} days ${Pn.G}  (${((Date.now() - t00) / 1000).toFixed(0)}s)`);
}
const w = (f, o) => fs.writeFileSync(path.join(OUT, f), JSON.stringify(o));
w('grid.json', grid); w('twins.json', tw); w('luck.json', luck); w('wash.json', wash); w('meta.json', { meta, washDays: WASH.size, tests: grid.length });
const real = grid.filter(r => r.strict).length, soft = grid.filter(r => r.soft).length;
console.log(`tests ${grid.length}  strict ${real}  soft ${soft}  | luck strict ${SHIFT.D.map((s, i) => luck.filter(r => (r.SH === s || r.SH === SHIFT.W[i]) && r.strict).length).join(' ')}  luck soft ${SHIFT.D.map((s, i) => luck.filter(r => (r.SH === s || r.SH === SHIFT.W[i]) && r.soft).length).join(' ')}`);
