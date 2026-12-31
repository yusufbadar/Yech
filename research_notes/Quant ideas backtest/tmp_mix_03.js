// long history with old funds standing in. Sub-periods. Stocks+bonds from 1987, gold 2005+, commodities 2002+.
const {Q,go,S,line}=require('./tmp_mix_lib.js');
const P=[[19870101,19991231],[20000101,20071231],[20080101,20161231],[19870101,20161231]];
const sub=(n,r)=>{console.log(n);for(const p of Q.byPeriod(r,P))console.log('   ',p.from,p.to,p.n>60?Q.fmt(p):'-');};
const ro={from:19870101};
const stk=Q.hold('VFINX',ro);sub('hold VFINX (S&P 500 fund)',stk);
const L={
 '60/40 stocks / mid bonds (VUSTX before 1992)':{slots:S(['SPY|VFINX',.6],['IEF|VFITX|VUSTX',.4]),mode:'fixed'},
 '60/40 stocks / long bonds':{slots:S(['SPY|VFINX',.6],['TLT|VUSTX',.4]),mode:'fixed'},
 'invvol stocks+long bonds 1x':{slots:S('SPY|VFINX','TLT|VUSTX'),mode:'invvol',volN:60},
 'invvol stocks+long bonds tv10 cap2':{slots:S('SPY|VFINX','TLT|VUSTX'),mode:'invvol',volN:60,tv:.10,cap:2},
 'AW5 slots invvol 1x (as they appear)':{slots:S('SPY|VFINX','TLT|VUSTX','IEF|VFITX','GLD','DBC|PCRIX'),mode:'invvol',volN:60},
 'AW5 slots invvol tv10 cap2':{slots:S('SPY|VFINX','TLT|VUSTX','IEF|VFITX','GLD','DBC|PCRIX'),mode:'invvol',volN:60,tv:.10,cap:2},
 'AW5 fixed 30/40/15/7.5/7.5 (renormalised)':{slots:S(['SPY|VFINX',.3],['TLT|VUSTX',.4],['IEF|VFITX',.15],['GLD',.075],['DBC|PCRIX',.075]),mode:'fixed'},
 'RP4 slots invvol 1x':{slots:S('SPY|VFINX','TLT|VUSTX','GLD','DBC|PCRIX'),mode:'invvol',volN:60},
 'RP4 slots invvol tv10 cap2':{slots:S('SPY|VFINX','TLT|VUSTX','GLD','DBC|PCRIX'),mode:'invvol',volN:60,tv:.10,cap:2},
};
for(const n in L){const r=go(L[n],ro);sub(n+' | '+JSON.stringify(Q.alpha(r,stk))+' to '+r.turnover.toFixed(2)+' ex '+r.exposure.toFixed(2),r);Q.logTrial('mix','long '+n,{from:19870101},Q.stats(r));}
