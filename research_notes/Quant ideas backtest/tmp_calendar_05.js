// turn of the month: grid of (last a sessions, first b sessions) on SPY (next open, 1993+) and VFINX (close-to-close, 1980+)
const L=require('./tmp_calendar_lib.js');const Q=L.Q;const {C,T,F}=L.dates();
// check fomcMask equals earlier result
{const r=Q.run({SPY:L.sessW(L.fomcMask([-1,0]),T)},{from:19940101});console.log('check fomc F-1,0',Q.fmt(Q.stats(r)));}
const PV=[[19800101,19931231],[19940101,19991231],[20000101,20071231],[20080101,20161231]];
console.log('\nSPY Sharpe grid, rows a = last a sessions of the month held (0..5), cols b = first b sessions held (0..5). from 1993. cell: Sharpe / Sharpe 2008-16');
for(let a=0;a<=5;a++){let row='a='+a+' ';for(let b=0;b<=5;b++){if(a+b===0){row+='      -       ';continue;}const H=L.mask(f=>f.tdr<a||f.tdm<=b);const o=L.ev(`tom SPY a${a} b${b}`,{SPY:L.sessW(H,T)},{from:19930201,quiet:true,params:{a,b}});const p=Q.byPeriod(o.r,[[20080101,20161231]])[0];row+=`${o.s.sharpe.toFixed(2)}/${p.sharpe.toFixed(2)}`.padStart(13)+' ';}console.log(row);}
console.log('\nVFINX (close to close on the sessions named), from 1980. cell: Sharpe all / 80-93 / 94-07 / 08-16');
for(let a=0;a<=5;a++){let row='a='+a+' ';for(let b=0;b<=5;b++){if(a+b===0){row+='           -            ';continue;}const H=L.mask(f=>f.tdr<a||f.tdm<=b);const o=L.ev(`tom VFINX a${a} b${b}`,{VFINX:L.sessWc(H,T)},{from:19800201,quiet:true,params:{a,b}});const p=Q.byPeriod(o.r,[[19800101,19931231],[19940101,20071231],[20080101,20161231]]);row+=`${o.s.sharpe.toFixed(2)}/${p.map(z=>z.sharpe.toFixed(2)).join('/')}`.padStart(23)+' ';}console.log(row);}
console.log('\nclassic window (last 1 + first 3) across markets');
for(const s of ['SPY','QQQ','IWM','DIA','MDY','EFA','EEM','TLT','IEF']){const a=Q.load(s);L.ev('tom '+s+' a1 b3',{[s]:L.sessW(L.mask(f=>f.tdr<1||f.tdm<=3),T)},{from:Math.max(19930201,a.d[0]),periods:PV,params:{a:1,b:3}});}
for(const s of ['VFINX','NAESX','VGTSX','VEIEX','VUSTX']){const a=Q.load(s);L.ev('tom '+s+' a1 b3 (cc)',{[s]:L.sessWc(L.mask(f=>f.tdr<1||f.tdm<=3),T)},{from:Math.max(19800201,a.d[0]),periods:PV,params:{a:1,b:3}});}
