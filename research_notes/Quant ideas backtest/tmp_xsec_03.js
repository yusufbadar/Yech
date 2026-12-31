const L=require('./tmp_xsec_lib.js'),Q=L.Q;
const syms=L.STOCKS,B=L.ew(syms);const F=19820101;
const P5=[[19820101,19861231],[19870101,19911231],[19920101,19961231],[19970101,20011231],[20020101,20061231],[20070101,20111231],[20120101,20161231]];
console.log('--- 5-year blocks, mom12-1 top 0.2');{const o=L.rep('mom12-1 top0.2',L.build({syms,scores:[{kind:'mom'}],frac:.2}),B,{from:F});console.log(L.perLine(o.r,o.b,P5).split(' | ').join('\n'));}
console.log('--- neighbours of L and skip (top 0.2): alpha%/yr (t) full | 2000-2016');
for(const Lk of [126,189,252,315,378]){let row=`L=${Lk}: `;for(const sk of [0,5,21,42]){const o=L.rep('x',L.build({syms,scores:[{kind:'mom',L:Lk,skip:sk}],frac:.2}),B,{from:F});const o2=L.rep('x',L.build({syms,scores:[{kind:'mom',L:Lk,skip:sk}],frac:.2}),B,{from:20000101});row+=`skip${sk} ${o.al.alphaYr}(${o.al.t})|${o2.al.alphaYr}(${o2.al.t})  `;Q.logTrial('xsec',`stocks mom L${Lk} skip${sk} top0.2`,{Lk,sk},o.st);}console.log(row);}
console.log('--- neighbours of N (mom12-1): alpha%/yr (t) full | 2000-2016, Sharpe vs EW');
for(const N of [3,5,8,10,15,20,25]){const o=L.rep('x',L.build({syms,scores:[{kind:'mom'}],N}),B,{from:F}),o2=L.rep('x',L.build({syms,scores:[{kind:'mom'}],N}),B,{from:20000101});console.log(`N=${N}: ${o.al.alphaYr}(${o.al.t}) Sh ${o.st.sharpe} vs ${o.sb.sharpe} | 2000+: ${o2.al.alphaYr}(${o2.al.t}) Sh ${o2.st.sharpe} vs ${o2.sb.sharpe} turn ${o.r.turnover.toFixed(1)}`);Q.logTrial('xsec',`stocks mom12-1 N${N}`,{N},o.st);}
console.log('--- bottom quintile (losers) and combos, top 0.2');
const combos=[['losers mom12-1',{scores:[{kind:'mom'}],frac:.2,bottom:true}],['mom+lowvol',{scores:[{kind:'mom'},{kind:'lowvol'}],frac:.2}],['mom+hi52',{scores:[{kind:'mom'},{kind:'hi52'}],frac:.2}],['mom+rev1m',{scores:[{kind:'mom'},{kind:'rev'}],frac:.2}],['mom12-1+mom6-1',{scores:[{kind:'mom'},{kind:'mom',L:126}],frac:.2}],['mom12-1 abs252',{scores:[{kind:'mom'}],frac:.2,abs:252}],['hi-vol (anti lowvol)',{scores:[{kind:'lowvol'}],frac:.2,bottom:true}]];
for(const [nm,p] of combos){const o=L.rep(nm,L.build({syms,...p}),B,{from:F});console.log(o.line);console.log('     ',L.perLine(o.r,o.b));Q.logTrial('xsec',`stocks ${nm}`,p,o.st);}
