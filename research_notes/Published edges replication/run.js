// node run.js : runs all 30 effects exactly as written in PLAN.md and writes the tables in out/
const fs = require('fs'), path = require('path');
const L = require('./lib.js'), Q = L.Q, { E, holidayClosures } = require('./effects.js');
const OUT = path.join(__dirname, 'out'); fs.mkdirSync(OUT, { recursive: true });
const END = 20161231, SHIFTS = [307, 683, 1061, 1438, 1817];
const C = L.cal();
const f1 = v => (v >= 0 ? '+' : '') + v.toFixed(1), f2 = v => (v >= 0 ? '+' : '') + v.toFixed(2), n1 = v => v.toFixed(1), n2 = v => v.toFixed(2);
const metric = (e, x) => e.useAlpha ? { v: x.al.alphaYr, t: x.al.t } : { v: x.edge, t: x.t };

// ---------- checks first: engine equals yq.run, sanity figure, calendar
const chk = [];
{
  const QC = Q.cal(), map = new Map(); for (let t = 0; t < C.length; t++) map.set(C[t], t);
  const cmp = (name, Wq, Wm, opts) => { const a = Q.run(Wq, { ...opts, from: 19800110 }), b = L.run(Wm, opts); let mx = 0; for (let i = 0; i < a.r.length; i++) mx = Math.max(mx, Math.abs(a.r[i] - b.R[map.get(a.d[i])])); chk.push(`engine check, ${name}: largest daily difference between my engine and yq.run from 1980 on = ${mx.toExponential(1)} over ${a.r.length} days`); if (mx > 1e-12) throw new Error('engine mismatch ' + name); };
  const toMine = Wq => { const o = {}; for (const s in Wq) { const w = new Float64Array(C.length); for (let t = 0; t < QC.length; t++) w[map.get(QC[t])] = Wq[s][t]; o[s] = w; } return o; };
  const a = Q.aligned('SPY'), m = Q.sma(a.x, 200), w1 = new Float64Array(QC.length); for (let t = 0; t < QC.length; t++) w1[t] = a.x[t] > m[t] ? 1 : 0;
  cmp('SPY 200-day rule, next open', { SPY: w1 }, toMine({ SPY: w1 }), {}); cmp('SPY 200-day rule, next close, double cost', { SPY: w1 }, toMine({ SPY: w1 }), { lag: 'close', costMult: 2 });
  const mix = {}; ['VFINX', 'AAPL', 'XOM', 'TLT', 'GC=F'].forEach((s, i) => { const w = new Float64Array(QC.length); for (let t = 0; t < QC.length; t++) w[t] = ((t * (i + 3)) % 7) / 20; mix[s] = w; });
  cmp('5-market changing mix (fund, stocks, ETF, future)', mix, toMine(mix), {});
  const h = L.run({ SPY: L.alignedFull('SPY').x.map(v => v > 0 ? 1 : 0) }), s = L.stats(h.R, L.iGE(20030101), L.iLE(20161231));
  chk.push(`sanity, SPY held 2003-2016 on my engine: ${n2(s.cagr)}% a year, Sharpe ${s.sharpe.toFixed(3)} (START_HERE says about 8.95%, 0.49)`);
  chk.push(`calendar: ${C[0]} to ${C[C.length - 1]}, ${C.length} sessions. Mode: ${Q.SET}. Last bar on disk must be <= 20161231 in dev mode: ${C[C.length - 1] <= 20161231 || Q.SET === 'lock' ? 'yes' : 'NO'}`);
  const hc = holidayClosures(), by = {}; hc.forEach(d => { const y = L.year(d); by[y] = (by[y] || 0) + 1; }); const cnts = Object.values(by);
  chk.push(`pre-holiday rule: ${hc.length} holiday closures found 1953-2016, ${n2(hc.length / cnts.length)} a year (min ${Math.min(...cnts)}, max ${Math.max(...cnts)}); Ariel's list has 8 a year`);
}

{ // data check behind PLAN Addition 1: how often is the "open" just the previous close?
  const { STOCKS } = require('./effects.js'), per = [[19700101, 19891231], [19900101, 20001231], [20010101, 20161231]];
  const share2 = syms => per.map(([a, b]) => { let n = 0, k = 0; for (const s of syms) { const q = L.Q.load(s); const rawO = i => q.o[i] / (q.x[i] / q.raw[i]); for (let i = 1; i < q.n; i++) if (q.d[i] >= a && q.d[i] <= b) { n++; if (Math.abs(rawO(i) / q.raw[i - 1] - 1) < 1e-6) k++; } } return n ? Math.round(100 * k / n) + '%' : 'no data'; });
  chk.push(`open = previous close, share of sessions (unadjusted prices), periods 1970-89 / 1990-2000 / 2001-16: stock list ${share2(STOCKS).join(' / ')}; SPY ${share2(['SPY']).join(' / ')}; 9 sector SPDRs ${share2('XLF XLK XLE XLV XLI XLP XLY XLU XLB'.split(' ')).join(' / ')}`);
}
// ---------- one effect, one setting -> all windows
function windows(e) { return { before: [L.START, (e.pub - 1) * 10000 + 1231], after: [(e.pub + 1) * 10000 + 101, END] }; }
function full(e, built) { // before and after, gross / net / double / late / halves / last ten years
  const w = windows(e), o = {};
  for (const k of ['before', 'after']) {
    const net = L.evaluate(built, w[k][0], w[k][1], { cm: 1 }); if (!net) { o[k] = null; continue; }
    o[k] = { net, gross: L.evaluate(built, w[k][0], w[k][1], { cm: 0 }), x2: L.evaluate(built, w[k][0], w[k][1], { cm: 2 }), late: built.custom ? null : L.evaluate(built, w[k][0], w[k][1], { cm: 1, late: 1 }) };
    if (e.sameClose) o[k].same = L.evaluate(built, w[k][0], w[k][1], { cm: 1, sameClose: true });
  }
  if (o.after) { const a = o.after.net, mid = Math.floor((a.i0 + a.i1) / 2); o.h1 = L.evaluate(built, C[a.i0], C[mid], { cm: 1 }); o.h2 = L.evaluate(built, C[mid + 1], C[a.i1], { cm: 1 }); }
  o.last10 = L.evaluate(built, 20070101, END, { cm: 1 });
  return o;
}
function aliveTest(e, net, x2, h1, h2) { const m = metric(e, net); return m.v > 0 && m.t >= 2 && metric(e, x2).v > 0 && h1 && h2 && metric(e, h1).v > 0 && metric(e, h2).v > 0; }
function verdict(e, o) {
  if (!o.after) return 'NO DATA';
  if (Math.floor(END / 10000) - e.pub < 7) return 'TOO FEW YEARS'; // AFTER window shorter than 7 calendar years
  const m = metric(e, o.after.net); if (m.v <= 0) return 'DEAD' + (metric(e, o.after.gross).t >= 2 ? ' (costs)' : '');
  if (aliveTest(e, o.after.net, o.after.x2, o.h1, o.h2)) return m.t >= 3 ? 'ALIVE strong' : 'ALIVE moderate';
  return 'FADED';
}
function decay(e, o) { if (!o.before || !o.after || o.before.net.n < 5 * 252) return 'n/a'; const b = metric(e, o.before.gross).v, a = metric(e, o.after.gross).v; if (!(b > 0)) return 'n/a'; return Math.round(100 * (1 - a / b)) + '%'; }

const res = []; let nTests = 0, nNb = 0, nRob = 0, nLuck = 0;
for (const e of E) {
  const mk = p => { const b = e.build(p); if (e.level === 'stocks') b.lag = 'close'; return b; }; // PLAN Addition 1: stock rules trade at the close of t+1
  const built = mk(e.p), o = full(e, built); nTests++;
  const R = { e, o, verdict: verdict(e, o), decay: decay(e, o) };
  R.leak = L.leak(() => mk(e.p));
  R.nb = (e.nb || []).map(([label, p]) => { nNb++; const b = mk(p), w = windows(e); return { label, before: L.evaluate(b, w.before[0], w.before[1], { cm: 1 }), after: L.evaluate(b, w.after[0], w.after[1], { cm: 1 }) }; });
  R.rob = (e.rob || []).map(([label, p]) => { nRob++; const b = e.build(p), w = windows(e); return { label, after: L.evaluate(b, w.after[0], w.after[1], { cm: 1 }), x2: L.evaluate(b, w.after[0], w.after[1], { cm: 2 }), last10: L.evaluate(b, 20070101, END, { cm: 1 }) }; });
  R.diag = (e.diag || []).map(([label, p]) => { const b = mk(p), w = windows(e); return { label, before: L.evaluate(b, w.before[0], w.before[1], { cm: 1 }), after: L.evaluate(b, w.after[0], w.after[1], { cm: 1 }) }; });
  if (e.level === 'stocks') { const b = e.build(e.p), w = windows(e); R.diag.push({ label: 'next open as first planned (flattered by false opens before about 2001)', before: L.evaluate(b, w.before[0], w.before[1], { cm: 1 }), after: L.evaluate(b, w.after[0], w.after[1], { cm: 1 }) }); }
  // luck check: slide the rule's weights later in time and ask the same ALIVE question of the AFTER window
  R.luck = SHIFTS.map(K => { nLuck++; if (e.alwaysOn) return null; const w = windows(e), net = L.evaluate(built, w.after[0], w.after[1], { cm: 1, shift: K }); if (!net) return null; const x2 = L.evaluate(built, w.after[0], w.after[1], { cm: 2, shift: K }), mid = Math.floor((net.i0 + net.i1) / 2);
    const h1 = L.evaluate(built, C[net.i0], C[mid], { cm: 1, shift: K }), h2 = L.evaluate(built, C[mid + 1], C[net.i1], { cm: 1, shift: K }); return { K, t: metric(e, net).t, v: metric(e, net).v, alive: aliveTest(e, net, x2, h1, h2) }; });
  res.push(R);
  console.log(String(e.id).padStart(2), e.name.padEnd(38), R.verdict.padEnd(16), 'after', o.after ? `${f2(metric(e, o.after.net).v)}%/yr t ${n2(metric(e, o.after.net).t)}` : '-', '| before', o.before ? `${f2(metric(e, o.before.net).v)} t ${n2(metric(e, o.before.net).t)}` : '-', '| leak', R.leak.mismatches);
}

// ---------- tables
const cell = (e, x, key = 'net') => { if (!x || !x[key]) return 'no data'; const m = metric(e, x[key]); return `${f2(m.v)} (t ${n1(m.t)})`; };
const yrs = x => x ? `${Math.floor(x.net.from / 10000)}-${Math.floor(x.net.to / 10000)}` : '-';
let sb = '| # | Effect | Published | Level | Before publication: edge after costs, % a year (t) | After publication: edge after costs, % a year (t) | After, before costs (t) | After, both halves, after costs | Luck check: ALIVE in 5 slid runs | Decay of the gross edge | After-cost verdict |\n|---|---|---|---|---|---|---|---|---|---|---|\n';
for (const R of res) { const { e, o } = R; const lk = e.alwaysOn ? 'n/a (always in)' : R.luck.filter(x => x && x.alive).length + ' of 5';
  const hv = o.h1 && o.h2 ? `${f2(metric(e, o.h1).v)} / ${f2(metric(e, o.h2).v)}` : '-';
  sb += `| ${e.id} | ${e.name}${e.useAlpha ? ' (alpha)' : ''} | ${e.cite}${e.pubNote ? '; ' + e.pubNote : ''} | ${e.level === 'stocks' ? 'stock list, survivors' : 'index'} | ${o.before ? yrs(o.before) + ': ' + cell(e, o.before) : 'no data'} | ${o.after ? yrs(o.after) + ': ' + cell(e, o.after) : 'no data'} | ${o.after ? cell(e, o.after, 'gross') : ''} | ${hv} | ${lk} | ${R.decay} | ${R.verdict} |\n`; }
fs.writeFileSync(path.join(OUT, 'scoreboard.md'), sb);

let dt = '| # | Effect | Window | Years | Gross edge (t) | Net edge (t) | Net at double cost | One bar late, net (t) | Alpha vs comparison (t) | Beta | Rule: return, vol, Sharpe, worst drop | Comparison: return, vol, Sharpe, worst drop | Time invested | Turnover a year |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|\n';
const line = (e, label, x) => { if (!x || !x.net) return `| ${e.id} | ${e.name} | ${label} | no data | | | | | | | | | | |\n`; const g = x.gross, n = x.net, st = z => `${n1(z.cagr)}%, ${n1(z.vol)}, ${n2(z.sharpe)}, ${n1(z.maxdd)}%`;
  return `| ${e.id} | ${e.name} | ${label} | ${Math.floor(n.from / 10000)}-${Math.floor(n.to / 10000)} (${n1(n.n / 252)}) | ${g ? f2(g.edge) + ' (' + n1(g.t) + ')' : ''} | ${f2(n.edge)} (${n1(n.t)}) | ${x.x2 ? f2(x.x2.edge) : ''} | ${x.late ? f2(x.late.edge) + ' (' + n1(x.late.t) + ')' : 'n/a'} | ${f2(n.al.alphaYr)} (${n1(n.al.t)}) | ${n2(n.al.beta)} | ${st(n.s)} | ${st(n.b)} | ${Math.round(n.expo * 100)}% | ${n1(n.turn)} |\n`; };
for (const R of res) { const { e, o } = R; dt += line(e, 'before', o.before) + line(e, 'AFTER', o.after) + line(e, 'after, 1st half', o.h1 && { net: o.h1 }) + line(e, 'after, 2nd half', o.h2 && { net: o.h2 }) + line(e, '2007-2016', o.last10 && { net: o.last10 }); }
fs.writeFileSync(path.join(OUT, 'detail.md'), dt);

let nb = '| # | Effect | Setting | Before: net edge (t) | After: net edge (t) |\n|---|---|---|---|---|\n';
const c2 = (e, x) => x ? `${f2(metric(e, x).v)} (${n1(metric(e, x).t)})` : 'no data';
for (const R of res) { const { e, o } = R; nb += `| ${e.id} | ${e.name} | **as published** | ${o.before ? c2(e, o.before.net) : 'no data'} | ${o.after ? c2(e, o.after.net) : 'no data'} |\n`;
  for (const x of R.nb) nb += `| ${e.id} | | neighbour: ${x.label} | ${c2(e, x.before)} | ${c2(e, x.after)} |\n`;
  for (const x of R.diag) nb += `| ${e.id} | | diagnostic: ${x.label} | ${c2(e, x.before)} | ${c2(e, x.after)} |\n`;
  if (e.sameClose) nb += `| ${e.id} | | diagnostic: bought at the signal's own close (counts as a peek here) | ${o.before && o.before.same ? c2(e, o.before.same) : 'no data'} | ${o.after && o.after.same ? c2(e, o.after.same) : 'no data'} |\n`; }
fs.writeFileSync(path.join(OUT, 'neighbours.md'), nb);

let rb = '| # | Effect | Tradable version | After publication: net edge (t) | At double cost | 2007-2016: net edge (t) | Rule 2007-2016: return, Sharpe, worst drop | Holding at same exposure 2007-2016: return, Sharpe, worst drop |\n|---|---|---|---|---|---|---|---|\n';
for (const R of res) for (const x of R.rob) rb += `| ${R.e.id} | ${R.e.name} | ${x.label} | ${c2(R.e, x.after)} | ${x.x2 ? f2(x.x2.edge) : ''} | ${c2(R.e, x.last10)} | ${x.last10 ? `${n1(x.last10.s.cagr)}%, ${n2(x.last10.s.sharpe)}, ${n1(x.last10.s.maxdd)}%` : ''} | ${x.last10 ? `${n1(x.last10.b.cagr)}%, ${n2(x.last10.b.sharpe)}, ${n1(x.last10.b.maxdd)}%` : ''} |\n`;
fs.writeFileSync(path.join(OUT, 'robustness.md'), rb);

const judged = res.filter(R => !R.e.alwaysOn && !['TOO FEW YEARS', 'NO DATA'].includes(R.verdict));
const realAlive = judged.filter(R => R.verdict.startsWith('ALIVE')).length;
let lk = `Effects with a verdict and a signal that can be slid in time: ${judged.length} (the two always-invested rules, #10 and #18, and the TOO FEW YEARS rules are left out).\n\n`;
lk += `Real ALIVE count among them: ${realAlive}.\n\n| Slide (trading days) | ALIVE verdicts | t-values of 2 or more |\n|---|---|---|\n`;
SHIFTS.forEach((K, i) => { const xs = judged.map(R => R.luck[i]).filter(Boolean); lk += `| ${K} | ${xs.filter(x => x.alive).length} of ${xs.length} | ${xs.filter(x => x.t >= 2).length} |\n`; });
const tot = judged.reduce((s, R) => s + R.luck.filter(x => x && x.alive).length, 0);
lk += `\nLuck average: ${n2(tot / SHIFTS.length)} ALIVE per run, against ${realAlive} real. Real t-values of 2 or more (AFTER window, net): ${judged.filter(R => metric(R.e, R.o.after.net).t >= 2).length}.\n`;
fs.writeFileSync(path.join(OUT, 'luck.md'), lk);

lk += '\nRules that came out ALIVE in a slid run: ' + (judged.flatMap(R => R.luck.filter(x => x && x.alive).map(x => `#${R.e.id} at slide ${x.K} (t ${n1(x.t)})`)).join('; ') || 'none') + '\n';
fs.writeFileSync(path.join(OUT, 'luck.md'), lk);

// ---------- frozen rule(s): windows, year by year
{
  const FR = require('./frozen.js'); let fz = '';
  for (const r of FR.rules) {
    const b = r.build(), win = [['before publication', L.START, 19891231], ['AFTER publication', 19910101, END], ['after, 1st half', 19910101, 20031231], ['after, 2nd half', 20040101, END], ['last ten years', 20070101, END]];
    fz += `### ${r.key}: ${r.name}\n\n| Window | Net edge over the list average, % a year (t) | Gross | At double cost | One bar late (t) | Alpha (t), beta | Rule: return, vol, Sharpe, worst drop | List average: return, vol, Sharpe, worst drop | Turnover a year |\n|---|---|---|---|---|---|---|---|---|\n`;
    for (const [lab, a, z] of win) { const n = L.evaluate(b, a, z, { cm: 1 }), g = L.evaluate(b, a, z, { cm: 0 }), x2 = L.evaluate(b, a, z, { cm: 2 }), lt = L.evaluate(b, a, z, { cm: 1, late: 1 }), st = q => `${n1(q.cagr)}%, ${n1(q.vol)}, ${n2(q.sharpe)}, ${n1(q.maxdd)}%`;
      fz += `| ${lab} ${Math.floor(n.from / 10000)}-${Math.floor(n.to / 10000)} | ${f2(n.edge)} (${n1(n.t)}) | ${f2(g.edge)} | ${f2(x2.edge)} | ${f2(lt.edge)} (${n1(lt.t)}) | ${f2(n.al.alphaYr)} (${n1(n.al.t)}), ${n2(n.al.beta)} | ${st(n.s)} | ${st(n.b)} | ${n1(n.turn)} |\n`; }
    const lk5 = SHIFTS.map(K => { const n = L.evaluate(b, 19910101, END, { cm: 1, shift: K }); return `${K}: ${f2(n.edge)} (t ${n1(n.t)})`; }).join('; ');
    fz += `\nSame rule with its picks slid later in time (luck check, AFTER window, net edge): ${lk5}\n`;
    fz += `\nPeek test: ${JSON.stringify(L.leak(r.build))}\n\nNet edge by calendar year, in % (sum of the daily differences):\n\n`;
    const st = L.run(b.W, { lag: 'close' }), be = L.run(b.B, { lag: 'close' }), by = {}; for (let t = L.iGE(19720101); t < C.length; t++) { const y = L.year(C[t]); by[y] = (by[y] || 0) + st.R[t] - be.R[t]; }
    const ys = Object.keys(by); fz += '| ' + ys.join(' | ') + ' |\n|' + ys.map(() => '---').join('|') + '|\n| ' + ys.map(y => f1(by[y] * 100)).join(' | ') + ' |\n\n';
  }
  fz += `40-name list: ${FR.STOCKS40.join(' ')}\n`;
  fs.writeFileSync(path.join(OUT, 'frozen.md'), fz); console.log(fz);
}

{ // summary counts
  const cnt = f => { const c = {}; res.filter(f).forEach(R => { const v = R.verdict.replace(/ \(costs\)/, ''); c[v] = (c[v] || 0) + 1; }); return Object.entries(c).map(([k, v]) => `${k} ${v}`).join(', '); };
  const dec = res.filter(R => R.decay !== 'n/a' && !['TOO FEW YEARS'].includes(R.verdict)).map(R => parseInt(R.decay)).sort((a, b) => a - b);
  let sm = `- index-level effects (22): ${cnt(R => R.e.level === 'index')}\n- stock-list effects, survivors (8): ${cnt(R => R.e.level === 'stocks')}\n`;
  sm += `- decay of the gross edge, for the ${dec.length} judged effects that had a positive edge on at least 5 years before publication: median ${dec[Math.floor(dec.length / 2)]}%, smallest ${dec[0]}%, largest ${dec[dec.length - 1]}%; ${dec.filter(d => d > 0).length} of ${dec.length} shrank, ${dec.filter(d => d >= 100).length} changed sign\n`;
  sm += `- judged effects with a before-publication net t of 2 or more: ${res.filter(R => R.o.before && R.o.before.net.n >= 1260 && !['TOO FEW YEARS'].includes(R.verdict) && metric(R.e, R.o.before.net).t >= 2).length}; of these, with an after-publication net t of 2 or more: ${res.filter(R => R.o.before && R.o.before.net.n >= 1260 && !['TOO FEW YEARS'].includes(R.verdict) && metric(R.e, R.o.before.net).t >= 2 && metric(R.e, R.o.after.net).t >= 2).length}\n`;
  fs.writeFileSync(path.join(OUT, 'summary.md'), sm); console.log(sm);
}
const lkBad = res.reduce((s, R) => s + R.leak.mismatches, 0), lkN = res.reduce((s, R) => s + R.leak.checked, 0);
chk.push(`peek test: ${lkN} weight values rebuilt on shortened data across the 30 rules, mismatches = ${lkBad}`);
chk.push(`tests run: ${nTests} verdict tests, ${nNb} neighbour settings, ${nRob} tradable-ETF lines, ${nLuck} luck-check slots (${SHIFTS.length} slides x 30 rules)`);
fs.writeFileSync(path.join(OUT, 'checks.md'), chk.map(s => '- ' + s).join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(res.map(R => ({ id: R.e.id, name: R.e.name, verdict: R.verdict, decay: R.decay, o: R.o, nb: R.nb, rob: R.rob, diag: R.diag, luck: R.luck, leak: R.leak })), (k, v) => typeof v === 'number' ? +v.toPrecision(6) : v, 1));
console.log('\n' + chk.join('\n')); console.log('\n' + lk);
