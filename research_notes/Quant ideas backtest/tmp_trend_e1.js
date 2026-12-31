// E1: single markets, long/flat, vs holding the same thing. Standard published settings only.
const {Q,pos,line}=require('./tmp_trend_lib.js');
const syms=['VFINX','NAESX','VTRIX','VEURX','VPACX','VEIEX','VGSIX','VUSTX','VFITX','VWESX','VWEHX','FSAGX','PCRIX','SPY','QQQ','IWM','EFA','EEM','TLT','IEF','LQD','GLD','DBC','VNQ','XLF','XLK','XLE','XLV','XLU'];
const rules=[['mom',252,{}],['momx',252,{}],['sma',200,{}],['mom',252,{monthly:1}],['sma',210,{monthly:1}],['donch',100,{}],['blend',[['mom',21],['mom',63],['mom',126],['mom',252]],{}]];
const names=['mom252','momx252','sma200','mom252 mth','sma210 mth','donch100','blend4'];
const agg=names.map(()=>({ds:0,at:0,a:0,n:0,win:0}));
console.log('sym    hold Sh | '+names.map(n=>n.padEnd(22)).join(''));
for(const s of syms){const a=Q.aligned(s);let t0=0;while(!(a.x[t0]>0))t0++;const from=Q.cal()[Math.min(t0+260,Q.cal().length-1)];
 const h=Q.hold(s,{from}),hs=Q.stats(h);let row=`${s.padEnd(6)} ${hs.sharpe.toFixed(2)} ${String(hs.maxdd).padStart(5)} | `;
 rules.forEach(([k,p,o],i)=>{const w=pos(s,k,p,{mode:'lf',...o});const r=Q.run({[s]:w},{from}),st=Q.stats(r),al=Q.alpha(r,h);Q.logTrial('trend','single_'+names[i],{sym:s,mode:'lf'},st);
  agg[i].ds+=st.sharpe-hs.sharpe;agg[i].at+=al.t;agg[i].a+=al.alphaYr;agg[i].n++;if(st.sharpe>hs.sharpe)agg[i].win++;
  row+=`${st.sharpe.toFixed(2)} ${String(st.maxdd).padStart(5)} a${al.alphaYr.toFixed(1).padStart(5)} t${al.t.toFixed(1).padStart(4)} | `;});
 console.log(row);}
console.log('AVG dSharpe / alpha / alpha t / wins:');agg.forEach((g,i)=>console.log(names[i].padEnd(12),(g.ds/g.n).toFixed(3),(g.a/g.n).toFixed(2),(g.at/g.n).toFixed(2),g.win+'/'+g.n));
