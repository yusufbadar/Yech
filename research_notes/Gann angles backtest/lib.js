const fs=require('fs'),U=require('./universe.js');
const DD=process.env.DATA||'/private/tmp/claude-501/s/452237144582/scratchpad/data';
const cost={etf:.0002,stock:.0002,index:.0002,future:.0002,forex:.0001,crypto:.001};
function load(tf,s){const f=`${DD}/${tf}_${s.replace(/[^\w-]/g,'_')}.json`;if(!fs.existsSync(f))return null;const j=JSON.parse(fs.readFileSync(f));let b=j.b;
 // drop bad prints: a bar whose close jumps >60% and fully reverts next bar; clamp wicks beyond 8x the 20-bar median range
 b=b.filter((x,i)=>i===0||x[0]>b[i-1][0]);
 const out=[];for(let i=0;i<b.length;i++){const p=out[out.length-1],n=b[i+1];if(p&&n){const u=b[i][4]/p[4],v=n[4]/b[i][4];if((u>1.6||u<.625)&&Math.abs(Math.log(u*v))<.15)continue;}out.push(b[i].slice());}
 const T=out.length,d={c:j.c,s:j.s,tf,tz:j.tz,gmt:j.gmt,n:T,t:new Float64Array(T),o:new Float64Array(T),h:new Float64Array(T),l:new Float64Array(T),x:new Float64Array(T),cost:cost[j.c]};
 for(let i=0;i<T;i++){d.t[i]=out[i][0];d.o[i]=out[i][1];d.h[i]=out[i][2];d.l[i]=out[i][3];d.x[i]=out[i][4];}
 return d;}
function agg(d,key,tf){const o=[];let k=null;for(let i=0;i<d.n;i++){const q=key(d.t[i],i);if(q!==k){k=q;o.push([d.t[i],d.o[i],d.h[i],d.l[i],d.x[i]]);}else{const z=o[o.length-1];z[2]=Math.max(z[2],d.h[i]);z[3]=Math.min(z[3],d.l[i]);z[4]=d.x[i];}}
 const T=o.length,r={...d,tf,n:T};['t','o','h','l','x'].forEach((f,m)=>{r[f]=Float64Array.from(o,z=>z[m]);});return r;}
const weekly=d=>agg(d,t=>Math.floor((t+(d.gmt||0)+3*86400)/604800),'1w');
const h4=d=>{let k=0,day=null,c=0;return agg(d,(t)=>{const q=Math.floor((t+(d.gmt||0))/86400);if(d.c==='crypto'||d.c==='forex'||d.c==='future')return Math.floor((t+(d.gmt||0))/14400);if(q!==day){day=q;c=0;k++;}else if(++c%4===0)k++;return k;},'4h');};
function atr(d,n){const r=new Float64Array(d.n).fill(NaN);let s=0;for(let i=0;i<d.n;i++){const tr=i?Math.max(d.h[i],d.x[i-1])-Math.min(d.l[i],d.x[i-1]):d.h[i]-d.l[i];if(i<n){s+=tr;if(i===n-1)r[i]=s/n;}else r[i]=(r[i-1]*(n-1)+tr)/n;}return r;}
function sma(x,n){const r=new Float64Array(x.length).fill(NaN);let s=0;for(let i=0;i<x.length;i++){s+=x[i];if(i>=n)s-=x[i-n];if(i>=n-1)r[i]=s/n;}return r;}
const all=[];for(const c in U)for(const s of U[c])all.push([c,s]);
module.exports={load,weekly,h4,atr,sma,all,U};
