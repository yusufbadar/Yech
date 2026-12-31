// Skeptic's independent rebuild of the trend family from the WRITTEN rule only. Does not import fam/trend.js or tmp_trend_lib.js.
const Q=require('./yq.js');
const ETF10=['SPY','IWM','EFA','EEM','VNQ','TLT','IEF','LQD','GLD','DBC'];
const SLOTS=[['SPY','VFINX'],['IWM','NAESX'],['EFA','VTRIX'],['EEM','VEIEX'],['VNQ','VGSIX'],['TLT','VUSTX'],['IEF','VFITX'],['LQD','VWESX'],['GLD'],['DBC','PCRIX']];
// plain 200-day mean, written the slow obvious way (no running sums)
function mean(x,t,n){if(t<n-1)return NaN;let s=0;for(let j=t-n+1;j<=t;j++){if(!(x[j]===x[j]))return NaN;s+=x[j];}return s/n;}
// population stdev of the last n daily returns ending at t
function sdev(x,t,n){if(t<n)return NaN;let s=0,q=0;for(let j=t-n+1;j<=t;j++){const r=x[j]/x[j-1]-1;if(!(r===r))return NaN;s+=r;q+=r*r;}const m=s/n;return Math.sqrt(Math.max(0,q/n-m*m));}
// state[t]: 1 up, 0 not, NaN no average yet. p={len,band}
function state(x,p={}){const len=p.len||200,b=p.band??0.02,n=x.length,s=new Float64Array(n).fill(NaN);let st=NaN;
 // fast running mean only for speed in loops with many repeats; checked against mean() in script 01
 let sum=0,cnt=0;for(let t=0;t<n;t++){if(x[t]===x[t]){sum+=x[t];cnt++;}if(t>=len&&x[t-len]===x[t-len]){sum-=x[t-len];cnt--;}if(cnt<len)continue;const m=p.slow?mean(x,t,len):sum/len;
  if(st!==st)st=x[t]>m?1:0;if(x[t]>m*(1+b))st=1;else if(x[t]<m*(1-b))st=0;s[t]=st;}return s;}
// units for one market from a state series. p={sized,tv,vn,cap,resize,always}
function unitsFrom(x,s,p={}){const n=x.length,w=new Float64Array(n),tv=p.tv??0.10,vn=p.vn||20,cap=p.cap??2,rz=p.resize??0.20;let held=0;
 for(let t=0;t<n;t++){if(!(s[t]===s[t])||!(x[t]>0)){held=0;continue;}let on=p.always?1:s[t],want=on;
  if(p.sized){const v=sdev(x,t,vn)*Math.sqrt(252);want=v>0?on*Math.min(cap,tv/v):0;if(want!==0&&held!==0&&Math.abs(want/held-1)<rz)want=held;}
  held=want;w[t]=want;}return w;}
// build weights. slots: array of symbol or [etf, fund]. opts: sized, avail (share = 1/slots alive), always (passive twin), cutAt (use only bars <= index), hook(sym,state)->state
function build(slots,o={}){const T=Q.cal().length,W={},L=slots.map(z=>Array.isArray(z)?z:[z]);
 const U=L.map(l=>l.map(sym=>{let x=Q.aligned(sym).x;if(o.cutAt!==undefined){x=Float64Array.from(x);for(let t=o.cutAt+1;t<T;t++)x[t]=NaN;}
  let s=state(x,o);if(o.hook)s=o.hook(sym,s,x);return{s,w:unitsFrom(x,s,o)};}));
 for(const l of L)for(const s of l)W[s]=W[s]||new Float64Array(T);
 for(let t=0;t<T;t++){const pick=U.map(u=>{for(let j=0;j<u.length;j++)if(u[j].s[t]===u[j].s[t])return j;return -1;});let alive=0;for(const j of pick)if(j>=0)alive++;if(!alive)continue;
  const N=o.avail?alive:L.length;for(let i=0;i<L.length;i++)if(pick[i]>=0)W[L[i][pick[i]]][t]+=U[i][pick[i]].w[t]/N;}
 return W;}
function delay(W,k){const o={};for(const s in W){const w=W[s],v=new Float64Array(w.length);for(let t=k;t<w.length;t++)v[t]=w[t-k];o[s]=v;}return o;}
// lever a result to k times (borrowed part pays T-bill + 0.5%)
function lever(res,k){const cs=Q.cash(),C=Q.cal(),idx=new Map();for(let t=0;t<C.length;t++)idx.set(C[t],t);const r=new Float64Array(res.r.length);
 for(let i=0;i<r.length;i++){const c=cs[idx.get(res.d[i])];r[i]=c+k*(res.r[i]-c)-(k>1?(k-1)*.005/252:0);}return{r,d:res.d};}
function sub(res,a,b,drop){const r=[],d=[];for(let i=0;i<res.r.length;i++)if(res.d[i]>=a&&res.d[i]<=b&&!(drop&&drop(res.d[i],res.r[i]))){r.push(res.r[i]);d.push(res.d[i]);}return{r:Float64Array.from(r),d:Int32Array.from(d)};}
// multi-factor OLS alpha: y and each x in excess of cash. returns {alphaYr, t, betas}
function alphaN(res,bens){const cs=Q.cash(),C=Q.cal(),idx=new Map();for(let t=0;t<C.length;t++)idx.set(C[t],t);const maps=bens.map(b=>{const m=new Map();for(let i=0;i<b.r.length;i++)m.set(b.d[i],b.r[i]);return m;});
 const X=[],Y=[];for(let i=0;i<res.r.length;i++){const c=cs[idx.get(res.d[i])],row=[1];let ok=true;for(const m of maps){const v=m.get(res.d[i]);if(v===undefined){ok=false;break;}row.push(v-c);}if(!ok)continue;X.push(row);Y.push(res.r[i]-c);}
 const k=bens.length+1,n=X.length,A=Array.from({length:k},()=>new Float64Array(k)),B=new Float64Array(k);for(let i=0;i<n;i++)for(let a=0;a<k;a++){B[a]+=X[i][a]*Y[i];for(let b=0;b<k;b++)A[a][b]+=X[i][a]*X[i][b];}
 // invert A (Gauss-Jordan)
 const M=A.map((r,i)=>[...r,...Array.from({length:k},(_,j)=>i===j?1:0)]);for(let i=0;i<k;i++){let p=i;for(let j=i+1;j<k;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j;[M[i],M[p]]=[M[p],M[i]];const d=M[i][i];for(let j=0;j<2*k;j++)M[i][j]/=d;for(let r=0;r<k;r++)if(r!==i){const f=M[r][i];for(let j=0;j<2*k;j++)M[r][j]-=f*M[i][j];}}
 const inv=M.map(r=>r.slice(k)),be=new Float64Array(k);for(let a=0;a<k;a++)for(let b=0;b<k;b++)be[a]+=inv[a][b]*B[b];let se=0;for(let i=0;i<n;i++){let f=0;for(let a=0;a<k;a++)f+=be[a]*X[i][a];se+=(Y[i]-f)**2;}const s2=se/(n-k);
 return{alphaYr:+(be[0]*252*100).toFixed(2),t:+(be[0]/Math.sqrt(s2*inv[0][0])).toFixed(2),betas:Array.from(be).slice(1).map(v=>+v.toFixed(2)),n};}
const f1=st=>st?`${st.cagr}%/yr vol ${st.vol} Sh ${st.sharpe} dd ${st.maxdd}`:'none';
module.exports={Q,ETF10,SLOTS,mean,sdev,state,unitsFrom,build,delay,lever,sub,alphaN,f1};
