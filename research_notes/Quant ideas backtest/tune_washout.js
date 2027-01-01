// Settings check for the sell-off rule on DEV years only (to 2016-12-31; the loader hides the rest).
// Question: is 7 / 20% / 3 days a lucky corner, or does the whole neighbourhood work? A setting only counts if its neighbours agree.
const Q=require('./yq.js');if(Q.SET!=='dev'){console.log('dev only');process.exit(1);}
const SECT='XLF XLK XLE XLV XLI XLP XLY XLU XLB'.split(' ');const C=Q.cal(),T=C.length,S=SECT.map(s=>Q.aligned(s));
function sig(N,P){const s=new Uint8Array(T);for(let t=0;t<T;t++){let k=0;for(const a of S){const g=a.h[t]-a.l[t];if(a.ok[t]&&g>0&&(a.x[t]-a.l[t])/g<P)k++;}s[t]=k>=N?1:0;}return s;}
function W(s,H){const w=new Float64Array(T);for(let t=H-1;t<T;t++){let on=0;for(let j=0;j<H;j++)if(s[t-j])on=1;w[t]=on;}return w;}
const syms=['SPY','QQQ','IWM'],FROM=19990101,TO=20161231,HALF=20080101;
function row(N,P,H){const s=sig(N,P);let n=0;for(let t=0;t<T;t++)if(C[t]>=FROM&&C[t]<=TO&&s[t])n++;const out=[];
 for(const sym of syms){const res=Q.run({[sym]:W(s,H)},{from:FROM,to:TO});const st=Q.stats(res);const al=Q.alpha(res,Q.hold([sym],{from:FROM,to:TO}));
  const h1=Q.byPeriod(res,[[FROM,HALF-1],[HALF,TO]]);out.push({sh:st.sharpe,cagr:st.cagr,maxdd:st.dd??st.maxdd??st.mdd,at:al.t,s1:h1[0].sharpe,s2:h1[1].sharpe});}
 return {N,P,H,days:n,out};}
const rows=[];for(const N of [5,6,7,8,9])for(const P of [.1,.15,.2,.25,.3])for(const H of [1,2,3,5,8])rows.push(row(N,P,H));
const f=(x,d=2)=>x==null||isNaN(x)?'  na':x.toFixed(d).padStart(6);
console.log('N  P    H  sigdays | SPY Sharpe  %/yr   DD   alpha-t  half1 half2 | QQQ Sh  a-t | IWM Sh  a-t | avg Sharpe');
for(const r of rows){const o=r.out;r.avg=(o[0].sh+o[1].sh+o[2].sh)/3;r.minHalf=Math.min(...o.map(x=>Math.min(x.s1,x.s2)));}
for(const r of rows){const o=r.out;if(r.H===3||(r.N===7&&r.P===.2))console.log(r.N,r.P.toFixed(2),String(r.H).padStart(2),String(r.days).padStart(6),'|',f(o[0].sh),f(o[0].cagr,1),f(o[0].maxdd,0),f(o[0].at),f(o[0].s1),f(o[0].s2),'|',f(o[1].sh),f(o[1].at),'|',f(o[2].sh),f(o[2].at),'|',f(r.avg),(r.N===7&&r.P===.2&&r.H===3)?' <= tested rule':'');}
const base=rows.find(r=>r.N===7&&r.P===.2&&r.H===3),sorted=rows.slice().sort((a,b)=>b.avg-a.avg);
console.log('\n125 settings tried. Tested rule ranks',sorted.indexOf(base)+1,'of 125 by average Sharpe (',base.avg.toFixed(2),'). Best:',sorted.slice(0,5).map(r=>`${r.N}/${r.P}/${r.H}d ${r.avg.toFixed(2)}`).join(', '));
console.log('Settings with average Sharpe above 0.5:',rows.filter(r=>r.avg>.5).length,'of 125; positive in both halves on all three markets:',rows.filter(r=>r.minHalf>0).length,'of 125');
// neighbourhood score: average of a setting and its up-to-6 direct neighbours
const key=r=>r.N+'|'+r.P+'|'+r.H,M=new Map(rows.map(r=>[key(r),r]));const Ns=[5,6,7,8,9],Ps=[.1,.15,.2,.25,.3],Hs=[1,2,3,5,8];
for(const r of rows){const nb=[r];const i=Ns.indexOf(r.N),j=Ps.indexOf(r.P),k=Hs.indexOf(r.H);for(const [a,b,c] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){const q=M.get(Ns[i+a]+'|'+Ps[j+b]+'|'+Hs[k+c]);if(q)nb.push(q);}r.nb=nb.reduce((x,y)=>x+y.avg,0)/nb.length;}
const s2=rows.slice().sort((a,b)=>b.nb-a.nb);console.log('By neighbourhood average (robust choice): top 5:',s2.slice(0,5).map(r=>`${r.N}/${r.P}/${r.H}d ${r.nb.toFixed(2)}`).join(', '),'| tested rule',base.nb.toFixed(2),'rank',s2.indexOf(base)+1);
Q.logTrial&&Q.logTrial({name:'washout settings sweep (dev only)',n:125});
