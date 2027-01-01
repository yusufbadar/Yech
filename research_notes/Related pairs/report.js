// node report.js -> out/report.md : tables built from out/search.json, with the pass marks of PLAN.md applied mechanically.
const fs=require('fs'),path=require('path');const J=JSON.parse(fs.readFileSync(path.join(__dirname,'out','search.json')));const R=J.rows;
const f=(v,d=1)=>v===undefined||v===null?'':(+v).toFixed(d),name=r=>`${r.fam}${r.N} k${r.k} ${r.side==='lag'?'LAGGARD':'LEADER'}`;
const o=[];const w=s=>o.push(s);
// ---- pass marks
const edge=(d,c)=>Math.abs(d)>=3.5&&Math.abs(c)>=2&&Math.sign(d)===Math.sign(c);
function verdict(r){const e=edge(r.real.disc.t,r.real.conf.t)&&r.real.disc.t>0;
 const dip=r.vsDip.disc.t>=2&&r.vsDip.conf.t>=2&&r.vsDip.all.t>=3;
 const pl=['disc','conf'].every(p=>r.real[p].mTr>r.unrel[p].mTr&&r.slid.every(s=>r.real[p].mTr>s[p].mTr));
 const cost=r.net2.disc.mTr>0&&r.net2.conf.mTr>0,late=r.t2.disc.mTr>0&&r.t2.conf.mTr>0;
 return{edge:e,dip,placebo:pl,cost,late,partner:e&&dip&&pl};}
const cnt=(rows,g)=>rows.filter(g).length;
w('# Machine-made tables (node report.js). Every number comes from out/search.json, made by search.js.\n');
w('Periods: discovery 1994-2006, confirmation 2007-2016. t = t-value of the daily average excess return (one number per day), before cost, bought at the next open (T1).');
w('bp = hundredths of a percent. "per trade" = average excess return of a whole trade over that market\'s normal return for the same days.\n');
// ---- headline counts
const wins=R.filter(r=>edge(r.real.disc.t,r.real.conf.t));
w('## 1. Count of winners against the luck check\n');
w(`Real search: ${wins.length} of ${R.length} tests reach |t| >= 3.5 in discovery with the same sign and |t| >= 2 in confirmation.`);
const lk=J.luckShifts.map((sh,i)=>cnt(R,r=>edge(r.luck[i][0],r.luck[i][1])));
w(`Signals slid in time by ${J.luckShifts.join(', ')} days: ${lk.join(', ')} winners.\n`);
w('Softer marks, real against slid (so a near miss is visible too):\n');w('| mark | real | slid runs |');w('|---|---|---|');
for(const[a,b]of[[3.5,2],[3,2],[2.5,2],[2,2],[2,1.5]]){const g=(d,c)=>Math.abs(d)>=a&&Math.abs(c)>=b&&Math.sign(d)===Math.sign(c);w(`| disc \\|t\\| >= ${a}, conf \\|t\\| >= ${b}, same sign | ${cnt(R,r=>g(r.real.disc.t,r.real.conf.t))} | ${J.luckShifts.map((s,i)=>cnt(R,r=>g(r.luck[i][0],r.luck[i][1]))).join(', ')} |`);}
const mx=a=>Math.max(...a.map(Math.abs));w(`\nBiggest |t| in discovery: real ${f(mx(R.map(r=>r.real.disc.t)),2)}; slid runs ${J.luckShifts.map((s,i)=>f(mx(R.map(r=>r.luck[i][0])),2)).join(', ')}.`);
w(`Biggest |t| in confirmation: real ${f(mx(R.map(r=>r.real.conf.t)),2)}; slid runs ${J.luckShifts.map((s,i)=>f(mx(R.map(r=>r.luck[i][1])),2)).join(', ')}.\n`);
// ---- scoreboard
w('## 2. Scoreboard: all 180 long-only tests\n');
w('Columns: trades in discovery/confirmation; t in each period; excess per trade (bp) in each period; the same after 2x cost; one bar late (T2, before cost); the plain dip rule on the same markets (no partner); the least-correlated partner; the range of the five slid-partner runs; t of the excess over the same-sized-drop control (disc/conf/all); luck = how many of the 6 slid runs had a bigger |t| than the real one in discovery; verdict.\n');
for(const p of['A','B','C','DEF','ALL','G']){w(`### Panel ${p}\n`);
 w('| rule | trades | t disc | t conf | bp/trade disc | conf | after 2x cost | one bar late | no partner (dip rule) | unrelated partner | slid partner (min..max) | t over same-sized drop | luck | edge | beats dip | beats placebo partners | PASS |');
 w('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
 for(const r of R.filter(r=>r.panel===p)){const v=verdict(r),sl=q=>{const a=r.slid.map(s=>s[q].mTr);return f(Math.min(...a))+'..'+f(Math.max(...a));};
  w(`| ${name(r)} | ${r.real.disc.nTr}/${r.real.conf.nTr} | ${f(r.real.disc.t,2)} | ${f(r.real.conf.t,2)} | ${f(r.real.disc.mTr)} | ${f(r.real.conf.mTr)} | ${f(r.net2.disc.mTr)} / ${f(r.net2.conf.mTr)} | ${f(r.t2.disc.mTr)} / ${f(r.t2.conf.mTr)} | ${f(r.own.disc.mTr)} / ${f(r.own.conf.mTr)} | ${f(r.unrel.disc.mTr)} / ${f(r.unrel.conf.mTr)} | ${sl('disc')} / ${sl('conf')} | ${f(r.vsDip.disc.t,2)} / ${f(r.vsDip.conf.t,2)} / ${f(r.vsDip.all.t,2)} | ${r.luck.filter(l=>Math.abs(l[0])>=Math.abs(r.real.disc.t)).length}/6 | ${v.edge?'yes':'no'} | ${v.dip?'yes':'no'} | ${v.placebo?'yes':'no'} | ${v.partner&&v.cost&&v.late?'PASS':'fail'} |`);}w('');}
// ---- summary by panel and side
w('## 3. Summary by panel: average over the 15 settings\n');
w('| panel | side | mean t disc | mean t conf | mean bp/trade disc | conf | dip rule bp/trade disc | conf | unrelated partner disc | conf | slid partner disc | conf | mean t over same-sized drop disc | conf | settings positive in both periods |');w('|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|');
const av=a=>a.reduce((x,y)=>x+y,0)/a.length;
for(const p of['A','B','C','DEF','ALL','G'])for(const s of['lag','lead']){const q=R.filter(r=>r.panel===p&&r.side===s);
 w(`| ${p} | ${s==='lag'?'LAGGARD':'LEADER'} | ${f(av(q.map(r=>r.real.disc.t)),2)} | ${f(av(q.map(r=>r.real.conf.t)),2)} | ${f(av(q.map(r=>r.real.disc.mTr)))} | ${f(av(q.map(r=>r.real.conf.mTr)))} | ${f(av(q.map(r=>r.own.disc.mTr)))} | ${f(av(q.map(r=>r.own.conf.mTr)))} | ${f(av(q.map(r=>r.unrel.disc.mTr)))} | ${f(av(q.map(r=>r.unrel.conf.mTr)))} | ${f(av(q.map(r=>av(r.slid.map(x=>x.disc.mTr)))))} | ${f(av(q.map(r=>av(r.slid.map(x=>x.conf.mTr)))))} | ${f(av(q.map(r=>r.vsDip.disc.t)),2)} | ${f(av(q.map(r=>r.vsDip.conf.t)),2)} | ${q.filter(r=>r.real.disc.mTr>0&&r.real.conf.mTr>0).length}/15 |`);}
// ---- timing
w('\n## 4. Timing: the same rules bought at the same close (T0), next open (T1, planned), one bar late (T2). Average excess per trade, bp, before cost, mean over the 15 settings\n');
w('| panel | side | T0 disc | T0 conf | T1 disc | T1 conf | T2 disc | T2 conf |');w('|---|---|---|---|---|---|---|---|');
for(const p of['A','B','C','DEF','ALL','G'])for(const s of['lag','lead']){const q=R.filter(r=>r.panel===p&&r.side===s);w(`| ${p} | ${s==='lag'?'LAGGARD':'LEADER'} | ${['t0','real','t2'].map(k=>f(av(q.map(r=>r[k].disc.mTr)))+' | '+f(av(q.map(r=>r[k].conf.mTr)))).join(' | ')} |`);}
// ---- fade
w('\n## 5. Fade: excess per trade (bp, before cost) and t by period\n');
w('Long-only LAGGARD and the classic long-short version (buy the laggard, short the leader; short borrow fees ignored). Mean over the 15 settings, then the reference rule Z60 k2.\n');
w('| panel | version | 1994-2002 bp (t) | 2003-2009 bp (t) | 2010-2016 bp (t) |');w('|---|---|---|---|---|');
for(const p of['A','B','C','DEF','ALL','G']){const q=R.filter(r=>r.panel===p&&r.side==='lag'),ref=q.find(r=>r.fam==='Z'&&r.N===60&&r.k===2);
 const line=(lab,key,rows)=>w(`| ${p} | ${lab} | ${[0,1,2].map(i=>f(av(rows.map(r=>r[key][i].mTr)))+' ('+f(av(rows.map(r=>r[key][i].t)),2)+')').join(' | ')} |`);
 line('long-only, mean of 15','fade',q);line('long-short, mean of 15','lsFade',q);line('long-only, Z60 k2','fade',[ref]);line('long-short, Z60 k2','lsFade',[ref]);}
// ---- long-short
w('\n## 6. Classic long-short version of every LAGGARD rule (comparison only)\n');
{const lw=R.filter(r=>r.side==='lag'&&edge(r.ls.disc.t,r.ls.conf.t)).length,ll=J.luckShifts.map((s,i)=>R.filter(r=>r.side==='lag'&&edge(r.lsLuck[i][0],r.lsLuck[i][1])).length);
 w(`Long-short rules reaching |t| >= 3.5 in discovery and >= 2 in confirmation with the same sign: ${lw} of 90; in the six slid runs: ${ll.join(', ')}. Still there one bar late (T2, same marks): ${R.filter(r=>r.side==='lag'&&edge(r.lsT2.disc.t,r.lsT2.conf.t)).length}.\n`);}
w('| panel | rule | trades | t disc | t conf | bp/trade disc | conf | after 1x cost on both legs disc | conf | one bar late: t disc | t conf | biggest slid \\|t\\| disc |');w('|---|---|---|---|---|---|---|---|---|---|---|---|');
for(const r of R.filter(r=>r.side==='lag'))w(`| ${r.panel} | ${r.fam}${r.N} k${r.k} | ${r.ls.disc.nTr}/${r.ls.conf.nTr} | ${f(r.ls.disc.t,2)} | ${f(r.ls.conf.t,2)} | ${f(r.ls.disc.mTr)} | ${f(r.ls.conf.mTr)} | ${f(r.lsNet1.disc.mTr)} | ${f(r.lsNet1.conf.mTr)} | ${f(r.lsT2.disc.t,2)} | ${f(r.lsT2.conf.t,2)} | ${f(Math.max(...r.lsLuck.map(l=>Math.abs(l[0]))),2)} |`);
// ---- breakdowns
w('\n## 7. Descriptive breakdowns for the reference rule (Z60 k2) and its mirror\n');w('| slice | trades disc/conf | t disc | t conf | bp/trade disc | conf |');w('|---|---|---|---|---|---|');
for(const k in J.brk)if(k!=='byPair'){const b=J.brk[k];w(`| ${k} | ${b.disc.nTr}/${b.conf.nTr} | ${f(b.disc.t,2)} | ${f(b.conf.t,2)} | ${f(b.disc.mTr)} | ${f(b.conf.mTr)} |`);}
w('\n### By pair and direction, reference rule Z60 k2 LAGGARD (market bought, partner)\n');w('| bought (partner) | trades disc/conf | t disc | t conf | bp/trade disc | conf |');w('|---|---|---|---|---|---|');
for(const k in J.brk.byPair){const b=J.brk.byPair[k];w(`| ${k} | ${b.disc.nTr}/${b.conf.nTr} | ${f(b.disc.t,2)} | ${f(b.conf.t,2)} | ${f(b.disc.mTr)} | ${f(b.conf.mTr)} |`);}
const bp_=Object.values(J.brk.byPair);w(`\nPairs/directions positive in both periods: ${bp_.filter(b=>b.disc.mTr>0&&b.conf.mTr>0).length}; negative in both: ${bp_.filter(b=>b.disc.mTr<0&&b.conf.mTr<0).length}; mixed or no discovery trades: ${bp_.filter(b=>!(b.disc.mTr>0&&b.conf.mTr>0)&&!(b.disc.mTr<0&&b.conf.mTr<0)).length} (of ${bp_.length}).`);
// ---- Appendix 1: measurement M
w('\n## 8. Appendix 1 measurement M: the same 180 rules measured against the same list held equally (not a pass mark; a long-only trader cannot remove the market)\n');
{const em=(d,c)=>Math.abs(d)>=4&&Math.abs(c)>=2.5&&Math.sign(d)===Math.sign(c);const win=R.filter(r=>em(r.rel.disc.t,r.rel.conf.t));
 w(`Rules reaching the appendix mark (|t| >= 4 in discovery, >= 2.5 in confirmation, same sign): ${win.length} of 180 (${win.map(r=>r.panel+' '+name(r)).join('; ')||'none'}). In the six slid runs: ${J.luckShifts.map((s,i)=>R.filter(r=>em(r.relLuck[i][0],r.relLuck[i][1])).length).join(', ')}.`);
 for(const[a,b]of[[4,2],[3.5,2],[3,2],[3,1.5]]){const g=(d,c)=>Math.abs(d)>=a&&Math.abs(c)>=b&&Math.sign(d)===Math.sign(c);w(`- softer mark ${a} / ${b}: real ${R.filter(r=>g(r.rel.disc.t,r.rel.conf.t)).length} (LAGGARD positive ${R.filter(r=>r.side==='lag'&&g(r.rel.disc.t,r.rel.conf.t)&&r.rel.disc.t>0).length}, LEADER negative ${R.filter(r=>r.side==='lead'&&g(r.rel.disc.t,r.rel.conf.t)&&r.rel.disc.t<0).length}); slid runs ${J.luckShifts.map((s,i)=>R.filter(r=>g(r.relLuck[i][0],r.relLuck[i][1])).length).join(', ')}`);}
 w(`\nBiggest |t| in discovery: real ${f(mx(R.map(r=>r.rel.disc.t)),2)}; slid runs ${J.luckShifts.map((s,i)=>f(mx(R.map(r=>r.relLuck[i][0])),2)).join(', ')}. In confirmation: real ${f(mx(R.map(r=>r.rel.conf.t)),2)}; slid runs ${J.luckShifts.map((s,i)=>f(mx(R.map(r=>r.relLuck[i][1])),2)).join(', ')}.\n`);
 const dipOK=r=>Math.abs(r.relDip.disc.t)>=2&&Math.abs(r.relDip.conf.t)>=2&&Math.abs(r.relDip.all.t)>=3&&Math.sign(r.relDip.disc.t)===Math.sign(r.relDip.conf.t);
 w(`Rules whose excess over the same-sized-drop control, in these relative terms, reaches t >= 2 in each period and >= 3 overall: ${R.filter(dipOK).map(r=>r.panel+' '+name(r)).join('; ')||'none'}.\n`);
 w('Columns: t against the list (disc, conf); excess per trade against the list, bp (disc / conf); the same after 2x cost; one bar late; plain dip rule; least-correlated partner; five slid-partner runs (min..max); t of the excess over the same-sized-drop control (disc / conf / all), then the same with the control built per single market; biggest |t| of the six slid runs in discovery.\n');
 for(const p of['A','B','C','DEF','ALL','G']){w(`### Panel ${p}, against the list\n`);
  w('| rule | t disc | t conf | bp/trade | after 2x cost | one bar late | dip rule | unrelated partner | slid partner | t over same-sized drop | per-market control | slid max \\|t\\| |');w('|---|---|---|---|---|---|---|---|---|---|---|---|');
  for(const r of R.filter(r=>r.panel===p)){const sl=q=>{const a=r.relSlid.map(s=>s[q].mTr);return f(Math.min(...a))+'..'+f(Math.max(...a));};
   w(`| ${name(r)} | ${f(r.rel.disc.t,2)} | ${f(r.rel.conf.t,2)} | ${f(r.rel.disc.mTr)} / ${f(r.rel.conf.mTr)} | ${f(r.relNet2.disc.mTr)} / ${f(r.relNet2.conf.mTr)} | ${f(r.relT2.disc.mTr)} / ${f(r.relT2.conf.mTr)} | ${f(r.relOwn.disc.mTr)} / ${f(r.relOwn.conf.mTr)} | ${f(r.relUnrel.disc.mTr)} / ${f(r.relUnrel.conf.mTr)} | ${sl('disc')} / ${sl('conf')} | ${f(r.relDip.disc.t,2)} / ${f(r.relDip.conf.t,2)} / ${f(r.relDip.all.t,2)} | ${f(r.relDipPM.disc.t,2)} / ${f(r.relDipPM.conf.t,2)} / ${f(r.relDipPM.all.t,2)} | ${f(Math.max(...r.relLuck.map(l=>Math.abs(l[0]))),2)} |`);}w('');}
 w('### Does beating the same-sized drop have anything to do with the partner? The same control applied to placebo partners (against the list), Z20 rules\n');
 w('t of the excess over the same-sized-drop control, discovery / confirmation / all years.\n');w('| panel | rule | true partner | least-correlated partner | true partner slid in time (5 runs, all-years t) |');w('|---|---|---|---|---|');
 for(const p of['C','ALL','G'])for(const r of R.filter(r=>r.panel===p&&r.fam==='Z'&&r.N===20))w(`| ${p} | ${name(r)} | ${f(r.relDip.disc.t,2)} / ${f(r.relDip.conf.t,2)} / ${f(r.relDip.all.t,2)} | ${f(r.relDipUnrel.disc.t,2)} / ${f(r.relDipUnrel.conf.t,2)} / ${f(r.relDipUnrel.all.t,2)} | ${r.relDipSlid.map(x=>f(x.all.t,2)).join(', ')} |`);
 {const q=R.filter(r=>r.side==='lag');w(`\nOver all 90 LAGGARD rules, mean all-years t over the same-sized drop: true partner ${f(av(q.map(r=>r.relDip.all.t)),2)}, least-correlated partner ${f(av(q.map(r=>r.relDipUnrel.all.t)),2)}, slid partner ${f(av(q.map(r=>av(r.relDipSlid.map(x=>x.all.t)))),2)}. Rules where the true partner's t is above the least-correlated partner's and above all five slid runs: ${q.filter(r=>r.relDip.all.t>r.relDipUnrel.all.t&&r.relDipSlid.every(x=>r.relDip.all.t>x.all.t)).length} of 90 (about 13 expected if the partner made no difference).\n`);
  w(`Same count on excess per trade against the list (not against the control), both periods at once: true partner above the least-correlated partner and above all five slid runs in ${q.filter(r=>['disc','conf'].every(p=>r.rel[p].mTr>r.relUnrel[p].mTr&&r.relSlid.every(x=>r.rel[p].mTr>x[p].mTr))).length} of 90 rules. On the original long-only numbers: ${q.filter(r=>['disc','conf'].every(p=>r.real[p].mTr>r.unrel[p].mTr&&r.slid.every(x=>r.real[p].mTr>x[p].mTr))).length} of 90.\n`);}
 w('### Against the list, by fade period: excess per trade, bp (t)\n');w('| panel | rule | 1994-2002 | 2003-2009 | 2010-2016 |');w('|---|---|---|---|---|');
 for(const p of['C','ALL','G'])for(const r of R.filter(r=>r.panel===p&&r.fam==='Z'&&(r.N===20&&r.k===1.5||r.N===60&&r.k===2)))w(`| ${p} | ${name(r)} | ${r.relFade.map(x=>f(x.mTr)+' ('+f(x.t,2)+')').join(' | ')} |`);
 w('\n### Against the list, mean over the 15 settings\n');w('| panel | side | mean t disc | mean t conf | bp/trade disc | conf | dip rule disc | conf | unrelated partner disc | conf | t over same-sized drop disc | conf |');w('|---|---|---|---|---|---|---|---|---|---|---|---|');
 for(const p of['A','B','C','DEF','ALL','G'])for(const s of['lag','lead']){const q=R.filter(r=>r.panel===p&&r.side===s);w(`| ${p} | ${s==='lag'?'LAGGARD':'LEADER'} | ${f(av(q.map(r=>r.rel.disc.t)),2)} | ${f(av(q.map(r=>r.rel.conf.t)),2)} | ${f(av(q.map(r=>r.rel.disc.mTr)))} | ${f(av(q.map(r=>r.rel.conf.mTr)))} | ${f(av(q.map(r=>r.relOwn.disc.mTr)))} | ${f(av(q.map(r=>r.relOwn.conf.mTr)))} | ${f(av(q.map(r=>r.relUnrel.disc.mTr)))} | ${f(av(q.map(r=>r.relUnrel.conf.mTr)))} | ${f(av(q.map(r=>r.relDip.disc.t)),2)} | ${f(av(q.map(r=>r.relDip.conf.t)),2)} |`);}}
// ---- compact scoreboard for RESULTS.md and the pull request (out/scoreboard.md)
{const S=[];const rg=a=>f(Math.min(...a),2)+' .. '+f(Math.max(...a),2);
 S.push('| idea | panel | settings | discovery t (lowest .. highest) | confirmation t (lowest .. highest) | reach the pass mark for an edge | same mark in the 6 luck runs | excess per trade after 2x cost, bp (disc / conf) | beat the same-sized-drop control | beat both placebo partners | PASS |');S.push('|---|---|---|---|---|---|---|---|---|---|---|');
 const PN={A:'A index twins',B:'B sector vs SPY',C:'C competitors',DEF:'D-F metals, bonds, regions',ALL:'all 41 fixed pairs',G:'G rule-chosen partner'};
 for(const s of['lag','lead'])for(const p of['A','B','C','DEF','ALL','G']){const q=R.filter(r=>r.panel===p&&r.side===s),v=q.map(verdict);
  S.push(`| ${s==='lag'?'Buy the LAGGARD':'Buy the LEADER'} | ${PN[p]} | 15 | ${rg(q.map(r=>r.real.disc.t))} | ${rg(q.map(r=>r.real.conf.t))} | ${q.filter(r=>edge(r.real.disc.t,r.real.conf.t)).length} | ${J.luckShifts.map((x,i)=>q.filter(r=>edge(r.luck[i][0],r.luck[i][1])).length).join(', ')} | ${f(av(q.map(r=>r.net2.disc.mTr)))} / ${f(av(q.map(r=>r.net2.conf.mTr)))} | ${v.filter(x=>x.dip).length} | ${v.filter(x=>x.placebo).length} | ${q.filter((r,i)=>v[i].partner&&v[i].cost&&v[i].late).length} of 15 |`);}
 for(const p of['A','B','C','DEF','ALL','G']){const q=R.filter(r=>r.panel===p&&r.side==='lag');
  S.push(`| Long-short (comparison only) | ${PN[p]} | 15 | ${rg(q.map(r=>r.ls.disc.t))} | ${rg(q.map(r=>r.ls.conf.t))} | ${q.filter(r=>edge(r.ls.disc.t,r.ls.conf.t)).length} | ${J.luckShifts.map((x,i)=>q.filter(r=>edge(r.lsLuck[i][0],r.lsLuck[i][1])).length).join(', ')} | after 1x cost on both legs: ${f(av(q.map(r=>r.lsNet1.disc.mTr)))} / ${f(av(q.map(r=>r.lsNet1.conf.mTr)))} | n/a | n/a | not a deliverable |`);}
 const em=(d,c)=>Math.abs(d)>=4&&Math.abs(c)>=2.5&&Math.sign(d)===Math.sign(c);
 for(const s of['lag','lead'])for(const p of['A','B','C','DEF','ALL','G']){const q=R.filter(r=>r.panel===p&&r.side===s);
  S.push(`| Appendix: ${s==='lag'?'LAGGARD':'LEADER'} measured against the list held equally | ${PN[p]} | 15 | ${rg(q.map(r=>r.rel.disc.t))} | ${rg(q.map(r=>r.rel.conf.t))} | ${q.filter(r=>em(r.rel.disc.t,r.rel.conf.t)).length} (mark 4 / 2.5) | ${J.luckShifts.map((x,i)=>q.filter(r=>em(r.relLuck[i][0],r.relLuck[i][1])).length).join(', ')} | ${f(av(q.map(r=>r.relNet2.disc.mTr)))} / ${f(av(q.map(r=>r.relNet2.conf.mTr)))} | ${q.filter(r=>Math.abs(r.relDip.disc.t)>=2&&Math.abs(r.relDip.conf.t)>=2&&Math.abs(r.relDip.all.t)>=3&&Math.sign(r.relDip.disc.t)===Math.sign(r.relDip.conf.t)).length} | ${q.filter(r=>['disc','conf'].every(k=>s==='lag'?(r.rel[k].mTr>r.relUnrel[k].mTr&&r.relSlid.every(x=>r.rel[k].mTr>x[k].mTr)):(r.rel[k].mTr<r.relUnrel[k].mTr&&r.relSlid.every(x=>r.rel[k].mTr<x[k].mTr)))).length} | measurement only |`);}
 fs.writeFileSync(path.join(__dirname,'out','scoreboard.md'),S.join('\n')+'\n');}
fs.writeFileSync(path.join(__dirname,'out','report.md'),o.join('\n')+'\n');console.log('written out/report.md',o.length,'lines');
