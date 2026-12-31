// bonds around the month end: TLT/IEF returns (oo and cc) and the 10-year yield change (^TNX, basis points) by position in the month
const L=require('./tmp_calendar_lib.js');const Q=L.Q;const {C,T,F}=L.dates();
const pos={'tdr=7':f=>f.tdr===7,'tdr=6':f=>f.tdr===6,'tdr=5':f=>f.tdr===5,'tdr=4':f=>f.tdr===4,'tdr=3':f=>f.tdr===3,'tdr=2':f=>f.tdr===2,'tdr=1':f=>f.tdr===1,'tdr=0':f=>f.tdr===0,'tdm=1':f=>f.tdm===1,'tdm=2':f=>f.tdm===2,'tdm=3':f=>f.tdm===3,'tdm=4':f=>f.tdm===4,'tdm=5':f=>f.tdm===5,'tdm=6':f=>f.tdm===6,'tdm=7':f=>f.tdm===7,'last5 (tdr<=4)':f=>f.tdr<=4,'last7':f=>f.tdr<=6,'first5':f=>f.tdm<=5,'first7':f=>f.tdm<=7,'mid (rest)':f=>f.tdr>6&&f.tdm>7};
const tn=Q.aligned('^TNX');
function yst(H,a,b){let s1=0,q1=0,n1=0;for(let u=1;u<T;u++){if(C[u]<a||C[u]>b||!H[u]||!tn.ok[u]||!tn.ok[u-1])continue;const r=(tn.x[u]-tn.x[u-1])*100;if(Math.abs(r)>100)continue;s1+=r;q1+=r*r;n1++;}const m=s1/n1;return`${m.toFixed(2).padStart(6)} t${(m/Math.sqrt((q1/n1-m*m)/n1)).toFixed(1).padStart(5)}`;}
console.log('10y yield change in bp per day (negative = bonds up):  1980-93 | 1994-2001 | 2002-2007 | 2008-2016      then TLT cc bp/day (t vs zero) 2002-07 | 2008-16, TLT oo 2002-16, IEF cc 2002-16');
for(const k in pos){const H=L.mask(pos[k]);let row=k.padEnd(16);for(const[a,b]of [[19800101,19931231],[19940101,20011231],[20020101,20071231],[20080101,20161231]])row+=yst(H,a,b)+' | ';
 for(const[a,b]of [[20020801,20071231],[20080101,20161231]]){const s=L.study('TLT',H,a,b,'cc');row+=`${String(s.m1).padStart(6)} t${String(s.t1).padStart(5)} | `;}
 {const s=L.study('TLT',H,20020801,20161231,'oo');row+=`${String(s.m1).padStart(6)} t${String(s.t1).padStart(5)} | `;}
 {const s=L.study('IEF',H,20020801,20161231,'cc');row+=`${String(s.m1).padStart(6)} t${String(s.t1).padStart(5)}`;}
 console.log(row);}
