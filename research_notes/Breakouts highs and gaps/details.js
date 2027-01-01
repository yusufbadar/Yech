// node details.js : supporting tables that explain the counted cells (not new tests). Writes out/details.md
const fs=require('fs'),path=require('path'),L=require('./lib.js'),S=require('./signals.js');
const pc=v=>isFinite(v)?(v*100).toFixed(2):'na',f1=v=>isFinite(v)?v.toFixed(1):'na';let md='# Supporting tables\n\nEffects in % per trade, one number per signal day. N = against own normal, B = against the group basket on the same days, R = against own normal in the same market regime. disc/conf = discovery/confirmation.\n';
for(const g of ['stock','etf']){const G=L.group(g),sig=S.build(G);
 // 1. quality filters: on, off and the difference
 md+=`\n## ${g}: quality filters on close breakouts (yardstick N)\n\n| breakout | filter | hold | trades on/off | on % disc | on % conf | off % disc | off % conf | on-off t disc | on-off t conf | on-off t pooled |\n|---|---|---|---|---|---|---|---|---|---|---|\n`;
 for(const L0 of S.LOOK)for(const f of ['VOL','NR4','NR7','TIGHT','MKT','RS3','RS6'])for(const h of [1,5,20,60]){const a=L.measure(G,sig[`A4.C${L0}.${f}.on`],'open',h,L.PA,{keepZ:1}),b=L.measure(G,sig[`A4.C${L0}.${f}.off`],'open',h,L.PA,{keepZ:1}),d=L.diffT(a,b,'N');
  md+=`| C${L0} | ${f} | ${h} | ${a.nt[0]+a.nt[1]}/${b.nt[0]+b.nt[1]} | ${pc(a.N.th[0])} | ${pc(a.N.th[1])} | ${pc(b.N.th[0])} | ${pc(b.N.th[1])} | ${f1(d.t[0])} | ${f1(d.t[1])} | ${f1(d.t[2])} |\n`;}
 // 2. base breakouts inside and outside the market's uptrend
 md+=`\n## ${g}: base breakouts inside / outside the market uptrend (SPY above / below its 200-day average at the signal)\n\n| signal | hold | regime | trades disc/conf | B % disc | B % conf | B t pooled | R % disc | R % conf | R t pooled | raw % disc | raw % conf |\n|---|---|---|---|---|---|---|---|---|---|---|---|\n`;
 for(const ty of ['C','H'])for(const L0 of S.LOOK)for(const h of [5,20,60])for(const rg of [1,0]){const m=L.measure(G,sig[`A1.${ty}${L0}`],'open',h,L.PA,{regime:rg});
  md+=`| ${ty}${L0} | ${h} | ${rg?'uptrend':'not uptrend'} | ${m.nt[0]}/${m.nt[1]} | ${pc(m.B.th[0])} | ${pc(m.B.th[1])} | ${f1(m.B.t[2])} | ${pc(m.R.th[0])} | ${pc(m.R.th[1])} | ${f1(m.R.t[2])} | ${pc(m.X.th[0])} | ${pc(m.X.th[1])} |\n`;}
 // 3. S1: closes only, all symbol-years (buy the close of the day after the signal)
 md+=`\n## ${g}: check S1, close breakouts with closes only (buy at the close of the day after the signal; no opening price used, all years kept)\n\n| signal | hold | trades disc/conf | N % disc | N % conf | N t disc | N t conf | N t pooled | B t disc | B t conf | B t pooled |\n|---|---|---|---|---|---|---|---|---|---|---|\n`;
 for(const L0 of S.LOOK)for(const h of S.HA){const m=L.measure(G,sig[`A1.C${L0}`],'close1',h,L.PA);md+=`| C${L0} | ${h} | ${m.nt[0]}/${m.nt[1]} | ${pc(m.N.th[0])} | ${pc(m.N.th[1])} | ${f1(m.N.t[0])} | ${f1(m.N.t[1])} | ${f1(m.N.t[2])} | ${f1(m.B.t[0])} | ${f1(m.B.t[1])} | ${f1(m.B.t[2])} |\n`;}
 // 4. B2: share of gaps filled the same day (descriptive)
 md+=`\n## ${g}: B2, share of gaps that fill the same day (up gap: low reaches the previous close; down gap: high reaches it)\n\n| gap | size (volatilities) | gaps 2000-2007 | filled | gaps 2008-2016 | filled | average gap % |\n|---|---|---|---|---|---|---|\n`;
 for(const dir of ['up','dn'])for(const [nm] of S.GBIN){const n=[0,0],k=[0,0];let gs=0;sig[`B.${dir}.${nm}.all`].forEach((a,i)=>{const r=G.S[i];for(let j=L.WARM;j<r.n;j++){if(!a[j])continue;const p=r.d[j]>=L.PB[0][0]&&r.d[j]<=L.PB[0][1]?0:r.d[j]>=L.PB[1][0]&&r.d[j]<=L.PB[1][1]?1:-1;if(p<0)continue;n[p]++;gs+=r.gap[j];if(dir==='up'?r.l[j]<=r.x[j-1]:r.h[j]>=r.x[j-1])k[p]++;}});
  md+=`| ${dir==='up'?'up':'down'} | ${nm} | ${n[0]} | ${(100*k[0]/n[0]).toFixed(0)}% | ${n[1]} | ${(100*k[1]/n[1]).toFixed(0)}% | ${(100*gs/(n[0]+n[1])).toFixed(2)} |\n`;}
 console.error(g,'done');}
fs.writeFileSync(path.join(__dirname,'out','details.md'),md);console.log('wrote out/details.md',md.length);
