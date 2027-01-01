// node quality.js : COUNTS ONLY (no returns). Per group and year: share of days whose raw bar looks like a placeholder.
// Used once to fix the "open unreliable" rule in PLAN.md before any return was computed.
const fs=require('fs'),path=require('path');
const U=require('../Quant ideas backtest/universe.js');
const DD=process.env.YQ_DATA||path.join(__dirname,'data');
function rawBars(s){const f=`${DD}/${s.replace(/[^\w-]/g,'_')}.json`;if(!fs.existsSync(f))return null;return JSON.parse(fs.readFileSync(f)).b.filter(z=>z[0]<=20161231);}
// per symbol-year counts: n, oc (open=close), opc (open=prev close), hl (high=low), v0 (zero volume), oh (open=high), ol (open=low)
function symYear(s){const b=rawBars(s);if(!b)return null;const Y={};for(let i=1;i<b.length;i++){const y=Math.floor(b[i][0]/10000),z=b[i],p=b[i-1];const q=Y[y]||(Y[y]={n:0,oc:0,opc:0,hl:0,v0:0,oh:0,ol:0});
  q.n++;if(z[1]===z[4])q.oc++;if(Math.abs(z[1]-p[4])<1e-9)q.opc++;if(z[2]===z[3])q.hl++;if(!(z[6]>0))q.v0++;if(z[1]===z[2])q.oh++;if(z[1]===z[3])q.ol++;}return Y;}
module.exports={symYear,rawBars};
if(require.main===module){
 for(const g of ['stock','etf']){console.log('\n== '+g+': median symbol share per year (%), and worst symbol');console.log('year  nSym  open=close  open=prevClose  high=low  vol=0  open=high  open=low | max open=close  max open=prevClose');
  const all={};for(const s of U[g]){const Y=symYear(s);if(!Y)continue;for(const y in Y){if(Y[y].n<60)continue;(all[y]||(all[y]=[])).push({s,...Y[y]});}}
  const med=a=>{a=a.slice().sort((x,y)=>x-y);return a[Math.floor(a.length/2)];};
  for(const y of Object.keys(all).sort()){if(y<1990)continue;const A=all[y],f=k=>(100*med(A.map(q=>q[k]/q.n))).toFixed(0).padStart(4);
   const mx=k=>{let b=A[0];for(const q of A)if(q[k]/q.n>b[k]/b.n)b=q;return `${(100*b[k]/b.n).toFixed(0)}% ${b.s}`;};
   console.log(y,String(A.length).padStart(4),f('oc').padStart(9),f('opc').padStart(13),f('hl').padStart(11),f('v0').padStart(7),f('oh').padStart(9),f('ol').padStart(9),' | ',mx('oc').padEnd(14),mx('opc'));}}
}
