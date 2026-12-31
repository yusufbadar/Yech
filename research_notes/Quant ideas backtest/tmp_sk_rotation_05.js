// null B: how special is the published canary set (SPY, EFA, EEM, AGG)? Same rule with every other 4-symbol canary set from a pool of comparable markets.
const S=require('./tmp_sk_rotation_lib.js'),{Q}=S;const C=Q.cal(),T=C.length,LOOKS=S.LOOKS;
function study(nm,from,spy,ief,pool,chosen,bonds){
 // precompute "positive over L" flags per symbol
 const pos={},rdy={};for(const s of pool){const x=S.priceOf(s),R=LOOKS.map(L=>S.retN(x,L));pos[s]=R.map(r=>Uint8Array.from(r,v=>v>0?1:0));rdy[s]=Uint8Array.from(R[3],v=>v===v?1:0);}
 const xi=S.priceOf(ief),Ri=LOOKS.map(L=>S.retN(xi,L)),xs=S.priceOf(spy);
 const hs=Q.hold(spy,{from});
 const build=set=>{const D={[spy]:new Float64Array(T),[ief]:new Float64Array(T)};for(let t=0;t<T;t++){let ok=xs[t]>0&&Ri[3][t]===Ri[3][t];for(const s of set)if(!rdy[s][t])ok=false;if(!ok)continue;for(let k=0;k<4;k++){let on=1;for(const s of set)on&=pos[s][k][t];if(on)D[spy][t]+=.25;else if(Ri[k][t]>0)D[ief][t]+=.25;}}
  const W={};for(const s in D){const w=new Float64Array(T);let sum=0;for(let t=0;t<T;t++){sum+=D[s][t];if(t>=21)sum-=D[s][t-21];w[t]=t>=20?sum/21:0;}W[s]=w;}return W;};
 const res=[];const n=pool.length;for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)for(let c=b+1;c<n;c++)for(let d=c+1;d<n;d++){const set=[pool[a],pool[b],pool[c],pool[d]];const r=Q.run(build(set),{from}),st=Q.stats(r);res.push({set:set.join(','),sh:st.sharpe,cg:st.cagr,at:Q.alpha(r,hs).t,nb:set.filter(s=>bonds.includes(s)).length,hasSpy:set.includes(spy)});}
 const key=[...chosen].sort((x,y)=>pool.indexOf(x)-pool.indexOf(y)).join(',');const me=res.find(z=>z.set===key);
 const rk=(arr,f)=>arr.filter(z=>z[f]>=me[f]).length/arr.length,mean=(arr,f)=>arr.reduce((x,y)=>x+y[f],0)/arr.length;
 const like=res.filter(z=>z.nb===1&&z.hasSpy),oneb=res.filter(z=>z.nb===1),nob=res.filter(z=>z.nb===0),twob=res.filter(z=>z.nb>=2);
 Q.logTrial('rotation_skeptic',`null canary sets ${nm} (${res.length} sets)`,{pool},{sharpe:+mean(res,'sh').toFixed(3),t:null,n:res.length});
 console.log(`\n${nm} from ${from}, pool ${pool.join(' ')} -> ${res.length} canary sets. Chosen ${key}: Sharpe ${me.sh} CAGR ${me.cg}% alpha-t ${me.at}`);
 const line=(lab,arr)=>console.log(`  ${lab.padEnd(44)} n ${String(arr.length).padStart(4)} | Sharpe mean ${mean(arr,'sh').toFixed(2)} max ${Math.max(...arr.map(z=>z.sh)).toFixed(2)} | share >= chosen: Sharpe ${(rk(arr,'sh')*100).toFixed(1)}%, CAGR ${(rk(arr,'cg')*100).toFixed(1)}%, alpha-t ${(rk(arr,'at')*100).toFixed(1)}%`);
 line('all sets',res);line('sets with no bond canary',nob);line('sets with exactly one bond canary',oneb);line('sets with SPY + one bond + two others',like);line('sets with two or more bond canaries',twob);
 res.sort((x,y)=>y.sh-x.sh);console.log('  top 6:',res.slice(0,6).map(z=>`${z.set} ${z.sh}`).join(' | '));console.log('  rank of chosen:',res.findIndex(z=>z.set===key)+1,'of',res.length);}
const which=process.argv[2]||'etf';
if(which==='etf')study('ETF04',20041001,'SPY','IEF','SPY QQQ IWM MDY EFA EEM EWJ XLF XLK XLE XLU AGG LQD TLT SHY'.split(' '),['SPY','EFA','EEM','AGG'],['AGG','LQD','TLT','SHY','IEF']);
if(which==='fund')study('FUND96',19970701,'VFINX','VFITX','VFINX NAESX VGTSX VEIEX VEURX VPACX VGSIX FSAGX VFITX VUSTX VFISX VWESX VWEHX'.split(' '),['VFINX','VGTSX','VEIEX','VFITX'],['VFITX','VUSTX','VFISX','VWESX']);
