// E7: full judging of the main candidates
const {Q,basket,pos,SL,line,scaleTo,delay,mix}=require('./tmp_trend_lib.js');
const B10=[SL.US,SL.SM,SL.INTL,SL.EM,SL.REIT,SL.LT,SL.IT,SL.CORP,SL.GOLD,SL.CMD];
const VOL={tv:.10,n:20,cap:2};
const C={
 'C1 B10 trend volsized':()=>basket(B10,'smab',[200,.02],{mode:'lf',avail:1,vol:VOL,rband:.2}),
 'C2 B10 trend equal':()=>basket(B10,'smab',[200,.02],{mode:'lf',avail:1}),
 'T1 B10 passive volsized':()=>basket(B10,'sma',200,{hold:1,avail:1,vol:VOL,rband:.2}),
 'T2 B10 passive equal':()=>basket(B10,'sma',200,{hold:1,avail:1}),
 'C3 US stocks trend':()=>basket([SL.US],'smab',[200,.02],{mode:'lf',avail:1}),
};
const PP=[[19870601,19991231],[20000101,20071231],[20080101,20161231],[20030101,20161231]];
const from=19870601;const spy=Q.hold('VFINX',{from}),b64=mix([['VFINX',.6],['VUSTX',.4]],{from});
const sv=Q.stats(spy).vol;console.log(line('hold VFINX',spy));console.log(line('60/40 VFINX/VUSTX',b64,spy));
for(const [nm,P] of [['VFINX',spy],['60/40',b64]])console.log('  '+nm+' periods: '+Q.byPeriod(P,PP).map(z=>`${String(z.from).slice(0,4)}-${String(z.to).slice(2,4)} ${z.cagr}%/Sh ${z.sharpe}/dd ${z.maxdd}`).join('; '));
const R={};
for(const nm in C){const W=C[nm]();const r=R[nm]=Q.run(W,{from});console.log('\n'+line(nm,r,spy));
 console.log('  periods: '+Q.byPeriod(r,PP).map(z=>`${String(z.from).slice(0,4)}-${String(z.to).slice(2,4)} ${z.cagr}%/Sh ${z.sharpe}/dd ${z.maxdd}`).join('; '));
 const r2=Q.run(W,{from,costMult:2}),rd=Q.run(delay(W,1),{from}),rc=Q.run(W,{from,lag:'close'}),r5=Q.run(delay(W,5),{from});
 console.log(`  2x costs Sh ${Q.stats(r2).sharpe} cagr ${Q.stats(r2).cagr} | 1-day delay Sh ${Q.stats(rd).sharpe} cagr ${Q.stats(rd).cagr} | 5-day delay Sh ${Q.stats(r5).sharpe} | next close Sh ${Q.stats(rc).sharpe}`);
 const k=Math.min(2,sv/Q.stats(r).vol);const sc=scaleTo(r,Q.stats(r).vol*k);console.log(`  scaled x${k.toFixed(2)}: ${Q.fmt(Q.stats(sc))}`);
 const a6=Q.alpha(r,b64);console.log(`  vs 60/40: a ${a6.alphaYr}% t ${a6.t} b ${a6.beta}`);}
for(const [c,t] of [['C1 B10 trend volsized','T1 B10 passive volsized'],['C2 B10 trend equal','T2 B10 passive equal'],['C3 US stocks trend',null]]){const a=Q.alpha(R[c],t?R[t]:spy);console.log(c,'vs twin',JSON.stringify(a),'by period:',PP.map(([f,to])=>{const sl=x=>{const r=[],d=[];for(let i=0;i<x.r.length;i++)if(x.d[i]>=f&&x.d[i]<=to){r.push(x.r[i]);d.push(x.d[i]);}return{r:Float64Array.from(r),d:Int32Array.from(d)};};const z=Q.alpha(sl(R[c]),sl(t?R[t]:spy));return `${String(f).slice(0,4)}: a ${z.alphaYr} t ${z.t}`;}).join('; '));}
