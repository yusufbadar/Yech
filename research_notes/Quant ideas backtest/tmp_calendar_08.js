// sell in May (Halloween), pre-holiday, opex week, day of week: engine tests
const L=require('./tmp_calendar_lib.js');const Q=L.Q;const {C,T,F}=L.dates();
const PV=[[19800101,19931231],[19940101,19991231],[20000101,20071231],[20080101,20161231]];
console.log('--- Halloween: hold on sessions in months [start..end], cash otherwise');
const inM=(m,a,b)=>a<=b?(m>=a&&m<=b):(m>=a||m<=b);
for(const[a,b]of [[11,4],[10,4],[11,5],[10,5],[12,4],[11,3],[5,10]]){L.ev(`halloween SPY ${a}-${b}`,{SPY:L.sessW(L.mask(f=>inM(f.m,a,b)),T)},{from:19930201,periods:PV,params:{a,b}});}
for(const[a,b]of [[11,4],[10,4],[11,5],[5,10]]){L.ev(`halloween VFINX ${a}-${b}`,{VFINX:L.sessWc(L.mask(f=>inM(f.m,a,b)),T)},{from:19800201,periods:PV,params:{a,b}});}
for(const s of ['QQQ','IWM','MDY','EFA','EEM','XLY','XLI','XLB','XLP','XLV','XLU']){const d=Q.load(s);L.ev(`halloween ${s} 11-4`,{[s]:L.sessW(L.mask(f=>inM(f.m,11,4)),T)},{from:Math.max(19930201,d.d[0]),periods:PV,params:{a:11,b:4}});}
for(const s of ['NAESX','VGTSX','VEURX','VPACX']){const d=Q.load(s);L.ev(`halloween ${s} 11-4 cc`,{[s]:L.sessWc(L.mask(f=>inM(f.m,11,4)),T)},{from:Math.max(19800201,d.d[0]),periods:PV,params:{a:11,b:4}});}
console.log('--- Halloween switch: SPY Nov-Apr, bond May-Oct (compare with holding 50/50 and holding SPY)');
for(const b of ['IEF','TLT']){const H=L.mask(f=>inM(f.m,11,4)),w1=L.sessW(H,T),w2=new Float64Array(T);for(let t=0;t<T;t++)w2[t]=1-w1[t];L.ev(`halloween SPY/${b} switch`,{SPY:w1,[b]:w2},{from:20020801,bench:'SPY',periods:PV});
 const h=new Float64Array(T).fill(.5);const r=Q.run({SPY:h,[b]:h},{from:20020801});console.log('   50/50 SPY/'+b+' held (daily rebalance, no cost issue):',Q.fmt(Q.stats(r)));}
{const H=L.mask(f=>inM(f.m,11,4)),w1=L.sessWc(H,T),w2=new Float64Array(T);for(let t=0;t<T;t++)w2[t]=1-w1[t];L.ev(`halloween VFINX/VFITX switch cc`,{VFINX:w1,VFITX:w2},{from:19911101,bench:'VFINX',periods:PV});}
console.log('--- pre-holiday');
const preH=k=>L.mask((f,u)=>{for(let j=0;j<k;j++)if(F[Math.min(u+j,T+2)].preHol)return true;return false;});
for(const k of [1,2,3]){L.ev(`prehol SPY last${k}`,{SPY:L.sessW(preH(k),T)},{from:19930201,periods:PV,params:{k}});L.ev(`prehol VFINX last${k} cc`,{VFINX:L.sessWc(preH(k),T)},{from:19800201,periods:PV,params:{k}});}
L.ev(`prehol+posthol SPY`,{SPY:L.sessW(L.mask(f=>f.preHol||f.postHol),T)},{from:19930201,periods:PV});
console.log('--- opex week');
L.ev('opex week SPY',{SPY:L.sessW(L.mask(f=>f.opexWeek),T)},{from:19930201,periods:PV});L.ev('opex Mon-Thu SPY',{SPY:L.sessW(L.mask(f=>f.opexWeek&&!f.opexDay),T)},{from:19930201,periods:PV});
L.ev('opex week VFINX cc',{VFINX:L.sessWc(L.mask(f=>f.opexWeek),T)},{from:19800201,periods:PV});L.ev('skip week after opex SPY',{SPY:L.sessW(L.mask(f=>!f.afterOpexWeek),T)},{from:19930201,periods:PV});
L.ev('skip week after opex VFINX cc',{VFINX:L.sessWc(L.mask(f=>!f.afterOpexWeek),T)},{from:19800201,periods:PV});
L.ev('quarterly opex week SPY',{SPY:L.sessW(L.mask(f=>f.quadWeek),T)},{from:19930201,periods:PV});
console.log('--- day of week (hold that session only)');
for(let d=1;d<=5;d++)L.ev('dow SPY '+d,{SPY:L.sessW(L.mask(f=>f.dow===d),T)},{from:19930201,periods:PV,params:{d}});
