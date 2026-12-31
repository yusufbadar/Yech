const L=require('./tmp_volreg_lib.js');const {Q,C,T,A}=L;
// 1) volatility targeting on SPY and VFINX: w=min(cap,target/rv_n), no band, daily
for(const [sym,from] of [['VFINX',19810101],['SPY',19940101],['QQQ',20000101],['IWM',20010101]]){
 console.log('---',sym);
 for(const n of [10,20,40,60]) for(const cap of [1,1.5,2]){const tgt=sym==='QQQ'?20:sym==='IWM'?18:15;
  const v=L.rv(A(sym).x,n),w=new Float64Array(T);for(let t=0;t<T;t++)w[t]=v[t]>0?Math.min(cap,tgt/v[t]):0;
  L.ev('volreg',`VT n${n} tgt${tgt} cap${cap}`,{n,tgt,cap},{[sym]:w},sym,from);}
}
