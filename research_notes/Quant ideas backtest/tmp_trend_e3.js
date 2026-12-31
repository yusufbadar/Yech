// E3: volatility sizing and long/short on the 10-slot basket
const {Q,basket,SL,mix,line,P3}=require('./tmp_trend_lib.js');
const B10=[SL.US,SL.SM,SL.INTL,SL.EM,SL.REIT,SL.LT,SL.IT,SL.CORP,SL.GOLD,SL.CMD];
const from=19870601;const spy=Q.hold('VFINX',{from});
const sigs=[['sma200','sma',200],['mom252','mom',252],['blend3/6/12','blend',[['mom',63],['mom',126],['mom',252]]]];
for(const vol of [null,{tv:.10,n:60,cap:1},{tv:.10,n:60,cap:2},{tv:.15,n:60,cap:2},{tv:.10,n:20,cap:2}]){
 const vn=vol?`tv${vol.tv*100} n${vol.n} cap${vol.cap}`:'equal';
 const h=Q.run(basket(B10,'sma',200,{hold:1,avail:1,vol}),{from});console.log('\n'+line('twin '+vn,h,spy));
 for(const [nm,k,p] of sigs)for(const mode of ['lf','ls']){const W=basket(B10,k,p,{mode,avail:1,vol,band:vol?.1:0});const r=Q.run(W,{from}),st=Q.stats(r);Q.logTrial('trend','B10_'+nm+'_'+vn,{mode},st);
  const a=Q.alpha(r,h);console.log(line(`${nm} ${mode} ${vn}`,r,spy)+` || twin a ${a.alphaYr}% t ${a.t} b ${a.beta}`);}
}
