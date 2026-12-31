const Q=require('./yq.js');const C=Q.cal();console.log(Q.SET,'calendar',C[0],C[C.length-1],C.length);
for(const s of ['SPY','QQQ','TLT','GLD','VFINX','VUSTX','^VIX','^VIX3M','BTC-USD','DBC','HYG','ES=F','EURUSD=X','NVDA']){const d=Q.load(s);console.log(s.padEnd(9),d.c.padEnd(7),d.d[0],d.d[d.n-1],d.n);}
const P=[[19930201,20161231],[20030101,20161231]];for(const s of ['SPY','TLT','GLD','VFINX']){const h=Q.hold(s,{from:20030101});console.log('hold',s,Q.fmt(Q.stats(h)));}
// sanity: 200-day rule on SPY, and leak check of it
const build=()=>{const a=Q.aligned('SPY'),m=Q.sma(a.x,200),w=new Float64Array(C.length);for(let t=0;t<C.length;t++)w[t]=a.x[t]>m[t]?1:0;return{SPY:w};};
const r=Q.run(build(),{from:19940101});console.log('SPY 200d',Q.fmt(Q.stats(r)),'turnover',r.turnover.toFixed(1),'exposure',r.exposure.toFixed(2),JSON.stringify(Q.alpha(r,Q.hold('SPY',{from:19940101}))));
console.log('leak',JSON.stringify(Q.leak(build)));
// a deliberately cheating rule must be caught
const cheat=()=>{const a=Q.aligned('SPY'),w=new Float64Array(C.length);for(let t=0;t<C.length-1;t++)w[t]=a.x[t+1]>a.x[t]?1:0;return{SPY:w};};console.log('cheat leak',JSON.stringify(Q.leak(cheat)),Q.fmt(Q.stats(Q.run(cheat(),{from:19940101}))));
