// bond month-end: (1) clean long-history check on fund NAVs without the income (raw), (2) engine tests on TLT/IEF, (3) stock/bond rebalancing conditional study
const L=require('./tmp_calendar_lib.js');const Q=L.Q;const {C,T,F}=L.dates();
// (1) raw NAV change on last-two sessions vs other days
function rawAligned(sym){const D=Q.load(sym),x=new Float64Array(T).fill(NaN);let j=0;for(let t=0;t<T;t++){while(j<D.n&&D.d[j]<=C[t])j++;if(j>0&&D.d[j-1]===C[t])x[t]=D.raw[j-1];}return x;}
for(const sym of ['VUSTX','VFITX','VWESX']){const x=rawAligned(sym);let row=sym+' raw NAV change bp/day, last 2 sessions | first 3 sessions | other: ';
 for(const[a,b]of [[19860601,19931231],[19940101,20011231],[20020101,20071231],[20080101,20161231]]){const g=[[0,0,0],[0,0,0],[0,0,0]];for(let u=1;u<T;u++){if(C[u]<a||C[u]>b||!(x[u]>0)||!(x[u-1]>0))continue;const r=x[u]/x[u-1]-1;if(Math.abs(r)>.05)continue;const k=F[u].tdr<=1?0:F[u].tdm<=3?1:2;g[k][0]+=r;g[k][1]+=r*r;g[k][2]++;}
  row+=g.map(z=>{const m=z[0]/z[2];return`${(m*1e4).toFixed(1)}(t${(m/Math.sqrt((z[1]/z[2]-m*m)/z[2])).toFixed(1)})`;}).join(' ')+'  ||  ';}
 console.log(row);}
// (2) engine: hold the bond ETF on the last k sessions (enter at the open of the k-th last session, out at the open of the first session of the new month)
const PB=[[20020801,20071231],[20080101,20111231],[20120101,20161231]];
console.log('\nlast k sessions of the month, exact holiday calendar (tdr<k)');
for(const s of ['TLT','IEF'])for(const k of [1,2,3,4,5,7])L.ev(`bondME ${s} last${k}`,{[s]:L.sessW(L.mask(f=>f.tdr<k),T)},{from:20020801,periods:PB,params:{k}});
console.log('\nsame with weekday-only count (wdr<k, no holiday table)');
for(const s of ['TLT','IEF'])for(const k of [2,3,5])L.ev(`bondME ${s} wd-last${k}`,{[s]:L.sessW(L.mask(f=>f.wdr<k),T)},{from:20020801,periods:PB,params:{k,wd:1}});
console.log('\nother bond ETFs, last 2 and last 5');
for(const s of ['LQD','AGG','TIP','HYG','SHY'])for(const k of [2,5]){const a=Q.load(s);L.ev(`bondME ${s} last${k}`,{[s]:L.sessW(L.mask(f=>f.tdr<k),T)},{from:Math.max(20020801,a.d[0]),periods:PB,params:{k}});}
console.log('\nmirror: hold TLT all month EXCEPT first 3 sessions; and except first 5');
for(const k of [3,5])L.ev(`bond TLT skip-first${k}`,{TLT:L.sessW(L.mask(f=>f.tdm>k),T)},{from:20020801,periods:PB,params:{k}});
