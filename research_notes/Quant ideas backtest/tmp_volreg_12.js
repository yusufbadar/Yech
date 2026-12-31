const L=require('./tmp_volreg_lib.js');const {Q,C,T,A}=L;
const ratio=(a,b)=>{const x=A(a).x,y=A(b).x,r=new Float64Array(T);for(let t=0;t<T;t++)r[t]=x[t]/y[t];return r;};
// raw (unadjusted) closes on the calendar, forward-filled
const rawA=(s)=>{const D=Q.load(s),r=new Float64Array(T).fill(NaN);let j=0;for(let t=0;t<T;t++){while(j<D.n&&D.d[j]<=C[t])j++;if(j>0)r[t]=D.raw[j-1];}return r;};
const F=20080201;
console.log('== credit votes with UNADJUSTED prices (what Pine sees without dividend adjustment)');
for(const [a,b] of [['HYG','IEF'],['LQD','IEF']]){const ra=rawA(a),rb=rawA(b),r=Float64Array.from(ra,(v,t)=>v/rb[t]);for(const n of [100,200,300]){const m=Q.sma(r,n);const from=a==='LQD'?20031001:F;L.ev('volreg',`RAW ${a}/${b}>SMA${n}`,{n,raw:1},{SPY:L.bin(t=>r[t]>m[t])},'SPY',from);}
 const r2=ratio(a,b),m2=Q.sma(r2,200),m1=Q.sma(r,200);let ag=0,n=0;for(let t=0;t<T;t++)if(C[t]>=F){n++;if((r[t]>m1[t])===(r2[t]>m2[t]))ag++;}console.log(' agreement raw vs adjusted signal (SMA200):',(ag/n).toFixed(3));}
console.log('== QQQ: vrp vote with VXN instead of VIX');
{const vix=A('^VIX').x,v3=A('^VIX3M').x,vxn=A('^VXN').x,rH=ratio('HYG','IEF'),mH=Q.sma(rH,200),rLq=ratio('LQD','IEF'),mL=Q.sma(rLq,200),x=A('QQQ').x,rv=L.rv(x,20);
 for(const [nm,iv] of [['VIX',vix],['VXN',vxn]]){const w=new Float64Array(T);for(let t=0;t<T;t++){if(!(mH[t]===mH[t]&&v3[t]===v3[t]&&rv[t]===rv[t]))continue;w[t]=((rH[t]>mH[t])+(rLq[t]>mL[t])+(vix[t]<v3[t])+(rv[t]<iv[t]+5))/4;}L.ev('volreg','score4 QQQ vrp:'+nm,{iv:nm},{QQQ:w},'QQQ',F);}}
console.log('== sub-periods for score4 and credit2 on SPY');
{const vix=A('^VIX').x,v3=A('^VIX3M').x,rH=ratio('HYG','IEF'),mH=Q.sma(rH,200),rLq=ratio('LQD','IEF'),mL=Q.sma(rLq,200),x=A('SPY').x,rv=L.rv(x,20);const w=new Float64Array(T),b=new Float64Array(T);
 for(let t=0;t<T;t++){if(!(mH[t]===mH[t]&&v3[t]===v3[t]&&rv[t]===rv[t]))continue;w[t]=((rH[t]>mH[t])+(rLq[t]>mL[t])+(vix[t]<v3[t])+(rv[t]<vix[t]+5))/4;b[t]=((rH[t]>mH[t])+(rLq[t]>mL[t]))/2;}
 for(const [a,bb] of [[20080201,20090630],[20090701,20121231],[20130101,20161231],[20100101,20161231]]){L.ev('volreg','score4 '+a,{a,bb},{SPY:w},'SPY',a,{to:bb,nolog:true});L.ev('volreg','credit2 '+a,{a,bb},{SPY:b},'SPY',a,{to:bb,nolog:true});}
 // year table
 const yr=(res)=>{const m={};for(let i=0;i<res.r.length;i++){const y=Math.floor(res.d[i]/10000);m[y]=(m[y]||1)*(1+res.r[i]);}return m;};const hy=yr(Q.hold('SPY',{from:F})),a=yr(Q.run({SPY:w},{from:F})),c=yr(Q.run({SPY:b},{from:F}));
 console.log('year hold score4 credit2');for(let y=2008;y<=2016;y++)console.log(y,((hy[y]-1)*100).toFixed(1),((a[y]-1)*100).toFixed(1),((c[y]-1)*100).toFixed(1));}
console.log('== vol target with rebalance band (Pine-friendly), SPY 1994+ and VFINX 1981+');
for(const [sym,from] of [['SPY',19940101],['VFINX',19810101],['QQQ',20000101],['IWM',20010101]]){for(const n of [20,60]){const v=L.rv(A(sym).x,n);for(const bd of [0,0.1,0.2]){const want=Float64Array.from(v,x=>x>0?Math.min(1.5,15/x):NaN);L.ev('volreg',`VT n${n} tgt15 cap1.5 band${bd}`,{n,bd},{[sym]:L.band(want,bd)},sym,from);}}}
