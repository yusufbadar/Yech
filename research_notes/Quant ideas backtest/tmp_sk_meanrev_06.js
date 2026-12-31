// 6a. Count the family's trials and where its picks sit among them.
const fs=require('fs');const rows=fs.readFileSync('trials.log','utf8').split('\n').filter(Boolean).map(l=>{try{return JSON.parse(l);}catch(e){return null;}}).filter(Boolean);
const fam={};for(const r of rows)fam[r.family]=(fam[r.family]||0)+1;console.log('trials by family',JSON.stringify(fam));
const m=rows.filter(r=>r.family==='meanrev');const sh=m.map(r=>r.sharpe).filter(v=>typeof v==='number'&&v===v).sort((a,b)=>a-b);const q=p=>sh[Math.floor(p*(sh.length-1))];
console.log('meanrev trials',m.length,'with Sharpe',sh.length,'min',q(0),'p25',q(.25),'median',q(.5),'p75',q(.75),'p90',q(.9),'p95',q(.95),'p99',q(.99),'max',q(1));
console.log('share >=0.8:',(sh.filter(v=>v>=.8).length/sh.length).toFixed(3),'>=0.7:',(sh.filter(v=>v>=.7).length/sh.length).toFixed(3),'<=0:',(sh.filter(v=>v<=0).length/sh.length).toFixed(3));
// kinds of trial names
const kinds={};for(const r of m){const k=r.name.replace(/[0-9.\-]+/g,'#').split(' ').slice(0,2).join(' ');kinds[k]=(kinds[k]||0)+1;}
console.log(Object.entries(kinds).sort((a,b)=>b[1]-a[1]).slice(0,40).map(([k,v])=>k+':'+v).join(' | '));
// trials on SPY/QQQ pairs or baskets
const pick=m.filter(r=>/final|cand|SPY\+QQQ|two|pair/i.test(r.name));console.log('named final/pair/two:',pick.length);for(const r of pick.slice(0,30))console.log(' ',r.name,r.sharpe,r.t,r.n);
const top=m.filter(r=>typeof r.sharpe==='number').sort((a,b)=>b.sharpe-a.sharpe).slice(0,15);console.log('top 15 by Sharpe:');for(const r of top)console.log(' ',r.name,r.sharpe,r.t,r.n);
// distinct n (sample lengths) to see how many trials are on the 17y window
const ns={};for(const r of m)ns[r.n]=(ns[r.n]||0)+1;console.log('sample lengths',Object.entries(ns).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([k,v])=>k+':'+v).join(' '));
// expected best Sharpe of N independent zero-edge rules over Y years
for(const [N,Y] of [[55,17],[200,17],[1828,17]]){const z=Math.sqrt(2*Math.log(N))-(Math.log(Math.log(N))+Math.log(4*Math.PI))/(2*Math.sqrt(2*Math.log(N)));console.log('N',N,'expected max z',z.toFixed(2),'-> Sharpe',(z/Math.sqrt(Y)).toFixed(2),'(over',Y,'years)');}
