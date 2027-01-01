// node datacheck.js   what the panel looks like before any test (no rule is changed because of this printout)
'use strict';
const L=require('./lib2.js'),{Q,T,C}=L,P=L.panel(),have=new Set(P.map(p=>p.s)),miss=L.STK.list.filter(z=>!Q.load(z[0])).map(z=>z[0]),late=L.STK.list.filter(z=>Q.load(z[0])&&!have.has(z[0])).map(z=>z[0]+' ('+Q.load(z[0]).d[0]+')');
console.log(`calendar ${C[0]} to ${C[T-1]} (${T} days). last bar must be 20161230 or earlier: ${C[T-1]<=20161231?'OK':'LOCKED DATA PRESENT'}`);
console.log(`candidates ${L.STK.list.length}; no price file: ${miss.length} (${miss.join(' ')||'-'}); history starts 2005 or later, dropped: ${late.length} (${late.join(', ')||'-'})`);
console.log(`PANEL: ${P.length} stocks (survivors: all still listed today). By sector: ${L.STK.sectors.map(s=>s+' '+P.filter(p=>p.s&&p.sec===s).length).join(', ')}`);
const yr=y=>P.filter(p=>Q.load(p.s).d[0]<=y*10000+101).length;console.log('stocks with history by 1 January of:',[1994,1996,1998,2000,2002,2004,2005].map(y=>y+': '+yr(y)).join(', '));
let n=0,flat=0,noopen=0,maxd=[];for(const p of P){const D=Q.load(p.s);let f=0,o=0,k=0;for(let i=1;i<D.n;i++){if(D.d[i]<19940101)continue;k++;if(D.h[i]===D.l[i])f++;if(D.o[i]===D.x[i])o++;const r=Math.abs(D.x[i]/D.x[i-1]-1);if(r>.5)maxd.push(p.s+' '+D.d[i]+' '+(100*(D.x[i]/D.x[i-1]-1)).toFixed(0)+'%');}
 n+=k;flat+=f;noopen+=o;if(f/k>.02||o/k>.05)console.log(`  note ${p.s}: ${(100*f/k).toFixed(1)}% of bars have high = low, ${(100*o/k).toFixed(1)}% have open = close`);}
console.log(`bars since 1994: ${n}; high = low in ${(100*flat/n).toFixed(2)}%; open = close in ${(100*noopen/n).toFixed(2)}%`);
console.log(`one-day moves above 50% (possible bad ticks or real events): ${maxd.length}${maxd.length?': '+maxd.slice(0,30).join('; '):''}`);
