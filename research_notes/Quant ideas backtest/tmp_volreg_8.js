const L=require('./tmp_volreg_lib.js');const {Q,C,T,A}=L;
const ratio=(a,b)=>{const x=A(a).x,y=A(b).x,r=new Float64Array(T);for(let t=0;t<T;t++)r[t]=x[t]/y[t];return r;};
const vix=A('^VIX').x,v3=A('^VIX3M').x;
const rH=ratio('HYG','IEF'),mH=Q.sma(rH,200),rF=ratio('VWEHX','VFITX'),mF=Q.sma(rF,200),rLq=ratio('LQD','IEF'),mL=Q.sma(rLq,200),rv20=L.rv(A('SPY').x,20);
const S={crF:[L.bin(t=>rF[t]>mF[t]),19940101],cr:[L.bin(t=>rH[t]>mH[t]),20080201],crL:[L.bin(t=>rLq[t]>mL[t]),20030601],ts:[L.bin(t=>vix[t]<v3[t]),20070101],vrp:[L.bin(t=>rv20[t]<vix[t]+5),19940101],vt:[Float64Array.from(rv20,v=>v>0?Math.min(1,15/v):0),19940101]};
const excl=(res,bad)=>{const r=[],d=[];for(let i=0;i<res.r.length;i++){const y=Math.floor(res.d[i]/10000);if(!bad.includes(y)){r.push(res.r[i]);d.push(res.d[i]);}}return{r:Float64Array.from(r),d:Int32Array.from(d)};};
console.log('signal | full alpha t | excl 2008 | excl 2000-02 & 2008 | Sharpe rule/hold excl 2008 | delay1 Sharpe | delay2 | placebo');
for(const k in S){const [w,from]=S[k];const W={SPY:w};const res=Q.run(W,{from}),h=Q.hold('SPY',{from});
 const a0=Q.alpha(res,h),a1=Q.alpha(excl(res,[2008]),excl(h,[2008])),a2=Q.alpha(excl(res,[2000,2001,2002,2008]),excl(h,[2000,2001,2002,2008]));
 const s1=Q.stats(excl(res,[2008])),h1=Q.stats(excl(h,[2008])),s2=Q.stats(excl(res,[2000,2001,2002,2008])),h2=Q.stats(excl(h,[2000,2001,2002,2008]));
 const d1=Q.stats(Q.run(L.delay(W,1),{from})),d2=Q.stats(Q.run(L.delay(W,2),{from})),d5=Q.stats(Q.run(L.delay(W,5),{from}));
 const pl=L.placebo(W,'SPY',from,300,7);
 console.log(k.padEnd(4),from,'| a',a0.alphaYr,'t',a0.t,'| ex08 a',a1.alphaYr,'t',a1.t,'| ex4 a',a2.alphaYr,'t',a2.t,'| Sh ex08',s1.sharpe,'/',h1.sharpe,' ex4',s2.sharpe,'/',h2.sharpe,'| d0',Q.stats(res).sharpe,'d1',d1.sharpe,'d2',d2.sharpe,'d5',d5.sharpe,'| placebo med',pl.median,'p95',pl.p95,'beat%',pl.pctBeat);}
// does credit add beyond the plain 200-day trend of SPY itself?
{const x=A('SPY').x,m=Q.sma(x,200),tr=L.bin(t=>x[t]>m[t]);for(const k of ['crF','cr','crL']){const [w,from]=S[k];const res=Q.run({SPY:w},{from}),t200=Q.run({SPY:tr},{from});console.log(k,'vs SPY>SMA200: rule Sh',Q.stats(res).sharpe,'trend Sh',Q.stats(t200).sharpe,'alpha vs trend',JSON.stringify(Q.alpha(res,t200)));
  let ag=0,n=0;for(let t=0;t<T;t++)if(C[t]>=from){n++;if(w[t]===tr[t])ag++;}console.log('  same position',(ag/n).toFixed(2));}}
