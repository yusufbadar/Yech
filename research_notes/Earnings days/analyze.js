// node analyze.js   -> prints every table in RESULTS.md and writes out/results.json
// Needs YQ_DATA pointing at the data folder (prices, sec/, events.json). Dev data only: yq.js hides bars after 2016-12-31.
const fs=require('fs'),path=require('path'),L=require('./lib.js'),EF=require('./tests_ef.js'),PX=require('./proxy.js');
const{Q,C,T,idx,per,bp,pc,f2}=L;
const raw=L.loadEvents(),PA=L.panel(L.LISTA),PB=L.panel(L.LISTB);
const SHIFTS=[221,347,599,851,1103];
const pad=(s,n)=>String(s).padEnd(n),lp=(s,n)=>String(s).padStart(n);
const H=s=>console.log('\n=== '+s+' ===');
// one full run of the 64 tests for a panel and an event shift -> {id: result}
function full(P,shift,opt={}){const E=L.events(P,raw,shift),tests=L.eventTests(opt.late||0,opt.zBig||2,opt.zGood||1,opt.rvHi||2),{res}=L.runEvents(P,E,tests);
 if(!opt.noEF){Object.assign(res,EF.testsE(P,E));const Eall=E.concat(P===PA?L.events(PB,raw,shift):[]);const F=EF.testsF(Eall,shift);for(const k of['F1','F2','F3','F4'])res[k]=F[k];res._desc=F.desc;}
 return{res,E};}
const ORDER=r=>Object.values(r).filter(x=>x&&x.id).sort((a,b)=>a.id[0]===b.id[0]?(+a.id.slice(1))-(+b.id.slice(1)):a.id<b.id?-1:1);
const count=(res,fn)=>ORDER(res).filter(r=>fn(r)).length;
function table(res,cols='real'){console.log(pad('id',4)+pad('test',52)+lp('disc bp/d',10)+lp('t',7)+lp('conf bp/d',10)+lp('t',7)+lp('both t',8)+lp('trades',8)+lp('per trade %',12)+lp('raw %',8)+'  mark');
 for(const r of ORDER(res)){const a=r.p[1],b=r.p[2],tp=r.tradesPool;console.log(pad(r.id,4)+pad(r.name.slice(0,51),52)+lp(bp(a.m),10)+lp(f2(a.t),7)+lp(bp(b.m),10)+lp(f2(b.t),7)+lp(f2(r.pool.t),8)+lp(tp?tp.n:'',8)+lp(tp?pc(tp.ab):'',12)+lp(tp?pc(tp.raw):'',8)+'  '+(L.strict(r)?'STRICT':L.soft(r)?'soft':Math.sign(a.t)===Math.sign(b.t)&&Math.abs(r.pool.t)>=2?'weak':''));}}

// ---------- 0. coverage
H('0. Coverage');
const main=full(PA,0),EA=main.E,EB=L.events(PB,raw,0);
for(const[n,P,E]of[['A',PA,EA],['B',PB,EB]]){const st=new Set(E.map(e=>e.i)),c=[0,0,0];for(const e of E)c[per(e.r)]++;console.log(`list ${n}: ${P.S.length} stocks with prices, ${st.size} with real report dates, events ${E.length} (discover ${c[1]}, confirm ${c[2]})`);
 const yr={};for(const e of E){const y=Math.floor(C[e.r]/10000);yr[y]=(yr[y]||0)+1;}console.log('   events per year',JSON.stringify(yr));
 console.log('   stocks with prices but no real report date:',P.S.filter((s,i)=>!st.has(i)).map(s=>s.s).join(' ')||'none');}
console.log('picked how:',JSON.stringify(raw.reduce((o,e)=>{o[e.how]=(o[e.how]||0)+1;return o;},{})));

// ---------- 1. date quality (sizes only, no direction)
H('1. Date quality: size of the move (in own normal days) around the reaction day R, lists A+B');
{const cls=e=>e.nyMin<570?'before the open':e.nyMin<960?'market hours':'after the close';const g={};
 for(const[P,E]of[[PA,EA],[PB,EB]]){const rr=new Map();for(const e of raw){const i=P.by[e.s];if(i!==undefined)rr.set(i+':'+L.reactionIndex(e.nyDay,e.nyMin),cls(e));}
  for(const e of E){const k=rr.get(e.i+':'+e.r)||'?',s=P.S[e.i];for(const key of[k,'all']){const o=g[key]=g[key]||{n:0,a:new Float64Array(7),mx:0};o.n++;let best=-1,bv=-1;
    for(let j=-3;j<=3;j++){const v=Math.abs(s.cc[e.r+j])/e.sg;if(v===v)o.a[j+3]+=v;if(Math.abs(j)<=2&&v>bv){bv=v;best=j;}}if(best===0)o.mx++;}}}
 console.log(pad('filed',18)+lp('events',8)+'   mean |move| on R-3 .. R+3'.padEnd(52)+'R is the biggest of R-2..R+2');
 for(const k of['before the open','market hours','after the close','all']){const o=g[k];if(!o)continue;console.log(pad(k,18)+lp(o.n,8)+'   '+Array.from(o.a).map(v=>lp(f2(v/o.n),6)).join(' ')+'      '+pc(o.mx/o.n)+'%');}
 console.log('(a normal day averages about 0.75 on this scale; by chance R would be the biggest of five days 20% of the time)');}

// ---------- 2. main table
H('2. All 64 tests, list A, real dates. bp/d = abnormal return per day held, in hundredths of a percent');
table(main.res);
console.log(`strict passes (same sign, |t|>=2 in each half, |t|>=3.5 together): ${count(main.res,L.strict)} of 64;  soft (same sign, |t|>=2 in each half): ${count(main.res,L.soft)} of 64`);

// ---------- 3. luck check
H('3. Luck check: the same 64 tests with every report date slid inside each stock\'s own history');
const luck={};{const softBy={};
 for(const sh of SHIFTS){const r=full(PA,sh).res;luck[sh]={strict:count(r,L.strict),soft:count(r,L.soft),softIds:ORDER(r).filter(x=>L.soft(x)).map(x=>x.id),res:r};for(const x of ORDER(r))softBy[x.id]=(softBy[x.id]||0)+(L.soft(x)?1:0);
  console.log(`slid by ${lp(sh,5)} days: strict ${luck[sh].strict}, soft ${luck[sh].soft}  ${luck[sh].softIds.join(' ')}`);}
 console.log(`real dates        : strict ${count(main.res,L.strict)}, soft ${count(main.res,L.soft)}  ${ORDER(main.res).filter(x=>L.soft(x)).map(x=>x.id).join(' ')}`);
 for(const x of ORDER(main.res))x.luckSoft=softBy[x.id]||0;
 console.log('\nOrdinary big days against report days (slid dates are ordinary days of the same stocks): t of both halves together');
 console.log(pad('id',4)+pad('test',52)+lp('real',8)+SHIFTS.map(s=>lp('slid'+s,9)).join(''));
 for(const x of ORDER(main.res))if(/^(A|B|D[12]$)/.test(x.id))console.log(pad(x.id,4)+pad(x.name.slice(0,51),52)+lp(f2(x.pool.t),8)+SHIFTS.map(s=>lp(f2(luck[s].res[x.id].pool.t),9)).join(''));}

// ---------- 4. list B
H('4. Same event tests on list B (second sample of stocks)');
const resB=full(PB,0,{noEF:true}).res;table(resB);

// ---------- 5. one bar late
H('5. One bar late (list A): every entry after the report moved one day later, same length of hold');
const resLate=full(PA,0,{late:1,noEF:true}).res;table(Object.fromEntries(Object.entries(resLate).filter(([k])=>!/^A/.test(k))));

// ---------- 6. neighbours
H('6. Neighbouring settings (list A): t of both halves together [discover t / confirm t]');
{const V=[['big = 1.5',{zBig:1.5}],['big = 2 (plan)',{}],['big = 2.5',{zBig:2.5}],['big = 3',{zBig:3}],['good/bad = 1.5',{zGood:1.5}],['volume = 1.5',{rvHi:1.5}],['volume = 3',{rvHi:3}]];
 const R=V.map(([n,o])=>full(PA,0,{...o,noEF:true}).res);console.log(pad('id',4)+pad('test',44)+V.map(v=>lp(v[0],22)).join(''));
 for(const x of ORDER(R[1]))if(/^(B([1-5]|2[1-9]|30)$|C|D)/.test(x.id))console.log(pad(x.id,4)+pad(x.name.slice(0,43),44)+R.map(r=>lp(`${f2(r[x.id].pool.t)} [${f2(r[x.id].p[1].t)}/${f2(r[x.id].p[2].t)}]`,22)).join(''));}

// ---------- 7. hold through the report: how big is the day
H('7. The reaction day itself (list A): size and direction against ordinary days of the same stocks');
{const desc=(E,name)=>{for(const p of[1,2]){const z=E.filter(e=>per(e.r)===p).map(e=>e.z),n=z.length,sh=f=>pc(z.filter(f).length/n)+'%';const s=PA.S;let rw=0;for(const e of E)if(per(e.r)===p)rw+=s[e.i].cc[e.r];
   console.log(pad(name,22)+pad(p===1?'discover':'confirm',10)+lp(n,7)+lp(f2(z.reduce((a,b)=>a+Math.abs(b),0)/n),10)+lp(f2(Math.sqrt(z.reduce((a,b)=>a+b*b,0)/n)),8)+lp(sh(v=>v<=-2),9)+lp(sh(v=>v<=-3),9)+lp(sh(v=>v>=2),9)+lp(sh(v=>v>=3),9)+lp(pc(rw/n),10));}};
 console.log(pad('days',22)+pad('period',10)+lp('n',7)+lp('mean |z|',10)+lp('rms z',8)+lp('z<=-2',9)+lp('z<=-3',9)+lp('z>=2',9)+lp('z>=3',9)+lp('mean raw %',10));
 desc(EA,'report days');desc(L.events(PA,raw,221),'ordinary days (slid)');}

// ---------- 8. swing rules with and without the report
H('8. Family E in full (list A, 2003-04-01 to 2016-12-31, after costs)');
const eOut={};{const fmt=(R,EX,from,to)=>{const s=EF.series(R,from,to),st=Q.stats(s);let ex=0,k=0;for(let t=0;t<T;t++)if(C[t]>=from&&C[t]<=to&&EX[t]===EX[t]){ex+=EX[t];k++;}return{st,ex:ex/k,s};};
 const ev=EF.byStock(PA,EA);
 for(const rule of['E1','E2','E3']){console.log('\n'+rule+' '+main.res[rule].name);const rowsOut=[];
  for(const[mode,label]of[[null,'hold through the report'],['main','skip: out close R-1, in open R+1 (plan)'],['openm1','skip: out open R-1, in open R+1'],['cc','skip: out close R-1, in close R']])for(const cm of[1,2]){
   const sim=EF.simulate(PA,rule,ev,mode,cm),a=fmt(sim.R,sim.EX,20030401,20161231),base=EF.simulate(PA,rule,ev,null,cm),b=EF.series(base.R,20030401,20161231);
   const d=[[],[],[]];for(let t=0;t<T;t++){const p=per(t);if(p>0&&sim.R[t]===sim.R[t])d[p].push(sim.R[t]-base.R[t]);}const t1=L.tstat(d[1]),t2=L.tstat(d[2]),tb=L.tstat(d[1].concat(d[2]));
   const al=mode?Q.alpha(a.s,b):null;
   console.log(pad(label,42)+pad('cost x'+cm,8)+`${lp(a.st.cagr,6)}%/yr vol ${lp(a.st.vol,5)} Sharpe ${lp(a.st.sharpe,6)} worst drop ${lp(a.st.maxdd,6)}% invested ${pc(a.ex)}%`+(mode?`  diff/yr ${lp(pc(tb.m*252),6)}% t ${f2(t1.t)}/${f2(t2.t)}/${f2(tb.t)}  alpha vs holding through ${al.alphaYr}%/yr t ${al.t} beta ${al.beta}`:''));
   rowsOut.push({mode:mode||'hold',cm,cagr:a.st.cagr,vol:a.st.vol,sharpe:a.st.sharpe,maxdd:a.st.maxdd,invested:a.ex,diffYr:mode?tb.m*252:0,t:mode?[t1.t,t2.t,tb.t]:null});}
  eOut[rule]=rowsOut;}}

// ---------- 9. index in season
H('9. Family F: index in earnings season. Difference of average daily return, in season minus out of season');
for(const k of['F1','F2','F3','F4']){const r=main.res[k];console.log(pad(k,4)+pad(r.name,66)+`first half ${lp(bp(r.p[1].m),6)}bp t ${lp(f2(r.p[1].t),6)} (${r.p[1].n} days in) | second half ${lp(bp(r.p[2].m),6)}bp t ${lp(f2(r.p[2].t),6)} (${r.p[2].n}) | together t ${f2(r.pool.t)}`);}
{const d=main.res._desc;console.log(`size of SPY's daily move, peak weeks minus other days: first half ${bp(d.peakAbs.p[1].m)}bp t ${f2(d.peakAbs.p[1].t)}, second half ${bp(d.peakAbs.p[2].m)}bp t ${f2(d.peakAbs.p[2].t)}`);
 console.log(`size of SPY's daily move, busiest report days minus other days: first half ${bp(d.busyAbs.p[1].m)}bp t ${f2(d.busyAbs.p[1].t)}, second half ${bp(d.busyAbs.p[2].m)}bp t ${f2(d.busyAbs.p[2].t)}`);}

// ---------- 10. proxy dates 1994-2002
H('10. PROXY report days, 1994-2002 (lists A+B together; a weaker third sample)');
const proxyOut={};{const all=L.panel(L.LISTA.concat(L.LISTB)),px=PX.build(all,raw);
 console.log(`agreement with real dates on 2003-2016 quarters: ${px.agree.n} quarters, same day ${pc(px.agree.exact/px.agree.n)}%, within one day ${pc(px.agree.within1/px.agree.n)}%`);
 const E=L.events(all,px.events,0,19940101,20021231),{res}=L.runEvents(all,E,L.eventTests(),[0]);console.log(`proxy events 1994-2002: ${E.length}`);
 console.log(pad('id',4)+pad('test',52)+lp('bp/d',8)+lp('t',7)+lp('trades',8)+lp('per trade %',12));
 for(const r of ORDER(res)){if(r.id==='A5')continue;const a=r.p[0],tp=r.trades?r.trades[0]:null;console.log(pad(r.id,4)+pad(r.name.slice(0,51),52)+lp(bp(a.m),8)+lp(f2(a.t),7)+lp(tp?tp.n:'',8)+lp(tp?pc(tp.ab):'',12));proxyOut[r.id]={t:a.t,m:a.m};}
 proxyOut._agree=px.agree;proxyOut._n=E.length;}

// ---------- 11. family E at zero cost, real against slid dates (PLAN addition 2, item 1)
H('11. Family E before costs: what skipping the report day itself is worth, real dates against slid dates (diff per year, t of both halves together)');
const SHIFTS2=[263,412,655,930,1201],e0={};
{const row=(lab,E)=>{const r=EF.testsE(PA,E,'main',0);console.log(pad(lab,22)+['E1','E2','E3'].map(k=>lp(pc(r[k].pool.m*252)+'%',9)+lp(' t '+f2(r[k].pool.t),9)+lp('['+f2(r[k].p[1].t)+'/'+f2(r[k].p[2].t)+']',15)).join(' |'));return r;};
 console.log(pad('dates',22)+['E1 always hold','E2 above 50-day','E3 RSI dip'].map(x=>pad('  '+x,34)).join(' '));
 const r=row('real',EA);for(const k of['E1','E2','E3'])e0[k]={real:r[k].pool.m*252,realT:[r[k].p[1].t,r[k].p[2].t,r[k].pool.t],slid:[]};
 for(const sh of SHIFTS.concat(SHIFTS2)){const x=row('slid by '+sh,L.events(PA,raw,sh));for(const k of['E1','E2','E3'])e0[k].slid.push(x[k].pool.m*252);}}

// ---------- 12. second luck set at mixed spots in the quarter (PLAN addition 2, item 2)
H('12. Luck check, second set: report dates slid to mixed spots in the quarter');
const luck2={};for(const sh of SHIFTS2){const r=full(PA,sh).res;luck2[sh]={strict:count(r,L.strict),soft:count(r,L.soft),softIds:ORDER(r).filter(x=>L.soft(x)).map(x=>x.id)};console.log(`slid by ${lp(sh,5)} days: strict ${luck2[sh].strict}, soft ${luck2[sh].soft}  ${luck2[sh].softIds.join(' ')}`);
 for(const x of ORDER(main.res))x.luckSoft2=(x.luckSoft2||0)+(L.soft(r[x.id])?1:0);}
console.log(`real dates        : strict ${count(main.res,L.strict)}, soft ${count(main.res,L.soft)}`);

// ---------- 13. description: day-by-day profile and the pooled panel (PLAN addition 2, item 3)
H('13. Description only: abnormal return on each day around the report (bp, close to close), t of both halves together');
{const prof=(P,E)=>{const ts=[];for(let k=-20;k<=20;k++)ts.push({id:'k'+k,fam:'P',name:''+k,sel:e=>true,en:[k-1,'C'],ex:[k,'C']});return L.runEvents(P,E,ts).res;};
 const a=prof(PA,EA),b=prof(PB,EB),up=E=>E.filter(e=>e.z>=2),dn=E=>E.filter(e=>e.z<=-2);
 const au=prof(PA,up(EA)),ad=prof(PA,dn(EA)),bu=prof(PB,up(EB)),bd=prof(PB,dn(EB));
 console.log(pad('day',5)+['A all','B all','A after big up','B after big up','A after big down','B after big down'].map(x=>lp(x,20)).join(''));
 for(let k=-20;k<=20;k++){const c=r=>lp(bp(r['k'+k].pool.m)+' ('+f2(r['k'+k].pool.t)+')',20);console.log(pad((k>0?'R+':k<0?'R':'R')+(k||''),5)+c(a)+c(b)+(k>0?c(au)+c(bu)+c(ad)+c(bd):''));}}
H('13b. Description only: lists A and B pooled into one panel (173 stocks), main rows');
const resAB={};{const all=L.panel(L.LISTA.concat(L.LISTB)),E=L.events(all,raw,0),{res}=L.runEvents(all,E,L.eventTests());Object.assign(resAB,res);table(Object.fromEntries(Object.entries(res).filter(([k])=>/^(A|B([1-5]|2[1-9]|30)$|D[12]$)/.test(k))));}

// ---------- save
fs.mkdirSync(path.join(__dirname,'out'),{recursive:true});
const slim=r=>({id:r.id,name:r.name,disc:{t:r.p[1].t,m:r.p[1].m,n:r.p[1].n},conf:{t:r.p[2].t,m:r.p[2].m,n:r.p[2].n},bothT:r.pool.t,trades:r.tradesPool||null,luckSoft:r.luckSoft,luckSoft2:r.luckSoft2,strict:L.strict(r),soft:L.soft(r)});
fs.writeFileSync(path.join(__dirname,'out','results.json'),JSON.stringify({listA:ORDER(main.res).map(slim),listB:ORDER(resB).map(slim),late:ORDER(resLate).map(slim),luck:Object.fromEntries(SHIFTS.map(s=>[s,{strict:luck[s].strict,soft:luck[s].soft,softIds:luck[s].softIds}])),luck2,E:eOut,E0:e0,AB:ORDER(resAB).map(slim),proxy:proxyOut},null,1));
