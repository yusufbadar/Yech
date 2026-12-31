// Halloween: all 12 six-month windows (placebo by phase), decades, and the composite placebo
const L=require('./tmp_calendar_lib.js');const Q=L.Q;const {C,T,F}=L.dates();const fo=L.fomc();
const inM=(m,a,b)=>a<=b?(m>=a&&m<=b):(m>=a||m<=b);
console.log('six-month window starting in month s: VFINX 1980+ (cc) Sharpe/CAGR | SPY 1993+ Sharpe/CAGR | IEF 2002+ | VFITX 1991+ (cc)');
for(let s=1;s<=12;s++){const e=((s+5-1)%12)+1;const H=L.mask(f=>inM(f.m,s,e));
 const a=L.ev(`6m window VFINX ${s}`,{VFINX:L.sessWc(H,T)},{from:19800201,quiet:true,params:{s}}),b=L.ev(`6m window SPY ${s}`,{SPY:L.sessW(H,T)},{from:19930201,quiet:true,params:{s}}),c=L.ev(`6m window IEF ${s}`,{IEF:L.sessW(H,T)},{from:20020801,quiet:true,params:{s}}),d=L.ev(`6m window VFITX ${s}`,{VFITX:L.sessWc(H,T)},{from:19911101,quiet:true,params:{s}});
 console.log(`months ${String(s).padStart(2)}-${String(e).padStart(2)}: ${a.s.sharpe.toFixed(2)} ${a.s.cagr.toFixed(1)}% | ${b.s.sharpe.toFixed(2)} ${b.s.cagr.toFixed(1)}% | ${c.s.sharpe.toFixed(2)} ${c.s.cagr.toFixed(1)}% | ${d.s.sharpe.toFixed(2)} ${d.s.cagr.toFixed(1)}%`);}
// per-year: Nov-Apr vs May-Oct total return of VFINX, count of years winter beat summer by sub-period
{const a=Q.aligned('VFINX');const res=[];for(let y=1980;y<=2015;y++){let w=1,s=1;for(let u=1;u<T;u++){const f=F[u];const r=a.x[u]/a.x[u-1];if((f.y===y&&f.m>=11)||(f.y===y+1&&f.m<=4))w*=r;if(f.y===y+1&&f.m>=5&&f.m<=10)s*=r;}res.push({y,w:w-1,s:s-1});}
 for(const[p,q]of [[1980,1992],[1993,1999],[2000,2007],[2008,2015],[1980,2015]]){const x=res.filter(z=>z.y>=p&&z.y<=q);const mw=x.reduce((s,z)=>s+z.w,0)/x.length,ms=x.reduce((s,z)=>s+z.s,0)/x.length;console.log(`winters starting ${p}-${q}: mean Nov-Apr ${(mw*100).toFixed(1)}% vs following May-Oct ${(ms*100).toFixed(1)}%; winter beat summer in ${x.filter(z=>z.w>z.s).length} of ${x.length}`);}}
// composite C = SPY when Nov-Apr or FOMC window; placebo: random 6-month phase + 8 random Tue/Wed two-session windows per year
const FM=L.fomcMask([-1,0]),HAL=L.mask(f=>inM(f.m,11,4));const real=Q.stats(Q.run({SPY:L.sessW(HAL.map((v,i)=>v||FM[i]?1:0),T)},{from:19940101}));
let seed=777;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const tw=[];for(let u=0;u<T;u++)if(F[u].dow===2||F[u].dow===3)tw.push(u);const byY={};for(const u of tw){(byY[F[u].y]=byY[F[u].y]||[]).push(u);}
let ge=0,geA=0;const N=400,sh=[];const hold=Q.hold('SPY',{from:19940101});const realA=Q.alpha(Q.run({SPY:L.sessW(HAL.map((v,i)=>v||FM[i]?1:0),T)},{from:19940101}),hold);
for(let i=0;i<N;i++){const s=1+Math.floor(rnd()*12),e=((s+5-1)%12)+1;const H=new Uint8Array(T+3);for(let u=0;u<T+3;u++)H[u]=inM(F[u].m,s,e)?1:0;for(const y in byY){const arr=byY[y];for(let k=0;k<8;k++){const u=arr[Math.floor(rnd()*arr.length)];H[u]=1;if(u>0)H[u-1]=1;}}
 const r=Q.run({SPY:L.sessW(H,T)},{from:19940101});const st=Q.stats(r);sh.push(st.sharpe);if(st.sharpe>=real.sharpe)ge++;if(Q.alpha(r,hold).t>=realA.t)geA++;}
sh.sort((a,b)=>a-b);console.log(`composite (Nov-Apr or FOMC window) real Sharpe ${real.sharpe}, alpha t ${realA.t}; placebo Sharpe median ${sh[N/2]}, 95th ${sh[Math.floor(N*.95)]}; placebo >= real Sharpe: ${(ge/N*100).toFixed(1)}%, >= real alpha t: ${(geA/N*100).toFixed(1)}%`);
Q.logTrial('calendar','composite placebo x400',{},{sharpe:sh[N/2]});
