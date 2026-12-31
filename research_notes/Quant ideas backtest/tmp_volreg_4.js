const L=require('./tmp_volreg_lib.js');const {Q,C,T,A}=L;
const run=(name,p,w,sym,from,opt)=>L.ev('volreg',name,p,{[sym]:w},sym,from,opt);
const ratio=(a,b)=>{const x=A(a).x,y=b?A(b).x:null,r=new Float64Array(T);for(let t=0;t<T;t++)r[t]=y?x[t]/y[t]:x[t];return r;};
console.log('== neighbours of the SMA length, credit ratio > SMA(n), SPY');
for(const [a,b,from] of [['VWEHX','VFITX',19940101],['LQD','IEF',20031001],['HYG','IEF',20080601],['HYG','TLT',20080601],['HYG','SHY',20080601],['HYG','LQD',20080601]]){const r=ratio(a,b);
 for(const n of [100,125,150,175,200,225,250,300]){const m=Q.sma(r,n);run(`${a}/${b}>SMA${n}`,{a,b,n},L.bin(t=>r[t]>m[t]),'SPY',from);}}
console.log('== longer history on VFINX');
for(const [a,b,from] of [['VWEHX','VFITX',19930101],['VWEHX','VUSTX',19880101],['VWEHX','VWESX',19810601]]){const r=ratio(a,b);
 for(const n of [100,150,200,250]){const m=Q.sma(r,n);run(`${a}/${b}>SMA${n}`,{a,b,n},L.bin(t=>r[t]>m[t]),'VFINX',from);}}
console.log('== sub-periods VWEHX/VFITX>SMA200 on SPY and VFINX');
{const r=ratio('VWEHX','VFITX'),m=Q.sma(r,200),w=L.bin(t=>r[t]>m[t]);
 for(const sym of ['SPY','VFINX']){const res=Q.run({[sym]:w},{from:19940101}),h=Q.hold(sym,{from:19940101});const P=[[19940101,19991231],[20000101,20071231],[20080101,20161231],[20100101,20161231]];const a=Q.byPeriod(res,P),b=Q.byPeriod(h,P);
  for(let i=0;i<P.length;i++){const sl=(x)=>({r:x.r.filter((_,j)=>x.d[j]>=P[i][0]&&x.d[j]<=P[i][1]),d:x.d.filter(d=>d>=P[i][0]&&d<=P[i][1])});const al=Q.alpha(sl(res),sl(h));console.log(sym,P[i].join('-'),'rule',a[i].cagr,'Sh',a[i].sharpe,'dd',a[i].maxdd,'| hold',b[i].cagr,'Sh',b[i].sharpe,'dd',b[i].maxdd,'| alpha',al.alphaYr,'t',al.t);}}}
