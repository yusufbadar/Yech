// choose the momentum blend for the breadth gate by consistency across three samples
const L=require('./tmp_rotation_lib.js'),{timed}=require('./tmp_rotation_02.js'),{tr}=require('./tmp_rotation_04.js'),{alphaK,avgW}=require('./tmp_rotation_08.js'),{Q,mapS,mom,rebFlags,holdW}=L;
const off='d';
// gateN: risk-on if at least need of the canaries are positive
function gateN(p){const R=mapS(p.risky,p.fund),CN=p.canary.map(s=>mapS(s,p.fund)),mc=CN.map(s=>mom(s,p.mom)),safe=mapS(p.safe,p.fund),ms=mom(safe,p.mom),f=rebFlags('d'),a=Q.aligned(R);
 return holdW([...new Set([R,safe])],f,t=>{if(mc.some(m=>m[t]!==m[t])||!(a.x[t]>0)||ms[t]!==ms[t])return null;let g=0;mc.forEach(m=>{if(m[t]>0)g++;});const o={[R]:0,[safe]:0};if(g>=p.need)o[R]=1;else if(ms[t]>0)o[safe]+=1;return o;});}
const samples=[
 {nm:'LONG 1984+ (VFINX; canary VFINX,VTRIX,VWESX; safe VWESX)',from:19840601,risky:'VFINX',can:['VFINX','VTRIX','VWESX'],safe:'VWESX',fund:false,b:['VFINX','VWESX']},
 {nm:'LONG 1987+ (VFINX; canary VFINX,VTRIX,VUSTX; safe VUSTX)',from:19870601,risky:'VFINX',can:['VFINX','VTRIX','VUSTX'],safe:'VUSTX',fund:false,b:['VFINX','VUSTX']},
 {nm:'FUNDS 1996+ (4 canaries; safe VFITX)',from:19960701,risky:'SPY',can:['SPY','EFA','EEM','AGG'],safe:'IEF',fund:true,b:['VFINX','VFITX']},
 {nm:'ETF 2004+ (4 canaries; safe IEF)',from:20041001,risky:'SPY',can:['SPY','EFA','EEM','AGG'],safe:'IEF',fund:false,b:['SPY','IEF']}];
for(const s of samples){console.log('\n=== '+s.nm);const hs=Q.hold(s.b[0],{from:s.from}),hb=Q.hold(s.b[1],{from:s.from}),h64=Q.run(L.mixW({[s.b[0]]:.6,[s.b[1]]:.4}),{from:s.from});
 console.log('hold',Q.stats(hs).sharpe,'60/40',Q.stats(h64).sharpe,Q.fmt(Q.stats(h64)));
 const G=(kind,need=s.can.length,can=s.can)=>tr(gateN({fund:s.fund,risky:s.risky,canary:can,mom:kind,safe:s.safe,need}));
 const show=(name,W)=>{const r=Q.run(W,{from:s.from}),st=Q.stats(r),a=Q.alpha(r,hs),a6=Q.alpha(r,h64),a2=alphaK(r,[hs,hb]);Q.logTrial('rotation','T21 blend '+name+' | '+s.nm.slice(0,10),{from:s.from},st);
  console.log(name.padEnd(28),`${st.sharpe.toFixed(2)} (${st.cagr.toFixed(1)}%, vol ${st.vol.toFixed(1)}, dd ${st.maxdd}, ex ${r.exposure.toFixed(2)}, to ${r.turnover.toFixed(0)}) aSPY t ${a.t} a6040 ${a6.alphaYr} t ${a6.t} a2f ${a2.alphaYr} t ${a2.t}`);};
 for(const k of ['13612W','avg','avg3612','avg136'])show('all '+k,G(k));
 show('ens all 21,63,126,252',avgW([21,63,126,252].map(k=>G(k))));
 show('ens all 63,126,252',avgW([63,126,252].map(k=>G(k))));
 show('ens all sma50,100,200',avgW(['sma50','sma100','sma200'].map(k=>G(k))));
 show('ens all sma100,200',avgW(['sma100','sma200'].map(k=>G(k))));
 show('N-1 of N 13612W',G('13612W',s.can.length-1));show('N-1 of N avg',G('avg',s.can.length-1));
 show('own avg',G('avg',1,[s.b[0]]));show('own ens 21,63,126,252',avgW([21,63,126,252].map(k=>G(k,1,[s.b[0]]))));
}
