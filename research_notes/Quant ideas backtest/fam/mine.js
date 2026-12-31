// Coordinator's own idea N4 "broad washout", frozen as written in MY_IDEAS.md: 7 of 9 SPDR sectors close in the bottom 20% of their day's range -> hold for 3 days.
const Q=require('../yq.js');const SECT='XLF XLK XLE XLV XLI XLP XLY XLU XLB'.split(' ');
function washout(){const T=Q.cal().length,S=SECT.map(s=>Q.aligned(s)),sig=new Uint8Array(T);for(let t=0;t<T;t++){let k=0;for(const a of S){const g=a.h[t]-a.l[t];if(a.ok[t]&&g>0&&(a.x[t]-a.l[t])/g<.2)k++;}sig[t]=k>=7?1:0;}return sig;}
const inout=sym=>()=>{const T=Q.cal().length,s=washout(),w=new Float64Array(T);for(let t=2;t<T;t++)w[t]=(s[t]||s[t-1]||s[t-2])?1:0;return{[sym]:w};};
const overlay=sym=>()=>{const T=Q.cal().length,s=washout(),a=Q.aligned(sym),w=new Float64Array(T);for(let t=2;t<T;t++)w[t]=a.x[t]>0?1+((s[t]||s[t-1]||s[t-2])?1:0):0;return{[sym]:w};};
exports.washout=washout;
exports.candidates=[
 {name:'washout in-and-out SPY',text:'When 7 of the 9 SPDR sectors close in the bottom 20% of their day\'s range, buy SPY at the next open and hold 3 days. Otherwise cash.',traded:['SPY'],build:inout('SPY')},
 {name:'washout overlay SPY',text:'Always hold SPY. Add a second, borrowed unit for 3 days after a washout day.',traded:['SPY'],build:overlay('SPY')},
 {name:'washout in-and-out QQQ',text:'Same signal, traded in QQQ.',traded:['QQQ'],build:inout('QQQ')},
 {name:'washout in-and-out IWM',text:'Same signal, traded in IWM.',traded:['IWM'],build:inout('IWM')},
];
if(require.main===module){for(const c of exports.candidates){const s=c.traded[0],o={from:19990101},r=Q.run(c.build(),o),h=Q.hold(s,o);
 console.log(c.name.padEnd(26),Q.fmt(Q.stats(r)),'| exposure',r.exposure.toFixed(2),'| hold',Q.fmt(Q.stats(h)),'| alpha',JSON.stringify(Q.alpha(r,h)),'| 2x cost',Q.stats(Q.run(c.build(),{...o,costMult:2})).sharpe,'| leak',Q.leak(c.build).mismatches);
 console.log('   ',Q.byPeriod(r,[[19990101,20041231],[20050101,20101231],[20110101,20161231]]).map(p=>`${p.from}: ${p.cagr}%/yr Sh ${p.sharpe} DD ${p.maxdd}`).join(' | '));}}
