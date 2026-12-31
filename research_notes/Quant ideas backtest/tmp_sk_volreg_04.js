const L=require('./tmp_sk_volreg_lib.js');const {Q,C,T}=L;
const A=(s,f='x')=>L.asof(s,f);
const above=(x,n)=>{const m=L.smaStrict(x,n),w=new Float64Array(T);for(let t=0;t<T;t++)w[t]=m[t]===m[t]&&x[t]>m[t]?1:0;return w;};
const ratio=(a,b)=>{const r=new Float64Array(T);for(let t=0;t<T;t++)r[t]=a[t]/b[t];return r;};
function line(name,sym,w,from,P){const o={from},r=Q.run({[sym]:w},o),h=Q.hold(sym,o),s=Q.stats(r),hs=Q.stats(h),a=Q.alpha(r,h);Q.logTrial('volreg_skeptic',name,{sym,from},s);
 let out=`${name.padEnd(30)} ${sym.padEnd(5)} ${from}: Sh ${s.sharpe} v ${hs.sharpe} | cagr ${s.cagr} v ${hs.cagr} | alpha ${a.alphaYr} t ${a.t} | exp ${r.exposure.toFixed(2)}`;
 if(P)for(const [x,y] of P){const rs=L.slice(r,x,y),hh=L.slice(h,x,y);if(rs.r.length<200)continue;const a2=Q.alpha(rs,hh);out+=`\n      ${x}-${y}: Sh ${Q.stats(rs).sharpe} v ${Q.stats(hh).sharpe} | cagr ${Q.stats(rs).cagr} v ${Q.stats(hh).cagr} | alpha ${a2.alphaYr} t ${a2.t}`;}
 console.log(out);return{r,h,s,a};}
// ---- A. is the choice of pair fragile? same window, same 200 days, SPY
console.log('A. Which bond pair? SPY 2008-02..2016, ratio > SMA200 (adjusted closes)');
for(const [a,b] of [['HYG','IEF'],['HYG','TLT'],['HYG','SHY'],['HYG','LQD'],['HYG','AGG'],['LQD','IEF'],['LQD','TLT'],['LQD','SHY'],['LQD','AGG']])line(a+'/'+b+'>SMA200','SPY',above(ratio(A(a),A(b)),200),20080201);
line('HYG alone>SMA200','SPY',above(A('HYG'),200),20080201);line('LQD alone>SMA200','SPY',above(A('LQD'),200),20080201);
console.log('   unadjusted (TradingView default) closes:');
line('HYG/IEF raw','SPY',above(ratio(A('HYG','raw'),A('IEF','raw')),200),20080201);line('LQD/IEF raw','SPY',above(ratio(A('LQD','raw'),A('IEF','raw')),200),20080201);
{const w=L.score4('SPY',{field:'raw'});line('score4 with raw bond closes','SPY',w,20080201,[[20090701,20161231]]);const w2=L.credit2({field:'raw'});line('credit2 with raw bond closes','SPY',w2,20080201,[[20090701,20161231]]);}
// ---- B. LQD/IEF before the crisis (the only pre-2008 ETF evidence)
console.log('\nB. LQD/IEF vote, longer ETF history');
line('LQD/IEF>SMA200','SPY',above(ratio(A('LQD'),A('IEF')),200),20031001,[[20031001,20071231],[20080101,20090630],[20090701,20161231]]);
// ---- C. longer history with mutual-fund proxies (funds publish one price after the close; trade SPY/VFINX next day)
console.log('\nC. Fund proxies for the credit votes');
const P1=[[19870101,19931231],[19940101,19991231],[20000101,20071231],[20080101,20161231],[20090701,20161231]];
const hyP=above(ratio(A('VWEHX'),A('VFITX')),200),igP=above(ratio(A('VWESX'),A('VUSTX')),200),hyP2=above(ratio(A('VWEHX'),A('VUSTX')),200);
line('HY proxy VWEHX/VFITX','SPY',hyP,19940101,P1);
line('IG proxy VWESX/VUSTX','SPY',igP,19940101,P1);
line('IG proxy VWESX/VUSTX','VFINX',igP,19880101,P1);
line('HY proxy VWEHX/VUSTX','VFINX',hyP2,19880101,P1);
{const w=new Float64Array(T);for(let t=0;t<T;t++)w[t]=(hyP[t]+igP[t])/2;line('credit2 proxy (HY+IG funds)','SPY',w,19940101,P1);
 // 3-vote long proxy: two fund credit votes + realised vol < VIX+5 (VIX3M does not exist before 2006)
 const v=L.votes('SPY');const w3=new Float64Array(T);for(let t=0;t<T;t++)if(v.v4[t]===v.v4[t])w3[t]=(hyP[t]+igP[t]+v.v4[t])/3;line('3-vote proxy (HY,IG funds,RV<VIX+5)','SPY',w3,19940101,P1);
 const w4=new Float64Array(T);for(let t=0;t<T;t++)if(v.v4[t]===v.v4[t])w4[t]=(hyP[t]+igP[t]+1+v.v4[t])/4;line('score4 proxy (term vote fixed at 1)','SPY',w4,19940101,P1);
 // do the fund proxies agree with the ETF votes where both exist?
 let ag1=0,ag2=0,n=0;const t0=L.idxOf(20080201);for(let t=t0;t<T;t++){n++;if(hyP[t]===v.v1[t])ag1++;if(igP[t]===v.v2[t])ag2++;}console.log(`   agreement 2008-02..2016: HY fund proxy v HYG/IEF vote ${(ag1/n*100).toFixed(0)}% | IG fund proxy v LQD/IEF vote ${(ag2/n*100).toFixed(0)}%`);}
// ---- D. single volatility votes on long history
console.log('\nD. Volatility votes alone');
{const v=L.votes('SPY');const b=k=>{const w=new Float64Array(T);for(let t=0;t<T;t++)w[t]=v[k][t]===1?1:0;return w;};
 line('VIX<VIX3M alone','SPY',b('v3'),20080201,[[20080201,20090630],[20090701,20161231]]);line('VIX<VIX3M alone','SPY',b('v3'),20060801,[[20060801,20071231]]);
 line('RV20<VIX+5 alone','SPY',b('v4'),19940101,P1);line('RV20<VIX+5 alone','SPY',b('v4'),20080201);}
// ---- E. other markets, score4 rebuilt with each market's own realised vol
console.log('\nE. Other markets, score4, 2008-02..2016 and excluding the crash (2009-07..2016)');
for(const s of ['SPY','QQQ','IWM','DIA','MDY','EFA','EEM','EWJ','VGK','XLF','XLK','XLE','XLV','XLP','XLU','XLI','XLY','XLB','SMH','VNQ','GLD','TLT'])line('score4',s,L.score4(s),20080201,[[20090701,20161231]]);
