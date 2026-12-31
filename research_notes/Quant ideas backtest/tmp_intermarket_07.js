// Group A: stocks. Curve steepening, short-rate direction, copper, by sub-period. Compact.
const L=require('./tmp_intermarket_lib.js');const {Q,X,ratio,diff,above,below,up,down,not,ev,bin,delay,T,per}=L;
const lagx=s=>delay(X(s),1);
const tnx=X('^TNX'),irx=X('^IRX'),fvx=X('^FVX'),slope=diff('^TNX','^IRX'),slope2=diff('^TNX','^FVX'),hg=lagx('HG=F'),gc=lagx('GC=F');
const hggc=new Float64Array(T);for(let t=0;t<T;t++)hggc[t]=hg[t]/gc[t];
function row(name,sig,sym,opt={}){const e=ev(name,{},sig,sym,{quiet:true,...opt});console.log(`${name.padEnd(24)} ${sym} ${e.from} Sh ${e.s.sharpe.toFixed(2)}/${e.hs.sharpe.toFixed(2)} cagr ${e.s.cagr}/${e.hs.cagr} dd ${e.s.maxdd}/${e.hs.maxdd} a ${e.al.alphaYr} t ${e.al.t} x${e.r.exposure.toFixed(2)} to ${e.r.turnover.toFixed(1)} || ${per(e.r)}`);return e;}
console.log('hold VFINX by period: '+per(Q.hold('VFINX',{from:19810601})));
console.log('--- curve NOT steepening over k days (10y minus 3m) -> long S&P 500');
for(const k of [60,120,180,250,375,500])row('flatten_'+k,down(slope,k),'VFINX',{from:19810601});
console.log('--- slope below its k-day average');
for(const k of [120,250,500])row('slope_below_avg'+k,below(slope,k),'VFINX',{from:19810601});
console.log('--- T-bill yield rising over k days (Fed not cutting)');
for(const k of [60,120,250,500])row('tbill_up_'+k,up(irx,k),'VFINX',{from:19810601});
console.log('--- 10y-5y curve not steepening');
for(const k of [120,250])row('flat105_'+k,down(slope2,k),'VFINX',{from:19810601});
console.log('--- copper (lagged a day) up over k days -> SPY');
for(const k of [20,40,60,80,100,120,180,250])row('hg_up_'+k,up(hg,k),'SPY');
console.log('--- copper/gold up over k days -> SPY');
for(const k of [20,60,120,250])row('cugold_up_'+k,up(hggc,k),'SPY');
console.log('--- reference on same window: own 200d');row('own200',above(X('SPY'),200),'SPY',{from:20001128,nolog:true});
