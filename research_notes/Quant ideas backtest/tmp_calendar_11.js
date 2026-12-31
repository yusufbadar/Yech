// (a) FOMC-cycle phase shifts / block lengths / other markets  (b) Halloween switch vs 60/40 on long history  (c) month-end stock/bond rebalancing
const L=require('./tmp_calendar_lib.js');const Q=L.Q;const {C,T,F}=L.dates();const fo=L.fomc();
const PF=[[19940101,19991231],[20000101,20071231],[20080101,20161231]];
// days since last scheduled statement day k (0 on the day); day before a meeting is k=-1 (overrides)
function cyc(test){const D=[];for(let u=0;u<T+3;u++)D.push(F[u].d);const H=new Uint8Array(T+3);let last=-1;for(let u=0;u<T+3;u++){if(fo.has(D[u]))last=u;let k=last<0?-99:u-last;const nd=u+1<T+3?D[u+1]:L.nextTD(D[u]);if(fo.has(nd))k=-1;H[u]=k>-99&&test(k)?1:0;}return H;}
const even=(s,len=5)=>k=>{const j=k+1-s;if(j<0)return s>0&&false;return Math.floor(j/len)%2===0&&j<len*8;};
console.log('(a) even-week rule shifted by s sessions (s=0 is the published phase: weeks start the day before the meeting)');
for(const s of [0,1,2,3,4,5,6,7,8,9]){// shift: block membership for j=k+1-s, wrapping negative j into the previous cycle's odd/even by parity
 const H=cyc(k=>{let j=k+1-s;if(j<0)j+=30;return Math.floor(j/5)%2===0;});L.ev('cycle even weeks shift '+s,{SPY:L.sessW(H,T)},{periods:PF,params:{s}});}
console.log('block length other than 5 (alternating on/off blocks from the day before the meeting)');
for(const len of [3,4,5,6,7])L.ev('cycle alternate blocks len '+len,{SPY:L.sessW(cyc(k=>Math.floor((k+1)/len)%2===0),T)},{periods:PF,params:{len}});
console.log('other markets, published phase');
const HE=cyc(k=>Math.floor((k+1)/5)%2===0);
for(const s of ['QQQ','IWM','DIA','MDY','EFA','EEM','XLF','TLT','GLD']){const d=Q.load(s);L.ev('cycle even weeks '+s,{[s]:L.sessW(HE,T)},{from:Math.max(19940101,d.d[0]),periods:PF});}
console.log('each even week alone (SPY)');
for(const w of [0,2,4,6])L.ev('cycle week '+w+' only',{SPY:L.sessW(cyc(k=>Math.floor((k+1)/5)===w),T)},{periods:PF,params:{w}});
for(const w of [1,3,5])L.ev('cycle week '+w+' only',{SPY:L.sessW(cyc(k=>Math.floor((k+1)/5)===w),T)},{periods:PF,params:{w}});
// is it something else in disguise? even-week rule excluding the FOMC window itself, and excluding turn-of-month sessions
L.ev('even weeks minus fomc window',{SPY:L.sessW(cyc(k=>Math.floor((k+1)/5)%2===0&&k>0),T)},{periods:PF});
{const H=cyc(k=>Math.floor((k+1)/5)%2===0);const H2=H.map((v,u)=>v&&!(F[u].tdr===0||F[u].tdm<=3)?1:0);L.ev('even weeks minus TOM sessions',{SPY:L.sessW(H2,T)},{periods:PF});}
console.log('\n(b) Halloween switch on long history (funds, close to close)');
const inM=(m,a,b)=>a<=b?(m>=a&&m<=b):(m>=a||m<=b);const P4=[[19800101,19931231],[19940101,19991231],[20000101,20071231],[20080101,20161231]];
for(const[b,from]of [['VFITX',19911101],['VUSTX',19860601]]){const w1=L.sessWc(L.mask(f=>inM(f.m,11,4)),T),w2=new Float64Array(T);for(let t=0;t<T;t++)w2[t]=1-w1[t];const o=L.ev(`switch VFINX/${b}`,{VFINX:w1,[b]:w2},{from,bench:'VFINX',periods:P4});
 for(const sh of [.6,.5]){const a=new Float64Array(T).fill(sh),c=new Float64Array(T).fill(1-sh);const r=Q.run({VFINX:a,[b]:c},{from});console.log(`   hold ${sh*100}/${100-sh*100} VFINX/${b}:`,Q.fmt(Q.stats(r)),'sub',Q.byPeriod(r,P4).map(p=>p.sharpe).join(' '),'| alpha of switch vs this mix',JSON.stringify(Q.alpha(o.r,r)));}
 // reverse switch as contrast
 L.ev(`REVERSE switch (${b} Nov-Apr, VFINX May-Oct)`,{VFINX:w2,[b]:w1},{from,bench:'VFINX',periods:P4});}
