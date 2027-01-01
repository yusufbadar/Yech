// node partD.js : the traps. Crashes shown in full, the cost of rallies, every calendar year.
'use strict';
const O=require('./ol.js'),{f,table}=O;const S=O.series(),C=O.cal(),T=C.length,{M,R,RF}=O.monthly(),RL=O.rolls(),K=RL.length-1;
console.log('=== PART D: crashes, rallies, calendar years ===\n');
const IDX=['BXM','BXMD','PUT','CLL','PPUT'].filter(k=>S[k]),ALLK=['SPTR','GSPC',...IDX].filter(k=>R[k]);
const pc=v=>v===v?f(v*100,1):'n/a',idx=d=>{let lo=0,hi=T-1;while(lo<hi){const k=(lo+hi+1)>>1;if(C[k]<=d)lo=k;else hi=k-1;}return lo;};
const head=k=>k==='GSPC'?'S&P price (no div)':k;
// ---- D-1 / D-2 month by month through the two crashes
function monthsTable(title,a,b){const rows=[];for(let i=1;i<M.length;i++)if(M[i].ym>=a&&M[i].ym<=b)rows.push([M[i].ym,...ALLK.map(k=>pc(R[k][i]))]);if(!rows.length){console.log(title+': not covered by the data\n');return;}
 const tot=['whole span',...ALLK.map(k=>{let g=1,ok=true;for(let i=1;i<M.length;i++)if(M[i].ym>=a&&M[i].ym<=b){if(R[k][i]!==R[k][i])ok=false;else g*=1+R[k][i];}return ok?pc(g-1):'n/a';})];
 console.log(title);console.log(table(['month',...ALLK.map(head)],[...rows,tot])+'\n');}
function ddTable(title,d0,d1){const rows=[];for(const k of ALLK){const a=S[k],t0=idx(d0),t1=idx(d1);if(a.first>t0){rows.push([head(k),'not covered','','','','']);continue;}
  if(a.dailyFrom<=t0){const d=O.drawdown(a.x,C,t0,t1);rows.push([head(k),f(d.dd,1),d.peak,d.trough,d.rec||'not by end of data',d.under===null?'n/a':d.under]);}
  else rows.push([head(k),'monthly values only in this span','','','','']);}
 console.log(title);console.log(table(['series','worst drop % (daily closes)','peak','trough','old peak regained','trading days under water'],rows)+'\n');}
function daysTable(title,ds){const rows=[];for(const d of ds){const t=idx(d);if(C[t]!==d)continue;rows.push([d,...ALLK.map(k=>{const a=S[k];return a.dailyFrom<=t-1&&a.ok[t]&&a.ok[t-1]?pc(a.x[t]/a.x[t-1]-1):'n/a';})]);}if(rows.length){console.log(title);console.log(table(['day',...ALLK.map(head)],rows)+'\n');}}
monthsTable('D-1a. 1987, month by month (% return). SPTR may not exist yet: the price index has no dividends.',198708,198712);
daysTable('D-1b. 1987, the crash days (% change on the day; n/a = no daily value)',[19871016,19871019,19871020,19871021]);
ddTable('D-1c. 1987: worst drop between 1987-08-01 and 1987-12-31',19870801,19871231);
monthsTable('D-2a. 2008-2009, month by month (% return)',200809,200903);
ddTable('D-2b. 2007-2009: worst drop between 2007-07-01 and 2009-12-31',20070701,20091231);
ddTable('D-2c. 2000-2002: worst drop between 2000-01-01 and 2003-06-30',20000101,20030630);
// ---- D-3 worst month, worst day, worst cycle
{const rows=[];for(const k of ['SPTR',...IDX]){if(!R[k])continue;let wi=-1;for(let i=1;i<M.length;i++)if(R[k][i]===R[k][i]&&(wi<0||R[k][i]<R[k][wi]))wi=i;const a=S[k];let wd=-1,wv=0;for(let t=Math.max(a.dailyFrom,1)+1;t<T;t++){if(!a.ok[t]||!a.ok[t-1])continue;const v=a.x[t]/a.x[t-1]-1;if(v<wv){wv=v;wd=t;}}
  let wk=-1,wkv=0;for(let c=0;c<K;c++){const u=RL[c],v=RL[c+1];if(u<a.dailyFrom)continue;const z=a.x[v]/a.x[u]-1;if(z<wkv){wkv=z;wk=c;}}
  const sp=S.SPTR,spD=wd>0&&sp&&sp.first<wd?pc(sp.x[wd]/sp.x[wd-1]-1):pc(S.GSPC.x[wd]/S.GSPC.x[wd-1]-1)+' (price)',spC=wk>=0&&sp&&sp.first<=RL[wk]?pc(sp.x[RL[wk+1]]/sp.x[RL[wk]]-1):wk>=0?pc(S.GSPC.x[RL[wk+1]]/S.GSPC.x[RL[wk]]-1)+' (price)':'';
  rows.push([k,M[wi].ym,pc(R[k][wi]),R.SPTR&&R.SPTR[wi]===R.SPTR[wi]?pc(R.SPTR[wi]):pc(R.GSPC[wi])+' (price)',wd>0?C[wd]:'n/a',wd>0?pc(wv):'',wd>0?spD:'',wk>=0?C[RL[wk]]+'..'+C[RL[wk+1]]:'n/a',wk>=0?pc(wkv):'',spC]);}
 console.log('D-3. Each series: its worst calendar month, worst day and worst option cycle, with what holding did at the same time');
 console.log(table(['series','worst month','%','holding %','worst day','%','holding %','worst cycle','%','holding %'],rows)+'\n');}
// ---- D-4 what the rallies cost. Each index over its own months with SPTR (PLAN amendment 2).
if(R.SPTR){const Wk={};for(const k of IDX){Wk[k]=[];for(let i=1;i<M.length;i++)if(R[k][i]===R[k][i]&&R.SPTR[i]===R.SPTR[i])Wk[k].push(i);}
 {const rows=[];for(const k of IDX){const I=Wk[k],srt=[...I].sort((a,b)=>R.SPTR[b]-R.SPTR[a]),n10=Math.round(I.length/10);
   for(const[nm,J]of[['best tenth of months for holding',srt.slice(0,n10)],['all up months',I.filter(i=>R.SPTR[i]>0)],['all down months',I.filter(i=>R.SPTR[i]<=0)],['worst tenth of months',srt.slice(-n10)]]){const a=O.mean(J.map(i=>R[k][i])),b=O.mean(J.map(i=>R.SPTR[i]));rows.push([k,M[I[0]].ym+'..'+M[I[I.length-1]].ym,nm,J.length,pc(b),pc(a),pc(a-b),f(a/b*100,0)+'%']);}}
  console.log('D-4a. Average monthly return (%) by what holding did that month, each index over its own window');console.log(table(['index','window','months','count','holding','index','index minus holding','index as share of holding'],rows)+'\n');}
 // calendar years
 const Y={};for(let i=1;i<M.length;i++)if(R.SPTR[i]===R.SPTR[i]){const y=Math.floor(M[i].ym/100);(Y[y]=Y[y]||[]).push(i);}
 const yr=(k,y)=>Y[y].every(i=>R[k][i]===R[k][i])?Y[y].reduce((g,i)=>g*(1+R[k][i]),1)-1:NaN;const years=Object.keys(Y).map(Number).filter(y=>Y[y].length===12);
 const best=[...years].sort((a,b)=>yr('SPTR',b)-yr('SPTR',a)).slice(0,7),worst=[...years].sort((a,b)=>yr('SPTR',a)-yr('SPTR',b)).slice(0,5);
 console.log('D-4b. The seven best and five worst calendar years for holding (% return; n/a = index has no data that year)');console.log(table(['year',...['SPTR',...IDX]],[...best.map(y=>[y+' best',...['SPTR',...IDX].map(k=>pc(yr(k,y)))]),...worst.map(y=>[y+' worst',...['SPTR',...IDX].map(k=>pc(yr(k,y)))])])+'\n');
 // rolling 12 months and 36 months against holding
 const rows3=[];for(const k of IDX)for(const n of[12,36]){const I=Wk[k];let mn=Infinity,mi=-1,mx=-Infinity,xi=-1,lag=0,cnt=0;for(let j=n-1;j<I.length;j++){let a=1,b=1;for(let u=j-n+1;u<=j;u++){a*=1+R[k][I[u]];b*=1+R.SPTR[I[u]];}const d=a-b;cnt++;if(d<0)lag++;if(d<mn){mn=d;mi=I[j];}if(d>mx){mx=d;xi=I[j];}}
   rows3.push([k,M[I[0]].ym+'..'+M[I[I.length-1]].ym,n+' months',pc(mn),M[mi].ym,pc(mx),M[xi].ym,f(lag/cnt*100,0)+'%']);}
 console.log('D-4c. Rolling windows against holding: largest shortfall and largest lead (percentage points over the window), and how often the index was behind');console.log(table(['index','own window','rolling','largest shortfall','ending','largest lead','ending','share of windows behind holding'],rows3)+'\n');
 console.log('D-5. Every full calendar year (% return; n/a = no data)');console.log(table(['year',...['SPTR',...IDX]],years.map(y=>[y,...['SPTR',...IDX].map(k=>pc(yr(k,y)))]))+'\n');}
