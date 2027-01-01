'use strict';
// node report.js : turns results/*.json into results/TABLES.md (every number in RESULTS.md is copied from there)
const fs = require('fs'), path = require('path'), L = require('./lib.js');
const rd = f => { const p = path.join(L.OUT, f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p)) : null; };
const base = rd('base.json'); if (!base) throw new Error('run study.js base first');
const luck = fs.readdirSync(L.OUT).filter(f => /^luck_(sig|vol)_\d+\.json$/.test(f)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).map(rd);
const robust = { 'third Fridays removed': rd('ex3f.json'), 'one bar late': rd('late.json'), 'split guard': rd('guard.json') };
const key = r => `${r.id}|${r.panel}|${r.H}`, same = r => r.adds[0].t !== 0 && Math.sign(r.adds[0].t) === Math.sign(r.adds[1].t);
const enough = r => r.adds[0].nA >= 100 && r.adds[0].nB >= 100 && r.adds[1].nA >= 60 && r.adds[1].nB >= 60;
const score = r => same(r) && enough(r) ? Math.min(Math.abs(r.adds[0].t) / 3.5, Math.abs(r.adds[1].t) / 2.5) : 0;   // share of the pass bar reached
const ideaScore = rows => { const m = new Map(); for (const r of rows) { const s = score(r); if (!m.has(r.id) || s > m.get(r.id)) m.set(r.id, s); } return m; };
const med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : 0; };
const f2 = x => (x >= 0 ? '+' : '') + x.toFixed(2), out = [];
out.push(`# Tables (made by report.js from results/*.json)`, '', `Data set: ${base.set}. Last bar: ${base.lastBar}. Markets with enough history: ${base.panels.etf} ETFs, ${base.panels.stock} stocks. Periods: ${base.periods.map(p => p.join(' to ')).join(' and ')}.`, `Tests: ${base.counts.tests} (90 rules x 3 holds x 2 panels).`, '');

// 1. real against luck
out.push('## 1. Real count against luck', '', '"ADDS" = the volume rule minus its price-only twin. PASS marks 1+2: |t| >= 3.5 in discovery and same sign with |t| >= 2.5 in confirmation. SOFT-or-better: 3.0 and 2.0.', '"OWN" = the rule against the market\'s normal return, same marks.', '', '| Run | ADDS pass | ADDS soft-or-better | OWN pass | OWN soft-or-better | tests with |ADDS t| >= 3 in discovery (enough days only) | largest |ADDS t| in discovery (enough days only) |', '|---|---|---|---|---|---|---|');
const line = (nm, x) => { const ts = x.rows.filter(enough).map(r => Math.abs(r.adds[0].t)); out.push(`| ${nm} | ${x.counts.addsPass} | ${x.counts.addsSoft} | ${x.counts.ownPass} | ${x.counts.ownSoft} | ${ts.filter(t => t >= 3).length} | ${Math.max(...ts).toFixed(2)} |`); };
line('**Real data**', base); for (const x of luck) line(x.mode.replace('luck_sig_', 'signals slid ').replace('luck_vol_', 'volume slid ') + ' bars', x);
const tsb = base.rows.map(r => r.adds[0].t).filter(t => t !== 0), tsc = base.rows.map(r => r.adds[1].t).filter(t => t !== 0);
out.push('', `Spread of the ${tsb.length} real ADDS t-values: discovery ${(tsb.filter(t => Math.abs(t) >= 2).length / tsb.length * 100).toFixed(1)}% beyond 2 and ${(tsb.filter(t => Math.abs(t) >= 3).length / tsb.length * 100).toFixed(1)}% beyond 3; confirmation ${(tsc.filter(t => Math.abs(t) >= 2).length / tsc.length * 100).toFixed(1)}% beyond 2 and ${(tsc.filter(t => Math.abs(t) >= 3).length / tsc.length * 100).toFixed(1)}% beyond 3. Pure chance gives about 4.6% and 0.3%.`,
  `Same sign in both periods: ${base.rows.filter(same).length} of ${base.rows.length} (chance: half).`, '');

// 2. what volume adds over price, by family
const FN = { A: 'A. Volume against its average', B: 'B. Up-volume against down-volume', C: 'C. On-balance volume', D: 'D. Accumulation / money flow', E: 'E. Volume dry-up', F: 'F. Volume climax', G: 'G. Move per unit of volume', H: 'H. High-volume return premium', V: 'V. Value area (volume profile)', W: 'W. Anchored VWAP' };
out.push('## 2. What volume adds over price, by family', '', 'Each cell is over all rules and holds of the family. "bp" = hundredths of a percent a day. "As lore says" = the sign of ADDS matches the chart-lore direction in both periods.', '', '| Family | Panel | Tests | Same sign both periods | As lore says | As lore says in the ' + luck.length + ' slid runs (lowest to highest) | Median ADDS bp/day disc / conf | Median |t| disc / conf | Best test: t disc / conf | Soft-or-better | Pass |', '|---|---|---|---|---|---|---|---|---|---|---|');
for (const f of Object.keys(FN)) for (const p of ['etf', 'stock']) {
  const R = base.rows.filter(r => r.fam === f && r.panel === p), ok = R.filter(enough); if (!R.length) continue; const best = ok.slice().sort((a, b) => score(b) - score(a) || Math.abs(b.adds[0].t) - Math.abs(a.adds[0].t))[0];
  out.push(`| ${FN[f]} | ${p} | ${R.length}${ok.length < R.length ? ` (${R.length - ok.length} too few events)` : ''} | ${ok.filter(same).length} | ${ok.filter(r => same(r) && Math.sign(r.adds[0].t) === r.dir).length} | ${(() => { const c = luck.map(x => x.rows.filter(r => r.fam === f && r.panel === p && enough(r) && same(r) && Math.sign(r.adds[0].t) === r.dir).length).sort((a, b) => a - b); return c.length ? `${c[0]} to ${c[c.length - 1]}` : '-'; })()} | ${f2(med(ok.map(r => r.adds[0].bp * r.dir)))} / ${f2(med(ok.map(r => r.adds[1].bp * r.dir)))} | ${med(ok.map(r => Math.abs(r.adds[0].t))).toFixed(2)} / ${med(ok.map(r => Math.abs(r.adds[1].t))).toFixed(2)} | ${best ? `${best.id} H${best.H}: ${f2(best.adds[0].t)} / ${f2(best.adds[1].t)}` : '-'} | ${R.filter(r => r.grade === 'SOFT' || r.grade === 'PASS12').length} | ${R.filter(r => r.grade === 'PASS12').length} |`);
}
out.push('', '(Median ADDS bp/day is signed so that a positive number means "volume helps in the direction chart lore says".)', '');

// 2b. every test beyond 3 in discovery
out.push('## 2b. Every test with |ADDS t| of 3 or more in discovery, and what confirmation said', '', '| Test | Lore | ADDS t disc / conf | ADDS bp/day disc / conf | OWN t disc / conf | TWIN t disc / conf |', '|---|---|---|---|---|---|');
for (const r of base.rows.filter(r => Math.abs(r.adds[0].t) >= 3).sort((a, b) => Math.abs(b.adds[0].t) - Math.abs(a.adds[0].t))) out.push(`| ${r.id} ${r.panel} H${r.H} | ${r.dir > 0 ? 'BUY' : 'SELL'} | ${f2(r.adds[0].t)} / ${f2(r.adds[1].t)} | ${r.adds[0].bp} / ${r.adds[1].bp} | ${f2(r.own[0].t)} / ${f2(r.own[1].t)} | ${f2(r.twin[0].t)} / ${f2(r.twin[1].t)} |`);
out.push('');
for (const p of ['etf', 'stock']) { const R = base.rows.filter(r => r.panel === p), a = R.map(r => r.adds[0].t).filter(t => t !== 0), b = R.map(r => r.adds[1].t).filter(t => t !== 0); out.push(`${p} panel: ${a.filter(t => Math.abs(t) >= 2).length} of ${a.length} tests beyond 2 in discovery, ${b.filter(t => Math.abs(t) >= 2).length} of ${b.length} in confirmation (chance: about ${Math.round(a.length * .046)}). Slid runs, discovery: ${luck.map(x => x.rows.filter(r => r.panel === p && Math.abs(r.adds[0].t) >= 2).length).join(', ')}; confirmation: ${luck.map(x => x.rows.filter(r => r.panel === p && Math.abs(r.adds[1].t) >= 2).length).join(', ')}.`); }
out.push('');

// 3. scoreboard, one row per idea
const real = ideaScore(base.rows), luckScores = luck.map(x => ideaScore(x.rows));
out.push('## 3. Scoreboard: every idea', '', 'For each panel the hold with the largest discovery |t| of ADDS is shown as `hold: t discovery / t confirmation`. OWN is the rule itself against the market\'s normal at that hold. After-cost = average excess return per trade over both periods minus a round trip of costs (and minus two round trips), for the hold shown, in percent. Luck = in how many of the ' + luck.length + ' slid runs the same idea got at least as close to the pass bar as it did on real data.', '', '| Idea | Lore | ETF ADDS | ETF OWN | ETF after-cost (1x / 2x) | Stock ADDS | Stock OWN | Stock after-cost (1x / 2x) | Luck | Result |', '|---|---|---|---|---|---|---|---|---|---|');
const ids = [...new Set(base.rows.map(r => r.id))];
for (const id of ids) {
  const cell = p => { const R = base.rows.filter(r => r.id === id && r.panel === p && enough(r)); if (!R.length) return ['too few', '-', '-']; const b = R.sort((a, c) => Math.abs(c.adds[0].t) - Math.abs(a.adds[0].t))[0]; const n = b.trades[0].n + b.trades[1].n, ex = (b.trades[0].exPct * b.trades[0].n + b.trades[1].exPct * b.trades[1].n) / n, c = (b.trades[0].costPct * b.trades[0].n + b.trades[1].costPct * b.trades[1].n) / n; return [`${b.H}: ${f2(b.adds[0].t)} / ${f2(b.adds[1].t)}`, `${f2(b.own[0].t)} / ${f2(b.own[1].t)}`, `${f2(ex - c)} / ${f2(ex - 2 * c)}`]; };
  const e = cell('etf'), s = cell('stock'), R = base.rows.filter(r => r.id === id), g = R.some(r => r.grade === 'PASS12') ? 'marks 1+2 met' : R.some(r => r.grade === 'SOFT') ? 'soft' : 'FAIL';
  const lc = luckScores.filter(m => (m.get(id) || 0) >= real.get(id)).length;
  out.push(`| ${id} | ${R[0].dir > 0 ? 'BUY' : 'SELL'} | ${e[0]} | ${e[1]} | ${e[2]} | ${s[0]} | ${s[1]} | ${s[2]} | ${real.get(id) > 0 ? `${lc} of ${luck.length}` : 'n/a (signs differ)'} | ${g} |`);
}
out.push('');

// 4. the nearest candidates under every robustness run
const cand = base.rows.filter(enough).sort((a, b) => score(b) - score(a)).slice(0, 12);
out.push('## 4. The 12 tests closest to the pass bar, under each robustness run', '', 'ADDS t discovery / confirmation. Look-alike = the same rule with true range in place of volume (only defined for pure-volume conditions).', '', '| Test | Planned | ' + Object.keys(robust).filter(k => robust[k]).join(' | ') + ' | Against look-alike | OWN t | TWIN t | Share of pass bar |', '|---|---|' + Object.keys(robust).filter(k => robust[k]).map(() => '---|').join('') + '---|---|---|---|');
for (const r of cand) { const cells = Object.keys(robust).filter(k => robust[k]).map(k => { const x = robust[k].rows.find(q => key(q) === key(r)); return x ? `${f2(x.adds[0].t)} / ${f2(x.adds[1].t)}` : '-'; });
  out.push(`| ${r.id} ${r.panel} H${r.H} | ${f2(r.adds[0].t)} / ${f2(r.adds[1].t)} | ${cells.join(' | ')} | ${r.look ? `${f2(r.look[0].t)} / ${f2(r.look[1].t)}` : 'n/a'} | ${f2(r.own[0].t)} / ${f2(r.own[1].t)} | ${f2(r.twin[0].t)} / ${f2(r.twin[1].t)} | ${(score(r) * 100).toFixed(0)}% |`); }
out.push('');
for (const k of Object.keys(robust)) if (robust[k]) out.push(`Whole scoreboard, ${k}: ADDS pass ${robust[k].counts.addsPass}, soft-or-better ${robust[k].counts.addsSoft}; OWN pass ${robust[k].counts.ownPass}, soft-or-better ${robust[k].counts.ownSoft}.`);
out.push('');

// 5. rules whose OWN return clears the marks, with what the twin does (is it volume or is it price?)
const own = base.rows.filter(r => r.gradeOwn === 'PASS12' || r.gradeOwn === 'SOFT').sort((a, b) => Math.abs(b.own[0].t) - Math.abs(a.own[0].t));
out.push('## 5. Rules whose OWN return clears the soft marks (not the question of this topic: shown to see whether price or volume does the work)', '', `Real: ${own.length}. In slid runs: ${luck.map(x => x.counts.ownSoft).join(', ')}.`, '', '| Test | OWN t disc / conf | OWN bp/day | TWIN t disc / conf | TWIN bp/day | ADDS t disc / conf | Raw return in the window, bp/day (cash) |', '|---|---|---|---|---|---|---|');
for (const r of own.slice(0, 40)) out.push(`| ${r.id} ${r.panel} H${r.H} | ${f2(r.own[0].t)} / ${f2(r.own[1].t)} | ${r.own[0].bp} / ${r.own[1].bp} | ${f2(r.twin[0].t)} / ${f2(r.twin[1].t)} | ${r.twin[0].bp} / ${r.twin[1].bp} | ${f2(r.adds[0].t)} / ${f2(r.adds[1].t)} | ${r.trades[0].rawBpDay} (${r.trades[0].cashBpDay}) / ${r.trades[1].rawBpDay} (${r.trades[1].cashBpDay}) |`);
if (own.length > 40) out.push(`| ... ${own.length - 40} more in results/base.json | | | | | | |`);
out.push('');
fs.writeFileSync(path.join(L.OUT, 'TABLES.md'), out.join('\n') + '\n');
// full detail as csv
const csv = ['id,family,lore,kind,panel,hold,own_t_disc,own_t_conf,own_bp_disc,own_bp_conf,twin_t_disc,twin_t_conf,adds_t_disc,adds_t_conf,adds_bp_disc,adds_bp_conf,adds_daysA_disc,adds_daysB_disc,adds_daysA_conf,adds_daysB_conf,look_t_disc,look_t_conf,trades_disc,trades_conf,excess_per_trade_pct_disc,excess_per_trade_pct_conf,cost_per_trade_pct,raw_bp_day_disc,raw_bp_day_conf,cash_bp_day_disc,cash_bp_day_conf,grade_adds,grade_own'];
for (const r of base.rows) csv.push([r.id, r.fam, r.dir > 0 ? 'BUY' : 'SELL', r.kind, r.panel, r.H, r.own[0].t, r.own[1].t, r.own[0].bp, r.own[1].bp, r.twin[0].t, r.twin[1].t, r.adds[0].t, r.adds[1].t, r.adds[0].bp, r.adds[1].bp, r.adds[0].nA, r.adds[0].nB, r.adds[1].nA, r.adds[1].nB, r.look ? r.look[0].t : '', r.look ? r.look[1].t : '', r.trades[0].n, r.trades[1].n, r.trades[0].exPct, r.trades[1].exPct, r.trades[0].costPct, r.trades[0].rawBpDay, r.trades[1].rawBpDay, r.trades[0].cashBpDay, r.trades[1].cashBpDay, r.grade, r.gradeOwn].join(','));
fs.writeFileSync(path.join(L.OUT, 'scoreboard_full.csv'), csv.join('\n') + '\n');
console.log(`TABLES.md and scoreboard_full.csv written. Real: ADDS pass ${base.counts.addsPass}, soft-or-better ${base.counts.addsSoft}. Luck runs: ${luck.length}.`);
