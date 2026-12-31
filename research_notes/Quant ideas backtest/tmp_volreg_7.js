const L=require('./tmp_volreg_lib.js');const {Q,C,T,A}=L;
const ratio=(a,b)=>{const x=A(a).x,y=A(b).x,r=new Float64Array(T);for(let t=0;t<T;t++)r[t]=x[t]/y[t];return r;};
const vix=A('^VIX').x,v3=A('^VIX3M').x;
const rH=ratio('HYG','IEF'),mH=Q.sma(rH,200),rF=ratio('VWEHX','VFITX'),mF=Q.sma(rF,200),rv20=L.rv(A('SPY').x,20);
const S={crF:L.bin(t=>rF[t]>mF[t]),cr:L.bin(t=>rH[t]>mH[t]),ts:L.bin(t=>vix[t]<v3[t]),vrp:L.bin(t=>rv20[t]<vix[t]+5)};
const h=Q.hold('SPY',{from:19940101});const yr=(res)=>{const m={};for(let i=0;i<res.r.length;i++){const y=Math.floor(res.d[i]/10000);m[y]=(m[y]||1)*(1+res.r[i]);}return m;};
const hy=yr(h);const R={};for(const k in S)R[k]=yr(Q.run({SPY:S[k]},{from:k==='crF'||k==='vrp'?19940101:k==='cr'?20080201:20070101}));
console.log('year  hold   crF    cr     ts     vrp');
for(let y=1994;y<=2016;y++)console.log(y,((hy[y]-1)*100).toFixed(1).padStart(6),...['crF','cr','ts','vrp'].map(k=>R[k][y]?((R[k][y]-1)*100).toFixed(1).padStart(6):'     -'));
// agreement of cr and crF on overlap, switches
let ag=0,n=0,sw={};for(const k in S){sw[k]=0;}for(let t=1;t<T;t++){if(C[t]>=20080201){n++;if(S.cr[t]===S.crF[t])ag++;}for(const k in S)if(S[k][t]!==S[k][t-1])sw[k]++;}
console.log('agreement cr vs crF since 2008-02:',(ag/n).toFixed(3),'switches total',JSON.stringify(sw));
// vrp: list the out-of-market episodes
let ep=[],st=-1;for(let t=0;t<T;t++){if(C[t]<19940101)continue;if(S.vrp[t]===0&&st<0)st=t;if((S.vrp[t]===1||t===T-1)&&st>=0){ep.push([C[st],C[t],t-st,((A('SPY').x[t+1<T?t+1:t]/A('SPY').x[st+1]-1)*100).toFixed(1)]);st=-1;}}
console.log('vrp out episodes',ep.length);const byY={};for(const e of ep){const y=Math.floor(e[0]/10000);byY[y]=(byY[y]||0)+e[2];}console.log(JSON.stringify(byY));
console.log(ep.filter(e=>e[2]>=5).map(e=>e.join(' ')).join('\n'));
