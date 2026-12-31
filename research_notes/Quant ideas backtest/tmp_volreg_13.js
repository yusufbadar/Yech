const L=require('./tmp_volreg_lib.js');const {Q,C,T}=L;const F=require('./fam/volreg.js');
for(const sym of ['IWM','DIA','MDY','EFA','EEM','XLK','XLF','XLE','SMH']){L.ev('volreg','score4 other '+sym,{sym},{[sym]:F.score4(sym)},sym,20080201);const c=F.credit2();L.ev('volreg','credit2 other '+sym,{sym},{[sym]:c},sym,20080201);}
// longer-history proxy of the idea: fund credit vote (VWEHX/VFITX>SMA200) + implied-vs-realised vote, SPY 1994+
{const A=Q.aligned,x=A('VWEHX').x,y=A('VFITX').x,r=Float64Array.from(x,(v,t)=>v/y[t]),m=Q.sma(r,200),vix=A('^VIX').x,rv=F.realVol(A('SPY').x,20),w=new Float64Array(T);for(let t=0;t<T;t++){if(!(m[t]===m[t]&&rv[t]===rv[t]&&vix[t]===vix[t]))continue;w[t]=((r[t]>m[t]?1:0)+(rv[t]<vix[t]+5?1:0))/2;}
 const e=L.ev('volreg','proxy2 (fund credit + vrp) SPY',{},{SPY:w},'SPY',19940101);for(const [a,b] of [[19940101,19991231],[20000101,20071231],[20080101,20161231]])L.ev('volreg','proxy2 '+a,{},{SPY:w},'SPY',a,{to:b,nolog:true});}
