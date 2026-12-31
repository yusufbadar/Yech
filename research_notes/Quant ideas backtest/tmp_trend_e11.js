// E11: structural variants of the trend basket
const L=require('./tmp_trend_lib.js');const {Q,basket,pos,holdPos,SL,line,P3,scaleTo}=L;const VOL={tv:.10,n:20,cap:2};const from=19870601;const T=Q.cal().length;
const RISK=[SL.US,SL.SM,SL.INTL,SL.EM,SL.REIT,SL.GOLD,SL.CMD],BOND=[SL.LT,SL.IT,SL.CORP],B10=[...RISK.slice(0,5),...BOND,SL.GOLD,SL.CMD];
const spy=Q.hold('VFINX',{from});const add=(A,B)=>{const W={};for(const X of [A,B])for(const s in X){W[s]=W[s]||new Float64Array(T);for(let t=0;t<T;t++)W[s][t]+=X[s][t];}return W;};
const show=(nm,W,ro={})=>{const r=Q.run(W,{from,...ro}),st=Q.stats(r);Q.logTrial('trend','struct_'+nm,{},st);const bp=Q.byPeriod(r,[[19870601,19991231],[20000101,20071231],[20080101,20161231]]);console.log(line(nm,r,spy)+' || '+bp.map(z=>z.sharpe).join('/'));return r;};
const o={mode:'lf',avail:1,vol:VOL,rband:.2};
show('C1',basket(B10,'smab',[200,.02],o));
// (i) trend on risk slots only, bonds always held (vol-sized), N=10 fixed shares
show('risk trend + bonds held',add(basket(RISK,'smab',[200,.02],{...o,avail:0,N:10}),basket(BOND,'sma',200,{hold:1,avail:0,N:10,vol:VOL,rband:.2})));
show('bonds trend + risk held',add(basket(BOND,'smab',[200,.02],{...o,avail:0,N:10}),basket(RISK,'sma',200,{hold:1,avail:0,N:10,vol:VOL,rband:.2})));
// (ii) gross-up: scale all positions so the account is fully invested when possible (scale-up at most 2x), never above 100%
{const W=basket(B10,'smab',[200,.02],o);for(const lim of [2,3]){const G={};for(const s in W)G[s]=new Float64Array(T);for(let t=0;t<T;t++){let g=0;for(const s in W)g+=W[s][t];const k=g>0?Math.min(lim,1/g):0;const kk=g>1?1/g:(g>0?k:0);for(const s in W)G[s][t]=W[s][t]*(g>1?1/g:k);}show('C1 grossed to 100% (max x'+lim+')',G);}}
// (iii) wider ETF era baskets from 2004
const from2=20040101,spy2=Q.hold('SPY',{from:from2});const sh2=(nm,slots,oo)=>{const r=Q.run(basket(slots,'smab',[200,.02],oo),{from:from2}),h=Q.run(basket(slots,'sma',200,{hold:1,avail:1,vol:oo.vol,rband:oo.rband}),{from:from2});Q.logTrial('trend','wide_'+nm,{},Q.stats(r));const a=Q.alpha(r,h);console.log(line(nm,r,spy2)+` || twin Sh ${Q.stats(h).sharpe} a ${a.alphaYr} t ${a.t}`);};
const E10=['SPY','IWM','EFA','EEM','VNQ','TLT','IEF','LQD','GLD','DBC'],E20=[...E10,'QQQ','EWJ','VGK','HYG','TIP','SLV','USO','FXE','FXY','UUP'];
sh2('ETF10 volsized 2004+',E10,o);sh2('ETF20 volsized 2004+',E20,o);sh2('ETF10 equal 2004+',E10,{mode:'lf',avail:1});sh2('ETF20 equal 2004+',E20,{mode:'lf',avail:1});
// (iv) long/short only where there is no built-in premium (gold, commodities, currencies), long/flat elsewhere
{const A=basket(['SPY','IWM','EFA','EEM','VNQ','TLT','IEF','LQD'],'smab',[200,.02],{...o,avail:0,N:15}),B=basket(['GLD','DBC','SLV','USO','FXE','FXY','UUP'],'smab',[200,.02],{...o,mode:'ls',avail:0,N:15}),B0=basket(['GLD','DBC','SLV','USO','FXE','FXY','UUP'],'smab',[200,.02],{...o,avail:0,N:15});
 const r1=Q.run(add(A,B),{from:20080101}),r0=Q.run(add(A,B0),{from:20080101});Q.logTrial('trend','hybrid_ls',{},Q.stats(r1));console.log(line('hybrid L/S no-premium 2008+',r1));console.log(line('same, long/flat 2008+',r0));}
