// node families.js [all|x20]   group the survivors of the real run into families (rules fixed in PLAN.md section 6)
// reads out/surv_<tag>_0.big.json, writes out/families_<tag>.json and prints the table.
'use strict';
const fs=require('fs'),path=require('path'),L=require('./lib2.js'),D=require('./detail.js');
const{T,HZ}=L,tag=process.argv[2]||'all',EX=tag==='all'?0:+tag.slice(1),OUT=process.env.M_OUT||path.join(__dirname,'out'),CAP=+(process.env.M_CAP||5000);
const t0=L.idx(19940103),tA=L.idx(20070101),periods=[[t0,tA],[tA,T]];
const S=JSON.parse(fs.readFileSync(path.join(OUT,`surv_${tag}_0.big.json`))),B=L.build({from:t0});
if(S.CN.join('|')!==B.CN.join('|'))throw new Error('survivor file was made with other conditions');
const CN=B.CN,excl=L.bigDays(EX,t0,T),R=L.returns(B,periods,excl,false),E=L.engine(R,periods,excl),Ld=T-t0;
// known-family tags
const WASH=new Set(['mkt washout','mkt spy_ibs LOW','mkt spy_r1 LOW','mkt spy_r5 LOW','mkt sect_above10 LOW','mkt vix1 HIGH','mkt vixstretch HIGH']);
const LAG=new Set(['own vs-market 20d LOW','own d50 LOW','own vs-sector 20d LOW','own xs r20 LOW','own r20 LOW']);
const POP=new Set(['own r1 HIGH','own r3 HIGH','own ibs HIGH','own intraday HIGH','own gap HIGH','own rsi2 HIGH','own streak HIGH','own volburst HIGH','own range HIGH','own close-position vs group HIGH']);
const rows=S.rows.map(r=>{const ks=[r[0],r[1],r[2]].filter(z=>z>=0),nm=ks.map(k=>CN[k]),buy=r[6]>0;
 const known=buy?(nm.some(n=>WASH.has(n))?1:0):(nm.some(n=>LAG.has(n))&&nm.some(n=>POP.has(n))?2:0);
 return{ks,nm,h:r[3],nA:r[4],bpA:r[5]*1e4,tA:r[6],nB:r[7],bpB:r[8]*1e4,tB:r[9],buy,known,str:Math.min(Math.abs(r[6]),Math.abs(r[9]))};});
rows.sort((a,b)=>b.str-a.str||a.ks.length-b.ks.length||a.nm.join().localeCompare(b.nm.join())||a.h-b.h);
const top=rows.slice(0,CAP),rest=rows.slice(CAP);
// daily series of each clustered survivor, centred and scaled so that a dot product is a correlation
const vec=[];for(const r of top){const b=HZ.indexOf(r.h),ev=L.ruleEvents(B,r.ks,t0,T);E.reset();for(let i=0;i<B.N;i++)if(ev[i].length)E.addStock(i,ev[i],0,ev[i].length,r.h);const s=E.series(b).v,v=new Float32Array(Ld);
 let m=0;for(let t=0;t<Ld;t++)m+=s[t];m/=Ld;let q=0;for(let t=0;t<Ld;t++){const z=s[t]-m;v[t]=z;q+=z*z;}q=Math.sqrt(q)||1;for(let t=0;t<Ld;t++)v[t]/=q;vec.push(v);}
const fam=new Int32Array(top.length).fill(-1),F=[];
for(let a=0;a<top.length;a++){if(fam[a]>=0)continue;const id=F.length,mem=[a];fam[a]=id;const va=vec[a];
 for(let b=a+1;b<top.length;b++){if(fam[b]>=0||top[b].buy!==top[a].buy)continue;const vb=vec[b];let d=0;for(let t=0;t<Ld;t++)d+=va[t]*vb[t];if(d>=.5){fam[b]=id;mem.push(b);}}
 const ld=top[a],k1=mem.filter(z=>top[z].known===1).length,k2=mem.filter(z=>top[z].known===2).length,tg=k1+k2;
 const known=ld.known||tg>mem.length/2?(k1>=k2?1:2):0,cc={},hh={};for(const z of mem){for(const n of top[z].nm)cc[n]=(cc[n]||0)+1;hh[top[z].h]=(hh[top[z].h]||0)+1;}
 F.push({id,leader:{names:ld.nm,hold:ld.h,nA:ld.nA,bpA:ld.bpA,tA:ld.tA,nB:ld.nB,bpB:ld.bpB,tB:ld.tB},side:ld.buy?'gains':'loses',size:mem.length,known,tagged_washout:k1,tagged_lagpop:k2,
  by_conditions:[1,2,3].map(c=>mem.filter(z=>top[z].ks.length===c).length),holds:hh,common:Object.entries(cc).sort((x,y)=>y[1]-x[1]).slice(0,6).map(([n,c])=>[n,+(c/mem.length).toFixed(2)])});}
const KN=['NEW','known 1 (washout bounce)','known 2 (lagging stock pops, then sags)'];
const inNew=F.filter(f=>!f.known).reduce((s,f)=>s+f.size,0),inK1=F.filter(f=>f.known===1).reduce((s,f)=>s+f.size,0),inK2=F.filter(f=>f.known===2).reduce((s,f)=>s+f.size,0);
const sum={tag,survivors:rows.length,clustered:top.length,not_clustered:rest.length,not_clustered_tagged:[0,1,2].map(k=>rest.filter(r=>r.known===k).length),families:F.length,new_families:F.filter(f=>!f.known).length,
 survivors_in_new:inNew,survivors_in_known1:inK1,survivors_in_known2:inK2,tagged_all:[0,1,2].map(k=>rows.filter(r=>r.known===k).length)};
fs.writeFileSync(path.join(OUT,`families_${tag}.json`),JSON.stringify({sum,families:F}));
console.log(`FAMILIES (${tag==='all'?'all days':'20 biggest market days removed'}): ${rows.length} strict survivors, ${top.length} clustered into ${F.length} families (${sum.new_families} new).`);
console.log(`  survivors in NEW families: ${inNew} | in known 1 (washout bounce): ${inK1} | in known 2 (lagging stock pops, then sags): ${inK2}`+(rest.length?` | beyond the ${CAP} strongest, not clustered: ${rest.length} (untagged ${sum.not_clustered_tagged[0]}, washout tag ${sum.not_clustered_tagged[1]}, lag-pop tag ${sum.not_clustered_tagged[2]})`:''));
console.log(`  by name tag alone, all survivors: untagged ${sum.tagged_all[0]}, washout ${sum.tagged_all[1]}, lag-pop ${sum.tagged_all[2]}`);
const show=(f,i)=>{const l=f.leader;console.log(`${String(i+1).padStart(3)}. [${KN[f.known]}] ${f.side}, ${f.size} members (1/2/3 conditions: ${f.by_conditions.join('/')}), holds ${Object.entries(f.holds).map(([h,c])=>h+'d:'+c).join(' ')}`);
 console.log(`      leader: ${l.names.join(' + ')}  hold ${l.hold}d | A: t ${l.tA.toFixed(1)}, ${l.bpA.toFixed(1)} bp/day, ${l.nA} days | B: t ${l.tB.toFixed(1)}, ${l.bpB.toFixed(1)} bp/day, ${l.nB} days`);
 console.log(`      most common conditions: ${f.common.map(([n,s])=>n+' '+Math.round(s*100)+'%').join(', ')}`);};
console.log('\nThe 25 strongest families (strength = the smaller of |t| in A and |t| in B of the leader):');F.slice(0,25).forEach(show);
const NF=F.filter(f=>!f.known);if(NF.length){console.log('\nThe 15 strongest NEW families:');NF.slice(0,15).forEach(show);}
