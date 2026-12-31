const L=require('./lib.js');
// anchors: last confirmed swing low / high with Lb bars on each side
function anchors(d,Lb){if(Lb<0)return roll(d,-Lb);const n=d.n,ai=new Int32Array(n).fill(-1),hi=new Int32Array(n).fill(-1);let a=-1,b=-1;
 for(let i=0;i<n;i++){if(i>=2*Lb){let mn=Infinity,mx=-Infinity;for(let k=i-2*Lb;k<=i;k++){if(d.l[k]<mn)mn=d.l[k];if(d.h[k]>mx)mx=d.h[k];}
  if(d.l[i-Lb]===mn)a=i-Lb;if(d.h[i-Lb]===mx)b=i-Lb;}ai[i]=a;hi[i]=b;}return{lo:ai,hi};}
// rolling anchors: highest high / lowest low of the last N closed bars (latest one on ties)
function roll(d,N){const n=d.n,lo=new Int32Array(n).fill(-1),hi=new Int32Array(n).fill(-1);
 for(let i=N-1;i<n;i++){let a=i,b=i;for(let k=i-1;k>i-N;k--){if(d.l[k]<d.l[a])a=k;if(d.h[k]>d.h[b])b=k;}lo[i]=a;hi[i]=b;}return{lo,hi};}
function prep(d){d.atr=L.atr(d,50);d.a14=L.atr(d,14);d.s200=L.sma(d.x,200);d.s5=L.sma(d.x,5);d.an={};return d;}
const getAn=(d,Lb)=>d.an[Lb]||(d.an[Lb]=anchors(d,Lb));
const R=[8,4,3,2,1,1/2,1/3,1/4,1/8];
// v:{fam,Lb,s,r,ex,xr,tf,dir,stop,maxb}
function run(d,v,from,to,opt={}){const A=opt.an||getAn(d,v.Lb),n=d.n,tr=[],dir=v.dir||1;let pos=0,ep=0,ei=0,st=0,pend=0,exitP=false;
 const up=dir>0;const X=d.x,O=d.o,H=d.h,Lo=d.l;const sg=dir;
 // work in mirrored terms: fanA = fan that supports the trade (from low for long), fanB = fan from the opposite extreme
 const fa=up?A.lo:A.hi,fb=up?A.hi:A.lo,PA=up?Lo:H,PB=up?H:Lo;const smul=opt.smul||1;
 const la=(i,r)=>{const k=fa[i];return k<0?NaN:PA[k]+sg*r*v.s*smul*d.atr[k]*(i-k);};
 const lb=(i,r)=>{const k=fb[i];return k<0?NaN:PB[k]-sg*r*v.s*smul*d.atr[k]*(i-k);};
 const above=(p,q)=>sg*(p-q)>0;
 for(let i=250;i<n;i++){
  if(pend&&!pos){pos=1;ep=O[i];ei=i;st=ep-sg*v.stop*d.a14[i-1];pend=0;}
  else if(pos&&exitP){tr.push([ei,i,sg*(O[i]/ep-1)-2*d.cost]);pos=0;exitP=false;}
  if(pos&&v.stop){const hit=up?Lo[i]<=st:H[i]>=st;if(hit){const px=up?Math.min(O[i],st):Math.max(O[i],st);tr.push([ei,i,sg*(px/ep-1)-2*d.cost]);pos=0;exitP=false;}}
  const c=X[i],p=X[i-1];
  if(pos){const held=i-ei+1;let x=false;
   if(v.ex==='A')x=!above(c,la(i,v.xr));                       // lost the supporting angle
   else if(v.ex==='B')x=above(c,lb(i,v.xr));                   // back over a gentler down angle
   else if(v.ex==='5')x=above(c,d.s5[i]);
   else if(v.ex==='N')x=false;
   else if(v.ex==='G')x=above(c,lb(i,v.xr))||!above(c,(()=>{const M=getAn(d,v.mL),k=(up?M.lo:M.hi)[i];return k<0?NaN:PA[k]+sg*v.mq*v.gx*d.atr[k]*(i-k);})());
   else if(v.ex==='H')x=sg>0?c>H[i-1]:c<Lo[i-1];
   else if(v.ex==='5M')x=above(c,d.s5[i])||!above(c,(()=>{const M=getAn(d,v.mL),k=(up?M.lo:M.hi)[i];return k<0?NaN:PA[k]+sg*v.mq*v.gx*d.atr[k]*(i-k);})());
   if(v.maxb&&held>=v.maxb)x=true;exitP=x;}
  if(!pos&&i<n-1&&d.t[i+1]>=from&&d.t[i+1]<to){
   if(v.tf===1&&!above(c,d.s200[i]))continue;
   if(v.tf===4&&!above(c,d.s200[i]))continue;if(v.tf>=2){const M=getAn(d,40),k=(up?M.lo:M.hi)[i];if(k<0||!above(c,PA[k]+sg*(v.tf===2?.5:1)*.05*d.atr[k]*(i-k)))continue;}
   if(v.mL){const M=getAn(d,v.mL),k=(up?M.lo:M.hi)[i];if(k<0||!above(c,PA[k]+sg*v.mq*d.atr[k]*(i-k)))continue;}
   if(v.mom&&!(i>v.mom&&sg*(c-X[i-v.mom])>v.mk*d.atr[i]))continue;
   let e=false;
   if(v.fam==='T'){e=above(c,la(i,v.r))&&above(c,lb(i,v.r));}
   else if(v.fam==='B'){const q=la(i,v.r);const w=up?Lo[i]:H[i];e=above(c,q)&&!above(w,q)&&above(p,la(i-1,v.r));}
   else if(v.fam==='X'){e=above(c,lb(i,v.r))&&!above(p,lb(i-1,v.r));}
   else if(v.fam==='U'){for(const r of R){if(above(c,la(i,r))&&!above(p,la(i-1,r))){e=true;break;}}}
   else if(v.fam==='O'){const k=fb[i];e=k>=0&&i>k&&!above(c,lb(i,v.r));if(opt.live){/* running high */}}
   else if(v.fam==='P'){const k=fb[i];e=k>=0&&i>k&&!above(c,PB[k]-sg*v.r*d.atr[k]);}
   if(e)pend=1;}
 }
 if(pos)tr.push([ei,n-1,sg*(X[n-1]/ep-1)-2*d.cost]);
 return tr;}
const drift=(d,from,to)=>{let a=-1,b=-1;for(let i=0;i<d.n;i++){if(d.t[i]>=from&&a<0)a=i;if(d.t[i]<to)b=i;}if(a<0||b-a<100)return null;let m=0;for(let i=a+1;i<=b;i++)m+=d.x[i]/d.x[i-1]-1;return m/(b-a);};
// pooled stats; excess = trade return minus drift for the bars held
function pool(list){let n=0,w=0,g=0,l=0,s=0,e=0,b=0;const m=new Map();for(const{d,tr,dr,dir}of list)for(const[i,j,r]of tr){n++;if(r>0){w++;g+=r;}else l-=r;s+=r;const q=r-(dir||1)*(Math.pow(1+dr,j-i)-1);e+=q;b+=j-i;const k=Math.floor(d.t[i]/2629800);m.set(k,(m.get(k)||0)+q);}
 if(!n)return{n:0};const M=[...m.values()],mm=e/M.length;let v=0;for(const z of M)v+=(z-mm)**2;const t=mm/Math.sqrt(v/(M.length-1)/M.length);
 return{n,win:w/n,pf:g/l,avg:s/n,ex:e/n,t,bars:b/n};}
function acc(list){const a={n:0,w:0,g:0,l:0,s:0,e:0,b:0,m:{}};for(const{d,tr,dr,dir}of list)for(const[i,j,r]of tr){a.n++;if(r>0){a.w++;a.g+=r;}else a.l-=r;a.s+=r;const q=r-(dir||1)*(Math.pow(1+dr,j-i)-1);a.e+=q;a.b+=j-i;const k=Math.floor(d.t[i]/2629800);a.m[k]=(a.m[k]||0)+q;}return a;}
function merge(as){const a={n:0,w:0,g:0,l:0,s:0,e:0,b:0,m:{}};for(const x of as){for(const k of 'nwglseb')a[k]+=x[k];for(const k in x.m)a.m[k]=(a.m[k]||0)+x.m[k];}return a;}
function fin(a){if(!a.n)return{n:0,t:0,ex:0};const M=Object.values(a.m),mm=a.e/M.length;let v=0;for(const z of M)v+=(z-mm)**2;return{n:a.n,win:a.w/a.n,pf:a.g/a.l,avg:a.s/a.n,ex:a.e/a.n,t:mm/Math.sqrt(v/(M.length-1)/M.length),bars:a.b/a.n};}
const fmt=p=>p.n?`n${p.n} win${(p.win*100).toFixed(0)} pf${p.pf.toFixed(2)} avg${(p.avg*100).toFixed(2)}% ex${(p.ex*100).toFixed(2)}% t${p.t.toFixed(1)} bars${p.bars.toFixed(1)}`:'none';
module.exports={acc,merge,fin,fmt,run,prep,anchors,getAn,drift,pool,R,L};
