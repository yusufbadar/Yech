// (a) calendar years for candidate 1 vs hold; (b) signals from prices NOT adjusted for dividends (TradingView default); (c) summary of logged grid trials
const L=require('./tmp_meanrev_lib.js'),{Q,T,C}=L;const M=require('./fam/meanrev.js');const fs=require('fs');
const from=20000101;const hb=Q.run({SPY:Float64Array.from(Q.aligned('SPY').x,v=>v>0?.5:0),QQQ:Float64Array.from(Q.aligned('QQQ').x,v=>v>0?.5:0)},{from});
function years(r){const y={};for(let i=0;i<r.r.length;i++){const k=Math.floor(r.d[i]/10000);y[k]=(y[k]||1)*(1+r.r[i]);}return y;}
const hy=years(hb);for(const c of M.candidates){const r=Q.run(c.build(),{from}),y=years(r);const ks=Object.keys(y);console.log(c.name.padEnd(26),ks.map(k=>`${k.slice(2)}:${((y[k]-1)*100).toFixed(0)}`).join(' '),'| losing years',ks.filter(k=>y[k]<1).length,'of',ks.length,'| beat hold in',ks.filter(k=>y[k]>hy[k]).length);}
console.log('hold SPY+QQQ'.padEnd(26),Object.keys(hy).map(k=>`${k.slice(2)}:${((hy[k]-1)*100).toFixed(0)}`).join(' '));
// (b) unadjusted-for-dividend signal prices: rebuild o,h,l,c from raw close, skipping split days
function rawSeries(sym){const D=Q.load(sym),idx=new Map();for(let t=0;t<T;t++)idx.set(C[t],t);const x=new Float64Array(T).fill(NaN),h=new Float64Array(T).fill(NaN),l=new Float64Array(T).fill(NaN);let p=NaN,sf=1;
 for(let i=0;i<D.n;i++){if(i>0){const rr=D.raw[i]/D.raw[i-1],ra=D.x[i]/D.x[i-1];if(Math.abs(Math.log(rr/ra))>.2)sf*=ra/rr;}const t=idx.get(D.d[i]);if(t===undefined)continue;const k=D.raw[i]*sf/D.x[i];x[t]=D.raw[i]*sf;h[t]=D.h[i]*k;l[t]=D.l[i]*k;}
 for(let t=1;t<T;t++)if(x[t]!==x[t]&&x[t-1]===x[t-1]){x[t]=h[t]=l[t]=x[t-1];}return{x,h,l};}
{const W={};for(const s of['SPY','QQQ']){const a=Q.aligned(s),R=rawSeries(s),rs=Q.rsi(R.x,2);W[s]=L.pos(t=>a.ok[t]&&(R.h[t]>R.l[t]?(R.x[t]-R.l[t])/(R.h[t]-R.l[t]):.5)<.2&&rs[t]<20,t=>R.x[t]>R.h[t-1]).map(v=>v/2);}
 const r=Q.run(W,{from});console.log('two-check, signals on prices not adjusted for dividends:',Q.fmt(Q.stats(r)),JSON.stringify(Q.alpha(r,hb)));Q.logTrial('meanrev','two-check raw-price signals',{},Q.stats(r));}
// (c) logged trials
const tr=fs.readFileSync('trials.log','utf8').trim().split('\n').map(l=>{try{return JSON.parse(l);}catch(e){return null;}}).filter(x=>x&&x.family==='meanrev');
const grp=(re,holdSh)=>{const a=tr.filter(x=>re.test(x.name)&&x.sharpe!=null).map(x=>x.sharpe).sort((p,q)=>p-q);return `${a.length} variants, median Sharpe ${a[a.length>>1]}, 10%..90% ${a[Math.floor(a.length*.1)]}..${a[Math.floor(a.length*.9)]}, share above hold (${holdSh}) ${(a.filter(v=>v>holdSh).length/a.length).toFixed(2)}`;};
console.log('all meanrev trials logged:',tr.length);console.log('grid SPY (all entries x exits, with/without 200d):',grp(/^grid SPY /,.423));console.log('grid US14:',grp(/^grid US14 /,.357));console.log('two-check grid SPY:',grp(/^two-check SPY/,.423));console.log('two-check grid US14:',grp(/^two-check US14/,.357));console.log('two-check grid QQQ:',grp(/^two-check QQQ/,.166));
