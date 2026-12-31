// risk-budget structures side by side (invvol 60, monthly), ETF era; plus the rising-yield years
const {Q,go,S,line}=require('./tmp_mix_lib.js');
const ST={'A RP4 SPY TLT GLD DBC':S('SPY','TLT','GLD','DBC'),'B 3 classes SPY2 TLT2 GLD1 DBC1':S(['SPY',2],['TLT',2],['GLD',1],['DBC',1]),'C AW5 SPY TLT IEF GLD DBC':S('SPY','TLT','IEF','GLD','DBC'),
 'D RP3 SPY TLT GLD':S('SPY','TLT','GLD'),'F SPY TLT':S('SPY','TLT'),'G SPY2 TLT2 GLD1':S(['SPY',2],['TLT',2],['GLD',1])};
for(const from of [20070101]){const ro={from},spy=Q.hold('SPY',ro),P=[[20070101,20091231],[20100101,20121231],[20130101,20161231]];
 console.log('=== from',from);console.log(line('hold SPY',spy),Q.byPeriod(spy,P).map(p=>p.sharpe).join(' / '));
 const b=go({slots:S(['SPY',.6],['IEF',.4]),mode:'fixed'},ro);console.log(line('60/40',b,spy),Q.byPeriod(b,P).map(p=>p.sharpe).join(' / '));
 for(const n in ST){for(const tv of [0,.10]){const r=go({slots:ST[n],mode:'invvol',volN:60,...(tv?{tv,cap:2}:{})},ro);console.log(line(n+(tv?' tv10':' 1x'),r,spy),Q.byPeriod(r,P).map(p=>p.sharpe).join(' / '));Q.logTrial('mix','budget '+n,{tv,from},Q.stats(r));}}}
// calendar years when the 10-year yield rose a lot inside dev: 1994, 1999, 2009, 2013; and 1980-81 with the only funds that existed (VFINX + VWESX long corporate bonds)
console.log('=== rising-yield years');
const Y=[[19800401,19811231],[19870101,19871231],[19940101,19941231],[19990101,19991231],[20090101,20091231],[20130101,20131231]];
const show=(n,r)=>console.log(n.padEnd(30),Q.byPeriod(r,Y).map(p=>p.n>60?`${p.from.toString().slice(0,4)}: ${p.cagr}%/yr dd ${p.maxdd}`:`${p.from.toString().slice(0,4)}: -`).join(' | '));
show('stocks (VFINX)',Q.hold('VFINX',{from:19800401}));
show('60/40 VFINX/VWESX',go({slots:S(['VFINX',.6],['VWESX',.4]),mode:'fixed'},{from:19800401}));
show('invvol VFINX+VWESX 1x',go({slots:S('VFINX','VWESX'),mode:'invvol',volN:60},{from:19800401}));
show('invvol VFINX+VWESX tv10 cap2',go({slots:S('VFINX','VWESX'),mode:'invvol',volN:60,tv:.10,cap:2},{from:19800401}));
show('AW5 slots invvol 1x',go({slots:S('SPY|VFINX','TLT|VUSTX','IEF|VFITX','GLD','DBC|PCRIX'),mode:'invvol',volN:60},{from:19870101}));
show('AW5 slots invvol tv10 cap2',go({slots:S('SPY|VFINX','TLT|VUSTX','IEF|VFITX','GLD','DBC|PCRIX'),mode:'invvol',volN:60,tv:.10,cap:2},{from:19870101}));
const cs=Q.cash(),C=Q.cal();let s=0,n=0;for(let t=0;t<C.length;t++)if(C[t]>=19800401&&C[t]<=19811231){s+=cs[t];n++;}console.log('T-bill rate 1980-04..1981-12 avg %/yr',(s/n*252*100).toFixed(1));
const full=go({slots:S('VFINX','VWESX'),mode:'invvol',volN:60,tv:.10,cap:2},{from:19800401});console.log(line('invvol VFINX+VWESX tv10 1980-2016',full,Q.hold('VFINX',{from:19800401})));console.log(line('hold VFINX 1980-2016',Q.hold('VFINX',{from:19800401})));
