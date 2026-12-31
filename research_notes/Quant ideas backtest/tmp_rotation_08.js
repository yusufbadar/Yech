// breadth gate: ensembles of speeds, two-factor alpha (SPY + IEF), long history with 3 canaries
const L=require('./tmp_rotation_lib.js'),{timed}=require('./tmp_rotation_02.js'),{tr}=require('./tmp_rotation_04.js'),{Q,mapS}=L;
// regression of excess returns on k factors -> alpha %/yr and t
function alphaK(res,bens){const cs=Q.cash(),C=Q.cal(),idx=new Map();for(let t=0;t<C.length;t++)idx.set(C[t],t);const maps=bens.map(b=>{const m=new Map();for(let i=0;i<b.r.length;i++)m.set(b.d[i],b.r[i]);return m;});
 const rows=[];for(let i=0;i<res.r.length;i++){const c=cs[idx.get(res.d[i])];const x=[1];let ok=true;for(const m of maps){const v=m.get(res.d[i]);if(v===undefined){ok=false;break;}x.push(v-c);}if(ok)rows.push([x,res.r[i]-c]);}
 const k=bens.length+1,n=rows.length,A=Array.from({length:k},()=>new Float64Array(k)),b=new Float64Array(k);for(const [x,y] of rows)for(let i=0;i<k;i++){b[i]+=x[i]*y;for(let j=0;j<k;j++)A[i][j]+=x[i]*x[j];}
 // invert A
 const M=A.map((r,i)=>[...r,...Array.from({length:k},(_,j)=>i===j?1:0)]);for(let i=0;i<k;i++){let p=i;for(let r=i+1;r<k;r++)if(Math.abs(M[r][i])>Math.abs(M[p][i]))p=r;[M[i],M[p]]=[M[p],M[i]];const d=M[i][i];for(let j=0;j<2*k;j++)M[i][j]/=d;for(let r=0;r<k;r++)if(r!==i){const f=M[r][i];for(let j=0;j<2*k;j++)M[r][j]-=f*M[i][j];}}
 const inv=M.map(r=>r.slice(k)),beta=inv.map(r=>r.reduce((s,v,j)=>s+v*b[j],0));let se=0;for(const [x,y] of rows){let e=y;for(let i=0;i<k;i++)e-=beta[i]*x[i];se+=e*e;}const s2=se/(n-k);
 return{alphaYr:+(beta[0]*252*100).toFixed(2),t:+(beta[0]/Math.sqrt(s2*inv[0][0])).toFixed(2),betas:beta.slice(1).map(v=>+v.toFixed(2))};}
function avgW(list){const o={};for(const W of list)for(const s in W){if(!o[s])o[s]=new Float64Array(W[s].length);for(let t=0;t<W[s].length;t++)o[s][t]+=W[s][t]/list.length;}return o;}
module.exports={alphaK,avgW};
if(require.main===module){
const B4=['SPY','EFA','EEM','AGG'],off='d';
function row(name,W,from,fund,PER){const spy=mapS('SPY',fund),ief=mapS('IEF',fund);const hs=Q.hold(spy,{from}),hi=Q.hold(ief,{from}),h64=Q.run(L.mixW({[spy]:.6,[ief]:.4}),{from});
 const r=Q.run(W,{from}),st=Q.stats(r),s2=Q.stats(Q.run(W,{from,costMult:2})),a=Q.alpha(r,hs),a2=alphaK(r,[hs,hi]),bp=Q.byPeriod(r,PER).map(z=>z.sharpe.toFixed(2));Q.logTrial('rotation','T21 '+name+(fund?'_fund':'_etf'),{from},st);
 console.log(name.padEnd(30),`${st.sharpe.toFixed(2)} 2x ${s2.sharpe.toFixed(2)} (${st.cagr.toFixed(1)}%, vol ${st.vol.toFixed(1)}, dd ${st.maxdd}, ex ${r.exposure.toFixed(2)}, to ${r.turnover.toFixed(0)}) aSPY ${a.alphaYr} t ${a.t} | a(SPY+IEF) ${a2.alphaYr} t ${a2.t} b ${a2.betas} | ${bp.join('/')}`);}
const G=(fund,kind,can=B4,extra={})=>tr(timed({fund,off,risky:['SPY'],canary:can,mom:kind,safe:'IEF',all:true,...extra}));
for(const fund of [true,false]){const from=fund?19960701:20041001;const PER=fund?[[19960701,19991231],[20000101,20031231],[20040101,20071231],[20080101,20111231],[20120101,20161231]]:[[20041001,20071231],[20080101,20111231],[20120101,20161231]];
 console.log('\n=== '+(fund?'FUNDS':'ETFs')+' from '+from);const spy=mapS('SPY',fund),ief=mapS('IEF',fund);
 row('hold SPY',L.mixW({[spy]:1}),from,fund,PER);row('60/40',L.mixW({[spy]:.6,[ief]:.4}),from,fund,PER);row('hold IEF',L.mixW({[ief]:1}),from,fund,PER);
 row('SPY own sma200 ->IEF',tr(timed({fund,off,risky:['SPY'],canary:['SPY'],mom:'sma200',safe:'IEF'})),from,fund,PER);
 row('gate 13612W',G(fund,'13612W'),from,fund,PER);
 row('gate 13612W cash',G(fund,'13612W',B4,{safe:null}),from,fund,PER);
 row('gate ens 21,63,126,252',avgW([21,63,126,252].map(k=>G(fund,k))),from,fund,PER);
 row('gate ens 63,126,252',avgW([63,126,252].map(k=>G(fund,k))),from,fund,PER);
 row('gate ens 21,63,126',avgW([21,63,126].map(k=>G(fund,k))),from,fund,PER);
 row('gate ens sma50,100,200',avgW(['sma50','sma100','sma200'].map(k=>G(fund,k))),from,fund,PER);
 row('gate ens 13612W+avg+sma200',avgW(['13612W','avg','sma200'].map(k=>G(fund,k))),from,fund,PER);
 row('own ens 21,63,126,252',avgW([21,63,126,252].map(k=>G(fund,k,['SPY']))),from,fund,PER);
 row('own ens sma50,100,200',avgW(['sma50','sma100','sma200'].map(k=>G(fund,k,['SPY']))),from,fund,PER);
}
// long history: 3 canaries VFINX, VTRIX (intl), VWESX (corp bonds); safe VWESX(abs) from 1984, or VUSTX from 1987
console.log('\n=== LONG funds: SPY=VFINX, canaries VFINX,VTRIX,VWESX; safe VWESX');
const PERL=[[19840601,19891231],[19900101,19941231],[19950101,19991231],[20000101,20041231],[20050101,20091231],[20100101,20161231]];
function rowL(name,W,from){const hs=Q.hold('VFINX',{from}),hb=Q.hold('VWESX',{from});const r=Q.run(W,{from}),st=Q.stats(r),a=Q.alpha(r,hs),a2=alphaK(r,[hs,hb]),bp=Q.byPeriod(r,PERL).map(z=>z.sharpe.toFixed(2));Q.logTrial('rotation','T21 long '+name,{from},st);
 console.log(name.padEnd(30),`${st.sharpe.toFixed(2)} (${st.cagr.toFixed(1)}%, vol ${st.vol.toFixed(1)}, dd ${st.maxdd}, ex ${r.exposure.toFixed(2)}, to ${r.turnover.toFixed(0)}) aSPY ${a.alphaYr} t ${a.t} | a(2f) ${a2.alphaYr} t ${a2.t} | ${bp.join('/')}`);}
const fromL=19840601;rowL('hold VFINX',L.mixW({VFINX:1}),fromL);rowL('60/40 VFINX/VWESX',L.mixW({VFINX:.6,VWESX:.4}),fromL);
const TL=(kind,can,extra={})=>tr(timed({off,risky:['VFINX'],canary:can,mom:kind,safe:'VWESX',all:true,...extra}));
for(const kind of ['13612W','avg',63,126,252,'sma100','sma200']){rowL('own '+kind,TL(kind,['VFINX']),fromL);rowL('gate3 '+kind,TL(kind,['VFINX','VTRIX','VWESX']),fromL);}
rowL('gate3 13612W cash',TL('13612W',['VFINX','VTRIX','VWESX'],{safe:null}),fromL);
rowL('gate2 13612W VFINX,VWESX',TL('13612W',['VFINX','VWESX']),fromL);rowL('gate2 13612W VFINX,VTRIX',TL('13612W',['VFINX','VTRIX']),fromL);
}
