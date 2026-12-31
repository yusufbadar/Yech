// event study of each calendar effect by sub-period (mean daily return in basis points on the event sessions vs all other sessions)
const L=require('./tmp_calendar_lib.js');const Q=L.Q;const {C,T,F}=L.dates();const fo=L.fomc();
const mk=f=>{const H=new Uint8Array(T+1);for(let u=0;u<=T;u++)H[u]=f(F[u],u)?1:0;return H;};
const isF=new Uint8Array(T+2);for(let u=0;u<=T;u++)if(fo.has(F[u].d))isF[u]=1;
const E={
 'TOM last+first3':mk(f=>f.tdr===0||f.tdm<=3),
 ' tdr=4':mk(f=>f.tdr===4),' tdr=3':mk(f=>f.tdr===3),' tdr=2':mk(f=>f.tdr===2),' tdr=1':mk(f=>f.tdr===1),' tdr=0 (last)':mk(f=>f.tdr===0),
 ' tdm=1':mk(f=>f.tdm===1),' tdm=2':mk(f=>f.tdm===2),' tdm=3':mk(f=>f.tdm===3),' tdm=4':mk(f=>f.tdm===4),' tdm=5':mk(f=>f.tdm===5),
 ' mid-month tdm 9-11':mk(f=>f.tdm>=9&&f.tdm<=11),
 'FOMC day':mk((f,u)=>isF[u]),' day before FOMC':mk((f,u)=>isF[u+1]),' day after FOMC':mk((f,u)=>u>0&&isF[u-1]),
 'pre-holiday':mk(f=>!!f.preHol),' post-holiday':mk(f=>!!f.postHol),' 2 days before holiday':mk((f,u)=>u<T&&!!F[u+1].preHol),
 'opex week':mk(f=>f.opexWeek),' opex Friday':mk(f=>!!f.opexDay),' week after opex':mk(f=>f.afterOpexWeek),' quarterly opex week':mk(f=>f.quadWeek),
 'Monday':mk(f=>f.dow===1),'Tuesday':mk(f=>f.dow===2),'Wednesday':mk(f=>f.dow===3),'Thursday':mk(f=>f.dow===4),'Friday':mk(f=>f.dow===5),
 'Nov-Apr':mk(f=>f.m>=11||f.m<=4),'January':mk(f=>f.m===1),'Santa (last5 Dec + first2 Jan)':mk(f=>(f.m===12&&f.tdr<=4)||(f.m===1&&f.tdm<=2)),
};
const PP=[[19800101,19931231],[19940101,19991231],[20000101,20071231],[20080101,20161231],[19800101,20161231]];
function table(sym,kind){console.log(`\n=== ${sym} ${kind}: bp/day on event days | other days | t of difference   (periods 80-93, 94-99, 00-07, 08-16, all)`);
 for(const k in E){let row=k.padEnd(32);for(const[a,b]of PP){const s=L.study(sym,E[k],a,b,kind);row+=(s.n1>5?`${String(s.m1).padStart(6)}|${String(s.m0).padStart(5)} t${String(s.t).padStart(5)} n${String(s.n1).padStart(4)}`:'        -              ').padEnd(30);}console.log(row);}}
table('VFINX','cc');table('SPY','cc');table('SPY','oo');
