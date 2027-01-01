// node report.js : turns results/*.json into results/tables.md (every table quoted in RESULTS.md comes from here).
'use strict';
const fs = require('fs'), path = require('path'), X = require('./lib.js'), F = require('./frozen.js');
const OUT = (process.env.ICT_OUT || path.join(__dirname, 'results')), J = f => { const p = path.join(OUT, f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p)) : null; };
const grid = J('grid.json'), tw = J('twins.json'), luck = J('luck.json'), wash = J('wash.json'), meta = J('meta.json'), peek = J('peek.json'), neigh = J('neigh.json'), trade = J('trade.json');
const L = [], P = s => L.push(s), bp = x => (x == null ? 'n/a' : (x * 1e4).toFixed(1)), tt = x => x.toFixed(1), f1 = x => (x == null ? 'n/a' : x.toFixed(0));
const TRAD = ['stock', 'eqETF', 'otherETF'], PANELS = Object.keys(X.PANELS), TFN = { D: 'daily', W: 'weekly' };
const cell = r => `${bp(r.A.m)} (${tt(r.A.t)}) / ${bp(r.B.m)} (${tt(r.B.t)})`;
const key = r => r.tf + '|' + r.panel + '|' + r.sig + '|' + r.k, G = new Map(grid.map(r => [key(r), r]));
const side = s => (s.endsWith('.L') ? 'BUY' : 'SELL'), lab = s => X.label(s) + (s.endsWith('.S') ? ' [bearish mirror]' : '');

P('# Tables (made by report.js from results/*.json; do not edit by hand)\n');
P('All returns are EXCESS returns in basis points per day in a position (1 bp = 0.01%), over that market\'s own normal day of the same kind, one number per day. A = discovery period, B = confirmation period. t-values in brackets.\n');

// ---- 1 data
P('## 1. Data\n'); P('| Bars | Panel | Markets | Missing | A / B split | Days A | Days B |'); P('|---|---|---|---|---|---|---|');
for (const m of meta.meta) P(`| ${TFN[m.tf]} | ${m.panel} | ${m.markets} | ${m.missing.join(' ') || 'none'} | ${m.split} | ${m.daysA} | ${m.daysB} |`);
P(`\nTests in the grid: ${grid.length}. Washout days found: ${meta.washDays}.\n`);

// ---- 2 luck
const SH = { D: [311, 733, 1217, 1999, 2741], W: [61, 147, 243, 400, 548] };
function luckCounts(f) { const real = grid.filter(f), out = { n: real.length, strict: real.filter(r => r.strict).length, soft: real.filter(r => r.soft).length, ls: [], lf: [] }; for (let i = 0; i < 5; i++) { const l = luck.filter(r => (r.tf === 'D' ? r.SH === SH.D[i] : r.SH === SH.W[i]) && f(r)); out.ls.push(l.filter(r => r.strict).length); out.lf.push(l.filter(r => r.soft).length); } return out; }
P('## 2. Luck check: how many "winners" the same grid finds when every signal is slid in time\n');
P('Strict = |t| >= 4 in A and same sign with |t| >= 2.5 in B. Soft = |t| >= 3 in A and |t| >= 2 in B.\n');
P('| Part of the grid | Tests | Real strict | Slid strict (5 runs) | Real soft | Slid soft (5 runs) |'); P('|---|---|---|---|---|---|');
const parts = [['everything', () => true], ['daily bars', r => r.tf === 'D'], ['weekly bars', r => r.tf === 'W'], ['tradable panels (stock, eqETF, otherETF)', r => TRAD.includes(r.panel)], ['signal-only panels (index, future, forex)', r => !TRAD.includes(r.panel)], ['buy signals', r => r.sig.endsWith('.L')], ['sell signals', r => r.sig.endsWith('.S')], ...PANELS.map(p => [p, r => r.panel === p])];
const LC = {}; for (const [n, f] of parts) { const c = (LC[n] = luckCounts(f)); P(`| ${n} | ${c.n} | ${c.strict} | ${c.ls.join(', ')} | ${c.soft} | ${c.lf.join(', ')} |`); }
P('');

// ---- 3 scoreboard: one row per idea and side
P('## 3. Scoreboard: one row per idea\n');
P('"Reference cell" is the stock panel, daily bars, hold 5. "Best cell" is the largest |t| in A over all holds, panels and both bar sizes (at least 100 days in A). "Soft passes" counts the cells of that idea that pass the soft mark, next to the average count over the 5 slid runs.\n');
P('| Idea | Side | Reference: A bp (t) / B bp (t) | Best cell | Best: A bp (t) / B bp (t) | Soft passes real / slid avg | Strict passes | Beyond plain at best cell: A t / B t | Net per trade at best cell, A / B bp | Verdict |'); P('|---|---|---|---|---|---|---|---|---|---|');
const ideas = [...new Set(grid.map(r => r.sig))];
// a combination is also compared with its own parts; those rows are shown but only the plain twins count for the pass mark
const isPart = (sig, t) => /[>]/.test(sig) && (['IFVG', 'DISP', 'LOWPW', 'PWB'].includes(t) || /^SW\d+$/.test(t));
const twinOk = r => { const base = r.sig.slice(0, -2), list = X.twins(base).filter(t => !isPart(base, t)); const s = Math.sign(r.A.m); let all = true, any = false; for (const t of list) { const q = tw.find(x => x.tf === r.tf && x.panel === r.panel && x.sig === r.sig && x.k === r.k && x.twin === t + r.sig.slice(-2)); if (!q) continue; any = true; if (!(Math.sign(q.A.m) === s && Math.sign(q.B.m) === s && Math.abs(q.A.t) >= 2 && Math.abs(q.B.t) >= 2)) all = false; } return any && all; };
const beyond = r => Math.sign(r.A1.m) === Math.sign(r.A.m) && Math.sign(r.B1.m) === Math.sign(r.A.m) && Math.abs(r.A1.t) >= 2.5 && Math.abs(r.B1.t) >= 2 && twinOk(r);
const tradable = r => TRAD.includes(r.panel) && r.sig.endsWith('.L') && r.net2A > 0 && r.net2B > 0 && Math.sign(r.lateA.m) === Math.sign(r.A.m) && Math.sign(r.lateB.m) === Math.sign(r.B.m) && Math.abs(r.lateA.m) >= 0.5 * Math.abs(r.A.m) && Math.abs(r.lateB.m) >= 0.5 * Math.abs(r.B.m);
const verdicts = [];
for (const sig of ideas) {
  const rs = grid.filter(r => r.sig === sig), ref = G.get('D|stock|' + sig + '|5') || rs.find(r => r.panel === 'stock' && r.k === 5), cand = rs.filter(r => r.A.n >= 100), best = cand.sort((a, b) => Math.abs(b.A.t) - Math.abs(a.A.t))[0];
  const soft = rs.filter(r => r.soft).length, strict = rs.filter(r => r.strict), ls = luck.filter(r => r.sig === sig && r.soft).length / 5;
  const pStrict = strict.filter(beyond), pTrade = pStrict.filter(tradable);
  let v = 'fail: no edge'; if (soft > 0) v = 'fail: soft only'; if (strict.length) v = 'fail: edge is the plain effect'; if (pStrict.length) v = sig.endsWith('.S') ? 'candidate STAY OUT (see text)' : 'fail: edge, not tradable'; if (pTrade.length) v = 'candidate BUY (see text)';
  verdicts.push({ sig, soft, strict: strict.length, beyond: pStrict.length, trade: pTrade.length, v });
  P(`| ${lab(sig)} \`${sig}\` | ${side(sig)} | ${ref ? cell(ref) : 'n/a'} | ${best ? `${TFN[best.tf]} ${best.panel} hold ${best.k}` : 'n/a'} | ${best ? cell(best) : 'n/a'} | ${soft} / ${ls.toFixed(1)} | ${strict.length} | ${best ? tt(best.A1.t) + ' / ' + tt(best.B1.t) : 'n/a'} | ${best && best.netA != null ? f1(best.netA) + ' / ' + f1(best.netB) : 'signal only'} | ${v} |`);
}
P('');
// every cell that passes the soft mark
P('### 3b. Every cell that passes the soft mark (real data)\n'); P('| Bars | Panel | Signal | Hold | A bp (t) / B bp (t) | Strict | Beyond plain A t / B t | Twin test ok | One bar late A bp (t) / B bp (t) | Net per trade A / B bp | At double cost A / B bp |'); P('|---|---|---|---|---|---|---|---|---|---|---|');
for (const r of grid.filter(r => r.soft).sort((a, b) => Math.abs(b.A.t) + Math.abs(b.B.t) - Math.abs(a.A.t) - Math.abs(a.B.t))) P(`| ${TFN[r.tf]} | ${r.panel} | \`${r.sig}\` | ${r.k} | ${cell(r)} | ${r.strict ? 'yes' : 'no'} | ${tt(r.A1.t)} / ${tt(r.B1.t)} | ${twinOk(r) ? 'yes' : 'no'} | ${bp(r.lateA.m)} (${tt(r.lateA.t)}) / ${bp(r.lateB.m)} (${tt(r.lateB.t)}) | ${r.netA == null ? 'signal only' : f1(r.netA) + ' / ' + f1(r.netB)} | ${r.net2A == null ? 'signal only' : f1(r.net2A) + ' / ' + f1(r.net2B)} |`);
if (!grid.some(r => r.soft)) P('| none | | | | | | | | | | |');
P('');

// ---- 4 headline
const H = F.HEADLINE;
P(`## 4. The headline: ${H.text} (\`${H.sig}\`)\n`);
for (const tf of ['D', 'W']) { P(`### ${TFN[tf]} bars: sweep of the 20-bar low, then inverse gap\n`); P('| Panel | Hold | A bp (t) / B bp (t) | Days A / B | Trades A / B | Beyond plain A bp (t) / B bp (t) | One bar late A bp (t) / B bp (t) | Net per trade A / B bp | At double cost A / B bp |'); P('|---|---|---|---|---|---|---|---|---|');
  for (const p of PANELS) for (const k of X.HZ) { const r = G.get(`${tf}|${p}|${H.sig}|${k}`); if (!r) continue; P(`| ${p} | ${k} | ${cell(r)} | ${r.A.n} / ${r.B.n} | ${r.ent[0]} / ${r.ent[1]} | ${bp(r.A1.m)} (${tt(r.A1.t)}) / ${bp(r.B1.m)} (${tt(r.B1.t)}) | ${bp(r.lateA.m)} (${tt(r.lateA.t)}) / ${bp(r.lateB.m)} (${tt(r.lateB.t)}) | ${r.netA == null ? 'signal only' : f1(r.netA) + ' / ' + f1(r.netB)} | ${r.net2A == null ? 'signal only' : f1(r.net2A) + ' / ' + f1(r.net2B)} |`); } P(''); }
P('### All sweep-then-inverse-gap variants, daily bars, hold 5\n'); P('| Signal | stock | eqETF | otherETF | index | future | forex |'); P('|---|---|---|---|---|---|---|');
for (const s of [...X.NS.map(N => `SW${N}>IFVG`), 'PWP>IFVG', 'PWB>IFVG', 'IFVG', ...X.NS.map(N => `SW${N}`), 'SWPW']) for (const sd of ['.L', '.S']) P(`| ${lab(s + sd)} \`${s + sd}\` | ${PANELS.map(p => { const r = G.get(`D|${p}|${s + sd}|5`); return r ? cell(r) : 'n/a'; }).join(' | ')} |`);
P('');

// ---- 5 twins
P('## 5. ICT signal against its plain twin (tradable panels, daily bars)\n');
P('"Twin only" = the plain twin fired and the ICT signal did not. "ICT minus twin only" is measured on days that have both kinds of position (paired); the unpaired Welch t is in square brackets.\n');
for (const k of [3, 5, 10]) { P(`### Hold ${k}\n`); P('| Panel | ICT signal | Plain twin | ICT: A bp (t) / B bp (t) | Twin only: A bp (t) / B bp (t) | ICT minus twin only: A bp (t) [Welch] / B bp (t) [Welch] |'); P('|---|---|---|---|---|---|');
  for (const q of tw.filter(q => q.tf === 'D' && q.k === k && TRAD.includes(q.panel))) { const r = G.get(`D|${q.panel}|${q.sig}|${k}`); P(`| ${q.panel} | \`${q.sig}\` | \`${q.twin}\` | ${cell(r)} | ${bp(q.onlyA.m)} (${tt(q.onlyA.t)}) / ${bp(q.onlyB.m)} (${tt(q.onlyB.t)}) | ${bp(q.A.m)} (${tt(q.A.t)}) [${tt(q.A.wt)}] / ${bp(q.B.m)} (${tt(q.B.t)}) [${tt(q.B.wt)}] |`); } P(''); }
P('### Weekly bars, hold 5 weeks\n'); P('| Panel | ICT signal | Plain twin | ICT: A bp (t) / B bp (t) | Twin only: A bp (t) / B bp (t) | ICT minus twin only: A bp (t) [Welch] / B bp (t) [Welch] |'); P('|---|---|---|---|---|---|');
for (const q of tw.filter(q => q.tf === 'W' && q.k === 5 && TRAD.includes(q.panel))) { const r = G.get(`W|${q.panel}|${q.sig}|5`); P(`| ${q.panel} | \`${q.sig}\` | \`${q.twin}\` | ${cell(r)} | ${bp(q.onlyA.m)} (${tt(q.onlyA.t)}) / ${bp(q.onlyB.m)} (${tt(q.onlyB.t)}) | ${bp(q.A.m)} (${tt(q.A.t)}) [${tt(q.A.wt)}] / ${bp(q.B.m)} (${tt(q.B.t)}) [${tt(q.B.wt)}] |`); }
P('');
// how often does the twin test favour ICT?
{ const plain = tw.filter(q => TRAD.includes(q.panel) && !isPart(q.sig.slice(0, -2), q.twin.slice(0, -2))); let pos = 0, neg = 0, sigp = 0, sign = 0, both = 0; for (const q of plain) { const s = q.sig.endsWith('.L') ? 1 : -1; if (s * q.A.m > 0) pos++; else neg++; if (s * q.A.t >= 2) sigp++; if (s * q.A.t <= -2) sign++; if (s * q.A.t >= 2 && s * q.B.t >= 2) both++; }
  P(`Count over all ${plain.length} plain-twin comparisons on tradable panels (both bar sizes, all holds): ICT better than twin-only in A (right sign) in ${pos}, worse in ${neg}; better with t >= 2 in A in ${sigp}, worse with t <= -2 in ${sign}; better with t >= 2 in BOTH periods in ${both}.\n`); }

// ---- 6 washout
if (wash && wash.length) { P('## 6. Bullish sweeps and the known washout days (daily bars)\n'); P('"On washout" = the sweep fired on a washout day. "Rest" = the other markets of the panel bought on the same washout days.\n');
  for (const k of [3, 5]) { P(`### Hold ${k}\n`); P('| Panel | Signal | Sweep on washout days: A bp (t) / B bp (t) | Sweep on other days: A bp (t) / B bp (t) | Every market on washout days: A bp (t) / B bp (t) | Sweepers minus rest, same days: A bp (t) / B bp (t) |'); P('|---|---|---|---|---|---|');
    for (const q of wash.filter(q => q.k === k)) P(`| ${q.panel} | \`${q.sig}\` | ${bp(q.onA.m)} (${tt(q.onA.t)}) / ${bp(q.onB.m)} (${tt(q.onB.t)}) | ${bp(q.offA.m)} (${tt(q.offA.t)}) / ${bp(q.offB.m)} (${tt(q.offB.t)}) | ${bp(q.allA.m)} (${tt(q.allA.t)}) / ${bp(q.allB.m)} (${tt(q.allB.t)}) | ${bp(q.vsRestA.m)} (${tt(q.vsRestA.t)}) / ${bp(q.vsRestB.m)} (${tt(q.vsRestB.t)}) |`); P(''); } }

// ---- 7 neighbours
if (neigh) { P('## 7. Neighbour settings (one setting changed at a time)\n'); const keys = [...new Set(neigh.map(r => r.tf + '|' + r.panel + '|' + r.sig))];
  for (const kk of keys) { const [tf, panel, sig] = kk.split('|'); P(`### \`${sig}\`, ${TFN[tf]} bars, ${panel}\n`); P('| Setting | ' + X.HZ.map(k => 'hold ' + k).join(' | ') + ' |'); P('|---|' + X.HZ.map(() => '---').join('|') + '|');
    for (const v of [...new Set(neigh.map(r => r.variant))]) P(`| ${v} | ${X.HZ.map(k => { const r = neigh.find(r => r.tf === tf && r.panel === panel && r.sig === sig && r.variant === v && r.k === k); return r ? cell(r) : 'n/a'; }).join(' | ')} |`); P(''); } }

// ---- 8 backtests
if (trade) { P('## 8. Backtests against holding (shared engine, costs included, T-bill on idle cash)\n'); P('Each market has an equal sleeve; a sleeve is in the market for the hold after a signal and in T-bills otherwise. "Holding" = the same markets held all the time in the same sleeves.\n');
  P('| Rule | Markets | Period | Version | Per year | Vol | Sharpe | Worst drop | Time invested | Holding: per year / vol / Sharpe / worst drop | Alpha per year (t) | Excess per year at holding\'s risk: rule / holding |'); P('|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const r of trade) P(r.n === 0 ? `| ${r.sig} hold ${r.hold} | ${r.uni} | ${r.from}-${r.to} | ${r.tag} | no data | | | | | | | |` : `| \`${r.sig}\` hold ${r.hold} | ${r.uni} | ${r.from}-${r.to} | ${r.tag} | ${r.cagr}% | ${r.vol}% | ${r.sharpe} | ${r.maxdd}% | ${r.exposure}% | ${r.holdCagr}% / ${r.holdVol}% / ${r.holdSharpe} / ${r.holdMaxdd}% | ${r.alphaYr}% (${r.alphaT}) | ${r.atHoldRisk}% / ${r.holdExcess}% |`); P(''); }

// ---- 9 peek
if (peek) { P('## 9. Peek test\n'); for (const tf of ['D', 'W']) { const q = peek.byTf[tf]; P(`- ${TFN[tf]} bars: ${q.markets} markets, ${q.signals} signal series each, ${q.checked} values rebuilt on shortened data, mismatches: **${q.mismatches}**`); }
  const c = peek.cheat; P(`- Proof that the test bites: a swing low used on its own bar (three bars before it can be known) gives ${c.cheatMismatches} mismatches in ${c.checked} values. The same swing low used when it is really known gives ${c.honestMismatches}.`);
  P(`- Size of the trap (stock panel, hold 5): the cheating version shows a FAKE ${c.cheatHold5.A.bp} bp/day (t ${c.cheatHold5.A.t}) in A and ${c.cheatHold5.B.bp} bp/day (t ${c.cheatHold5.B.t}) in B. The honest version shows ${c.honestHold5.A.bp} bp/day (t ${c.honestHold5.A.t}) and ${c.honestHold5.B.bp} bp/day (t ${c.honestHold5.B.t}).\n`); }


// ---- engine and data checks
const extra = J('extra.json');
if (extra) { P('## 9b. Engine and data checks (extra_checks.js)\n');
  P('Known washout result measured with this engine (SPY, bought at the next open after a washout day, 1999-2016):\n'); P('| Hold | Excess bp/day | t | Days in position | Trades | Per trade above normal |'); P('|---|---|---|---|---|---|'); for (const r of extra.washout) P(`| ${r.k} | ${r.bpDay} | ${r.t} | ${r.days} | ${r.trades} | ${r.perTradePct}% |`);
  P('\nNext bar\'s open-to-close excess return after a close in the bottom fifth or top fifth of the bar, bp (t):\n'); P('| Panel | Bottom fifth, A | Bottom fifth, B | Top fifth, A | Top fifth, B | One bar later: bottom A / B | One bar later: top A / B |'); P('|---|---|---|---|---|---|---|');
  const q = x => `${x.bp} (${x.t})`; for (const r of extra.closePos) P(`| ${r.panel} | ${q(r.bottom.A)} | ${q(r.bottom.B)} | ${q(r.top.A)} | ${q(r.top.B)} | ${q(r.bottomLate.A)} / ${q(r.bottomLate.B)} | ${q(r.topLate.A)} / ${q(r.topLate.B)} |`);
  P('\nAre the bars joined up? Share of bars whose previous close lies outside the bar\'s own high-low range:\n'); P('| Panel | Period | Bars | Open equals previous close | Previous close outside this bar\'s range |'); P('|---|---|---|---|---|'); for (const r of extra.bars) P(`| ${r.panel} | ${r.period} | ${r.bars} | ${r.openEqualsPrevClose}% | ${r.prevCloseOutsideNextRange}% |`);
  P('\nSofter descriptive count, decided after seeing that nothing passed (not a pass mark): cells with |t| >= 2 in both periods, same sign.\n'); for (const k in extra.hint) { const h = extra.hint[k]; P(`- ${k}: real ${h.real}, slid ${h.slid.join(', ')}. Real cells: ${h.cells.join('; ') || 'none'}`); } P(''); }
// ---- compact scoreboard for RESULTS.md and the pull request
{ const SB = []; SB.push('| Idea | Side | Stocks, daily, hold 5: discovery t / confirmation t | Stock ETFs, daily, hold 5: discovery t / confirmation t | Largest discovery t anywhere (where) and its confirmation t | Cells passing the soft mark: real / average of 5 slid runs | After costs, stocks hold 5: net bp per trade A / B | Result |'); SB.push('|---|---|---|---|---|---|---|---|');
  for (const sig of ideas) { const rs = grid.filter(r => r.sig === sig), a = G.get('D|stock|' + sig + '|5'), b = G.get('D|eqETF|' + sig + '|5'), best = rs.filter(r => r.A.n >= 100).sort((x, y) => Math.abs(y.A.t) - Math.abs(x.A.t))[0], soft = rs.filter(r => r.soft).length, ls = luck.filter(r => r.sig === sig && r.soft).length / 5;
    SB.push(`| ${X.label(sig)}${rs.some(r => r.tf === 'W') ? '' : ' (daily only)'} | ${sig.endsWith('.L') ? 'buy' : 'sell (mirror)'} | ${tt(a.A.t)} / ${tt(a.B.t)} | ${tt(b.A.t)} / ${tt(b.B.t)} | ${tt(best.A.t)} (${TFN[best.tf]}, ${best.panel}, hold ${best.k}) then ${tt(best.B.t)} | ${soft} / ${ls.toFixed(1)} | ${sig.endsWith('.L') ? f1(a.netA) + ' / ' + f1(a.netB) : 'not a buy'} | ${verdicts.find(v => v.sig === sig).v} |`); }
  fs.writeFileSync(path.join(OUT, 'scoreboard.md'), SB.join('\n') + '\n'); }

// ---- 10 full detail
P('## 10. Every cell of the grid\n');
for (const tf of ['D', 'W']) for (const p of PANELS) { P(`### ${TFN[tf]} bars, ${p}\n`); P('| Signal | ' + X.HZ.map(k => 'hold ' + k).join(' | ') + ' |'); P('|---|' + X.HZ.map(() => '---').join('|') + '|');
  for (const sig of X.grid(tf)) P(`| \`${sig}\` | ${X.HZ.map(k => { const r = G.get(`${tf}|${p}|${sig}|${k}`); return r ? cell(r) + (r.strict ? ' **STRICT**' : r.soft ? ' *soft*' : '') : 'n/a'; }).join(' | ')} |`); P(''); }
fs.writeFileSync(path.join(OUT, 'tables.md'), L.join('\n') + '\n'); fs.writeFileSync(path.join(OUT, 'verdicts.json'), JSON.stringify({ luck: LC, verdicts }));
const all = LC.everything; console.log(`tables.md written. tests ${all.n}: strict real ${all.strict} vs slid ${all.ls.join(',')}; soft real ${all.soft} vs slid ${all.lf.join(',')}`);
console.log('ideas with a strict cell:', verdicts.filter(v => v.strict).map(v => v.sig).join(' ') || 'none');
console.log('ideas that also beat the plain twin and state benchmark:', verdicts.filter(v => v.beyond).map(v => v.sig).join(' ') || 'none');
console.log('of those, tradable after double cost and one bar late:', verdicts.filter(v => v.trade).map(v => v.sig).join(' ') || 'none');
