// E5: one market at a time: trend filter x volatility sizing. Is it the trend or the sizing that helps?
const {Q,pos,holdPos,line}=require('./tmp_trend_lib.js');
const syms=['VFINX','SPY','QQQ','IWM','EFA','EEM','VNQ','NAESX','VTRIX','VEIEX','XLF','XLK','XLE','XLV','XLU','XLI','XLP','XLY','XLB','GLD','DBC','TLT','IEF','LQD','VUSTX','VWEHX'];
const vars=[['trend only',{},1],['vol only tv15n20c1',{vol:{tv:.15,n:20,cap:1}},0],['trend+vol tv15n20c1',{vol:{tv:.15,n:20,cap:1},band:.1},1],['vol only tv15n20c2',{vol:{tv:.15,n:20,cap:2}},0],['trend+vol tv15n20c2',{vol:{tv:.15,n:20,cap:2},band:.1},1],['trend+vol tv15n60c2',{vol:{tv:.15,n:60,cap:2},band:.1},1],['trend+vol tv10n20c2',{vol:{tv:.10,n:20,cap:2},band:.1},1],['trend+vol tv20n20c2',{vol:{tv:.20,n:20,cap:2},band:.1},1]];
const agg=vars.map(()=>({ds:0,a:0,at:0,n:0,win:0}));
for(const s of syms){const a=Q.aligned(s);let t0=0;while(!(a.x[t0]>0))t0++;const from=Q.cal()[Math.min(t0+260,Q.cal().length-1)];const h=Q.hold(s,{from}),hs=Q.stats(h);
 let row=`${s.padEnd(6)} hold ${hs.sharpe.toFixed(2)}/${hs.vol.toFixed(0)}/${hs.maxdd} |`;
 vars.forEach(([nm,o,tr],i)=>{const w=tr?pos(s,'smab',[200,.02],{mode:'lf',...o}):holdPos(s,o);const r=Q.run({[s]:w},{from}),st=Q.stats(r),al=Q.alpha(r,h);Q.logTrial('trend','single_'+nm,{sym:s},st);
  agg[i].ds+=st.sharpe-hs.sharpe;agg[i].a+=al.alphaYr;agg[i].at+=al.t;agg[i].n++;if(st.sharpe>hs.sharpe)agg[i].win++;row+=` ${st.sharpe.toFixed(2)}/${st.vol.toFixed(0)}/${st.maxdd.toFixed(0)} t${al.t.toFixed(1)} |`;});
 console.log(row);}
console.log('AVG dSharpe / alpha%/yr / alpha t / wins');agg.forEach((g,i)=>console.log(vars[i][0].padEnd(22),(g.ds/g.n).toFixed(3),(g.a/g.n).toFixed(2),(g.at/g.n).toFixed(2),g.win+'/'+g.n));
