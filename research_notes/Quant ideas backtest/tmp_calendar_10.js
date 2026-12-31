// composites through the engine
const L=require('./tmp_calendar_lib.js');const Q=L.Q;const {C,T,F}=L.dates();const fo=L.fomc();
const PF=[[19940101,19991231],[20000101,20071231],[20080101,20161231]];
const FM=L.fomcMask([-1,0]);const inM=(m,a,b)=>a<=b?(m>=a&&m<=b):(m>=a||m<=b);
const HAL=L.mask(f=>inM(f.m,11,4));
const or=(A,B)=>A.map((v,i)=>v||B[i]?1:0);
// CMVJ even weeks: offsets since last statement day
const offs=[];for(const[b0,b1]of [[-1,3],[9,13],[19,23],[29,33]])for(let k=b0;k<=b1;k++)offs.push(k);
// build even-week mask but never let a later block run into the next meeting's own count: use days since last meeting, plus day -1
function cmvj(blocks){const D=[];for(let u=0;u<T+3;u++)D.push(F[u].d);const H=new Uint8Array(T+3);let last=-1;for(let u=0;u<T+3;u++){if(fo.has(D[u]))last=u;const k=last<0?-99:u-last;let on=false;for(const[b0,b1]of blocks)if(k>=Math.max(b0,0)&&k<=b1)on=true;const nd=u+1<T+3?D[u+1]:L.nextTD(D[u]);if(fo.has(nd))on=blocks[0][0]<0;H[u]=on?1:0;}return H;}
console.log('SPY from 1994, next-open execution');
L.ev('A fomc F-1,0',{SPY:L.sessW(FM,T)},{periods:PF});
L.ev('B cmvj even weeks',{SPY:L.sessW(cmvj([[-1,3],[9,13],[19,23],[29,33]]),T)},{periods:PF});
L.ev('B2 cmvj weeks 0 and 4',{SPY:L.sessW(cmvj([[-1,3],[19,23]]),T)},{periods:PF});
L.ev('B3 cmvj odd weeks (contrast)',{SPY:L.sessW(cmvj([[4,8],[14,18],[24,28],[34,60]]),T)},{periods:PF});
L.ev('C halloween OR fomc',{SPY:L.sessW(or(HAL,FM),T)},{periods:PF});
L.ev('C0 halloween alone',{SPY:L.sessW(HAL,T)},{periods:PF});
{const w=new Float64Array(T);const f=L.sessW(FM,T);for(let t=0;t<T;t++)w[t]=1+f[t];L.ev('D SPY 1x always, 2x in fomc window',{SPY:w},{periods:PF});}
{const w=new Float64Array(T);const f=L.sessW(FM,T);for(let t=0;t<T;t++)w[t]=1+.5*f[t];L.ev('D2 SPY 1x, 1.5x in fomc window',{SPY:w},{periods:PF});}
{const w=new Float64Array(T);const f=L.sessW(FM,T);const h=L.sessW(HAL,T);for(let t=0;t<T;t++)w[t]=h[t]+f[t];L.ev('E halloween 1x + fomc adds 1x',{SPY:w},{periods:PF});}
{const w=new Float64Array(T);const f=L.sessW(FM,T);for(let t=0;t<T;t++)w[t]=2*f[t];L.ev('A2 fomc at 2x',{SPY:w},{periods:PF});}
// with bonds in the off season (from 2002-08, ETF)
console.log('\nfrom 2002-08 (IEF exists)');
const PB=[[20020801,20071231],[20080101,20161231]];
{const s=L.sessW(or(HAL,FM),T),b=new Float64Array(T);for(let t=0;t<T;t++)b[t]=1-s[t];L.ev('F halloween OR fomc, else IEF',{SPY:s,IEF:b},{from:20020801,bench:'SPY',periods:PB});
 const s0=L.sessW(HAL,T),b0=new Float64Array(T);for(let t=0;t<T;t++)b0[t]=1-s0[t];L.ev('F0 halloween, else IEF',{SPY:s0,IEF:b0},{from:20020801,bench:'SPY',periods:PB});
 const s1=L.sessW(FM,T),b1=new Float64Array(T);for(let t=0;t<T;t++)b1[t]=1-s1[t];L.ev('G fomc window SPY, else IEF',{SPY:s1,IEF:b1},{from:20020801,bench:'SPY',periods:PB});
 const hI=Q.hold('IEF',{from:20020801});console.log('   hold IEF',Q.fmt(Q.stats(hI)));const mix=new Float64Array(T).fill(.6),mb=new Float64Array(T).fill(.4);console.log('   60/40 SPY/IEF',Q.fmt(Q.stats(Q.run({SPY:mix,IEF:mb},{from:20020801}))));}
// seasonality of bonds themselves
console.log('\nbond ETF by half-year (hold only in May-Oct vs only Nov-Apr)');
for(const s of ['IEF','TLT']){L.ev(s+' May-Oct only',{[s]:L.sessW(L.mask(f=>inM(f.m,5,10)),T)},{from:20020801,periods:PB});L.ev(s+' Nov-Apr only',{[s]:L.sessW(L.mask(f=>inM(f.m,11,4)),T)},{from:20020801,periods:PB});}
for(const s of ['VUSTX','VFITX']){const d=Q.load(s);const P4=[[19800101,19931231],[19940101,20011231],[20020101,20071231],[20080101,20161231]];L.ev(s+' May-Oct only cc',{[s]:L.sessWc(L.mask(f=>inM(f.m,5,10)),T)},{from:Math.max(d.d[0],19860601),periods:P4});L.ev(s+' Nov-Apr only cc',{[s]:L.sessWc(L.mask(f=>inM(f.m,11,4)),T)},{from:Math.max(d.d[0],19860601),periods:P4});}
