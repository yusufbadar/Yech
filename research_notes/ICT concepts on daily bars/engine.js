// Event-study engine. One number per day: the average excess return of every market of the panel that is in a position.
'use strict';
const X = require('./lib.js');
const { HZ } = X, NH = HZ.length, MAXA = 20;

// PLAN.md: future and forex start late, so their split is the midpoint between the panel's median first bar and 2016-12-31
function splitFor(panel) {
  if (panel !== 'future' && panel !== 'forex') return X.SPLIT;
  const f = X.PANELS[panel].map(s => X.Q.load(s)).filter(Boolean).map(D => D.d[0]).sort((a, b) => a - b), med = f[Math.floor(f.length / 2)];
  const yr = d => Math.floor(d / 10000) + ((Math.floor(d / 100) % 100 - 1) * 30.44 + d % 100) / 365.25;
  return Math.round((Math.max(yr(med), 1994) + 2017) / 2) * 10000 + 101;
}

// build(panel, tf, P, {from, to, split}): signals, returns in excess of each market's own normal, plain-state normals.
// Period 1 = from..split-1, period 2 = split..to. With split = null everything from..to is period 1 (used by run_locked).
function build(panel, tf, P = X.DEF, o = {}) {
  const from = o.from || X.START, to = o.to || 99999999, split = o.split === undefined ? splitFor(panel) : o.split;
  const mk = []; for (const s of (o.syms || X.PANELS[panel])) { const a = X.allSignals(s, tf, P); if (a) mk.push(a); }
  const keys = new Set(); for (const m of mk) for (let i = 0; i < m.B.n; i++) { const k = m.key[i]; if (k >= from && k <= to) keys.add(k); }
  const KEY = [...keys].sort((a, b) => a - b), G = KEY.length, idx = new Map(KEY.map((k, i) => [k, i])), perG = Uint8Array.from(KEY, k => (split && k >= split ? 2 : 1));
  for (const m of mk) {
    const n = m.B.n, B = m.B; m.g = new Int32Array(n).fill(-1); m.per = new Uint8Array(n); m.oc = new Float64Array(n).fill(NaN); m.cc = new Float64Array(n).fill(NaN); m.i0 = n;
    for (let i = 0; i < n; i++) { const g = idx.get(m.key[i]); if (g === undefined) continue; if (m.i0 === n) m.i0 = i; m.g[i] = g; m.per[i] = perG[g]; m.oc[i] = B.c[i] / B.o[i] - 1; if (i > 0) m.cc[i] = B.c[i] / B.c[i - 1] - 1; }
    // like with like: open-to-close days against the normal open-to-close day, close-to-close against close-to-close
    for (const p of [1, 2]) { let s = 0, k = 0, s2 = 0, k2 = 0; for (let i = 0; i < n; i++) if (m.per[i] === p) { if (m.oc[i] === m.oc[i]) { s += m.oc[i]; k++; } if (m.cc[i] === m.cc[i]) { s2 += m.cc[i]; k2++; } } const a = k ? s / k : 0, b = k2 ? s2 / k2 : 0; for (let i = 0; i < n; i++) if (m.per[i] === p) { m.oc[i] -= a; m.cc[i] -= b; } }
  }
  // normal excess return by plain state and age (the E1 benchmark)
  const mkN = () => ({ s: new Float64Array(X.NCELL * MAXA), c: new Float64Array(X.NCELL * MAXA), cs: new Float64Array(X.NCOARSE * MAXA), cc: new Float64Array(X.NCOARSE * MAXA) }), nrm = [null, mkN(), mkN()];
  for (const m of mk) { const n = m.B.n; for (let i = 0; i < n - 1; i++) { const co = m.coarse[i]; if (co < 0) continue; const cl = m.cell[i]; for (let a = 0; a < MAXA; a++) { const j = i + 1 + a; if (j >= n) break; const p = m.per[j]; if (!p) continue; const r = a ? m.cc[j] : m.oc[j]; if (r !== r) continue; const N = nrm[p]; N.cs[co * MAXA + a] += r; N.cc[co * MAXA + a]++; if (cl >= 0) { N.s[cl * MAXA + a] += r; N.c[cl * MAXA + a]++; } } } }
  const norm = (p, cl, co, a) => { const N = nrm[p]; if (cl >= 0 && N.c[cl * MAXA + a] >= 200) return N.s[cl * MAXA + a] / N.c[cl * MAXA + a]; return N.cc[co * MAXA + a] > 0 ? N.cs[co * MAXA + a] / N.cc[co * MAXA + a] : 0; };
  return { panel, tf, mk, KEY, G, perG, split, from, to, norm };
}

const newAcc = G => ({ sum: HZ.map(() => new Float64Array(G)), cnt: HZ.map(() => new Uint16Array(G)), s1: HZ.map(() => new Float64Array(G)), c1: HZ.map(() => new Uint16Array(G)), ent: HZ.map(() => [0, 0, 0]), pd: HZ.map(() => [0, 0, 0]) });
function shiftArr(sig, i0, SH) { const n = sig.length, L = n - i0, r = new Uint8Array(n); if (L <= 0) return r; for (let i = i0; i < n; i++) r[i] = sig[i0 + (((i - i0 - SH) % L) + L) % L]; return r; }

// accum(panel, get, {late, shift, e1}): get(market) returns that market's signal array (or null).
// A signal at bar i-1 is bought at the open of bar i. late = 1 buys one bar later. shift slides the signal in time (luck check).
function accum(Pn, get, o = {}) {
  const late = o.late || 0, SH = o.shift || 0, doE1 = o.e1 !== false && !late && !SH, acc = newAcc(Pn.G);
  for (const m of Pn.mk) {
    let sig = get(m); if (!sig) continue; if (SH) sig = shiftArr(sig, m.i0, SH);
    const n = m.B.n; let last = -1e9, gap = 1e9;
    for (let i = 1 + late; i < n; i++) {
      const p = m.per[i];
      if (sig[i - 1 - late]) { gap = i - last; last = i; if (p) for (let h = 0; h < NH; h++) if (gap > HZ[h]) acc.ent[h][p]++; }
      const age = i - last; if (age >= MAXA || !p) continue;
      const g = m.g[i], cc = m.cc[i], oc = m.oc[i];
      let nm = NaN; if (doE1) { const sb = last - 1, co = m.coarse[sb]; if (co >= 0) nm = Pn.norm(p, m.cell[sb], co, age); }
      for (let h = 0; h < NH; h++) if (age < HZ[h]) {
        // a signal that fires while the position is still open just extends it: that day is a close-to-close day
        const r = age || gap <= HZ[h] ? cc : oc; if (r !== r) continue;
        acc.sum[h][g] += r; acc.cnt[h][g]++; acc.pd[h][p]++; if (nm === nm) { acc.s1[h][g] += r - nm; acc.c1[h][g]++; }
      }
    }
  }
  return acc;
}
function st(sum, cnt, perG, p) { let s = 0, q = 0, n = 0; for (let g = 0; g < sum.length; g++) if (perG[g] === p && cnt[g]) { const m = sum[g] / cnt[g]; s += m; q += m * m; n++; } const m = n ? s / n : 0, sd = n ? Math.sqrt(Math.max(0, q / n - m * m)) : 0; return { n, m, t: n > 20 && sd > 0 ? m / sd * Math.sqrt(n) : 0 }; }
// ICT positions against twin-only positions: paired on days that have both, and unpaired (Welch) over all days
function versus(a, b, h, perG, p) {
  let s = 0, q = 0, n = 0, sa = 0, qa = 0, na = 0, sb = 0, qb = 0, nb = 0;
  for (let g = 0; g < perG.length; g++) { if (perG[g] !== p) continue; const ca = a.cnt[h][g], cb = b.cnt[h][g]; let ma, mb; if (ca) { ma = a.sum[h][g] / ca; sa += ma; qa += ma * ma; na++; } if (cb) { mb = b.sum[h][g] / cb; sb += mb; qb += mb * mb; nb++; } if (ca && cb) { const d = ma - mb; s += d; q += d * d; n++; } }
  const m = n ? s / n : 0, sd = n ? Math.sqrt(Math.max(0, q / n - m * m)) : 0, A = na ? sa / na : 0, Bm = nb ? sb / nb : 0, va = na ? qa / na - A * A : 0, vb = nb ? qb / nb - Bm * Bm : 0, se = Math.sqrt((na ? va / na : 0) + (nb ? vb / nb : 0));
  return { n, m, t: n > 20 && sd > 0 ? m / sd * Math.sqrt(n) : 0, wm: A - Bm, wt: na > 20 && nb > 20 && se > 0 ? (A - Bm) / se : 0 };
}
// one row per hold for a signal
function rows(Pn, get, o = {}) {
  const acc = accum(Pn, get, o), out = [];
  for (let h = 0; h < NH; h++) {
    const r = { k: HZ[h], A: st(acc.sum[h], acc.cnt[h], Pn.perG, 1), B: st(acc.sum[h], acc.cnt[h], Pn.perG, 2), A1: st(acc.s1[h], acc.c1[h], Pn.perG, 1), B1: st(acc.s1[h], acc.c1[h], Pn.perG, 2), ent: acc.ent[h].slice(1), pd: acc.pd[h].slice(1) };
    out.push(r);
  }
  return { acc, out };
}
// net excess per trade after two sides of cost, in basis points (average excess per position day x days per trade)
function net(r, per, cost, mult = 1) { const p = per === 1 ? r.A : r.B, e = r.ent[per - 1], d = r.pd[per - 1]; if (!e) return null; return (p.m * d / e - 2 * cost * mult) * 1e4; }
const pass = r => ({ strict: Math.abs(r.A.t) >= 4 && r.A.n >= 100 && Math.sign(r.B.t) === Math.sign(r.A.t) && Math.abs(r.B.t) >= 2.5 && r.B.n >= 60, soft: Math.abs(r.A.t) >= 3 && r.A.n >= 100 && Math.sign(r.B.t) === Math.sign(r.A.t) && Math.abs(r.B.t) >= 2 && r.B.n >= 60 });

module.exports = { build, accum, rows, st, versus, net, pass, splitFor, shiftArr, newAcc, MAXA };
