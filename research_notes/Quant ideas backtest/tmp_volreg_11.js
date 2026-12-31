const L=require('./tmp_volreg_lib.js');const {Q,C,T,A}=L;
const ratio=(a,b)=>{const x=A(a).x,y=A(b).x,r=new Float64Array(T);for(let t=0;t<T;t++)r[t]=x[t]/y[t];return r;};
function score(sym,p={}){const {nH=200,nL=200,kts=1,nv=20,kv=5,use=['cr','crL','ts','vrp']}=p;const vix=A('^VIX').x,v3=A('^VIX3M').x,rH=ratio('HYG','IEF'),mH=Q.sma(rH,nH),rLq=ratio('LQD','IEF'),mL=Q.sma(rLq,nL),x=A(sym).x,rv=L.rv(x,nv);
 const f={cr:t=>rH[t]>mH[t],crL:t=>rLq[t]>mL[t],ts:t=>vix[t]<v3[t]*kts,vrp:t=>rv[t]<vix[t]+kv};const w=new Float64Array(T);
 for(let t=0;t<T;t++){let s=0,ok=true;for(const k of use){const a=k==='cr'?[rH[t],mH[t]]:k==='crL'?[rLq[t],mL[t]]:k==='ts'?[vix[t],v3[t]]:[rv[t],vix[t]];if(!(a[0]===a[0]&&a[1]===a[1])){ok=false;break;}s+=f[k](t)?1:0;}w[t]=ok?s/use.length:0;}return w;}
const F=20080201;const one=(name,sym,p)=>{const e=L.ev('volreg',name,{sym,...p},{[sym]:score(sym,p)},sym,F,{quiet:true});console.log(name.padEnd(30),sym,`Sh ${e.s.sharpe} cagr ${e.s.cagr} vol ${e.s.vol} dd ${e.s.maxdd} | a ${e.al.alphaYr} t ${e.al.t} b ${e.al.beta} | 2x ${e.r2.sharpe} | exp ${e.r.exposure.toFixed(2)} to ${e.r.turnover.toFixed(1)}`);return e;};
console.log('hold SPY',Q.fmt(Q.stats(Q.hold('SPY',{from:F}))));
one('H base','SPY',{});
console.log('-- neighbours');
for(const n of [100,150,250,300]) one(`H sma${n}`,'SPY',{nH:n,nL:n});
for(const k of [0.9,0.95,1.05,1.1]) one(`H ts<${k}`,'SPY',{kts:k});
for(const nv of [10,30,40]) one(`H rv${nv}`,'SPY',{nv});
for(const kv of [0,2.5,7.5,10]) one(`H vrp+${kv}`,'SPY',{kv});
console.log('-- leave one vote out');
for(const u of [['crL','ts','vrp'],['cr','ts','vrp'],['cr','crL','vrp'],['cr','crL','ts'],['ts','vrp'],['cr','crL']]) one('H only '+u.join('+'),'SPY',{use:u});
console.log('-- thresholded versions of the 4-vote score');
{const w=score('SPY');for(const k of [0.5,0.75,1]){const b=Float64Array.from(w,v=>v>=k?1:0);const e=L.ev('volreg',`H votes>=${k*4}`,{k},{SPY:b},'SPY',F);}}
console.log('-- scaled to the volatility of holding (leverage capped at 2), SPY/QQQ/IWM');
for(const sym of ['SPY','QQQ','IWM']){const w=score(sym),h=Q.stats(Q.hold(sym,{from:F})),s=Q.stats(Q.run({[sym]:w},{from:F}));const k=Math.min(2,h.vol/s.vol);const ws=Float64Array.from(w,v=>v*k);const e=L.ev('volreg',`H x${k.toFixed(2)}`,{k},{[sym]:ws},sym,F);
 const w2=score(sym,{use:['cr','crL']}),s2=Q.stats(Q.run({[sym]:w2},{from:F}));const k2=Math.min(2,h.vol/s2.vol);L.ev('volreg',`B x${k2.toFixed(2)}`,{k2},{[sym]:Float64Array.from(w2,v=>v*k2)},sym,F);}
