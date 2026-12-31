// Group C (gold) and D (dollar/copper -> EM, cyclicals). Compact output: strategy Sharpe / hold Sharpe / alpha t / exposure
const L=require('./tmp_intermarket_lib.js');const {Q,X,ratio,diff,above,below,up,down,not,ev,bin,delay,T}=L;
const lagx=s=>delay(X(s),1);
const tnx=X('^TNX'),irx=X('^IRX'),dxy=lagx('DX-Y.NYB'),hg=lagx('HG=F'),gc=lagx('GC=F'),cl=lagx('CL=F');
const hggc=new Float64Array(T);for(let t=0;t<T;t++)hggc[t]=hg[t]/gc[t];
const tipief=ratio('TIP','IEF');
function row(name,sig,syms,opt={}){let s=name.padEnd(22);for(const sym of syms){const e=ev(name,{},sig,sym,{quiet:true,...opt});s+=` | ${sym} ${e.s.sharpe.toFixed(2)}/${e.hs.sharpe.toFixed(2)} t${e.al.t.toFixed(1).padStart(5)} x${e.r.exposure.toFixed(2)}`;}console.log(s);}
console.log('--- GOLD: Sharpe rule/hold, alpha t, exposure.  GLD 2004+, GC=F front price 2000+ (approx), FSAGX gold-miner fund 1986+');
const G=['GLD','FSAGX'];
const gs={tnx_down20:down(tnx,20),tnx_down60:down(tnx,60),tnx_down120:down(tnx,120),tnx_down250:down(tnx,250),tnx_below120:below(tnx,120),tnx_below200:below(tnx,200),
 dxy_down20:down(dxy,20),dxy_down60:down(dxy,60),dxy_down120:down(dxy,120),dxy_down250:down(dxy,250),dxy_below200:below(dxy,200),dxy_below100:below(dxy,100),dxy_below50:below(dxy,50),
 tbill_down250:down(irx,250),tbill_up250:up(irx,250),
 tipief_up60:up(tipief,60),tipief_up120:up(tipief,120),tipief_above200:above(tipief,200),
 stocks_below200:below(X('VFINX'),200),stocks_above200:above(X('VFINX'),200),
 own_above200:above(X('GLD'),200)};
for(const k in gs)row(k,gs[k],G);
console.log('--- DOLLAR / COPPER -> emerging, foreign, cyclicals');
const E=['EEM','VEIEX','EFA','VTRIX','EWZ','XLB','XLE','DBC'];
const es={dxy_down20:down(dxy,20),dxy_down60:down(dxy,60),dxy_down120:down(dxy,120),dxy_down250:down(dxy,250),dxy_below50:below(dxy,50),dxy_below100:below(dxy,100),dxy_below200:below(dxy,200),
 hg_up60:up(hg,60),hg_up120:up(hg,120),hg_up250:up(hg,250),hg_above200:above(hg,200),
 cugold_up60:up(hggc,60),cugold_up120:up(hggc,120),cugold_up250:up(hggc,250),cugold_above200:above(hggc,200),
 oil_up60:up(cl,60),oil_up120:up(cl,120),oil_above200:above(cl,200)};
for(const k in es)row(k,es[k],E);
console.log('--- own 200d trend for reference');for(const s of E)row('own200_'+s,above(X(s),200),[s],{nolog:true});
