// node frozen.js <from yyyymmdd> <to yyyymmdd>     the frozen rules, and only them, on one date range.
// Dev data by default. With YQ_SET=lock (coordinator only) the same command scores the locked years.
// Own-normal returns are measured inside the given range; bars before <from> are warm-up only.
const L=require('./lib.js'),EF=require('./tests_ef.js'),{Q,C,T,idx,per,bp,pc,f2}=L;
const FROM=+(process.argv[2]||20030401),TO=+(process.argv[3]||20161231);
L.setPeriods([FROM,FROM,FROM,TO+1]);               // everything in [FROM,TO] is "period 2"
const raw=L.loadEvents();const pad=(s,n)=>String(s).padEnd(n),lp=(s,n)=>String(s).padStart(n),H=s=>console.log('\n=== '+s+' ===');
const COST=.0005,ZBIG=2,HOLD=3;
console.log(`Frozen rules on ${FROM}..${TO} (data mode: ${Q.SET}; last bar on file ${C[T-1]})`);
const panels={A:L.panel(L.LISTA),B:L.panel(L.LISTB),'A+B':L.panel(L.LISTA.concat(L.LISTB))};
const EV={};for(const k in panels)EV[k]=L.events(panels[k],raw,0,FROM,TO);
const med=a=>{const b=a.slice().sort((x,y)=>x-y);return b.length?b[b.length>>1]:NaN;};
// ---- 1. event rows
H('1. Frozen rules as event tests. bp/d = abnormal return per day held; per trade = abnormal %; net = raw % after 0.10% (0.20%) round-trip cost');
const keep={B1:'RULE 1 companion: big up, next open to next close',B2:'RULE 1 BUY: big up, next open, sell close of day 3',B21:'RULE 2 companion: big down, next open to next close',B22:'RULE 2 STAY OUT: big down, next open to close of day 3',D2:'RULE 2 companion: big down, close R to close R+1',A5:'RULE 3: the report day itself, close R-1 to close R'};
console.log(pad('list',5)+pad('row',56)+lp('bp/d',7)+lp('t',7)+lp('trades',8)+lp('per trade',10)+lp('raw',8)+lp('net x1',8)+lp('net x2',8)+lp('median raw',11)+lp('wins',8));
const rowsOut={};
for(const[late,tag]of[[0,''],[1,' (one bar late)']])for(const k of['A','B','A+B']){const{res}=L.runEvents(panels[k],EV[k],L.eventTests(late,ZBIG),[2]);
 for(const id in keep){if(late&&id==='A5')continue;const r=res[id],a=r.p[2],tr=r.list,rw=tr.map(x=>x[1]);const n=tr.length,mr=n?rw.reduce((x,y)=>x+y,0)/n:0,ma=n?tr.reduce((x,y)=>x+y[0],0)/n:0;
  console.log(pad(k,5)+pad((keep[id]+tag).slice(0,55),56)+lp(bp(a.m),7)+lp(f2(a.t),7)+lp(n,8)+lp(pc(ma)+'%',10)+lp(pc(mr)+'%',8)+lp(pc(mr-2*COST)+'%',8)+lp(pc(mr-4*COST)+'%',8)+lp(pc(med(rw))+'%',11)+lp(n?pc(rw.filter(x=>x>2*COST).length/n)+'%':'',8));
  if(!late)rowsOut[k+':'+id]=r;}}
// ---- 1b. the two-bar version (PLAN addition 3): works without knowing whether the report came before the open or after the close
H('1b. RULE 1, two-bar version (test V1): report bar E from the calendar date only; decide at the close of E+1; buy open E+2, sell close E+4');
function twoBar(P,from,to,shift=0){const out=[];for(const e of raw){const i=P.by[e.s];if(i===undefined)continue;const s=P.S[i];let E=idx(e.nyDay);
  if(shift){const lo=Math.max(idx(from),s.first+81),n=Math.min(T-1,idx(to+1)-1)-lo;if(n<500||E<lo)continue;E=lo+(((E-lo+shift)%n)+n)%n;}
  if(E+1>=T||C[E]<from||C[E]>to||s.first<0||E-s.first<80)continue;const sg=L.sigma(s,E),a=s.cc[E]/sg,b=s.cc[E+1]/sg;if(!(sg>0)||a!==a||b!==b)continue;
  out.push({i,r:E+1,z:Math.abs(b)>Math.abs(a)?b:a,E});}return out;}
const V1T=[{id:'V1',fam:'V',name:'two-bar big up: buy open E+2, sell close E+4',sel:e=>e.z>=ZBIG,en:[1,'O'],ex:[3,'C']},{id:'V1m',fam:'V',name:'two-bar big down (mirror, description)',sel:e=>e.z<=-ZBIG,en:[1,'O'],ex:[3,'C']}];
for(const k of['A','B','A+B']){const{res}=L.runEvents(panels[k],twoBar(panels[k],FROM,TO),V1T,[2]);for(const id of['V1','V1m']){const r=res[id],a=r.p[2],tr=r.list,rw=tr.map(x=>x[1]),n=tr.length,mr=n?rw.reduce((x,y)=>x+y,0)/n:0,ma=n?tr.reduce((x,y)=>x+y[0],0)/n:0;
  console.log(pad(k,5)+pad(r.name,56)+lp(bp(a.m),7)+lp(f2(a.t),7)+lp(n,8)+lp(pc(ma)+'%',10)+lp(pc(mr)+'%',8)+lp(pc(mr-2*COST)+'%',8)+lp(pc(mr-4*COST)+'%',8)+lp(pc(med(rw))+'%',11)+lp(n?pc(rw.filter(x=>x>2*COST).length/n)+'%':'',8));}}
{const nb=[['big = 1.5',e=>e.z>=1.5,0],['big = 2.5',e=>e.z>=2.5,0],['big = 3',e=>e.z>=3,0],['one bar later (open E+3 to close E+5)',e=>e.z>=ZBIG,1],['hold 1 day',e=>e.z>=ZBIG,0,1],['hold 5 days',e=>e.z>=ZBIG,0,5]];
 for(const k of['A','B']){const ev=twoBar(panels[k],FROM,TO);console.log('V1 neighbours, list '+k+': '+nb.map(([n,sel,late,h])=>{const r=L.runEvents(panels[k],ev,[{id:'x',fam:'V',name:n,sel,en:[1+late,'O'],ex:[(h||3)+late,'C']}],[2]).res.x;return `${n}: t ${f2(r.p[2].t)}, per trade ${pc(r.tradesPool.ab)}%`;}).join(' | '));}}
console.log('V1 on slid dates, list A (t): '+[221,347,599,851,1103,263,412,655,930,1201].map(sh=>f2(L.runEvents(panels.A,twoBar(panels.A,FROM,TO,sh),V1T,[2]).res.V1.p[2].t)).join('  '));
// ---- 2. by year
H('2. RULE 1 by year (lists A+B pooled): trades, average abnormal % per trade, average raw %');
{const by={};for(const x of rowsOut['A+B:B2'].list){const y=Math.floor(C[x[2]]/10000);(by[y]=by[y]||[]).push(x);}
 for(const y of Object.keys(by).sort()){const a=by[y];console.log(y+lp(a.length,6)+lp(pc(a.reduce((s,x)=>s+x[0],0)/a.length)+'%',9)+lp(pc(a.reduce((s,x)=>s+x[1],0)/a.length)+'%',9));}}
// ---- 3. RULE 1 as a small portfolio
// positions: pId[i][t] = hold stock i open->close of day t, pOn[i][t] = hold it close of t-1 -> open of t
function positions(P,E,late=0){const pOn=P.S.map(()=>new Uint8Array(T+2)),pId=P.S.map(()=>new Uint8Array(T+2));
 for(const e of E){if(!(e.z>=ZBIG))continue;const a=e.r+1+late,b=e.r+HOLD+late;for(let t=a;t<=b&&t<T;t++){pId[e.i][t]=1;if(t>a)pOn[e.i][t]=1;}}return{pOn,pId};}
function portfolio(P,pos,cm){const cs=Q.cash(),r=[],d=[];let ex=0,trades=0;const nOn=new Int32Array(T+2),nId=new Int32Array(T+2);
 for(let i=0;i<P.S.length;i++)for(let t=0;t<T;t++){nOn[t]+=pos.pOn[i][t];nId[t]+=pos.pId[i][t];}
 const wOn=t=>1/Math.max(5,nOn[t]),wId=t=>1/Math.max(5,nId[t]);
 for(let t=1;t<T;t++){if(C[t]<FROM||C[t]>TO)continue;let ron=0,rid=0,cost=0,eOn=0,eId=0;
  for(let i=0;i<P.S.length;i++){const s=P.S[i],a=pos.pOn[i][t]*wOn(t),b=pos.pId[i][t]*wId(t),c=t+1<T?pos.pOn[i][t+1]*wOn(t+1):0;if(!a&&!b&&!c)continue;
   if(a&&s.on[t]===s.on[t])ron+=a*s.on[t];if(b&&s.id[t]===s.id[t])rid+=b*s.id[t];cost+=(Math.abs(b-a)+Math.abs(c-b))*COST*cm;eOn+=a;eId+=b;if(b&&!a)trades++;}
  r.push((1+ron)*(1+rid)-1-cost+cs[t]*(1-(eOn+eId)/2));d.push(C[t]);ex+=(eOn+eId)/2;}
 return{r:Float64Array.from(r),d:Int32Array.from(d),exposure:ex/r.length,trades};}
H('3. RULE 1 as a small portfolio (each live signal gets 1/max(5, live signals) of the account; idle money in T-bills)');
{const spy=Q.hold('SPY',{from:FROM,to:TO});
 for(const k of['A','A+B']){const P=panels[k],hold=EF.series(EF.simulate(P,'E1',{},null,1).R,FROM,TO);
  console.log(`list ${k}: holding the list equally  ${Q.fmt(Q.stats(hold))} | holding SPY ${Q.fmt(Q.stats(spy))}`);
  for(const[late,cm]of[[0,1],[0,2],[1,1]]){const pf=portfolio(P,positions(P,EV[k],late),cm),st=Q.stats(pf),a1=Q.alpha(pf,hold),a2=Q.alpha(pf,spy);
   console.log(`list ${pad(k,4)} ${late?'one bar late':'as frozen   '} cost x${cm}: ${Q.fmt(st)} | invested ${pc(pf.exposure)}% of the time-money | trades/yr ${(pf.trades/(pf.r.length/252)).toFixed(0)} | alpha vs list ${a1.alphaYr}%/yr t ${a1.t} beta ${a1.beta} | alpha vs SPY ${a2.alphaYr}%/yr t ${a2.t} beta ${a2.beta}`);}}}
// ---- 4. RULE 3: hold through or step aside
H('4. RULE 3: a rule that steps aside for the report (out at close R-1, back at open R+1) against the same rule held through. List A');
{const P=panels.A,ev=EF.byStock(P,EV.A);
 for(const rule of['E1','E2','E3'])for(const cm of[1,0]){const a=EF.simulate(P,rule,ev,null,cm),b=EF.simulate(P,rule,ev,'main',cm),sa=EF.series(a.R,FROM,TO),sb=EF.series(b.R,FROM,TO),d=[];for(let t=0;t<T;t++)if(C[t]>=FROM&&C[t]<=TO&&a.R[t]===a.R[t])d.push(b.R[t]-a.R[t]);const ts=L.tstat(d);
  console.log(pad(rule+' '+{E1:'always hold',E2:'above 50-day average',E3:'RSI(2) dip'}[rule],26)+pad(cm?'after costs':'before costs',13)+`hold through: ${Q.fmt(Q.stats(sa))} | step aside: ${Q.fmt(Q.stats(sb))} | step aside minus hold ${pc(ts.m*252)}%/yr t ${f2(ts.t)}`);}}
// ---- 5. how much of a stock's risk sits on report days
H('5. Size of the report day. Share of each stock\'s own yearly variance that falls on its report days (average over stocks), and the tail');
for(const k of['A','B']){const P=panels[k],E=EV[k],by={};for(const e of E)(by[e.i]=by[e.i]||[]).push(e.r);let sh=0,n=0;
 for(const i in by){const s=P.S[i],set=new Set(by[i]);let vr=0,vo=0;for(let t=1;t<T;t++){if(C[t]<FROM||C[t]>TO||s.cc[t]!==s.cc[t])continue;if(set.has(t))vr+=s.cc[t]**2;else vo+=s.cc[t]**2;}if(vr+vo>0){sh+=vr/(vr+vo);n++;}}
 const z=E.map(e=>e.z),c=E.map(e=>panels[k].S[e.i].cc[e.r]);const q=f=>pc(z.filter(f).length/z.length)+'%',qc=f=>pc(c.filter(f).length/c.length)+'%';
 console.log(`list ${k}: ${E.length} reports. Report days are ${pc(E.length/ (n*((idx(TO+1)-idx(FROM)))) )}% of days and carry ${pc(sh/n)}% of the variance. Mean |move| ${f2(z.reduce((a,b)=>a+Math.abs(b),0)/z.length)} normal days; worse than -2 normal days: ${q(v=>v<=-2)}; worse than -3: ${q(v=>v<=-3)}; better than +2: ${q(v=>v>=2)}. Raw: down 5% or more ${qc(v=>v<=-.05)}, down 10% or more ${qc(v=>v<=-.1)}, up 5% or more ${qc(v=>v>=.05)}, up 10% or more ${qc(v=>v>=.1)}`);}
// ---- 6. peek test
H('6. Peek test: rule 1 and rule 2 positions rebuilt with every price and volume hidden after a cut date');
{let chk=0,bad=0;const full=(()=>{const P=panels.A,E=EV.A;return{pos:positions(P,E),dn:E.filter(e=>e.z<=-ZBIG).map(e=>e.i+':'+e.r)};})();const dnFull=new Set(full.dn);
 for(let k=0;k<8;k++){const c=idx(FROM)+Math.floor((Math.min(T-1,idx(TO+1)-1)-idx(FROM))*(.15+.8*k/8));L.setCut(c);const P=L.panel(L.LISTA),E=L.events(P,raw,0,FROM,TO),pos=positions(P,E),dn=new Set(E.filter(e=>e.z<=-ZBIG).map(e=>e.i+':'+e.r));L.setCut(Infinity);
  for(let i=0;i<P.S.length;i++)for(let t=Math.max(1,c-300);t<=c+1&&t<T;t++){chk++;if(pos.pId[i][t]!==full.pos.pId[i][t]||(t<=c&&pos.pOn[i][t]!==full.pos.pOn[i][t]))bad++;}
  for(const e of EV.A)if(e.r<=c&&e.r>c-300){chk++;if(dn.has(e.i+':'+e.r)!==dnFull.has(e.i+':'+e.r))bad++;}}
 console.log(`checked ${chk} position-days, mismatches ${bad}`);
 // the test must bite: a deliberately cheating rule (buys only if the NEXT day closes up) has to be caught
 let cb=0;{const sel=E=>E.filter(e=>e.z>=ZBIG&&e.d2>0),f=positions(panels.A,sel(EV.A));for(let k=0;k<8;k++){const c=idx(FROM)+Math.floor((Math.min(T-1,idx(TO+1)-1)-idx(FROM))*(.15+.8*k/8));L.setCut(c);const P=L.panel(L.LISTA),pos=positions(P,sel(L.events(P,raw,0,FROM,TO)));L.setCut(Infinity);
   for(let i=0;i<P.S.length;i++)for(let t=Math.max(1,c-300);t<=c+1&&t<T;t++)if(pos.pId[i][t]!==f.pId[i][t])cb++;}}
 console.log(`cheating rule (must be above zero): mismatches ${cb}`);}
