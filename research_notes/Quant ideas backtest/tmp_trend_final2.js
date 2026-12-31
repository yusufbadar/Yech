const Q=require('./yq.js'),M=require('./fam/trend.js'),L=require('./tmp_trend_lib.js');const {line,delay,scaleTo,pos,H,mix}=L;const R=M.research;
const PP=[[19870601,19991231],[20000101,20071231],[20080101,20161231]];const pp=r=>Q.byPeriod(r,PP).map(z=>`${String(z.from).slice(0,4)}-${String(z.to).slice(2,4)}: ${z.cagr}%/yr vol ${z.vol} Sh ${z.sharpe} dd ${z.maxdd}`).join('; ');
const from=19870601,spy=Q.hold('VFINX',{from}),b64=mix([['VFINX',.6],['VUSTX',.4]],{from});
const ts=Q.run(R.trendSized(),{from}),te=Q.run(R.trendEqual(),{from}),hs=Q.run(R.holdSized(),{from}),he=Q.run(R.holdEqual(),{from});
console.log('trendSized vs holdSized',JSON.stringify(Q.alpha(ts,hs)),'| vs 60/40',JSON.stringify(Q.alpha(ts,b64)));console.log('trendEqual vs holdEqual',JSON.stringify(Q.alpha(te,he)),'| vs 60/40',JSON.stringify(Q.alpha(te,b64)));
console.log('holdSized periods',pp(hs));console.log('holdEqual periods',pp(he));console.log('trendSized periods',pp(ts));console.log('trendEqual periods',pp(te));
// --- C3: US stocks alone
console.log('\n== C3 single market');
for(const [s,f] of [['VFINX',19810101],['VFINX',19870601],['SPY',19940201]]){const h=Q.hold(s,{from:f});const W={[s]:pos(s,'smab',[200,.02],{mode:'lf'})};const r=Q.run(W,{from:f});console.log(line(`${s} ${f} trend`,r,h));console.log(line(`${s} ${f} hold`,h));
 console.log('   periods trend: '+Q.byPeriod(r,[[19810101,19991231],[20000101,20071231],[20080101,20161231]]).map(z=>`${z.cagr}%/Sh ${z.sharpe}/dd ${z.maxdd}`).join('; ')+' | hold: '+Q.byPeriod(h,[[19810101,19991231],[20000101,20071231],[20080101,20161231]]).map(z=>`${z.cagr}%/Sh ${z.sharpe}/dd ${z.maxdd}`).join('; '));
 const sv=Q.stats(h).vol,k=Math.min(2,sv/Q.stats(r).vol);console.log(`   scaled x${k.toFixed(2)}: ${Q.fmt(Q.stats(scaleTo(r,Q.stats(r).vol*k)))} | 2x costs Sh ${Q.stats(Q.run(W,{from:f,costMult:2})).sharpe} | delay1 Sh ${Q.stats(Q.run(delay(W,1),{from:f})).sharpe} delay5 ${Q.stats(Q.run(delay(W,5),{from:f})).sharpe}`);}
console.log('-- VFINX 1981+: SMA length x band (Sharpe / alpha t vs hold)');{const f=19810101,h=Q.hold('VFINX',{from:f});for(const n of [100,150,200,250,300])console.log(`sma${n}: `+[0,.01,.02,.03,.05].map(b=>{const r=Q.run({VFINX:pos('VFINX','smab',[n,b],{mode:'lf'})},{from:f}),st=Q.stats(r);Q.logTrial('trend','C3nb',{n,b},st);return `b${b} ${st.sharpe.toFixed(2)}/${Q.alpha(r,h).t}`;}).join('  '));}
// placebo for C3 on VFINX 1981+
{const f=19810101,h=Q.hold('VFINX',{from:f});const real=Q.run({VFINX:pos('VFINX','smab',[200,.02],{mode:'lf'})},{from:f}),rs=Q.stats(real);let seed=777;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 H.hook=(sym,s)=>{let t0=0;while(t0<s.length&&s[t0]!==s[t0])t0++;const len=s.length-t0,k=252+Math.floor(rnd()*(len-504)),o=new Float64Array(s.length).fill(NaN);for(let i=0;i<len;i++)o[t0+i]=s[t0+(i+k)%len];return o;};
 const sh=[],dd=[];for(let i=0;i<500;i++){const st=Q.stats(Q.run({VFINX:pos('VFINX','smab',[200,.02],{mode:'lf'})},{from:f}));sh.push(st.sharpe);dd.push(st.maxdd);}H.hook=null;sh.sort((a,b)=>a-b);dd.sort((a,b)=>a-b);
 console.log(`placebo VFINX 1981+: real Sharpe ${rs.sharpe} dd ${rs.maxdd}; placebo Sharpe median ${sh[250]} 95% ${sh[475]}; beat real ${sh.filter(x=>x>=rs.sharpe).length}/500; placebo dd median ${dd[250]}, shallower than real ${dd.filter(x=>x>=rs.maxdd).length}/500`);Q.logTrial('trend','placebo_C3',{reps:500},rs);}
