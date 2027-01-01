// node scoreboard.js : turns results/*.json into results/scoreboard.md, grading every test by the pass marks in PLAN.md section 6.
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, 'results');
const rd = f => { try { return JSON.parse(fs.readFileSync(path.join(OUT, f + '.json'))); } catch (e) { return null; } };
const s = x => x === null || x === undefined ? 'n/a' : (x >= 0 ? '+' : '') + x.toFixed(Math.abs(x) >= 100 ? 0 : 1), t = x => x === null || x === undefined ? 'n/a' : (x >= 0 ? '+' : '') + x.toFixed(2);
const luckTxt = l => l ? `${l.real.strict} vs ${l.slid.map(z => z.strict).join(',')} (soft ${l.real.soft} vs ${l.slid.map(z => z.soft).join(',')})` : 'n/a';
const lines = ['| Idea | DISCOVER t | CONFIRM t | Luck check: settings in the family that clear the bar, real vs 10 slid runs | After 0.5% a side | Verdict |', '|---|---|---|---|---|---|'];
let nPass = 0, nWeak = 0, nFail = 0, nTests = 0; const weak = [], pass = [];
const RB = {}; { const rb = rd('robust'); if (rb) for (const r of rb.rows) RB[r.id + ' ' + r.name] = r; }
const CK = { a: 'negative at 1% a side', b: 'negative without 2017', c: 'negative without 2021', d: 'a neighbour setting is negative', e: 'negative one day late', f: 'negative with an 08:00 or 16:00 close', g: 'loses to holding at equal volatility', h: 'negative on BTC alone or ETH alone' };
const rbTxt = q => (q.failed.length ? q.failed.map(k => CK[k]).join('; ') : 'all eight robustness checks have the right sign');
function gradeTraded(r) { const why = [];
  if (!(r.tD > 0 && r.tC > 0)) return ['FAIL', r.tD > 0 || r.tC > 0 ? 'alpha negative in one period' : 'alpha negative in both periods'];
  if (r.tD < 3.5) why.push('DISCOVER t below 3.5'); if (r.tC < 2) why.push('CONFIRM t below 2');
  const q = RB[r.id + ' ' + r.name]; if (!q) return ['WEAK?', why.join('; ') + '; robustness matrix not run'];
  if (q.grade === 'PASS') return ['PASS', rbTxt(q)];
  return [q.grade, (q.grade === 'WEAK' ? 'positive in both periods but ' : 'positive in both periods but 2+ robustness checks fail: ') + (q.grade === 'WEAK' ? why.join('; ') + '; ' + rbTxt(q) : rbTxt(q))]; }
function gradeEvent(r) { const same = r.tD * r.tC > 0;
  if (same && Math.abs(r.tD) >= 3.5 && Math.abs(r.tC) >= 2 && r.x17 * r.tD > 0 && r.x21 * r.tC > 0) return ['PASS*', r.trD > 0 && r.trC > 0 ? 'tradable after costs' : 'timing advice only: traded form loses after costs'];
  const q = RB[r.id + ' ' + r.name + ', hold ' + r.k + 'd'];
  if (same && r.tD > 0 && r.trD > 0 && r.trC > 0 && q) return [q.grade, q.grade === 'WEAK' ? 'below the t bars; traded form positive after costs in both periods; ' + rbTxt(q) : 'below the t bars; traded form positive after costs but 2+ robustness checks fail: ' + rbTxt(q)];
  return ['FAIL', !same ? 'sign flips between periods' : (Math.abs(r.tD) < 3.5 ? 'DISCOVER |t| below 3.5' : 'CONFIRM |t| below 2') + (r.trD !== null && r.trD !== undefined && !(r.trD > 0 && r.trC > 0) ? '; traded form loses after costs' : '')]; }
function addFam(title, block, note) { if (!block) { lines.push(`| **${title}** | | | NOT RUN | | |`); return; } lines.push(`| **${title}** ${note || ''} | | | ${luckTxt(block.luck)} | | |`);
  for (const r of block.rows) { nTests++; let g, cost;
    if (r.kind === 'traded') { g = gradeTraded(r); cost = `alpha ${s(r.aD)}% / ${s(r.aC)}% a year; rule ${s(r.cagrD)}% vs equal-vol holding ${s(r.holdEqD)}% (D), ${s(r.cagrC)}% vs ${s(r.holdEqC)}% (C)`; }
    else { g = gradeEvent(r); cost = `${s(r.bpD)} / ${s(r.bpC)} bp a day over normal` + (r.trD !== null && r.trD !== undefined ? `; traded: alpha t ${t(r.trD)} / ${t(r.trC)}` : '') + (r.totalBpD !== undefined ? `; whole move ${s(r.totalBpD)} / ${s(r.totalBpC)} bp against a 100 bp round trip` : ''); }
    if (g[0] === 'PASS*' || g[0] === 'PASS') { nPass++; pass.push(r); } else if (g[0] === 'WEAK') { nWeak++; weak.push(r); } else nFail++;
    lines.push(`| ${r.id} ${r.name}${r.k && r.kind === 'event' && !/next/.test(r.name) ? `, hold ${r.k}d` : ''} | ${t(r.tD)} | ${t(r.tC)} | | ${cost} | ${g[0]}: ${g[1]} |`); } }
const tr = rd('trend'), dp = rd('dips'), ca = rd('calendar'), wa = rd('washout'), bt = rd('btc'), mr = rd('miner_runs'), ms = rd('miner_soft');
addFam('Trend (panel)', tr && tr.trend); addFam('Sizing by volatility (panel)', tr && tr.vol); addFam('Dips (panel)', dp && dp.dips); addFam('Weekdays (panel)', ca && ca.weekday); addFam('Weekend / weekdays traded (panel)', ca && ca.weekend);
addFam('BTC leads, daily (panel without BTC)', bt && bt.lead); addFam('BTC as the trend filter (panel without BTC)', bt && bt.filter); addFam('BTC leads, hourly', bt && bt.hourly && bt.hourly.rows ? { rows: bt.hourly.rows } : null); addFam('Washout', wa && wa.washout);
if (mr) { const k = Object.keys(mr).map(Number).sort((a, b) => a - b), real = mr[0], slid = k.filter(x => x).map(x => mr[x]);
  lines.push(`| **Machine search** (${real ? real.ideas : '?'} ideas: singles and pairs, holds 1/3/7/14 days) | biggest \\|t\\| ${real ? real.maxA : 'n/a'} (slid: ${slid.map(z => z.maxA).join(', ')}) | | strict bar (4 and 2.5): real ${real ? real.strict : 'n/a'} vs slid ${slid.map(z => z.strict).join(',')}; soft bar (3 and 2): real ${real ? real.soft : 'n/a'} vs slid ${slid.map(z => z.soft).join(',')} | see RESULTS.md | ${real && slid.length && real.strict > Math.max(...slid.map(z => z.strict)) ? 'real above luck at the strict bar' : 'not above luck at the strict bar'}; ${real && slid.length && real.soft > 2 * Math.max(1, ...slid.map(z => z.soft)) ? 'clearly above luck at the soft bar' : 'not clearly above luck at the soft bar'} |`); }
else lines.push('| **Machine search** | | | NOT RUN | | |');
lines.push('', `Hand-written tests graded: ${nTests}. PASS: ${nPass}. WEAK (not proven): ${nWeak}. FAIL: ${nFail}. Marks are those of PLAN.md section 6 and note 3.`);
fs.writeFileSync(path.join(OUT, 'scoreboard.md'), lines.join('\n') + '\n'); console.log(lines.slice(-1)[0]);
console.log('PASS:', pass.map(r => `${r.id} ${r.name}${r.kind === 'event' ? ' k' + r.k : ''}`).join(' | ') || 'none'); console.log('WEAK:', weak.map(r => `${r.id} ${r.name}${r.kind === 'event' ? ' k' + r.k : ''} (${t(r.tD)}/${t(r.tC)})`).join(' | ') || 'none');
