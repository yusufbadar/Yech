// final numbers for the frozen candidates in fam/calendar.js
const Q=require('./yq.js');const M=require('./fam/calendar.js');const C=Q.cal(),T=C.length;
const PF=[[19940101,19991231],[20000101,20071231],[20080101,20161231]];
const shift=(W,k)=>{const o={};for(const s in W){const w=new Float64Array(T);for(let t=0;t<T;t++){const j=t-k;w[t]=j>=0&&j<T?W[s][j]:0;}o[s]=w;}return o;};
const swap=(W,from,to)=>{const o={};for(const s in W)o[s===from?to:s]=W[s];return o;};
const line=(r)=>{const s=Q.stats(r);return`${s.cagr}%/yr vol ${s.vol} Sharpe ${s.sharpe} maxDD ${s.maxdd}%`;};
for(const c of M.candidates){const from=c.traded.includes('IEF')?20020801:19940101;const W=c.build();
 const r=Q.run(W,{from}),s=Q.stats(r),r2=Q.run(W,{from,costMult:2}),h=Q.hold('SPY',{from}),hs=Q.stats(h),al=Q.alpha(r,h),al2=Q.alpha(r2,h);
 Q.logTrial('calendar','FINAL '+c.name,{},s);Q.logTrial('calendar','FINAL 2x '+c.name,{},Q.stats(r2));
 console.log(`\n##### ${c.name}  (scored from ${from})`);
 console.log(`rule : ${line(r)} | exposure ${r.exposure.toFixed(2)} | turnover ${r.turnover.toFixed(1)}x/yr | t ${s.t}`);
 console.log(`2x   : ${line(r2)} | alpha at 2x costs ${al2.alphaYr}%/yr t ${al2.t}`);
 console.log(`hold : ${line(h)}`);console.log(`alpha vs holding SPY: ${al.alphaYr}%/yr t ${al.t} beta ${al.beta}`);
 // same-volatility comparison: scale by k=min(2, volSPY/vol), borrowing at T-bill+0.5%
 {const k=Math.min(2,hs.vol/s.vol);const Wk={};for(const x in W)Wk[x]=W[x].map(v=>v*k);const rk=Q.run(Wk,{from});console.log(`scaled x${k.toFixed(2)} (toward SPY vol, max 2x): ${line(rk)}`);}
 console.log('sub-periods rule:',Q.byPeriod(r,PF).map(p=>p.n>60?`${p.from}: ${p.cagr}% Sh ${p.sharpe} dd ${p.maxdd}`:'-').join(' | '));
 console.log('sub-periods hold:',Q.byPeriod(h,PF).map(p=>p.n>60?`${p.from}: ${p.cagr}% Sh ${p.sharpe} dd ${p.maxdd}`:'-').join(' | '));
 console.log('alpha by sub-period:',PF.map(([a,b])=>{if(b<from)return'-';const x=Q.alpha(Q.run(W,{from:Math.max(a,from),to:b}),Q.hold('SPY',{from:Math.max(a,from),to:b}));return`${a}: ${x.alphaYr}% t ${x.t}`;}).join(' | '));
 for(const k of [1,-1,2]){const rd=Q.run(shift(W,k),{from});const sd=Q.stats(rd);Q.logTrial('calendar',`FINAL delay${k} `+c.name,{k},sd);console.log(`signal ${k>0?k+' day(s) late':(-k)+' day early'}: ${line(rd)} alpha t ${Q.alpha(rd,h).t}`);}
 console.log('leak:',JSON.stringify(Q.leak(c.build)));
 if(c.traded.length===1){let row='other markets (Sharpe rule / hold, alpha t): ';for(const sym of ['QQQ','IWM','DIA','MDY','EFA','EEM','XLF','XLK']){const d=Q.load(sym);const f=Math.max(from,d.d[0]);const W2=swap(W,'SPY',sym);const rr=Q.run(W2,{from:f}),hh=Q.hold(sym,{from:f});Q.logTrial('calendar',`FINAL ${c.name} on ${sym}`,{},Q.stats(rr));row+=`${sym} ${Q.stats(rr).sharpe}/${Q.stats(hh).sharpe} t ${Q.alpha(rr,hh).t}; `;}console.log(row);}
 else{const mix={SPY:new Float64Array(T).fill(.6),IEF:new Float64Array(T).fill(.4)};const rm=Q.run(mix,{from});console.log('60/40 SPY/IEF held:',line(rm),'| alpha of rule vs 60/40:',JSON.stringify(Q.alpha(r,rm)),'| sub',Q.byPeriod(rm,PF).map(p=>p.sharpe).join(' '));
  const hi=Q.hold('IEF',{from});console.log('hold IEF:',line(hi));
  // long history with funds (close to close, one day later): VFINX / VFITX from 1994
  const Wf={VFINX:W.SPY,VFITX:W.IEF};const rf=Q.run(Wf,{from:19940101}),hf=Q.hold('VFINX',{from:19940101});const mf=Q.run({VFINX:new Float64Array(T).fill(.6),VFITX:new Float64Array(T).fill(.4)},{from:19940101});
  Q.logTrial('calendar','FINAL '+c.name+' on VFINX/VFITX',{},Q.stats(rf));
  console.log('funds VFINX/VFITX 1994+:',line(rf),'| hold VFINX',line(hf),'| 60/40',line(mf),'| alpha vs VFINX',JSON.stringify(Q.alpha(rf,hf)),'| alpha vs 60/40',JSON.stringify(Q.alpha(rf,mf)));
  console.log('   funds sub-periods rule',Q.byPeriod(rf,PF).map(p=>p.sharpe+' '+p.cagr+'%').join(' | '),'; 60/40',Q.byPeriod(mf,PF).map(p=>p.sharpe+' '+p.cagr+'%').join(' | '));}
}
