// Timing signals (PLAN.md section 3). Every value at day t uses data up to and including day t only.
// build(D) with D = {vix, gs, sect:[{x,h,l,first}] or null} (daily arrays on the calendar) -> {id: Float64Array of 1 / 0 / NaN}
'use strict';
// share of the previous W values (t-W .. t-1) that are below today's value; NaN until minN of them exist
function pct(a,W,minN){const T=a.length,o=new Float64Array(T).fill(NaN);for(let t=1;t<T;t++){const v=a[t];if(v!==v)continue;let lo=0,k=0;for(let j=Math.max(0,t-W);j<t;j++){const u=a[j];if(u===u){k++;if(u<v)lo++;}}if(k>=minN)o[t]=lo/k;}return o;}
// realised volatility: standard deviation of the last n daily log returns, annualised, in percent (same as Pine: ta.stdev(math.log(close/close[1]),n)*math.sqrt(252)*100)
function rv(x,n){const T=x.length,o=new Float64Array(T).fill(NaN);for(let t=n;t<T;t++){let s=0,q=0,ok=true;for(let j=t-n+1;j<=t;j++){const r=Math.log(x[j]/x[j-1]);if(r!==r){ok=false;break;}s+=r;q+=r*r;}if(ok){const m=s/n;o[t]=Math.sqrt(Math.max(0,q/n-m*m)*252)*100;}}return o;}
// washout day: at least `need` of the 9 sector funds close in the bottom 20% of their day's range
function wash(sect,need){const T=sect[0].x.length,o=new Float64Array(T).fill(NaN),t0=Math.max(...sect.map(a=>a.first));for(let t=t0;t<T;t++){let k=0;for(const a of sect){const rg=a.h[t]-a.l[t];if(rg>0&&(a.x[t]-a.l[t])/rg<.2)k++;}o[t]=k>=need?1:0;}return o;}
// at least m flagged days among the last n days (ending today)
function recent(w,n,m){const T=w.length,o=new Float64Array(T).fill(NaN);for(let t=n-1;t<T;t++){if(w[t-n+1]!==w[t-n+1])continue;let k=0;for(let j=t-n+1;j<=t;j++)k+=w[j]===1?1:0;o[t]=k>=m?1:0;}return o;}
const flag=(a,fn)=>{const o=new Float64Array(a.length).fill(NaN);for(let t=0;t<a.length;t++)if(a[t]===a[t])o[t]=fn(a[t])?1:0;return o;};
const comb=(a,b,fn)=>{const o=new Float64Array(a.length).fill(NaN);for(let t=0;t<a.length;t++)if(a[t]===a[t]&&b[t]===b[t])o[t]=fn(a[t],b[t]);return o;};
// the list: id, family, main?, words
const DEFS=[
 ['B1','B1',1,'VIX in top third of its last 1260 days'],['B1a','B1',0,'top 40%'],['B1b','B1',0,'top 25%'],['B1c','B1',0,'window 756 days'],['B1d','B1',0,'window 2520 days'],['B1e','B1',0,'VIX > 20'],['B1f','B1',0,'VIX > 25'],
 ['B2','B2',1,'VIX minus 21-day realised vol in top third of last 1260 days'],['B2a','B2',0,'realised over 10 days'],['B2b','B2',0,'realised over 63 days'],['B2c','B2',0,'top 40%'],['B2d','B2',0,'top 25%'],['B2e','B2',0,'ratio VIX/realised, top third'],['B2f','B2',0,'VIX > 1.25 x realised'],
 ['B3','B3',1,'washout day (7 of 9 sectors) in last 10 days'],['B3a','B3',0,'last 5 days'],['B3b','B3',0,'last 21 days'],['B3c','B3',0,'two or more in 10 days'],['B3d','B3',0,'6 of 9 sectors'],
 ['B4','B4',1,'VIX in bottom tenth of its last 1260 days'],['B4a','B4',0,'bottom 5%'],['B4b','B4',0,'bottom 20%'],['B4c','B4',0,'window 756 days'],['B4d','B4',0,'window 2520 days'],['B4e','B4',0,'VIX < 12'],['B4f','B4',0,'VIX < 14']];
function build(D){const{vix,gs,sect}=D,G={};
 const p5=pct(vix,1260,504),p3=pct(vix,756,504),p10=pct(vix,2520,504),r21=rv(gs,21),r10=rv(gs,10),r63=rv(gs,63);
 const sp21=comb(vix,r21,(a,b)=>a-b),sp10=comb(vix,r10,(a,b)=>a-b),sp63=comb(vix,r63,(a,b)=>a-b),ra21=comb(vix,r21,(a,b)=>a/b);
 const q21=pct(sp21,1260,504),q10=pct(sp10,1260,504),q63=pct(sp63,1260,504),qr=pct(ra21,1260,504);
 G.B1=flag(p5,v=>v>=2/3);G.B1a=flag(p5,v=>v>=.6);G.B1b=flag(p5,v=>v>=.75);G.B1c=flag(p3,v=>v>=2/3);G.B1d=flag(p10,v=>v>=2/3);G.B1e=flag(vix,v=>v>20);G.B1f=flag(vix,v=>v>25);
 G.B2=flag(q21,v=>v>=2/3);G.B2a=flag(q10,v=>v>=2/3);G.B2b=flag(q63,v=>v>=2/3);G.B2c=flag(q21,v=>v>=.6);G.B2d=flag(q21,v=>v>=.75);G.B2e=flag(qr,v=>v>=2/3);G.B2f=flag(ra21,v=>v>1.25);
 if(sect){const w7=wash(sect,7),w6=wash(sect,6);G.B3=recent(w7,10,1);G.B3a=recent(w7,5,1);G.B3b=recent(w7,21,1);G.B3c=recent(w7,10,2);G.B3d=recent(w6,10,1);G._wash=w7;}
 G.B4=flag(p5,v=>v<=.10);G.B4a=flag(p5,v=>v<=.05);G.B4b=flag(p5,v=>v<=.20);G.B4c=flag(p3,v=>v<=.10);G.B4d=flag(p10,v=>v<=.10);G.B4e=flag(vix,v=>v<12);G.B4f=flag(vix,v=>v<14);
 G._vixpct=p5;G._spread=sp21;G._spreadpct=q21;G._rv21=r21;return G;}
// peek test: rebuild on data replaced by garbage after each of k cut days; values up to the cut must be identical
function peek(D,k=8,builder=build){const T=D.vix.length,full=builder(D);let bad=0,chk=0;
 const junk=(a,c)=>{const o=Float64Array.from(a);for(let t=c+1;t<T;t++)o[t]=a[c]*(1+((t*7919)%13-6)/10);return o;};
 for(let i=0;i<k;i++){const c=Math.floor(T*(.3+.65*i/k)),Dc={vix:junk(D.vix,c),gs:junk(D.gs,c),sect:D.sect?D.sect.map(a=>({first:a.first,x:junk(a.x,c),h:junk(a.h,c),l:junk(a.l,c)})):null},part=builder(Dc);
  for(const id in full){const a=full[id],b=part[id];for(let t=0;t<=c;t++){chk++;const u=a[t],v=b[t];if((u===u)!==(v===v)||(u===u&&Math.abs(u-v)>1e-9))bad++;}}}
 return{checked:chk,mismatches:bad};}
module.exports={pct,rv,wash,recent,DEFS,build,peek};
