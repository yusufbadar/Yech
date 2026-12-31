// Leading-sector and risk-currency checks with full available history; dollar -> commodities with neighbours.
const L=require('./tmp_intermarket_lib.js');const {Q,X,ratio,diff,above,below,up,down,not,ev,bin,delay,T,C,per,z0}=L;
const lagx=s=>delay(X(s),1);
function row(name,sig,syms,opt={}){let s=name.padEnd(20);for(const sym of syms){const e=ev(name,{},sig,sym,{quiet:true,...opt});s+=` | ${sym} ${e.from} ${e.s.sharpe.toFixed(2)}/${e.hs.sharpe.toFixed(2)} t${e.al.t.toFixed(1).padStart(5)}`;}console.log(s);}
console.log('--- semis vs market relative strength -> long the market');
const sm=ratio('SMH','SPY');for(const k of [60,120,180,250])row('smh_rel_up_'+k,up(sm,k),['SPY','QQQ','IWM']);for(const k of [100,200])row('smh_rel_above'+k,above(sm,k),['SPY','QQQ','IWM']);
const xk=ratio('XLK','SPY');for(const k of [120,250])row('xlk_rel_up_'+k,up(xk,k),['SPY','QQQ']);
const nd=ratio('^NDX','^GSPC');for(const k of [120,250])row('ndx_rel_up_'+k,up(nd,k),['VFINX'],{from:19870101});
console.log('--- AUDJPY (lagged a day) up over k days -> long');
const a=lagx('AUDUSD=X'),j=lagx('USDJPY=X'),aj=new Float64Array(T);for(let t=0;t<T;t++)aj[t]=a[t]*j[t];
for(const k of [20,60,120,250])row('audjpy_up_'+k,up(aj,k),['SPY','EEM']);
for(const k of [60,120,250])row('usdjpy_up_'+k,up(j,k),['SPY','EWJ']);
console.log('--- dollar index (lagged a day) weak -> commodities, gold, EM, energy');
const dxy=lagx('DX-Y.NYB');
for(const k of [50,100,150,200,250])row('dxy_below_avg'+k,below(dxy,k),['DBC','PCRIX','GLD','EEM','XLE','FSAGX']);
for(const k of [60,120,180,250])row('dxy_down_'+k,down(dxy,k),['DBC','PCRIX','GLD','EEM','XLE','FSAGX']);
console.log('--- own trend, same assets');for(const s of ['DBC','PCRIX','GLD','EEM','XLE','FSAGX'])row('own_above200',above(X(s),200),[s],{nolog:true});
