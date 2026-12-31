// neighbours of the season months in the composite, and a placebo for the FOMC-cycle rule (random anchor dates)
const L=require('./tmp_calendar_lib.js');const Q=L.Q;const {C,T,F}=L.dates();const M=require('./fam/calendar.js');
const PF=[[19940101,19991231],[20000101,20071231],[20080101,20161231]];const inM=(m,a,b)=>a<=b?(m>=a&&m<=b):(m>=a||m<=b);
const FM=M.fomcWindow();
console.log('composite with other season months (SPY, from 1994)');
for(const[a,b]of [[11,4],[10,4],[11,5],[10,5],[12,4],[11,3],[12,5],[10,3],[5,10]]){const H=new Uint8Array(T+1);for(let u=0;u<=T;u++)H[u]=inM(F[u].m,a,b)||FM[u]?1:0;L.ev(`season ${a}-${b} or fomc`,{SPY:M.toW(H)},{periods:PF,params:{a,b}});}
// cycle placebo: 8 random Tue/Wed "meeting days" a year at least 20 sessions apart, same even-week rule
let seed=4242;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const real=Q.stats(Q.run({SPY:M.toW(M.evenWeeks())},{from:19940101})).sharpe;const hold=Q.hold('SPY',{from:19940101});
const N=500,sh=[];let ge=0;for(let i=0;i<N;i++){const isF=new Uint8Array(T+3);let u=0;while(C[u]<19931101)u++;u+=Math.floor(rnd()*30);while(u<T){while(u<T&&!(F[u].dow===2||F[u].dow===3))u++;if(u<T)isF[u]=1;u+=26+Math.floor(rnd()*12);}
 const H=new Uint8Array(T+1);let last=-1;for(let v=0;v<=T;v++){if(isF[v])last=v;if(last<0)continue;let k=v-last;if(isF[v+1])k=-1;H[v]=Math.floor((k+1)/5)%2===0?1:0;}
 const s=Q.stats(Q.run({SPY:M.toW(H)},{from:19940101})).sharpe;sh.push(s);if(s>=real)ge++;}
sh.sort((a,b)=>a-b);console.log(`cycle placebo (random anchor days, same on/off pattern): real Sharpe ${real}; placebo median ${sh[N/2]}, 5th ${sh[Math.floor(N*.05)]}, 95th ${sh[Math.floor(N*.95)]}, max ${sh[N-1]}; placebo >= real ${(ge/N*100).toFixed(1)}%`);
Q.logTrial('calendar','cycle placebo x500',{},{sharpe:sh[N/2]});
// same placebo for the two-session window through the engine (Sharpe)
{const realS=Q.stats(Q.run({SPY:M.toW(FM)},{from:19940101})).sharpe;let g=0;const ss=[];for(let i=0;i<N;i++){const H=new Uint8Array(T+1);let u=0;while(C[u]<19931101)u++;u+=Math.floor(rnd()*30);while(u<T){while(u<T&&!(F[u].dow===2||F[u].dow===3))u++;if(u<T){H[u]=1;H[u-1]=1;}u+=26+Math.floor(rnd()*12);}const s=Q.stats(Q.run({SPY:M.toW(H)},{from:19940101})).sharpe;ss.push(s);if(s>=realS)g++;}ss.sort((a,b)=>a-b);console.log(`window placebo through the engine: real Sharpe ${realS}; placebo median ${ss[N/2]}, 95th ${ss[Math.floor(N*.95)]}, max ${ss[N-1]}; placebo >= real ${(g/N*100).toFixed(1)}%`);Q.logTrial('calendar','fomc window placebo x500',{},{sharpe:ss[N/2]});}
