'use strict';
// node neighbours.js : settings next to every rule that reached SOFT or better in results/base.json
// (if none did: next to the 3 nearest misses, ranked by (t discovery + t confirmation)/sqrt(2) with the same sign in both).
const fs = require('fs'), path = require('path'), L = require('./lib.js');
const base = JSON.parse(fs.readFileSync(path.join(L.OUT, 'base.json')));
const stem = id => id.replace(/@.*$/, '').replace(/_\d+$/, '');
const z = r => (r.adds[0].t + r.adds[1].t) / Math.SQRT2;
let cand = base.rows.filter(r => r.grade === 'SOFT' || r.grade === 'PASS12'), why = 'reached SOFT or better';
if (!cand.length) { why = 'nothing reached SOFT: the 3 nearest misses'; cand = base.rows.filter(r => r.grade === 'FAIL' && Math.sign(r.adds[0].t) === Math.sign(r.adds[1].t)).sort((a, b) => Math.abs(z(b)) - Math.abs(z(a))).slice(0, 3); }
const LAD = [5, 10, 15, 20, 30, 50, 75], step = n => { const i = LAD.indexOf(n); return i < 0 ? (n === 14 ? [10, 20] : n === 250 ? [200, 300] : n === 60 ? [40, 90] : []) : [LAD[i - 1], LAD[i + 1]].filter(x => x); };
// neighbour settings of one rule id -> [family, default params, [variant params...]]
function variants(id) {
  let m;
  if ((m = id.match(/^A_(hi|lo)_(up|dn)_(\d+)$/))) { const n = +m[3]; return ['A', { n }, [...step(n).map(x => ({ n: x })), ...(m[1] === 'hi' ? [{ n, hi: 1.5 }, { n, hi: 2.5 }] : [{ n, lo: .4 }, { n, lo: .67 }])]]; }
  if ((m = id.match(/^B_(acc|dis)_(\d+)$/))) { const N = +m[2]; return ['B', { N }, [...step(N).map(x => ({ N: x })), { N, thr: .55 }, { N, thr: .65 }]]; }
  if ((m = id.match(/^C_\w+_(\d+)$/))) { const N = +m[1]; return ['C', { N }, step(N).map(x => ({ N: x }))]; }
  if ((m = id.match(/^D_cmf_\w+_(\d+)$/))) { const N = +m[1]; return ['Dcmf', { N }, [...step(N).map(x => ({ N: x })), { N, thr: .05 }, { N, thr: .15 }]]; }
  if ((m = id.match(/^D_adl_\w+_(\d+)$/))) { const N = +m[1]; return ['Dadl', { N }, step(N).map(x => ({ N: x }))]; }
  if (/^D_mfi_/.test(id)) return ['Dmfi', {}, [{ n: 10 }, { n: 20 }, { lo: 15 }, { lo: 25 }]];
  if ((m = id.match(/^E_\w+_(\d+)$/))) { const N = +m[1]; return ['E', { N }, step(N).map(x => ({ N: x }))]; }
  if ((m = id.match(/^F_\w+_(\d+)$/))) { const n = +m[1]; return ['F', { n }, [...step(n).map(x => ({ n: x })), { n, vm: 2.5 }, { n, vm: 4 }, { n, wm: 1.5 }, { n, wm: 2.5 }]]; }
  if (/^G_/.test(id)) return ['G', {}, [{ s: 15 }, { s: 30 }, { L: 200 }, { L: 300 }, { thr: 1.25 }, { thr: 2 }]];
  if (/^H_/.test(id)) return ['H', {}, [{ W: 30 }, { W: 75 }, { k: 3 }, { k: 8 }]];
  if ((m = id.match(/^V_\w+_(\d+)$/))) { const Lw = +m[1]; return ['V', { L: Lw }, [...step(Lw).map(x => ({ L: x })), { L: Lw, NB: 50 }, { L: Lw, NB: 200 }, { L: Lw, VA: .6 }, { L: Lw, VA: .8 }]]; }
  if ((m = id.match(/^W_\w+_(YS|LL|HH|BV)$/))) { const only = [m[1]]; return ['W', { only }, [{ only, look: 200 }, { only, look: 300 }, { only, runUp: 3 }, { only, runUp: 8 }]]; }
  throw new Error('no neighbours defined for ' + id);
}
const seen = new Set(), out = { why, rules: [] }, lines = [`Neighbours (${why})`];
for (const c of cand) {
  const key = c.id + '|' + c.panel; if (seen.has(key)) continue; seen.add(key);
  const [fam, def, vars] = variants(c.id), spec = [[fam, { ...def, tag: '@base' }]], labels = { '@base': 'planned setting' };
  vars.forEach((v, i) => { const tag = '@v' + i; spec.push([fam, { ...v, tag }]); labels[tag] = Object.entries(v).filter(([k]) => k !== 'only').map(([k, x]) => `${k}=${x}`).join(' ') ; });
  const r = L.study({ panel: c.panel, spec, holds: [3, 5, 10, 15, 20] }), mine = r.rows.filter(x => stem(x.id) === stem(c.id));
  const hs = base.rows.filter(x => x.id === c.id && x.panel === c.panel && (x.grade === 'SOFT' || x.grade === 'PASS12')).map(x => x.H); const Hs = hs.length ? hs : [c.H];
  const entry = { id: c.id, panel: c.panel, holds: Hs, rows: [] };
  lines.push('', `${c.id} (${c.panel}), planned hold(s) ${Hs.join(', ')}. ADDS t discovery / confirmation (bp a day)`);
  for (const tag of Object.keys(labels)) for (const H of (tag === '@base' ? [3, 5, 10, 15, 20] : Hs)) {
    const x = mine.find(q => q.id.endsWith(tag) && q.H === H); if (!x) continue; const same = Math.sign(x.adds[0].t) === Math.sign(c.adds[0].t) && Math.sign(x.adds[1].t) === Math.sign(c.adds[0].t);
    entry.rows.push({ setting: labels[tag], H, adds: x.adds, own: x.own, sameSign: same });
    lines.push(`  ${labels[tag].padEnd(18)} hold ${String(H).padEnd(2)}  ${String(x.adds[0].t).padStart(6)} / ${String(x.adds[1].t).padStart(6)}   (${x.adds[0].bp} / ${x.adds[1].bp})  days ${x.adds[0].nA}+${x.adds[0].nB} / ${x.adds[1].nA}+${x.adds[1].nB}  ${same ? 'same sign' : 'SIGN FLIPS'}`);
  }
  entry.allSame = entry.rows.every(q => q.sameSign); out.rules.push(entry);
}
fs.writeFileSync(path.join(L.OUT, 'neighbours.json'), JSON.stringify(out)); fs.writeFileSync(path.join(L.OUT, 'neighbours.txt'), lines.join('\n') + '\n'); console.log(lines.join('\n'));
