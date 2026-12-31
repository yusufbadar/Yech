// the bond tailwind: how much of the mix came from bonds, and what is left if bonds had earned only T-bills (or half their excess)
const {Q,mix,strip,S,line}=require('./tmp_mix_lib.js');
const C=Q.cal(),T=C.length,idx=new Map();for(let t=0;t<T;t++)idx.set(C[t],t);
const y10=Q.aligned('^TNX').x,y30=Q.aligned('^TYX').x;const at=d=>{let t=0;while(C[t]<d)t++;return t;};
for(const d of [19800102,19810930,19870102,19940103,19941230,20000103,20070103,20161230])console.log('10y yield',d,y10[at(d)].toFixed(2),'30y',(y30[at(d)]||NaN).toFixed(2));
// mean excess return of bond funds
for(const [s,from] of [['VUSTX',19870101],['VFITX',19920101],['TLT',20030101],['IEF',20030101],['TLT',20070101],['IEF',20070101],['GLD',20050301],['DBC',20070101],['VFINX',19870101],['SPY',20070101]]){const h=Q.hold(s,{from});const st=Q.stats(h);let m=0;const cs=Q.cash();for(let i=0;i<h.r.length;i++)m+=h.r[i]-cs[idx.get(h.d[i])];console.log('hold',s.padEnd(6),from,Q.fmt(st),'mean excess',(m/h.r.length*252*100).toFixed(2)+'%/yr');}
// adjusted mix: take away a share k of each bond fund's own mean excess return (over the scored window)
const BOND=new Set(['TLT','IEF','VUSTX','VFITX']);
function adj(o,from,k){const W=mix(o),Ws=strip(W),r=Q.run(Ws,{from});const cs=Q.cash();const ex={};
 for(const s of Object.keys(Ws))if(BOND.has(s)){const a=Q.aligned(s);let m=0,n=0;for(let t=1;t<T;t++)if(C[t]>=from&&Ws[s][t-1]>0&&a.x[t-1]>0){m+=a.x[t]/a.x[t-1]-1-cs[t];n++;}ex[s]=n?m/n:0;}
 const out=Float64Array.from(r.r);for(let i=0;i<out.length;i++){const t=idx.get(r.d[i]);for(const s in ex)out[i]-=k*ex[s]*(Ws[s][t-1]||0);}
 return{r:out,d:r.d,turnover:r.turnover,exposure:r.exposure,ex};}
const L={'60/40 SPY/IEF':{slots:S(['SPY|VFINX',.6],['IEF|VFITX|VUSTX',.4]),mode:'fixed'},
 'AW5 invvol 1x':{slots:S('SPY|VFINX','TLT|VUSTX','IEF|VFITX','GLD','DBC|PCRIX'),mode:'invvol',volN:60},
 'AW5 invvol tv10 cap2':{slots:S('SPY|VFINX','TLT|VUSTX','IEF|VFITX','GLD','DBC|PCRIX'),mode:'invvol',volN:60,tv:.10,cap:2},
 'RP4 invvol 1x':{slots:S('SPY|VFINX','TLT|VUSTX','GLD','DBC|PCRIX'),mode:'invvol',volN:60},
 'AW5 fixed':{slots:S(['SPY|VFINX',.3],['TLT|VUSTX',.4],['IEF|VFITX',.15],['GLD',.075],['DBC|PCRIX',.075]),mode:'fixed'}};
for(const from of [19870101,20070101]){console.log('=== from',from);const stk=Q.hold(from<19930301?'VFINX':'SPY',{from});console.log(line('hold stocks',stk));
 for(const n in L)for(const k of [0,.5,1]){const r=adj(L[n],from,k);console.log(line(n+' bonds-'+k*100+'%',r,stk));}}
