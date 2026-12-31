// E2: baskets. Faber 5 and a wider 10-slot basket, trend vs its passive twin, vs SPY and 60/40
const {Q,basket,SL,mix,line,P3}=require('./tmp_trend_lib.js');
const F5=[SL.US,SL.INTL,SL.IT,SL.REIT,SL.CMD], B10=[SL.US,SL.SM,SL.INTL,SL.EM,SL.REIT,SL.LT,SL.IT,SL.CORP,SL.GOLD,SL.CMD];
const from=19870601;
const spy=Q.hold('VFINX',{from}),b64=mix([['VFINX',.6],['VFITX',.4]],{from:19930101});
console.log(line('hold VFINX',spy));console.log(line('60/40 VFINX/VFITX from 1993',b64));
const rules=[['sma210 mth','sma',210,{monthly:1}],['mom252 mth','mom',252,{monthly:1}],['sma200 daily','sma',200,{}],['mom252 daily','mom',252,{}],['momx252 daily','momx',252,{}],['donch100','donch',100,{}],['blend 1/3/6/12','blend',[['mom',21],['mom',63],['mom',126],['mom',252]],{}],['blend 3/6/12','blend',[['mom',63],['mom',126],['mom',252]],{}],['blend sma50/100/200','blend',[['sma',50],['sma',100],['sma',200]],{}]];
for(const [bn,B] of [['F5',F5],['B10',B10]]){
 const h=Q.run(basket(B,'sma',200,{hold:1,avail:1}),{from});console.log('\n'+line(bn+' passive 1/N',h,spy));
 for(const [nm,k,p,o] of rules){const W=basket(B,k,p,{mode:'lf',avail:1,...o});const r=Q.run(W,{from}),st=Q.stats(r);Q.logTrial('trend',bn+'_'+nm,{mode:'lf'},st);
  const a=Q.alpha(r,h);console.log(line(bn+' '+nm,r,spy)+` || vs twin a ${a.alphaYr}% t ${a.t} b ${a.beta}`);
  if(nm==='sma210 mth'||nm==='blend 3/6/12'){const bp=Q.byPeriod(r,P3),hp=Q.byPeriod(h,P3);console.log('    periods: '+bp.map((z,i)=>`${String(z.from).slice(0,4)}-${String(z.to).slice(0,4)} ${z.cagr}%/Sh ${z.sharpe}/dd ${z.maxdd} (twin ${hp[i].cagr}%/Sh ${hp[i].sharpe}/dd ${hp[i].maxdd})`).join('; '));}}
}
