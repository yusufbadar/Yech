// node miner2.js [shift]      the search. shift = slide every signal by this many days (the luck check); 0 = the real run.
// env: M_EXCL=20 drops the 20 biggest S&P 500 move days of 1994-2016; M_OUT = output folder (default ./out); YQ_DATA = price files.
// Tests every single condition and every pair at holds of 1,3,5,10,20,60 days, then triples built only from pairs that
// reached |t| 2.5 (100+ days in a position) in the discovery period at that hold. See PLAN.md.
'use strict';
const fs=require('fs'),path=require('path'),L=require('./lib2.js');
const{T,HZ}=L,SH=+(process.argv[2]||0),EX=+(process.env.M_EXCL||0),OUT=process.env.M_OUT||path.join(__dirname,'out');fs.mkdirSync(OUT,{recursive:true});
const t0=L.idx(19940103),tA=L.idx(20070101),periods=[[t0,tA],[tA,T]],clock=Date.now();
if(L.C[T-1]>20161231)throw new Error('locked bars are loaded: the search may only see data up to 2016-12-31');
const B=L.build({from:t0});if(SH)L.shift(B,SH);
const excl=L.bigDays(EX,t0,T),R=L.returns(B,periods,excl,false),E=L.engine(R,periods,excl),LS=L.lists(B,t0,T);
const{N,K,CN,CF,CD}=B,NB=HZ.length,ALL=(1<<NB)-1,HMAX=HZ[NB-1],LEN=T-t0+2;
const TH=[2.5,3,3.5,4],z4=()=>[0,0,0,0],cls3=f=>[null,f(),f(),f()];
const ideas=[0,0,0,0],mx=[0,0,0,0],cA=cls3(z4),cAB=cls3(z4),cBuy=cls3(z4),strict=[0,0,0,0],strictBuy=[0,0,0,0],strictH=cls3(()=>HZ.map(()=>0)),surv=[];
function record(c,i,j,k,b){ideas[c]++;const nA=E.n[0][b];if(nA<100)return;const a=E.t[0][b],u=Math.abs(a);if(u>mx[c])mx[c]=u;if(u<TH[0])return;
 const tb=E.t[1][b],nB=E.n[1][b],same=a*tb>0&&nB>=60,ok2=same&&Math.abs(tb)>=2;
 for(let q=0;q<4;q++)if(u>=TH[q]){cA[c][q]++;if(ok2){cAB[c][q]++;if(a>0)cBuy[c][q]++;}}
 if(u>=4&&same&&Math.abs(tb)>=2.5){strict[c]++;if(a>0)strictBuy[c]++;strictH[c][b]++;surv.push([i,j,k,HZ[b],nA,E.m[0][b],a,nB,E.m[1][b],tb]);}}
// ---- singles and pairs
const pm=new Uint8Array(K*K),buf=new Uint16Array(N*LEN),bn=new Int32Array(N);
function pairLists(a,b){for(let i=0;i<N;i++){const la=LS[a][i],fb=CD[b][i],off=i*LEN;let n=0;for(let q=0;q<la.length;q++){const s=la[q];if(fb[s])buf[off+n++]=s;}bn[i]=n;}}
for(let a=0;a<K;a++){E.reset();for(let i=0;i<N;i++)E.addStock(i,LS[a][i],0,LS[a][i].length,HMAX);E.stats(ALL);for(let b=0;b<NB;b++)record(1,a,-1,-1,b);
 for(let b2=a+1;b2<K;b2++){if(CF[a]===CF[b2])continue;pairLists(a,b2);E.reset();for(let i=0;i<N;i++)if(bn[i])E.addStock(i,buf,i*LEN,bn[i],HMAX);E.stats(ALL);
  let mask=0;for(let b=0;b<NB;b++){record(2,a,b2,-1,b);if(E.n[0][b]>=100&&Math.abs(E.t[0][b])>=2.5)mask|=1<<b;}pm[a*K+b2]=mask;}}
const tPairs=(Date.now()-clock)/1000;let parents=0;for(let i=0;i<K*K;i++)if(pm[i])parents++;
// ---- triples: only at holds where one of the three pairs passed the loose bar in the discovery period
const tb=new Uint16Array(LEN);let nTri=0;
for(let a=0;a<K;a++)for(let b2=a+1;b2<K;b2++){if(CF[a]===CF[b2])continue;const mab=pm[a*K+b2];let any=false;
 for(let c=b2+1;c<K&&!any;c++)if(CF[c]!==CF[a]&&CF[c]!==CF[b2]&&(mab|pm[a*K+c]|pm[b2*K+c]))any=true;if(!any)continue;pairLists(a,b2);
 for(let c=b2+1;c<K;c++){if(CF[c]===CF[a]||CF[c]===CF[b2])continue;const mask=mab|pm[a*K+c]|pm[b2*K+c];if(!mask)continue;nTri++;const HM=HZ[31-Math.clz32(mask)];E.reset();
  for(let i=0;i<N;i++){const n0=bn[i];if(!n0)continue;const fc=CD[c][i],off=i*LEN;let n=0;for(let q=0;q<n0;q++){const s=buf[off+q];if(fc[s])tb[n++]=s;}if(n)E.addStock(i,tb,0,n,HM);}
  E.stats(mask);for(let b=0;b<NB;b++)if(mask>>b&1)record(3,a,b2,c,b);}}
// ---- report
const tag=(EX?'x'+EX:'all')+'_'+SH,sum={tag,shift:SH,excluded_days:EX,stocks:N,conditions:K,holds:HZ,ideas:{single:ideas[1],pair:ideas[2],triple:ideas[3],total:ideas[1]+ideas[2]+ideas[3]},
 promising_pairs:parents,triples:nTri,thresholds:TH,passA:{single:cA[1],pair:cA[2],triple:cA[3]},passA_confirmedB:{single:cAB[1],pair:cAB[2],triple:cAB[3]},
 of_those_buy:{single:cBuy[1],pair:cBuy[2],triple:cBuy[3]},strict:{single:strict[1],pair:strict[2],triple:strict[3]},strict_buy:{single:strictBuy[1],pair:strictBuy[2],triple:strictBuy[3]},
 strict_by_hold:{single:strictH[1],pair:strictH[2],triple:strictH[3]},biggest_t_A:{single:+mx[1].toFixed(2),pair:+mx[2].toFixed(2),triple:+mx[3].toFixed(2)},seconds:Math.round((Date.now()-clock)/1000)};
fs.writeFileSync(path.join(OUT,`run_${tag}.json`),JSON.stringify(sum));
fs.writeFileSync(path.join(OUT,`surv_${tag}.big.json`),JSON.stringify({CN,CF,cols:'i,j,k,hold,nA,mA,tA,nB,mB,tB',rows:surv}));
const tot=x=>x[1]+x[2]+x[3],col=(x,q)=>x[1][q]+x[2][q]+x[3][q];
console.log(`${SH?'LUCK shift '+SH:'REAL'}${EX?' (minus '+EX+' biggest days)':''}: ${N} stocks, ${K} conditions, ideas ${sum.ideas.total} (single ${ideas[1]}, pair ${ideas[2]}, triple ${ideas[3]} from ${parents} promising pairs), ${sum.seconds}s (pairs ${Math.round(tPairs)}s)`);
for(let q=1;q<4;q++)console.log(`   |t| in A >= ${TH[q]}: ${col(cA,q)} (s ${cA[1][q]}, p ${cA[2][q]}, t ${cA[3][q]}) | confirmed in B (same sign, |t|>=2): ${col(cAB,q)} (s ${cAB[1][q]}, p ${cAB[2][q]}, t ${cAB[3][q]}) | of those buys: ${col(cBuy,q)}`);
console.log(`   STRICT (A |t|>=4, B same sign |t|>=2.5): ${tot(strict)} (s ${strict[1]}, p ${strict[2]}, t ${strict[3]}), buys ${tot(strictBuy)} | biggest |t| in A: s ${sum.biggest_t_A.single} p ${sum.biggest_t_A.pair} t ${sum.biggest_t_A.triple}`);
if(!SH){const nm=r=>[r[0],r[1],r[2]].filter(z=>z>=0).map(z=>CN[z]).join(' + ');surv.sort((x,y)=>Math.min(Math.abs(y[6]),Math.abs(y[9]))-Math.min(Math.abs(x[6]),Math.abs(x[9])));
 for(const r of surv.slice(0,+(process.env.TOP||40)))console.log(`   ${nm(r).padEnd(84)} k${String(r[3]).padEnd(2)} A: t ${r[6].toFixed(1)} ${(r[5]*1e4).toFixed(1)}bp/day n${r[4]} | B: t ${r[9].toFixed(1)} ${(r[8]*1e4).toFixed(1)}bp/day n${r[7]}`);}
