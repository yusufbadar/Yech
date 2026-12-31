// Shared test engine. Everyone uses this file; nobody edits it.
// RULE: bars after 2016-12-31 are LOCKED. The loader hides them unless YQ_SET=lock, and only the coordinator may set that.
const fs=require('fs'),path=require('path'),U=require('./universe.js');
const DD=process.env.YQ_DATA||'/private/tmp/claude-501/s/493653748876/scratchpad/qdata';
const LOCK=20161231,SET=process.env.YQ_SET==='lock'?'lock':'dev';
const CLS={};for(const c in U)for(const s of U[c])CLS[s]=c;
// cost per side, as a fraction of the amount traded (commission + half spread + slippage)
const COST={etf:.0003,sector:.0003,fund:.0003,index:.0003,future:.0002,forex:.0002,crypto:.001,stock:.0005};
const cache={};
// load(sym) -> {s,c,n, d:int32 yyyymmdd, o,h,l,x: prices adjusted for dividends and splits (x = close), raw: unadjusted close, v}
// dev mode: bars up to 2016-12-31. lock mode: everything (use opts.from to score only the locked years, earlier bars are warm-up).
function load(s){if(cache[s])return cache[s];const f=`${DD}/${s.replace(/[^\w-]/g,'_')}.json`;if(!fs.existsSync(f))return null;
 let b=JSON.parse(fs.readFileSync(f)).b;if(SET==='dev')b=b.filter(z=>z[0]<=LOCK);
 const q=[];for(let i=0;i<b.length;i++){const p=q[q.length-1],n=b[i+1];if(p&&b[i][0]<=p[0])continue;
  if(p&&n){const u=b[i][5]/p[5],v=n[5]/b[i][5];if((u>1.6||u<.625)&&Math.abs(Math.log(u*v))<.15)continue;}q.push(b[i]);}
 const n=q.length,r={s,c:CLS[s]||'other',n,d:new Int32Array(n),o:new Float64Array(n),h:new Float64Array(n),l:new Float64Array(n),x:new Float64Array(n),raw:new Float64Array(n),v:new Float64Array(n),cost:COST[CLS[s]]||.0005};
 for(let i=0;i<n;i++){const z=q[i],k=z[5]/z[4];r.d[i]=z[0];r.o[i]=z[1]*k;r.h[i]=z[2]*k;r.l[i]=z[3]*k;r.x[i]=z[5];r.raw[i]=z[4];r.v[i]=z[6];}
 return cache[s]=r;}
// ---- one shared calendar (NYSE days taken from ^GSPC), every series forward-filled onto it
let CAL=null;function cal(){if(CAL)return CAL;const g=load('^GSPC');let i0=0;while(g.d[i0]<19800101)i0++;CAL=g.d.slice(i0);return CAL;}
const AL={};
// aligned(sym) -> {o,h,l,x,ok} on cal(); ok[t]=1 if the market really traded that day; before its first bar values are NaN
function aligned(s){if(AL[s])return AL[s];const D=load(s);if(!D)return null;const C=cal(),T=C.length,r={s,c:D.c,cost:D.cost,o:new Float64Array(T).fill(NaN),h:new Float64Array(T).fill(NaN),l:new Float64Array(T).fill(NaN),x:new Float64Array(T).fill(NaN),ok:new Uint8Array(T)};
 let j=0;for(let t=0;t<T;t++){let hit=false;while(j<D.n&&D.d[j]<=C[t]){hit=D.d[j]===C[t]?true:hit;j++;}const k=j-1;if(k<0)continue;
  if(hit){r.o[t]=D.o[k];r.h[t]=D.h[k];r.l[t]=D.l[k];r.x[t]=D.x[k];r.ok[t]=1;}else{r.o[t]=r.h[t]=r.l[t]=r.x[t]=D.x[k];}}
 return AL[s]=r;}
// cash rate per day from the 13-week T-bill yield (^IRX, in percent)
let CASH=null;function cash(){if(CASH)return CASH;const a=aligned('^IRX'),T=cal().length;CASH=new Float64Array(T);for(let t=0;t<T;t++)CASH[t]=(a.x[t]>0?a.x[t]:0)/100/252;return CASH;}
// ---- indicators (all causal: value at t uses bars <= t)
const sma=(a,n)=>{const r=new Float64Array(a.length).fill(NaN);let s=0,k=0;for(let i=0;i<a.length;i++){if(a[i]===a[i]){s+=a[i];k++;}if(i>=n&&a[i-n]===a[i-n]){s-=a[i-n];k--;}if(k===n)r[i]=s/n;}return r;};
const ema=(a,n)=>{const r=new Float64Array(a.length).fill(NaN),k=2/(n+1);let e=NaN;for(let i=0;i<a.length;i++){if(a[i]!==a[i])continue;e=e===e?e+k*(a[i]-e):a[i];r[i]=e;}return r;};
const ret=(a,n=1)=>{const r=new Float64Array(a.length).fill(NaN);for(let i=n;i<a.length;i++)r[i]=a[i]/a[i-n]-1;return r;};
const std=(a,n)=>{const r=new Float64Array(a.length).fill(NaN);for(let i=n-1;i<a.length;i++){let s=0,q=0,k=0;for(let j=i-n+1;j<=i;j++)if(a[j]===a[j]){s+=a[j];q+=a[j]*a[j];k++;}if(k>=n*.8){const m=s/k;r[i]=Math.sqrt(Math.max(0,q/k-m*m));}}return r;};
const hi=(a,n)=>{const r=new Float64Array(a.length).fill(NaN);for(let i=n-1;i<a.length;i++){let m=-Infinity;for(let j=i-n+1;j<=i;j++)if(a[j]>m)m=a[j];r[i]=m;}return r;};
const lo=(a,n)=>{const r=new Float64Array(a.length).fill(NaN);for(let i=n-1;i<a.length;i++){let m=Infinity;for(let j=i-n+1;j<=i;j++)if(a[j]<m)m=a[j];r[i]=m;}return r;};
const rsi=(a,n)=>{const r=new Float64Array(a.length).fill(NaN);let u=0,d=0;for(let i=1;i<a.length;i++){const c=a[i]-a[i-1];if(c!==c)continue;const g=Math.max(c,0),l=Math.max(-c,0);if(i<=n){u+=g/n;d+=l/n;}else{u=(u*(n-1)+g)/n;d=(d*(n-1)+l)/n;}if(i>=n)r[i]=d===0?100:100-100/(1+u/d);}return r;};
// ---- the backtest
// W = {sym: Float64Array(T)}: W[s][t] is the share of the account you WANT in s, decided with data up to the close of day t.
// It is bought at the OPEN of day t+1 (funds have one price a day, so for them that is the close of t+1... see lag).
// opts: from,to (yyyymmdd, scored days), costMult (1), lag ('open' default | 'close' = trade at next close), financing (true: idle cash earns T-bill, borrowed money pays T-bill+0.5%/yr)
// returns {r: daily net returns over the scored days, d, gross, turnover per year, exposure}
function run(W,opts={}){const C=cal(),T=C.length,from=opts.from||19000101,to=opts.to||99999999,cm=opts.costMult??1,cs=cash(),fin=opts.financing!==false,lagClose=opts.lag==='close';
 const R=new Float64Array(T),TO=new Float64Array(T),EX=new Float64Array(T);const syms=Object.keys(W);
 for(const s of syms){const a=aligned(s),w=W[s];if(!a)throw new Error('no data '+s);
  for(let t=2;t<T;t++){const wo=w[t-2]||0,wn=w[t-1]||0;if(!(a.x[t-1]>0)||!(a.x[t]>0))continue;
   let g;if(lagClose||a.c==='fund'){g=wo*(a.x[t]/a.x[t-1]-1);}else{g=wo*(a.o[t]/a.x[t-1]-1)+wn*(a.x[t]/a.o[t]-1);}
   const tr=Math.abs(wn-wo);R[t]+=g-tr*a.cost*cm;TO[t]+=tr;EX[t]+=(lagClose||a.c==='fund')?wo:wn;}}
 if(fin)for(let t=2;t<T;t++){const idle=1-EX[t];R[t]+=idle>=0?idle*cs[t]:idle*(cs[t]+.005/252);}
 const r=[],d=[];let to_=0,ex=0;for(let t=2;t<T;t++)if(C[t]>=from&&C[t]<=to){r.push(R[t]);d.push(C[t]);to_+=TO[t];ex+=EX[t];}
 return{r:Float64Array.from(r),d:Int32Array.from(d),turnover:to_/(r.length/252),exposure:ex/r.length};}
// hold(sym, opts) -> same shape as run(): buy once and do nothing (includes dividends)
function hold(s,opts={}){const T=cal().length,a=aligned(s),w=new Float64Array(T);for(let t=0;t<T;t++)w[t]=a.x[t]>0?1:0;return run({[s]:w},opts);}
// stats(res or r, cashAdj) -> cagr, vol, sharpe (over T-bills), maxdd, t (t-stat of mean excess return), worst year, n days
function stats(res,d){const r=res.r||res,dd=res.d||d,cs=cash(),C=cal();const idx=new Map();for(let t=0;t<C.length;t++)idx.set(C[t],t);
 let eq=1,pk=1,mdd=0,s=0,q=0,n=r.length;if(!n)return null;for(let i=0;i<n;i++){eq*=1+r[i];if(eq>pk)pk=eq;if(eq/pk-1<mdd)mdd=eq/pk-1;const e=r[i]-(dd?cs[idx.get(dd[i])]:0);s+=e;q+=e*e;}
 const m=s/n,sd=Math.sqrt(q/n-m*m);return{n,years:+(n/252).toFixed(1),cagr:+((Math.pow(eq,252/n)-1)*100).toFixed(2),vol:+(sd*Math.sqrt(252)*100).toFixed(2),sharpe:+(m/sd*Math.sqrt(252)).toFixed(3),maxdd:+(mdd*100).toFixed(1),t:+(m/sd*Math.sqrt(n)).toFixed(2),total:+((eq-1)*100).toFixed(0)};}
// byPeriod(res, [[20030101,20071231],...]) -> stats per slice
function byPeriod(res,P){return P.map(([a,b])=>{const r=[],d=[];for(let i=0;i<res.r.length;i++)if(res.d[i]>=a&&res.d[i]<=b){r.push(res.r[i]);d.push(res.d[i]);}return{from:a,to:b,...(r.length>60?stats(Float64Array.from(r),Int32Array.from(d)):{n:r.length})};});}
// alpha(res, bench): regress strategy excess returns on benchmark excess returns -> {beta, alphaYr %, t}. "Does it add anything to holding?"
function alpha(res,ben){const cs=cash(),C=cal(),idx=new Map();for(let t=0;t<C.length;t++)idx.set(C[t],t);const bm=new Map();for(let i=0;i<ben.r.length;i++)bm.set(ben.d[i],ben.r[i]);
 const X=[],Y=[];for(let i=0;i<res.r.length;i++){const b=bm.get(res.d[i]);if(b===undefined)continue;const c=cs[idx.get(res.d[i])];X.push(b-c);Y.push(res.r[i]-c);}
 const n=X.length;let mx=0,my=0;for(let i=0;i<n;i++){mx+=X[i];my+=Y[i];}mx/=n;my/=n;let sxx=0,sxy=0;for(let i=0;i<n;i++){sxx+=(X[i]-mx)**2;sxy+=(X[i]-mx)*(Y[i]-my);}
 const be=sxy/sxx,al=my-be*mx;let se=0;for(let i=0;i<n;i++)se+=(Y[i]-al-be*X[i])**2;const s2=se/(n-2),sa=Math.sqrt(s2*(1/n+mx*mx/sxx));return{beta:+be.toFixed(2),alphaYr:+(al*252*100).toFixed(2),t:+(al/sa).toFixed(2),n};}
// leak(build, k): build(cutIndex) must return W built from data truncated at calendar index cut (use yq.cut). Compares with the full build. Returns mismatches (must be 0).
let CUT=Infinity;const cut=()=>CUT;
function leak(build,k=8){CUT=Infinity;const full=build(),T=cal().length;let bad=0,chk=0;for(let i=0;i<k;i++){const c=Math.floor(T*(.3+.65*i/k));CUT=c;for(const s in AL)delete AL[s];CAL_TR=c;const part=build();CUT=Infinity;
  for(const s in full){const a=full[s],b=part[s]||[];for(let t=Math.max(0,c-300);t<=c;t++){chk++;if(Math.abs((a[t]||0)-(b[t]||0))>1e-9)bad++;}}}
 CAL_TR=Infinity;for(const s in AL)delete AL[s];return{checked:chk,mismatches:bad};}
let CAL_TR=Infinity;
// when a cut is active, aligned() values after the cut are replaced by garbage so any peek shows up as a mismatch
const _aligned=aligned;function alignedCut(s){const a=_aligned(s);if(!a||CAL_TR===Infinity)return a;const T=cal().length;if(a._cut===CAL_TR)return a;for(let t=CAL_TR+1;t<T;t++){a.o[t]=a.h[t]=a.l[t]=a.x[t]=a.x[CAL_TR]*(1+((t*7919)%13-6)/10);a.ok[t]=1;}a._cut=CAL_TR;return a;}
// trial log: every variant anyone tries gets one line (used later to judge luck)
function logTrial(family,name,params,st){fs.appendFileSync(path.join(__dirname,'trials.log'),JSON.stringify({family,name,params,sharpe:st&&st.sharpe,t:st&&st.t,n:st&&st.n})+'\n');}
const fmt=st=>st?`${st.cagr}%/yr vol ${st.vol} Sharpe ${st.sharpe} maxDD ${st.maxdd}% t ${st.t} (${st.years}y)`:'none';
module.exports={SET,LOCK,U,CLS,COST,load,cal,aligned:alignedCut,cash,sma,ema,ret,std,hi,lo,rsi,run,hold,stats,byPeriod,alpha,leak,cut,logTrial,fmt};
