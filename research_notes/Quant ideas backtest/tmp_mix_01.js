// baselines on the ETF era: hold SPY, 60/40, classic fixed mixes. 2007-2016 (DBC needs warm-up) and 2005-2016 (no DBC)
const {Q,go,S,line}=require('./tmp_mix_lib.js');
for(const from of [20070101,20050301]){console.log('=== from',from);const ro={from};const spy=Q.hold('SPY',ro);
 console.log(line('hold SPY',spy));
 const L=[['60/40 SPY/IEF',S(['SPY',.6],['IEF',.4])],['60/40 SPY/TLT',S(['SPY',.6],['TLT',.4])],
  ['AllWeather 30/40/15/7.5/7.5',S(['SPY',.3],['TLT',.4],['IEF',.15],['GLD',.075],['DBC',.075])],
  ['Permanent 25x4 (cash 25)',S(['SPY',.25],['TLT',.25],['GLD',.25])],
  ['Equal SPY/TLT/GLD/DBC',S('SPY','TLT','GLD','DBC')],['Equal SPY/TLT/GLD',S('SPY','TLT','GLD')],['Equal SPY/IEF/GLD',S('SPY','IEF','GLD')]];
 for(const [n,sl] of L){ if(from<20070101&&n.includes('DBC'))continue; if(from<20070101&&n.startsWith('AllW'))continue;
  const lev=n.startsWith('Perm')?.75:1;const r=go({slots:sl,mode:'fixed',lev},ro);console.log(line(n,r,spy));Q.logTrial('mix',n,{from,mode:'fixed',lev},Q.stats(r));}
}
