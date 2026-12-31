// inverse-vol risk parity on ETFs, 2007-2016: asset sets x lookbacks, unlevered, and with a 10% portfolio vol target (cap 2x)
const {Q,go,S,line}=require('./tmp_mix_lib.js');
const ro={from:20070101},spy=Q.hold('SPY',ro);
const SETS={'SPY TLT GLD DBC':S('SPY','TLT','GLD','DBC'),'SPY IEF GLD DBC':S('SPY','IEF','GLD','DBC'),'SPY TLT GLD':S('SPY','TLT','GLD'),'SPY IEF GLD':S('SPY','IEF','GLD'),
 'SPY TLT IEF GLD DBC':S('SPY','TLT','IEF','GLD','DBC'),'SPY EFA TLT IEF GLD DBC':S('SPY','EFA','TLT','IEF','GLD','DBC'),'SPY TLT':S('SPY','TLT'),'SPY IEF':S('SPY','IEF'),
 '7: SPY EFA EEM TLT IEF GLD DBC':S('SPY','EFA','EEM','TLT','IEF','GLD','DBC'),'SPY TLT TIP GLD DBC':S('SPY','TLT','TIP','GLD','DBC')};
for(const n in SETS){console.log('---',n);
 for(const volN of [60]){const a=go({slots:SETS[n],mode:'invvol',volN},ro);console.log(line(' invvol'+volN+' 1x',a,spy));Q.logTrial('mix','invvol_1x '+n,{volN,from:20070101},Q.stats(a));
  const b=go({slots:SETS[n],mode:'invvol',volN,tv:.10,cap:2},ro);console.log(line(' invvol'+volN+' tv10 cap2',b,spy));Q.logTrial('mix','invvol_tv10 '+n,{volN,tv:.1,cap:2,from:20070101},Q.stats(b));}
}
