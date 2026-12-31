// trend family scratch library. All signals read through Q.aligned() at call time.
const Q=require('./yq.js');
const T=()=>Q.cal().length;const H={hook:null};
// month-end flags: last trading day of each month on the calendar (known at the close only if next day is known...)
// causal version: "first trading day of a new month" flag at t (month(t)!=month(t-1))
function newMonth(){const C=Q.cal(),f=new Uint8Array(C.length);for(let t=1;t<C.length;t++)f[t]=Math.floor(C[t]/100)!==Math.floor(C[t-1]/100)?1:0;return f;}
// raw signal series s[t] in [-1..1] or NaN
function sig(sym,kind,p){const a=Q.aligned(sym),x=a.x,n=x.length,s=new Float64Array(n).fill(NaN);
 if(kind==='mom'){for(let t=p;t<n;t++)if(x[t-p]>0)s[t]=x[t]>x[t-p]?1:-1;}
 else if(kind==='momx'){const cs=Q.cash();const cum=new Float64Array(n);let c=0;for(let t=0;t<n;t++){c+=Math.log(1+cs[t]);cum[t]=c;}for(let t=p;t<n;t++)if(x[t-p]>0)s[t]=Math.log(x[t]/x[t-p])>cum[t]-cum[t-p]?1:-1;}
 else if(kind==='sma'){const m=Q.sma(x,p);for(let t=0;t<n;t++)if(m[t]===m[t])s[t]=x[t]>m[t]?1:-1;}
 else if(kind==='smab'){const m=Q.sma(x,p[0]),b=p[1];let st=NaN;for(let t=0;t<n;t++){if(m[t]!==m[t])continue;if(st!==st)st=x[t]>m[t]?1:-1;if(x[t]>m[t]*(1+b))st=1;else if(x[t]<m[t]*(1-b))st=-1;s[t]=st;}}
 else if(kind==='ema'){const m=Q.ema(x,p);let k=0;for(let t=0;t<n;t++){if(x[t]===x[t])k++;if(k>=p)s[t]=x[t]>m[t]?1:-1;}}
 else if(kind==='cross'){const f=Q.sma(x,p[0]),m=Q.sma(x,p[1]);for(let t=0;t<n;t++)if(m[t]===m[t])s[t]=f[t]>m[t]?1:-1;}
 else if(kind==='donch'){ // long on close at p-day high, short on close at p-day low (stop and reverse)
  const H=Q.hi(x,p),L=Q.lo(x,p);let st=NaN;for(let t=p;t<n;t++){if(!(H[t-1]===H[t-1])||!(x[t-p]>0))continue;if(x[t]>=H[t])st=1;else if(x[t]<=L[t])st=-1;s[t]=st;}}
 else if(kind==='donch2'){ // long on p-day high, exit to flat on p/2-day low; mirrored for shorts
  const H=Q.hi(x,p),L=Q.lo(x,p),h2=Q.hi(x,p>>1),l2=Q.lo(x,p>>1);let st=0,ok=false;for(let t=p;t<n;t++){if(!(x[t-p]>0))continue;ok=true;if(x[t]>=H[t])st=1;else if(x[t]<=L[t])st=-1;else if(st===1&&x[t]<=l2[t])st=0;else if(st===-1&&x[t]>=h2[t])st=0;s[t]=st;}}
 else if(kind==='blend'){const parts=p.map(([k,q])=>sig(sym,k,q));for(let t=0;t<n;t++){let v=0,ok=true;for(const z of parts){if(z[t]!==z[t]){ok=false;break;}v+=z[t];}if(ok)s[t]=v/parts.length;}}
 else throw new Error(kind);
 return s;}
// position from signal. mode 'lf' long/flat (max(s,0)), 'ls' long/short. monthly: only update on the first trading day of a month
// vol: {tv: target annual vol per asset (fraction), n: lookback, cap}
function pos(sym,kind,p,o={}){const a=Q.aligned(sym),n=a.x.length,s=H.hook?H.hook(sym,sig(sym,kind,p)):sig(sym,kind,p),w=new Float64Array(n);const nm=o.monthly?newMonth():(o.every?everyK(o.every,o.off||0):null);
 let sd=null;if(o.vol){const r=Q.ret(a.x,1);sd=Q.std(r,o.vol.n||60);}
 let cur=0;for(let t=0;t<n;t++){if(s[t]!==s[t]||!(a.x[t]>0)){w[t]=0;cur=0;continue;}
  let v=o.mode==='ls'?s[t]:Math.max(s[t],0);
  if(sd){const an=sd[t]*Math.sqrt(252);if(!(an>0)){v=0;}else v*=Math.min(o.vol.cap??1,o.vol.tv/an);}
  if(o.band&&Math.abs(v-cur)<o.band&&v!==0)v=cur; if(o.rband&&v!==0&&cur!==0&&Math.abs(v/cur-1)<o.rband)v=cur; // do not trade size changes smaller than band
  if(nm&&!nm[t]&&t>0){v=cur;} cur=v;w[t]=v;}
 return w;}
// basket: slot = list of symbols in preference order (first one whose signal is defined wins: ETF, else old fund).
// share per slot = 1/N (N fixed = o.N) or 1/(number of slots alive at t) when o.avail. hold:true = always long (the passive twin).
// o.gross: cap on the sum of |weights| (scale all down proportionally if above)
function basket(slots,kind,p,o={}){const n=T(),W={};const L=slots.map(sl=>Array.isArray(sl)?sl:[sl]);
 const S=L.map(l=>l.map(s=>sig(s,kind,p))),P=L.map(l=>l.map(s=>o.hold?holdPos(s,o):pos(s,kind,p,o)));
 for(const l of L)for(const s of l)W[s]=W[s]||new Float64Array(n);
 for(let t=0;t<n;t++){const pick=L.map((l,i)=>{for(let j=0;j<l.length;j++)if(S[i][j][t]===S[i][j][t])return j;return -1;});
  let alive=0;for(const j of pick)if(j>=0)alive++;if(!alive)continue;const N=o.avail?alive:(o.N||L.length);
  let g=0;for(let i=0;i<L.length;i++)if(pick[i]>=0)g+=Math.abs(P[i][pick[i]][t])/N;const k=o.gross&&g>o.gross?o.gross/g:1;
  for(let i=0;i<L.length;i++)if(pick[i]>=0)W[L[i][pick[i]]][t]+=k*P[i][pick[i]][t]/N;}
 return W;}
function holdPos(sym,o){const a=Q.aligned(sym),n=a.x.length,w=new Float64Array(n);let sd=null;if(o.vol)sd=Q.std(Q.ret(a.x,1),o.vol.n||60);
 for(let t=0;t<n;t++){if(!(a.x[t]>0))continue;let v=1;if(sd){const an=sd[t]*Math.sqrt(252);v=an>0?Math.min(o.vol.cap??1,o.vol.tv/an):0;}w[t]=v;}return w;}
const SL={US:['SPY','VFINX'],SM:['IWM','NAESX'],INTL:['EFA','VTRIX'],EM:['EEM','VEIEX'],REIT:['VNQ','VGSIX'],LT:['TLT','VUSTX'],IT:['IEF','VFITX'],CORP:['LQD','VWESX'],HY:['HYG','VWEHX'],GOLD:['GLD'],CMD:['DBC','PCRIX']};
function mix(ws,opts){const n=T(),W={};for(const [s,w] of ws){W[s]=new Float64Array(n);const a=Q.aligned(s);for(let t=0;t<n;t++)W[s][t]=a.x[t]>0?w:0;}return Q.run(W,opts);}
function everyK(k,off){const n=T(),f=new Uint8Array(n);for(let t=0;t<n;t++)f[t]=(t%k)===off?1:0;return f;}
function delay(W,k=1){const o={};for(const s in W){const w=W[s],v=new Float64Array(w.length);for(let t=k;t<w.length;t++)v[t]=w[t-k];o[s]=v;}return o;}
const P3=[[19800101,19991231],[20000101,20071231],[20080101,20161231]];
function line(name,res,ben){const st=Q.stats(res);let s=`${name.padEnd(34)} ${Q.fmt(st)} to ${res.turnover.toFixed(1)} ex ${res.exposure.toFixed(2)}`;if(ben){const a=Q.alpha(res,ben);s+=` | a ${a.alphaYr}% t ${a.t} b ${a.beta}`;}return s;}
// scale a result to a target vol using cash (approx: r' = c + k*(r-c))
function scaleTo(res,volTarget){const st=Q.stats(res),k=volTarget/st.vol,cs=Q.cash(),C=Q.cal(),idx=new Map();for(let t=0;t<C.length;t++)idx.set(C[t],t);const r=new Float64Array(res.r.length);for(let i=0;i<r.length;i++){const c=cs[idx.get(res.d[i])];r[i]=c+k*(res.r[i]-c)-(k>1?(k-1)*.005/252:0);}return{r,d:res.d,turnover:res.turnover*k,exposure:res.exposure*k,k};}
module.exports={H,delay,Q,sig,pos,basket,holdPos,SL,mix,newMonth,P3,line,scaleTo,T};
