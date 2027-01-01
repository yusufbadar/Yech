// node p6_followup.js : the follow-ups declared in Amendment 2 of PLAN.md.
const N=require('./nd.js');const{Q,C,T,PANELS,SHIFTS,states,slide,gapTest,pass,eventSplit,SEG,washout,down3,runHalf,positions,holdPos,summary,ts,bp,f2}=N;
const p=N.writer('p6_followup.txt');const S=N.stages(),t0=N.ti(S[0][0]);const have=s=>!!Q.load(s);
const EQ=PANELS.EQETF.filter(have),ST=PANELS.STOCK.filter(have);
// ---------- 1. part 3 key statistics with the stricter reading for stocks (excess), ETFs on raw
p('=== Follow-up 1. Part 3 key statistics, STOCK panel judged on EXCESS (survivor-safe), ETF cases on raw ===');
const KEY=[0,1,2,6,10];
function cases(){const w=washout();const one=s=>[[s],[w]],own=P=>[P,P.map(s=>down3(s))];
 return[['W  -> SPY',...one('SPY'),'raw'],['W  -> QQQ',...one('QQQ'),'raw'],['W  -> IWM',...one('IWM'),'raw'],['W  -> EQETF panel',EQ,EQ.map(()=>w),'raw'],['W  -> STOCK panel',ST,ST.map(()=>w),'ex'],
  ['D3 -> SPY',...own(['SPY']),'raw'],['D3 -> QQQ',...own(['QQQ']),'raw'],['D3 -> IWM',...own(['IWM']),'raw'],['D3 -> EQETF panel',...own(EQ),'raw'],['D3 -> STOCK panel',...own(ST),'ex']];}
const CS=cases();let strict=0,soft=0;const passes=[];
for(const[name,P,sigs,kind]of CS){const E=eventSplit(P,sigs);for(const j of KEY){const a=E[j][0][kind],b=(E[j][1]||E[j][0])[kind];const ok=pass(a,b),sf=pass(a,b,3,2);if(ok)strict++;if(sf)soft++;if(sf)passes.push(`${name} ${SEG(j)} (${kind==='ex'?'excess':'raw'}): A ${bp(a.m,5)} bp t ${f2(a.t,4)} n ${a.n} | B ${bp(b.m,5)} bp t ${f2(b.t,4)} n ${b.n} -> ${ok?'PASS':'soft'}`);}}
passes.forEach(x=>p('  '+x));const l3=[];for(const SH of SHIFTS){let ls=0,lf=0;for(const[name,P,sigs,kind]of CS){const E=eventSplit(P,slide(sigs,SH,t0));for(const j of KEY){const a=E[j][0][kind],b=(E[j][1]||E[j][0])[kind];if(pass(a,b))ls++;if(pass(a,b,3,2))lf++;}}l3.push([ls,lf]);}
p(`  50 key statistics: strict real ${strict} vs luck ${l3.map(x=>x[0]).join(' ')} | soft real ${soft} vs luck ${l3.map(x=>x[1]).join(' ')}`);
// ---------- 2. the legs of part 2 as tests (declared after being seen)
p('\n=== Follow-up 2. Part 2 legs as tests (138 statistics; DECLARED AFTER BEING SEEN) ===');
const built={};let ls=0,lf=0;const legPass=[];
for(const pn in PANELS){const P=PANELS[pn].filter(have),st=states(P);built[pn]={P,st};for(const c of st){const r=gapTest(P,c.arrs);for(const leg of['night','day']){const a=r[0][leg],b=(r[1]||r[0])[leg];const ok=pass(a,b),sf=pass(a,b,3,2);if(ok)ls++;if(sf)lf++;if(sf)legPass.push({pn,state:c.name,leg,a,b,ok});}}}
p('  panel  state                        leg   | A: excess bp   t     days | B: excess bp   t     days | verdict');
for(const x of legPass)p('  '+x.pn.padEnd(6),x.state.padEnd(28),x.leg.padEnd(5),'|',bp(x.a.m,12),f2(x.a.t,6),String(x.a.n).padStart(7),' |',bp(x.b.m,12),f2(x.b.t,6),String(x.b.n).padStart(7),' |',x.ok?'PASS':'soft');
const l2=[];for(const SH of SHIFTS){let a_=0,b_=0;for(const pn in built){const{P,st}=built[pn];for(const c of st){const r=gapTest(P,slide(c.arrs,SH,t0));for(const leg of['night','day']){const a=r[0][leg],b=(r[1]||r[0])[leg];if(pass(a,b))a_++;if(pass(a,b,3,2))b_++;}}}l2.push([a_,b_]);}
p(`  138 leg statistics: strict real ${ls} vs luck ${l2.map(x=>x[0]).join(' ')} | soft real ${lf} vs luck ${l2.map(x=>x[1]).join(' ')}`);
p('  One bar late and A cut to 2000-2006 for each leg at the soft bar or better:');
for(const x of legPass){const{P,st}=built[x.pn],c=st.find(z=>z.name===x.state);const late=gapTest(P,c.arrs,1);const keep=N.stages();N.setStages([[20000103,20061231,'A 2000-2006'],keep[1]]);const cut=gapTest(P,c.arrs);N.setStages(keep);
 p('   '+(x.pn+' / '+x.state+' / '+x.leg).padEnd(48),'one bar late: A',bp(late[0][x.leg].m,6),'t',f2(late[0][x.leg].t,5),'| B',bp(late[1][x.leg].m,6),'t',f2(late[1][x.leg].t,5),' || A 2000-2006:',bp(cut[0][x.leg].m,6),'t',f2(cut[0][x.leg].t,5));}
// ---------- 3. neighbours of the D3 entry result
p('\n=== Follow-up 3. Neighbours of "3 down days above the 200-day average": first night (N1) and first day (D1) ===');
function d3v(s,n,ma,mode){const f=N.feats(s),x=f.a.x,m=mode==='none'?null:Q.sma(x,ma),w=new Uint8Array(T);for(let t=260;t<T;t++){if(!f.a.ok[t])continue;if(mode==='above'&&!(x[t]>m[t]))continue;if(mode==='below'&&!(x[t]<m[t]))continue;let ok=true;for(let j=0;j<n;j++)if(!(x[t-j]<x[t-j-1]))ok=false;w[t]=ok?1:0;}return w;}
const SETS=[['2 down, above 200d',2,200,'above'],['3 down, above 200d (base)',3,200,'above'],['4 down, above 200d',4,200,'above'],['5 down, above 200d',5,200,'above'],['3 down, above 150d',3,150,'above'],['3 down, above 250d',3,250,'above'],['3 down, no trend filter',3,200,'none'],['3 down, BELOW 200d',3,200,'below']];
for(const[cn,P]of[['SPY',['SPY']],['QQQ',['QQQ']],['IWM',['IWM']],['EQETF panel',EQ]]){p(' '+cn);p('   setting                      | A: n   N1 raw (t)   N1 excess (t)   D1 raw (t)  | B: n   N1 raw (t)   N1 excess (t)   D1 raw (t)');
 const line=(nm,E)=>{const f=st=>String(E[0][st].raw.n).padStart(5)+bp(E[0][st].raw.m,7)+' ('+f2(E[0][st].raw.t,4)+')'+bp(E[0][st].ex.m,8)+' ('+f2(E[0][st].ex.t,4)+')'+bp(E[1][st].raw.m,8)+' ('+f2(E[1][st].raw.t,4)+')';p('   '+nm.padEnd(28),'|',f(0),' |',f(1));};
 for(const[nm,n,ma,mode]of SETS)line(nm,eventSplit(P,P.map(s=>d3v(s,n,ma,mode)),2));
 const keep=N.stages();N.setStages([[20000103,20061231,'A 2000-2006'],keep[1]]);line('base, A cut to 2000-2006',eventSplit(P,P.map(s=>down3(s)),2));N.setStages(keep);}
// ---------- 4. event-time profile for the part 2 states that passed
p('\n=== Follow-up 4. The twelve half-days after the STOCK states that passed part 2 (excess over the stock\'s own normal leg, bp) ===');
for(const nm of['20-day laggard','laggard AND pop']){const c=built.STOCK.st.find(z=>z.name===nm),E=eventSplit(built.STOCK.P,c.arrs);p(' STOCK / '+nm);
 p('   leg | A: days  excess bp     t | B: days  excess bp     t');E.forEach((per,j)=>p('   '+SEG(j).padEnd(3),'|',String(per[0].ex.n).padStart(7),bp(per[0].ex.m,10),f2(per[0].ex.t,7),'|',String(per[1].ex.n).padStart(7),bp(per[1].ex.m,10),f2(per[1].ex.t,7)));}
// ---------- 5. money terms: the D3 trade entered at the close against the same trade entered at the next open
p('\n=== Follow-up 5. "3 down days above the 200-day average", exit at the close 3 days later: enter at the close vs at the next open ===');
p('   Cost 3 bp a side (1x). "difference" = close-entry daily return minus open-entry daily return; its t-value says whether the entry time matters.');
for(const s of['SPY','QQQ','IWM']){const sig=down3(s);p(' '+s);p('   period               cost | close entry: trades net/trade  %/yr Sharpe alpha(t) | open entry: trades net/trade  %/yr Sharpe alpha(t) | difference %/yr   t');
 for(const[a,b,nm]of[...S,[S[0][0],S[S.length-1][1],'WHOLE']])for(const cm of[1,2]){const H=runHalf(s,holdPos().pn,holdPos().pd,{from:a,to:b});const pc=positions(sig,'C0','C',3),po=positions(sig,'O1','C',3);
   const rc=runHalf(s,pc.pn,pc.pd,{from:a,to:b,costMult:cm}),ro=runHalf(s,po.pn,po.pd,{from:a,to:b,costMult:cm}),sc=summary(rc,H),so=summary(ro,H);const d=[];for(let i=0;i<rc.r.length;i++)d.push(rc.r[i]-ro.r[i]);const dt=ts(d);
   p('   '+nm.padEnd(20),(cm+'x').padStart(4),'|',String(rc.trades).padStart(19),bp(rc.net/rc.trades,9),f2(sc.cagr,6,2),f2(sc.sharpe,6,2),f2(sc.alphaYr,5,2)+'('+f2(sc.alphaT,4,2)+')','|',String(ro.trades).padStart(18),bp(ro.net/ro.trades,9),f2(so.cagr,6,2),f2(so.sharpe,6,2),f2(so.alphaYr,5,2)+'('+f2(so.alphaT,4,2)+')','|',f2(dt.m*25200,11,2),f2(dt.t,6,2));}}
p.save();
// ---------- Amendment 3
{const N=require('./nd.js');const{Q,T,PANELS,eventSplit,gapTest,down3,states,bp,f2}=N;const p=N.writer('p6b_stability.txt');const have=s=>!!Q.load(s),EQ=PANELS.EQETF.filter(have),ST=PANELS.STOCK.filter(have);const keep=N.stages();
 p('=== Follow-up 6. Can the D3 signal be known before the bell? Third-day fall of 0.25% or more ("clear") against a smaller fall ("marginal") ===');
 p('   case         kind      | A: n   N1 raw (t)   N1 excess (t) | B: n   N1 raw (t)   N1 excess (t)');
 for(const[cn,P]of[['SPY',['SPY']],['QQQ',['QQQ']],['IWM',['IWM']],['EQETF panel',EQ]])for(const kind of['all','clear','marginal']){
  const sigs=P.map(s=>{const w=down3(s),x=N.feats(s).a.x,o=new Uint8Array(T);for(let t=1;t<T;t++)if(w[t]){const fall=1-x[t]/x[t-1];o[t]=kind==='all'||(kind==='clear')===(fall>=.0025)?1:0;}return o;});
  const E=eventSplit(P,sigs,2),f=st=>String(E[0][st].raw.n).padStart(5)+bp(E[0][st].raw.m,7)+' ('+f2(E[0][st].raw.t,4)+')'+bp(E[0][st].ex.m,8)+' ('+f2(E[0][st].ex.t,4)+')';p('   '+cn.padEnd(12),kind.padEnd(9),'|',f(0),'|',f(1));}
 p('\n=== Follow-up 7. Four blocks (normal legs taken inside each block) ===');
 const BL=[[19940103,19991231,'1994-1999'],[20000101,20061231,'2000-2006'],[20070101,20111231,'2007-2011'],[20120101,20161231,'2012-2016']];N.setStages(BL);
 p(' (a) First night after D3: n, raw bp (t), excess bp (t)');p('   case         '+BL.map(b=>('| '+b[2]).padEnd(40)).join(''));
 for(const[cn,P]of[['SPY',['SPY']],['QQQ',['QQQ']],['IWM',['IWM']],['EQETF panel',EQ]]){const E=eventSplit(P,P.map(s=>down3(s)),1);p('   '+cn.padEnd(12),BL.map((b,i)=>('| '+String(E[0][i].raw.n).padStart(4)+bp(E[0][i].raw.m,7)+' ('+f2(E[0][i].raw.t,4)+')'+bp(E[0][i].ex.m,7)+' ('+f2(E[0][i].ex.t,4)+')').padEnd(40)).join(''));}
 p(' (b) STOCK "laggard AND pop": days, gap bp (t), night bp (t), day bp (t)');
 {const c=states(ST).find(z=>z.name==='laggard AND pop'),r=gapTest(ST,c.arrs);BL.forEach((b,i)=>p('   '+b[2],'| days',String(r[i].gap.n).padStart(5),'| gap',bp(r[i].gap.m,6),'('+f2(r[i].gap.t,4)+')','| night',bp(r[i].night.m,6),'('+f2(r[i].night.t,4)+')','| day',bp(r[i].day.m,6),'('+f2(r[i].day.t,4)+')'));}
 N.setStages(keep);p.save();}
