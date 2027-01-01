// node p2_states.js : part 2, which states widen the night-minus-day gap. 23 states x 3 panels = 69 tests + ten-slide luck check.
const N=require('./nd.js');const{Q,C,T,PANELS,SHIFTS,states,slide,gapTest,pass,bp,f2}=N;
const p=N.writer('p2_states.txt');const S=N.stages(),t0=N.ti(S[0][0]);
p('=== PART 2. States that widen the night-minus-day gap ===');
p('State known at the close of day s. Outcome = the next night and the next day, each minus that market\'s own normal night / day in the same period.');
p('gap = excess night - excess day, basis points. One number per day (all markets in the state averaged). A =',S[0][2],' B =',S[1]?S[1][2]:'-');
p('Pass: |t| 3.5 in A, same sign and |t| 2.5 in B. Soft: 3.0 and 2.0.\n');
const rows=[];let strict=0,soft=0;const built={};
for(const pn in PANELS){const P=PANELS[pn].filter(s=>Q.load(s)),st=states(P);built[pn]={P,st};
 p(pn.padEnd(6),'state'.padEnd(27),'| A: days  gap bp     t   night bp   t    day bp    t  | B: days  gap bp     t   night bp   t    day bp    t  | verdict');
 for(const c of st){const r=gapTest(P,c.arrs),a=r[0],b=r[1]||r[0];const ok=pass(a.gap,b.gap),sf=pass(a.gap,b.gap,3,2);if(ok)strict++;if(sf)soft++;
  rows.push({panel:pn,state:c.name,a,b,ok,sf});
  const seg=x=>String(x.gap.n).padStart(6)+bp(x.gap.m,8)+f2(x.gap.t,7)+bp(x.night.m,9)+f2(x.night.t,6)+bp(x.day.m,9)+f2(x.day.t,6);
  p(pn.padEnd(6),c.name.padEnd(27),'|  ',seg(a),' |  ',seg(b),' |',ok?'PASS':sf?'soft':'fail');}p('');}
p(`Real data: ${rows.length} tests, strict passes ${strict}, soft passes ${soft}`);
// luck check: the same 69 tests with the states slid in time
p('\nLuck check: the same table with every state slid in time (circular) by N days');
const luck=[];for(const SH of SHIFTS){let ls=0,lf=0,mx=0;for(const pn in built){const{P,st}=built[pn];for(const c of st){const r=gapTest(P,slide(c.arrs,SH,t0)),a=r[0].gap,b=(r[1]||r[0]).gap;if(pass(a,b))ls++;if(pass(a,b,3,2))lf++;if(Math.abs(a.t)>mx)mx=Math.abs(a.t);}}luck.push({SH,ls,lf,mx});p(`  slide ${String(SH).padStart(4)}: strict passes ${ls}, soft passes ${lf}, biggest |t| in A ${mx.toFixed(2)}`);}
p(`Summary: strict real ${strict} vs luck ${luck.map(l=>l.ls).join(' ')} | soft real ${soft} vs luck ${luck.map(l=>l.lf).join(' ')}`);
// follow-ups for anything at the soft bar: neighbours, one bar late, DISCOVER cut to 2000-2006
const winners=rows.filter(r=>r.sf);
if(winners.length){p('\nFollow-ups for every state at the soft bar or better (gap bp and t; A | B)');
 const fmt=r=>{const a=r[0].gap,b=(r[1]||r[0]).gap;return`${bp(a.m,7)} (t ${f2(a.t,5)}, n ${a.n}) | ${bp(b.m,7)} (t ${f2(b.t,5)}, n ${b.n})`;};
 const variants=[['base',{}],['rank cut 10%',{q:.1}],['rank cut 30%',{q:.3}],['range cut 10%',{ibsq:.1}],['range cut 30%',{ibsq:.3}],['6 sectors',{wn:6}],['8 sectors',{wn:8}],['month end last 1',{me:1}],['month end last 5',{me:5}]];
 const cache={};const get=(pn,o)=>{const k=pn+JSON.stringify(o);return cache[k]||(cache[k]=states(built[pn].P,o));};
 for(const w of winners){p(` ${w.panel} / ${w.state}`);const idx=built[w.panel].st.findIndex(c=>c.name===w.state),P=built[w.panel].P;
  for(const[nm,o]of variants){const c=get(w.panel,o)[idx];p('    '+nm.padEnd(20),fmt(gapTest(P,c.arrs)));}
  p('    '+'one bar late'.padEnd(20),fmt(gapTest(P,built[w.panel].st[idx].arrs,1)));
  const keep=N.stages();N.setStages([[20000103,20061231,'DISCOVER 2000-2006'],keep[1]||keep[0]]);p('    '+'A cut to 2000-2006'.padEnd(20),fmt(gapTest(P,built[w.panel].st[idx].arrs)));N.setStages(keep);}}
else p('\nNo state reached even the soft bar: no follow-ups.');
require('fs').writeFileSync(require('path').join(N.OUT,'p2_states.json'),JSON.stringify({rows:rows.map(r=>({panel:r.panel,state:r.state,ok:r.ok,sf:r.sf,a:r.a,b:r.b})),luck,strict,soft}));
p.save();
