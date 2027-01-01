// Gauges, alarms, events and the statistics shared by partA.js, partB.js, peek.js and run_locked.js.
// Every series is rebuilt from Q.aligned() on each call, so the shared peek test (Q.leak) can cut the data and compare.
const path=require('path');
const Q=require(path.join(__dirname,'..','Quant ideas backtest','yq.js'));
const C=Q.cal(),T=C.length;
const N=()=>new Float64Array(T).fill(NaN);
const A=s=>{const a=Q.aligned(s);if(!a)throw new Error('no data for '+s+' (run run_all.sh to fetch)');return a;};
const has=s=>!!Q.load(s);
const SECT='XLB XLE XLF XLI XLK XLP XLU XLV XLY'.split(' ');
const FROM={SPY:19940101,QQQ:19990401};
const idxOf=d=>{let i=0;while(i<T&&C[i]<d)i++;return i;};
const COST=0.0003; // ETF, per side

// ---------- small tools (all causal)
const div=(a,b)=>{const r=N();for(let t=0;t<T;t++)if(a[t]>0&&b[t]>0)r[t]=a[t]/b[t];return r;};
const sub=(a,b)=>{const r=N();for(let t=0;t<T;t++)r[t]=a[t]-b[t];return r;};
const ln=a=>{const r=N();for(let t=0;t<T;t++)if(a[t]>0)r[t]=Math.log(a[t]);return r;};
const negChg=(a,n)=>{const r=N();for(let t=n;t<T;t++)r[t]=-(a[t]-a[t-n]);return r;};
// mid-rank of today's value inside its own last n values (today included); needs about 80% of the window
function rank(g,n){const r=N(),minN=Math.ceil(n*.79);for(let t=0;t<T;t++){const v=g[t];if(v!==v)continue;let k=0,lt=0,eq=0;
  for(let j=Math.max(0,t-n+1);j<=t;j++){const u=g[j];if(u!==u)continue;k++;if(u<v)lt++;else if(u===v)eq++;}if(k>=minN)r[t]=(lt+.5*eq)/k;}return r;}
// alarm from a gauge: 1/0 where the gauge exists, NaN where it does not
const mk=(g,f)=>{const a=N();for(let t=0;t<T;t++){const v=g[t];if(v===v)a[t]=f(v,t)?1:0;}return a;};
const belowSma=(g,n)=>mk(sub(g,Q.sma(g,n)),v=>v<0);

// ---------- the gauges
function gauges(){const x=s=>A(s).x;const G={};
 G.VIX=x('^VIX');G.VIX3M=x('^VIX3M');G.VIX9D=x('^VIX9D');G.VVIX=x('^VVIX');G.SKEW=has('^SKEW')?x('^SKEW'):N();G.VXN=x('^VXN');
 {const spy=x('SPY'),r=N(),rv=N();for(let t=1;t<T;t++)r[t]=spy[t]/spy[t-1]-1;let s=0,k=0;
  for(let t=0;t<T;t++){if(r[t]===r[t]){s+=r[t]*r[t];k++;}if(t>=20&&r[t-20]===r[t-20]){s-=r[t-20]*r[t-20];k--;}if(k===20)rv[t]=Math.sqrt(Math.max(s,0)/20*252)*100;}G.RV20=rv;}
 G.VRP=sub(G.VIX,G.RV20);G.CURVE=div(G.VIX,G.VIX3M);G.CURVE9=div(G.VIX9D,G.VIX);
 G.CREDIT=ln(div(x('VWEHX'),x('VFITX')));G.CREDIT20=negChg(G.CREDIT,20);
 G.YC=sub(x('^TNX'),x('^IRX'));
 G.SMALL=ln(div(x('^RUT'),x('^GSPC')));G.SMALL20=negChg(G.SMALL,20);
 {const S=SECT.map(x),m50=S.map(s=>Q.sma(s,50)),m200=S.map(s=>Q.sma(s,200)),m20=S.map(s=>Q.sma(s,20)),l20=S.map(s=>Q.lo(s,20));
  const b50=N(),b200=N(),nl=N();for(let t=0;t<T;t++){let a=0,b=0,c=0,va=true,vb=true,vc=true;for(let i=0;i<9;i++){
    if(m50[i][t]===m50[i][t]){if(S[i][t]>m50[i][t])a++;}else va=false;if(m200[i][t]===m200[i][t]){if(S[i][t]>m200[i][t])b++;}else vb=false;
    if(m20[i][t]===m20[i][t]){if(S[i][t]<=l20[i][t])c++;}else vc=false;}
   if(va)b50[t]=a;if(vb)b200[t]=b;if(vc)nl[t]=c;}G.B50=b50;G.B200=b200;G.NL20=nl;}
 if(has('PC_TOTAL'))G.PCT10=Q.sma(x('PC_TOTAL'),10);if(has('PC_EQUITY'))G.PCE10=Q.sma(x('PC_EQUITY'),10);
 return G;}
const RANKED='VIX VIX3M VIX9D VVIX SKEW VXN RV20 VRP CURVE CURVE9 CREDIT20 SMALL20 PCT10 PCE10'.split(' ');

// ---------- Part A alarms. Returns {list:[{name,kind:'main'|'neigh',parent,a}], fam:{name:a}}
function alarms(target,opt={}){const G=gauges(),L=[],main=(name,a)=>L.push({name,kind:'main',parent:name,a}),nb=(parent,name,a)=>{if(!opt.mainOnly)L.push({name,kind:'neigh',parent,a});};
 for(const g of RANKED){if(!G[g])continue;const r=rank(G[g],252);main(g+'_HI',mk(r,v=>v>=.9));main(g+'_LO',mk(r,v=>v<=.1));if(opt.mainOnly)continue;
  nb(g+'_HI',g+'_HI@0.80',mk(r,v=>v>=.8));nb(g+'_HI',g+'_HI@0.95',mk(r,v=>v>=.95));nb(g+'_LO',g+'_LO@0.20',mk(r,v=>v<=.2));nb(g+'_LO',g+'_LO@0.05',mk(r,v=>v<=.05));
  for(const w of [126,504]){const rw=rank(G[g],w);nb(g+'_HI',g+'_HI@w'+w,mk(rw,v=>v>=.9));nb(g+'_LO',g+'_LO@w'+w,mk(rw,v=>v<=.1));}}
 const lvl=(name,g,f,mainC,others)=>{main(name(mainC),mk(g,v=>f(v,mainC)));for(const c of others)nb(name(mainC),name(c),mk(g,v=>f(v,c)));};
 lvl(c=>'VIX>'+c,G.VIX,(v,c)=>v>c,25,[20,30,35]);lvl(c=>'VXN>'+c,G.VXN,(v,c)=>v>c,30,[25,35]);
 lvl(c=>'CURVE>'+c,G.CURVE,(v,c)=>v>c,1,[.95,1.05]);lvl(c=>'CURVE9>'+c,G.CURVE9,(v,c)=>v>c,1,[.95,1.05]);
 lvl(c=>'VRP<'+c,G.VRP,(v,c)=>v<c,0,[-5,5]);
 main('CREDIT<SMA50',belowSma(G.CREDIT,50));for(const n of [20,100,200])nb('CREDIT<SMA50','CREDIT<SMA'+n,belowSma(G.CREDIT,n));
 main('SMALL<SMA200',belowSma(G.SMALL,200));for(const n of [50,100])nb('SMALL<SMA200','SMALL<SMA'+n,belowSma(G.SMALL,n));
 lvl(c=>'YC<'+c,G.YC,(v,c)=>v<c,0,[.25,.5]);
 lvl(c=>'B50<='+c,G.B50,(v,c)=>v<=c,2,[1,3]);lvl(c=>'B200<='+c,G.B200,(v,c)=>v<=c,3,[2,4]);lvl(c=>'NL20>='+c,G.NL20,(v,c)=>v>=c,5,[4,6]);
 const px=A(target).x;main('TREND',belowSma(px,200));for(const n of [150,250])nb('TREND','TREND@'+n,belowSma(px,n));
 const by={};for(const z of L)by[z.name]=z.a;const fam={};
 for(const k of ['VIX_HI','VIX3M_HI','VIX9D_HI','VVIX_HI','SKEW_HI','VXN_HI','VRP_LO','CURVE>1','CREDIT<SMA50','YC<0','B50<=2','B200<=3','NL20>=5','SMALL<SMA200','TREND','PCT10_HI'])if(by[k])fam[k]=by[k];
 return{list:L,fam,by};}
const AND=(a,b)=>{const r=N();for(let t=0;t<T;t++)if(a[t]===a[t]&&b[t]===b[t])r[t]=(a[t]&&b[t])?1:0;return r;};
const OR=(a,b)=>{const r=N();for(let t=0;t<T;t++)if(a[t]===a[t]&&b[t]===b[t])r[t]=(a[t]||b[t])?1:0;return r;};

// ---------- Part B events. Returns [{name,kind,parent,only,a}] ('only' = market it is restricted to)
function washout(){const S=SECT.map(A),w=N();for(let t=0;t<T;t++){let k=0,ok=true;for(const a of S){if(!(a.x[t]>0)){ok=false;break;}const g=a.h[t]-a.l[t];if(a.ok[t]&&g>0&&(a.x[t]-a.l[t])/g<.2)k++;}if(ok)w[t]=k>=7?1:0;}return w;}
const stretch=(g,n,k)=>{const m=Q.sma(g,n),s=Q.std(g,n),a=N();for(let t=0;t<T;t++)if(m[t]===m[t]&&s[t]===s[t])a[t]=g[t]>m[t]+k*s[t]?1:0;return a;};
// addendum 2: the grid around the best neighbour cell
function grid(){const G=gauges(),L=[];for(const n of [5,8,10,12,15])for(const k of [1.5,2,2.5])L.push({name:`VIX stretch n=${n} k=${k}`,kind:'grid',parent:'grid',n,k,a:stretch(G.VIX,n,k)});return L;}
function events(opt={}){const G=gauges(),L=[],main=(name,a,only)=>L.push({name,kind:'main',parent:name,a,only}),nb=(parent,name,a,only)=>{if(!opt.mainOnly)L.push({name,kind:'neigh',parent,a,only});};
 const jump=(g,c)=>{const a=N();for(let t=1;t<T;t++)if(g[t]>0&&g[t-1]>0)a[t]=g[t]>=c*g[t-1]?1:0;return a;};
 const flip=(g,c)=>{const a=N();for(let t=5;t<T;t++){if(!(g[t]===g[t]&&g[t-5]===g[t-5]))continue;let prev=false;for(let j=1;j<=5;j++)if(g[t-j]>c)prev=true;a[t]=(g[t]>c&&!prev)?1:0;}return a;};
 main('B1 VIX jump 20%',jump(G.VIX,1.2));for(const c of [1.15,1.25,1.3])nb('B1 VIX jump 20%',`B1 VIX jump ${Math.round((c-1)*100)}%`,jump(G.VIX,c));
 main('B2 VIX stretch 2sd',stretch(G.VIX,20,2));nb('B2 VIX stretch 2sd','B2 VIX stretch 1.5sd',stretch(G.VIX,20,1.5));nb('B2 VIX stretch 2sd','B2 VIX stretch 2.5sd',stretch(G.VIX,20,2.5));
 nb('B2 VIX stretch 2sd','B2 VIX stretch 2sd w10',stretch(G.VIX,10,2));nb('B2 VIX stretch 2sd','B2 VIX stretch 2sd w50',stretch(G.VIX,50,2));
 main('B3a curve flips >1',flip(G.CURVE,1));for(const c of [.95,1.05])nb('B3a curve flips >1','B3a curve flips >'+c,flip(G.CURVE,c));
 main('B3b curve >1 (every day)',mk(G.CURVE,v=>v>1));for(const c of [.95,1.05])nb('B3b curve >1 (every day)',`B3b curve >${c} (every day)`,mk(G.CURVE,v=>v>c));
 const rv=rank(G.VVIX,252);main('B4 VVIX top 5%',mk(rv,v=>v>=.95));nb('B4 VVIX top 5%','B4 VVIX top 10%',mk(rv,v=>v>=.9));nb('B4 VVIX top 5%','B4 VVIX top 1%',mk(rv,v=>v>=.99));
 main('B5 VVIX bottom 5%',mk(rv,v=>v<=.05));nb('B5 VVIX bottom 5%','B5 VVIX bottom 10%',mk(rv,v=>v<=.1));nb('B5 VVIX bottom 5%','B5 VVIX bottom 1%',mk(rv,v=>v<=.01));
 main('B6a VXN jump 20%',jump(G.VXN,1.2),'QQQ');for(const c of [1.15,1.25])nb('B6a VXN jump 20%',`B6a VXN jump ${Math.round((c-1)*100)}%`,jump(G.VXN,c),'QQQ');
 main('B6b VXN stretch 2sd',stretch(G.VXN,20,2),'QQQ');nb('B6b VXN stretch 2sd','B6b VXN stretch 1.5sd',stretch(G.VXN,20,1.5),'QQQ');nb('B6b VXN stretch 2sd','B6b VXN stretch 2.5sd',stretch(G.VXN,20,2.5),'QQQ');
 main('B7 9-day flips >1',flip(G.CURVE9,1));for(const c of [.95,1.05])nb('B7 9-day flips >1','B7 9-day flips >'+c,flip(G.CURVE9,c));
 return L;}

// ---------- statistics
// Welch t of mean(y | on) - mean(y | off)
function welch(sOn,qOn,nOn,sOff,qOff,nOff){if(nOn<2||nOff<2)return{t:NaN,mOn:NaN,mOff:NaN};const mOn=sOn/nOn,mOff=sOff/nOff,vOn=(qOn-nOn*mOn*mOn)/(nOn-1),vOff=(qOff-nOff*mOff*mOff)/(nOff-1);
 return{t:(mOn-mOff)/Math.sqrt(vOn/nOn+vOff/nOff),mOn,mOff};}
// OLS with Newey-West errors. Xc: array of columns (without the constant), y: array. Returns {b:[const,...], t:[...]} or null
function nw(Xc,y,lag){const n=y.length,k=Xc.length+1,X=[new Float64Array(n).fill(1),...Xc];if(n<k+5)return null;
 const xx=Array.from({length:k},()=>new Float64Array(k)),xy=new Float64Array(k);
 for(let a=0;a<k;a++){const xa=X[a];let s=0;for(let i=0;i<n;i++)s+=xa[i]*y[i];xy[a]=s;for(let c=a;c<k;c++){const xc=X[c];let q=0;for(let i=0;i<n;i++)q+=xa[i]*xc[i];xx[a][c]=xx[c][a]=q;}}
 const inv=invert(xx);if(!inv)return null;const b=new Float64Array(k);for(let a=0;a<k;a++)for(let c=0;c<k;c++)b[a]+=inv[a][c]*xy[c];
 const u=Float64Array.from(y);for(let a=0;a<k;a++){const xa=X[a],ba=b[a];for(let i=0;i<n;i++)u[i]-=ba*xa[i];}
 const sc=X.map(xa=>{const o=new Float64Array(n);for(let i=0;i<n;i++)o[i]=xa[i]*u[i];return o;}),S=Array.from({length:k},()=>new Float64Array(k));
 for(let a=0;a<k;a++)for(let c=0;c<k;c++){const sa=sc[a],sb=sc[c];let tot=0;for(let i=0;i<n;i++)tot+=sa[i]*sb[i];
  for(let l=1;l<=lag&&l<n;l++){const w=1-l/(lag+1);let q=0;for(let i=l;i<n;i++)q+=sa[i]*sb[i-l]+sb[i]*sa[i-l];tot+=w*q;}S[a][c]=tot;}
 const V=mul(mul(inv,S),inv),t=new Float64Array(k);for(let a=0;a<k;a++)t[a]=b[a]/Math.sqrt(V[a][a]);return{b,t,n};}
function mul(P,R){const k=P.length,o=Array.from({length:k},()=>new Float64Array(k));for(let a=0;a<k;a++)for(let b=0;b<k;b++){let s=0;for(let c=0;c<k;c++)s+=P[a][c]*R[c][b];o[a][b]=s;}return o;}
function invert(M){const k=M.length,a=M.map((r,i)=>{const o=new Float64Array(2*k);for(let j=0;j<k;j++)o[j]=r[j];o[k+i]=1;return o;});
 for(let c=0;c<k;c++){let p=c;for(let r=c+1;r<k;r++)if(Math.abs(a[r][c])>Math.abs(a[p][c]))p=r;if(Math.abs(a[p][c])<1e-12)return null;[a[c],a[p]]=[a[p],a[c]];
  const d=a[c][c];for(let j=0;j<2*k;j++)a[c][j]/=d;for(let r=0;r<k;r++)if(r!==c){const f=a[r][c];if(f!==0)for(let j=0;j<2*k;j++)a[r][j]-=f*a[c][j];}}
 return a.map(r=>r.slice(k));}
// alarm slid forward by k days, wrapped around inside [t0,t1]
function slide(a,t0,t1,k){const L=t1-t0+1,r=N();for(let i=0;i<L;i++)r[t0+((i+k)%L)]=a[t0+i];return r;}
const SLIDES=[.09,.18,.27,.36,.45,.54,.63,.72,.81,.9];
const csvCell=v=>v===undefined||v===null||(typeof v==='number'&&v!==v)?'':typeof v==='number'?String(+v.toFixed(4)):/[",]/.test(String(v))?'"'+String(v).replace(/"/g,'""')+'"':String(v);
const toCsv=(rows,cols)=>[cols.join(','),...rows.map(r=>cols.map(c=>csvCell(r[c])).join(','))].join('\n')+'\n';
const f2=(v,d=2)=>v===undefined||v===null||v!==v?'n/a':(+v).toFixed(d);
module.exports={stretch,grid,Q,C,T,N,A,has,SECT,FROM,idxOf,COST,gauges,rank,mk,alarms,AND,OR,washout,events,welch,nw,slide,SLIDES,toCsv,f2,RANKED};
