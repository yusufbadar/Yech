// node report.js -> out/TABLES.md : every table in RESULTS.md, built from out/*.json. No number is typed by hand.
const fs = require('fs'), path = require('path'), { forEntry, BASE_N } = require('./designs.js');
const OUT = process.env.EX_OUT || path.join(__dirname, 'out'), J = f => JSON.parse(fs.readFileSync(path.join(OUT, f + '.json')));
const R = { random: J('random'), dip: J('dip'), trend: J('trend') }, LK = J('luck'), SZ = J('sizing'), EX = J('extra'), PK = J('peek');
const ENT = ['random', 'dip', 'trend'], NAME = { random: 'RANDOM entries (the placebo)', dip: 'DIP entries (washout day)', trend: 'TREND entries (55-day high above the 200-day average)' };
const f = (x, d = 2) => x === x && x != null && isFinite(x) ? x.toFixed(d) : 'n/a', sg = (x, d = 2) => x === x && x != null && isFinite(x) ? (x > 0 ? '+' : '') + x.toFixed(d) : 'n/a';
const mean = a => a.reduce((p, q) => p + q, 0) / a.length, W = [];
const P = s => W.push(s), tbl = (head, rows) => { P('| ' + head.join(' | ') + ' |'); P('|' + head.map(() => '---').join('|') + '|'); for (const r of rows) P('| ' + r.join(' | ') + ' |'); P(''); };
// where a design's real t sits against its five shuffled-world t values (same markets, 1999-2016)
function vsShuffle(e, i) { const r = LK.nul.real[e].t[i], s = LK.nul.shuffles.map(x => x[e].t[i]); return { real: r, lo: Math.min(...s), hi: Math.max(...s), mean: mean(s), tag: r < Math.min(...s) ? 'worse' : r > Math.max(...s) ? 'better' : 'same', hurts: LK.nul.shuffles.filter(x => x[e].verdicts[i] === 'HURTS').length, imp: LK.nul.shuffles.filter(x => x[e].verdicts[i] === 'IMPROVES').length }; }
const slidCount = (e, i, v) => e === 'random' ? null : Object.values(LK.slid[e]).filter(x => x.verdicts[i] === v).length;

P('<!-- built by report.js; do not edit by hand -->');
P('## Tables'); P('');
// ---------- data
P('### T0. Data used'); P('');
tbl(['Entry', 'Markets (ETF / stock)', 'Trades, discovery', 'Trades, confirmation', 'Base exit', 'Base: average trade', 'Base: Sharpe disc / conf'],
  ENT.map(e => { const r = R[e], b = r.main.find(s => s.id === r.base); return [e + (e === 'dip' ? ` (${r.signalDays} washout days since 1998)` : e === 'random' ? ' (ten seeds pooled)' : ''), `${r.markets.etf.length} / ${r.markets.stock.length}`, b.disc.n, b.conf.n, `sell after ${BASE_N[e]} days`, f(b.full.avg) + '%', `${f(b.disc.sharpe)} / ${f(b.conf.sharpe)}`]; }));
P(`Calendar ${R.random.calendar[0]} to ${R.random.calendar[1]}. Bars clamped as bad prints (rule in PLAN.md): ${R.random.clamped.map(([s, n]) => `${s} ${n}`).join(', ') || 'none'}.`); P('');
P(`Peek test (signals and trades rebuilt on data cut short at 8 points): ${ENT.map(e => `${e} ${PK[e].signalMismatches + PK[e].tradeMismatches} mismatches in ${PK[e].signalsChecked + PK[e].tradesChecked} checks`).join('; ')}. Control (a rule that looks at tomorrow): ${PK.cheat.signalMismatches} mismatches, so the test does catch cheating.`); P('');

// ---------- condensed scoreboard by family
P('### T1. Scoreboard by family (every design is listed one by one in T5 to T7)'); P('');
P('t = equal-risk difference from the base exit of that entry (negative = worse than just selling after N days). "Against shuffled" = where the real t sits against the same design in five worlds where no exit can truly work: worse / same / better than its built-in price.'); P('');
{ const rows = []; for (const e of ENT) { const r = R[e], groups = [...new Set(r.main.map(s => s.group))];
  for (const g of groups) { const ix = r.main.map((s, i) => s.group === g && s.id !== r.base ? i : -1).filter(i => i >= 0); if (!ix.length) continue;
    const td = ix.map(i => r.main[i].disc.t), tc = ix.map(i => r.main[i].conf.t), tp = ix.map(i => r.main[i].t), c2 = ix.map(i => r.cost2[i].t), vs = ix.map(i => vsShuffle(e, i)), cnt = w => ix.filter(i => r.verdicts[i] === w).length;
    rows.push([e, g, ix.length, `${sg(Math.min(...td), 1)} to ${sg(Math.max(...td), 1)}`, `${sg(Math.min(...tc), 1)} to ${sg(Math.max(...tc), 1)}`, `${sg(Math.min(...tp), 1)} to ${sg(Math.max(...tp), 1)}`, `${sg(Math.min(...c2), 1)} to ${sg(Math.max(...c2), 1)}`,
      `${vs.filter(v => v.tag === 'worse').length} / ${vs.filter(v => v.tag === 'same').length} / ${vs.filter(v => v.tag === 'better').length}`, `${f(mean(vs.map(v => v.hurts)), 1)} / ${f(mean(vs.map(v => v.imp)), 1)}`, cnt('IMPROVES'), cnt('HURTS'), cnt('ONLY FEELS SAFE'), cnt('NO REAL DIFFERENCE'), cnt('IMPROVES') ? 'see T5-T7' : 'FAIL (none improves)']); } }
  tbl(['Entry', 'Family', 'Designs', 'Discovery t', 'Confirmation t', 'Pooled t', 'Pooled t at double cost', 'Against shuffled: worse / same / better', 'Of 5 shuffles, average HURTS / IMPROVES per design', 'IMPROVES', 'HURTS', 'ONLY FEELS SAFE', 'NO REAL DIFFERENCE', 'Pass?'], rows); }

P('Totals per entry (117 exit designs each). "Stop-type" = the 108 designs that are not a plain time exit or a target alone.'); P('');
tbl(['Entry', 'IMPROVES', 'HURTS', 'HURTS if the bar were 4 instead of 3.5', 'ONLY FEELS SAFE', 'NO REAL DIFFERENCE', 'Pooled t below zero', 'Below zero in both periods', 'Above zero in both periods', 'Stop-type designs with t below zero in both periods', 'Stop-type designs whose worst drop at equal risk is bigger than the base\'s', 'Designs that lift the win rate by 5 points or more'],
  ENT.map(e => { const r = R[e], B = r.main.find(s => s.id === r.base), X = r.main.map((s, i) => ({ s, v: r.verdicts[i] })).filter(x => x.s.id !== r.base), st = X.filter(x => x.s.group !== 'time' && x.s.group !== 'target'), c = w => X.filter(x => x.v === w).length;
    return [e, c('IMPROVES'), c('HURTS'), X.filter(x => x.v === 'HURTS' && x.s.t <= -4).length, c('ONLY FEELS SAFE'), c('NO REAL DIFFERENCE'), X.filter(x => x.s.t < 0).length, X.filter(x => x.s.disc.t < 0 && x.s.conf.t < 0).length, X.filter(x => x.s.disc.t > 0 && x.s.conf.t > 0).length, `${st.filter(x => x.s.disc.t < 0 && x.s.conf.t < 0).length} of ${st.length}`, `${st.filter(x => x.s.full.dd10 < B.full.dd10).length} of ${st.length}`, X.filter(x => x.s.full.win - B.full.win >= 5).length]; }));
// ---------- luck counts
P('### T2. Luck and engine checks: how many verdicts the same grid gives when it should give none'); P('');
{ const c = (v, w) => v.filter(x => x === w).length, rows = [];
  for (const e of ENT) { rows.push([e, 'REAL data, all markets, full period', R[e].trades, c(R[e].verdicts, 'IMPROVES'), c(R[e].verdicts, 'HURTS')]);
    rows.push([e, `real data, the ${LK.nul.markets.length} markets with full history, 1999-2016`, LK.nul.real[e].trades, c(LK.nul.real[e].verdicts, 'IMPROVES'), c(LK.nul.real[e].verdicts, 'HURTS')]);
    LK.nul.shuffles.forEach((s, k) => rows.push([e, `shuffled days, run ${k + 1} (same markets)`, s[e].trades, c(s[e].verdicts, 'IMPROVES'), c(s[e].verdicts, 'HURTS')]));
    if (LK.slid[e]) for (const k of Object.keys(LK.slid[e])) rows.push([e, `signals slid by ${k} days`, LK.slid[e][k].trades, c(LK.slid[e][k].verdicts, 'IMPROVES'), c(LK.slid[e][k].verdicts, 'HURTS')]); }
  tbl(['Entry', 'Run', 'Trades simulated (all years)', 'IMPROVES (of 117)', 'HURTS (of 117)'], rows); }

P('Reading added after the first run (plan, appendix A3): where each design\'s real t sits against its own five shuffled values. By chance alone a real value lands below all five about 1 time in 6 (about 20 of 117 designs) and above all five just as often.'); P('');
tbl(['Entry', 'Real t below all five shuffles (worse than the built-in price)', 'Inside the shuffled range', 'Above all five (better)'], ENT.map(e => { const v = R[e].main.map((s, i) => i === R[e].main.findIndex(x => x.id === R[e].base) ? null : vsShuffle(e, i).tag).filter(Boolean); return [e, v.filter(x => x === 'worse').length, v.filter(x => x === 'same').length, v.filter(x => x === 'better').length]; }));
// ---------- appended follow-ups
P('### T3. Follow-ups appended to the plan (2027-01-01)'); P('');
P('**A1. The same stop, checked only at the close (sold at the next open), with the base time exit.** t against the base exit, and against the intraday version of the same stop.'); P('');
{ const rows = []; for (let k = 0; k < 9; k++) { const row = []; for (const e of ENT) { const a = EX.A1[e], s = a.main[10 + k], si = a.main[1 + k], v = a.vsIntraday[k]; if (!row.length) row.push(s.words.replace(/ checked.*/, ''));
    row.push(`${sg(si.t, 1)}`, `${sg(s.disc.t, 1)} / ${sg(s.conf.t, 1)} / **${sg(s.t, 1)}**`, `${sg(v.disc, 1)} / ${sg(v.conf, 1)} / **${sg(v.t, 1)}**`, a.verdicts[10 + k]); } rows.push(row); }
  tbl(['Stop', ...ENT.flatMap(e => [`${e}: intraday stop, pooled t vs base`, `${e}: close-only, t vs base (disc / conf / pooled)`, `${e}: close-only vs intraday (disc / conf / pooled)`, `${e}: verdict of close-only`])], rows); }
P('**A2. What price did after an intraday stop-out** (random entries, base exit 20 days). "Same-day close" = that day\'s close against the stop fill. "vs normal" = the move from that close over the next days, minus the same market\'s normal move over the same span. One number per day; t in brackets.'); P('');
{ const rows = []; for (const k of Object.keys(EX.A2)) for (const pk of ['disc', 'conf']) { const r = EX.A2[k][pk]; rows.push([k.replace('p', '').replace('a', '') + (k[0] === 'p' ? '% stop' : '-ATR stop'), pk === 'disc' ? 'discovery' : 'confirmation', f(100 * (r.intraday + r.gapped) / r.trades, 0) + '%', f(100 * r.gapped / (r.intraday + r.gapped), 0) + '%', sg(r.gapWorse) + '%',
    `${sg(r.same.mean)}% (${f(r.same.t, 1)})`, `${sg(r.ex1.mean)}% (${f(r.ex1.t, 1)})`, `${sg(r.ex5.mean)}% (${f(r.ex5.t, 1)})`, `${sg(r.ex20.mean)}% (${f(r.ex20.t, 1)})`]); }
  tbl(['Stop', 'Period', 'Trades stopped', 'Of those, gapped through', 'Average gap fill against the stop price', 'Same-day close against the fill', 'Next day vs normal', 'Next 5 days vs normal', 'Next 20 days vs normal'], rows); }
P('**A4. The candidate default bracket** (10% stop checked at the close, +30% target, no trailing stop, no time exit). Picked after looking, so these open-year numbers flatter it.'); P('');
tbl(['Entry', 'Trades', 'Average trade', 'Win rate', 'Won per $1 lost', 'Days held', 'Worst trade', 'Sharpe disc / conf', 't vs base (disc / conf / pooled)', 'Double cost, pooled t', 'One bar late, pooled t', 't vs the same bracket with an intraday stop', 't vs textbook bracket, 2-ATR stop and 2R target (disc / conf / pooled)', 'Verdict'],
  ENT.map(e => { const a = EX.A4[e], d = a.main[1]; return [e, d.full.n, f(d.full.avg) + '%', f(d.full.win, 1) + '%', f(d.full.pf), f(d.full.days, 0), f(d.full.worst, 0) + '%', `${f(d.disc.sharpe)} / ${f(d.conf.sharpe)}`, `${sg(d.disc.t, 1)} / ${sg(d.conf.t, 1)} / ${sg(d.t, 1)}`, sg(a.cost2[1].t, 1), sg(a.late[1].t, 1), sg(a.vsIntradayTwin.t, 1), `${sg(a.vsTextbook.disc, 1)} / ${sg(a.vsTextbook.conf, 1)} / ${sg(a.vsTextbook.t, 1)}`, a.verdicts[1]]; }));

P('**Trap: stop and target inside one bar.** Main rule = the stop came first. Optimistic bound = the target came first. The designs where the choice matters most:'); P('');
{ const rows = []; for (const e of ENT) { const r = R[e], gap = r.main.map((s, i) => [r.optim[i].full.avg - s.full.avg, i]).sort((p, q) => q[0] - p[0]).slice(0, 4);
    for (const [g, i] of gap) rows.push([e, r.main[i].id, r.main[i].words, f(r.main[i].full.avg) + '%', f(r.optim[i].full.avg) + '%', f(r.main[i].full.win, 1) + '%', f(r.optim[i].full.win, 1) + '%', sg(r.main[i].t, 1), sg(r.optim[i].t, 1)]); }
  tbl(['Entry', 'Design', 'In words', 'Average trade, stop first', 'Average trade, target first', 'Win rate, stop first', 'Win rate, target first', 'Pooled t, stop first', 'Pooled t, target first'], rows);
  const flips = ENT.map(e => `${e}: ${R[e].main.filter((s, i) => Math.sign(s.t) !== Math.sign(R[e].optim[i].t) && s.id !== R[e].base).length}`).join(', '); P(`Designs whose pooled t changes sign between the two assumptions: ${flips} (of 117 each).`); P(''); }
// ---------- sizing
P('### T4. Sizing (each against a fixed amount per trade on the same exit)'); P('');
for (const e of ENT) { const s = SZ[e]; P(`**${NAME[e]}**, N = ${BASE_N[e]} days`); P('');
  tbl(['Sizing', 'Compared with', 'Average trade (in units of a normal stake)', 'Win rate', 'Won per $1 lost', 'Worst trade (units of a normal stake)', 'Sharpe disc / conf', 'Worst drop at equal risk, disc / conf', 't disc', 't conf', 't pooled', 'ETF t', 'Stock t', 'Double cost t', 'Verdict'],
    s.main.map((r, i) => [r.words, r.id === r.base ? '(base)' : r.base === 'FIX_TN' ? 'fixed, time exit' : 'fixed, 2-ATR stop', f(r.full.avg) + '%', f(r.full.win, 1) + '%', f(r.full.pf), f(r.full.worst, 0) + '%', `${f(r.disc.sharpe)} / ${f(r.conf.sharpe)}`, `${f(r.disc.dd10, 1)}% / ${f(r.conf.dd10, 1)}%`, ...(r.id === r.base ? ['', '', '', '', '', ''] : [sg(r.disc.t, 1), sg(r.conf.t, 1), sg(r.t, 1), sg(r.tE, 1), sg(r.tS, 1), sg(s.cost2[i].t, 1)]), s.verdicts[i]]));
  P(`Kelly, measured on the discovery period and applied to the confirmation period (mean/variance leverage = ${f(s.kelly.f)} times the tested stake):`); P('');
  tbl(['Size', 'Leverage on the tested stake', 'Growth per year over T-bills, 2007-2016', 'Worst drop, 2007-2016', ''], s.kelly.rows.map(k => [k.name, f(k.lev) + 'x', f(k.growth, 1) + '%', f(k.dd, 1) + '%', k.dead ? 'ACCOUNT WIPED OUT' : ''])); }

// ---------- full per-entry tables
let tno = 5;
for (const e of ENT) { const r = R[e], { list } = forEntry(e), bi = r.main.findIndex(s => s.id === r.base), B = r.main[bi];
  P(`### T${tno++}. ${NAME[e]}: every design, as a difference from "same entry, sell after ${BASE_N[e]} days, no stop"`); P('');
  P(`Base row shows the base's own values; every other row shows design minus base (win rate and Sharpe in points). Full dev period unless marked. "Cost per day held" is the cost itself, not a difference. Trades: ${B.full.n}${e === 'random' ? ' (ten seeds; losing runs are the average of the ten single-seed runs)' : ''}. "Worst run" = longest run of losing trades on one chart (median market / worst market). "Worst drop, same stake" = the account's worst drop as a multiple of the base's, with the same money in every trade; "at equal risk" = difference in points after scaling every design to 10% yearly volatility. t columns: equal-risk difference (PLAN.md); "same length" = against the plain time exit with the nearest holding time; "optimistic" = target-before-stop bar rule; "shuffled" = range of t in five shuffled-day worlds and where the real value (same markets) sits.`); P('');
  const run = i => e === 'random' ? r.seedRun[i] : [r.main[i].full.runMed, r.main[i].full.runMax];
  const rows = r.main.map((s, i) => { const F = s.full, v = vsShuffle(e, i), isB = i === bi, ru = run(i), rb = run(bi), sl = slidCount(e, i, r.verdicts[i]);
    if (isB) return [`**${s.id}** (base)`, s.words, f(F.days, 1), f(F.avg) + '%', f(F.perDay, 1), f(F.perDay - r.cost2[i].full.perDay, 2), f(F.win, 1) + '%', f(F.pf), f(F.worst, 0) + '%', `${f(ru[0], 0)} / ${f(ru[1], 0)}`, '1.00x (' + f(F.dd, 1) + '%)', f(F.dd10, 1) + '%', `${f(s.disc.sharpe)} / ${f(s.conf.sharpe)}`, '', '', '', '', '', '', '', '', '', '', '', 'BASE'];
    return [s.id, s.words, f(F.days, 1), sg(F.avg - B.full.avg), sg(F.perDay - B.full.perDay, 1), f(F.perDay - r.cost2[i].full.perDay, 2), sg(F.win - B.full.win, 1), sg(F.pf - B.full.pf), sg(F.worst - B.full.worst, 0), `${sg(ru[0] - rb[0], 0)} / ${sg(ru[1] - rb[1], 0)}`, f(F.dd / B.full.dd) + 'x', sg(F.dd10 - B.full.dd10, 1), `${sg(s.disc.sharpe - B.disc.sharpe)} / ${sg(s.conf.sharpe - B.conf.sharpe)}`,
      sg(s.disc.t, 1), sg(s.conf.t, 1), `**${sg(s.t, 1)}**`, s.group === 'time' ? '' : `${sg(s.tMatch, 1)} (${s.match})`, sg(s.tE, 1), sg(s.tS, 1), sg(r.cost2[i].t, 1), sg(r.optim[i].t, 1), sg(r.late[i].t, 1), `${sg(v.lo, 1)} to ${sg(v.hi, 1)}: ${v.tag}`, e === 'random' ? `${f(Math.min(...r.seedT[i]), 1)} to ${f(Math.max(...r.seedT[i]), 1)}` : `${sl} of 5`, r.verdicts[i]]; });
  tbl(['Design', 'In words', 'Days held', 'Average trade', 'Per day held, bp', 'Cost per day held, bp', 'Win rate', 'Won per $1 lost', 'Worst trade', 'Worst run', 'Worst drop, same stake', 'Worst drop at equal risk', 'Sharpe disc / conf', 't disc', 't conf', 't pooled', 't vs same length', 'ETF t', 'Stock t', 'Double cost t', 'Optimistic t', 'One bar late t', 'Shuffled', e === 'random' ? 'Pooled t, range over ten seeds' : 'Slid-signal runs with the same verdict', 'Verdict'], rows); }
fs.writeFileSync(path.join(OUT, 'TABLES.md'), W.join('\n') + '\n');
// RESULTS.md = RESULTS_src.md with {{T0}}..{{T7}} replaced by the sections above and {{FILE:name}} by a file from out/
{ const sec = {}; let cur = null; for (const line of W) { const m = /^### (T\d+)\./.exec(line); if (m) { cur = m[1]; sec[cur] = []; } if (cur) sec[cur].push(line); }
  const src = path.join(__dirname, 'RESULTS_src.md'); if (fs.existsSync(src) && !process.env.EX_OUT) { let t = fs.readFileSync(src, 'utf8');
    t = t.replace(/\{\{(T\d+)\}\}/g, (_, k) => (sec[k] || ['(missing ' + k + ')']).join('\n')).replace(/\{\{FILE:([^}]+)\}\}/g, (_, n) => fs.existsSync(path.join(OUT, n)) ? fs.readFileSync(path.join(OUT, n), 'utf8').trim().replace(/^#{2,3} (.*)$/gm, '**$1**') : '(missing ' + n + ')');
    fs.writeFileSync(path.join(__dirname, 'RESULTS.md'), t); console.log('wrote RESULTS.md'); } } console.log('wrote out/TABLES.md', W.length, 'lines');
