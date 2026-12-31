const L=require('./tmp_xsec_lib.js'),Q=L.Q;
const syms=L.SPDR,B=L.ew(syms);
console.log('SECTORS 9 SPDR, 2000-2016, tranche 21');
const hb=Q.stats(Q.hold('SPY',{from:20000101}));console.log('SPY hold',Q.fmt(hb));
const kinds=[['mom12-1',[{kind:'mom',L:252,skip:21}]],['mom12-0',[{kind:'mom',L:252,skip:0}]],['mom6-0',[{kind:'mom',L:126,skip:0}]],['mom6-1',[{kind:'mom',L:126,skip:21}]],['mom3-0',[{kind:'mom',L:63,skip:0}]],['rev1m',[{kind:'rev',L:21}]],['rev1w',[{kind:'rev',L:5}]],['lowvol252',[{kind:'lowvol',L:252}]],['lowvol63',[{kind:'lowvol',L:63}]],['hi52',[{kind:'hi52',L:252}]]];
for(const [nm,sc] of kinds)for(const N of [1,2,3,4]){const p={syms,scores:sc,N};const o=L.rep(`${nm} top${N}`,L.build(p),B);console.log(o.line);Q.logTrial('xsec',`sect9 ${nm} top${N} tranche`,{N,sc},o.st);}
