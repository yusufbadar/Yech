// node p4_diag.js : data-quality diagnostics added by Amendment 1 of PLAN.md. No pass marks.
const N=require('./nd.js');const{Q,C,T,U,DESC,market,ts,bp,f2}=N;const p=N.writer('p4_diag.txt');const have=s=>!!Q.load(s);
const yr=t=>Math.floor(C[t]/10000);const spy=market('SPY');
p('=== Diagnostics on opening prices (Amendment 1) ===');
p('1. Stale opens that slipped through: share of days with open = previous close, in the stock-years the rule KEPT');
p('   era        | all days: n   share | mornings when SPY gapped 1% or more: n   share   <- an honest open is almost never unchanged on such a morning');
for(const[a,b,nm]of[[1993,1999,'1993-1999'],[2000,2001,'2000-2001'],[2002,2016,'2002-2016']]){for(const kept of[true,false]){let n=0,e=0,ng=0,eg=0;
 for(const s of U.stock){if(!have(s))continue;const m=market(s);for(let t=1;t<T;t++){const y=yr(t);if(y<a||y>b||m.night[t]!==m.night[t])continue;const Y=m.years[y];if(!Y||(!!Y.bad)===kept)continue;
   const eq=Math.abs((m.o[t]/m.k[t])/m.raw[t-1]-1)<1e-7;n++;if(eq)e++;if(spy.use[t]&&Math.abs(spy.night[t])>=.01){ng++;if(eq)eg++;}}}
 p('   '+nm,kept?'kept   ':'dropped','|',String(n).padStart(8),f2(100*e/n,6)+'%','|',String(ng).padStart(8),f2(ng?100*eg/ng:NaN,6)+'%');}}
p('\n2. Noisy opens: correlation between a day\'s night and the same day\'s daytime move (average over markets with 250+ used days). Strongly negative = opening prices carry errors.');
p('   class'.padEnd(26),DESC.map(d=>d[2].padStart(12)).join(''));
for(const[cn,L]of[['ETF (28)',U.etf],['Sector ETF (15)',U.sector],['Stock (85)',U.stock],['SPY',['SPY']],['QQQ',['QQQ']],['IWM',['IWM']],['XLK',['XLK']]]){let row='   '+cn.padEnd(23);for(const[a,b]of DESC){const cs=[];for(const s of L){if(!have(s))continue;const m=market(s);let n=0,sx=0,sy=0,xx=0,yy=0,xy=0;for(let t=1;t<T;t++)if(m.use[t]&&C[t]>=a&&C[t]<=b){const x=m.night[t],y=m.day[t];n++;sx+=x;sy+=y;xx+=x*x;yy+=y*y;xy+=x*y;}
   if(n>=250)cs.push((xy/n-sx*sy/n/n)/Math.sqrt((xx/n-(sx/n)**2)*(yy/n-(sy/n)**2)));}row+=(cs.length?f2(ts(cs).m,12,3):'n/a'.padStart(12));}p(row);}
p('\n3. Sector-ETF ex-dividend days against other markets on the same mornings (excess night = night minus that market\'s ordinary night in the period, bp, one number per day)');
p('   period      distinct days | sector ETFs going ex (adjusted)  t | stocks NOT going ex   t | GLD     TLT');
for(const[a,b,nm]of[...DESC.slice(1),[20000101,20161231,'2000-2016']]){const ord=(m)=>{let s=0,n=0;for(let t=1;t<T;t++)if(m.use[t]&&C[t]>=a&&C[t]<=b&&!(m.divy[t]>0)){s+=m.night[t];n++;}return n?s/n:NaN;};
 const avg=(L,want)=>{const S=new Float64Array(T),K=new Uint16Array(T);for(const s of L){if(!have(s))continue;const m=market(s),o=ord(m);for(let t=1;t<T;t++)if(m.use[t]&&C[t]>=a&&C[t]<=b&&((m.divy[t]>0)===want)){S[t]+=m.night[t]-o;K[t]++;}}return{S,K};};
 const se=avg(U.sector,true),st=avg(U.stock,false),g=avg(['GLD'],false),tl=avg(['TLT'],false);const A=[],B=[],G=[],L=[];
 for(let t=0;t<T;t++)if(se.K[t]>=5){A.push(se.S[t]/se.K[t]);if(st.K[t])B.push(st.S[t]/st.K[t]);if(g.K[t])G.push(g.S[t]);if(tl.K[t])L.push(tl.S[t]);}
 const x=ts(A),y=ts(B);p('   '+nm.padEnd(10),String(x.n).padStart(13),' |',bp(x.m,22),f2(x.t,12),'|',bp(y.m,14),f2(y.t,8),'|',bp(ts(G).m,6),bp(ts(L).m,7));}
p.save();
