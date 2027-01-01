// Independent check of the old mutual-fund prices, using only the shared downloader's files and the shared engine.
//   cd "../Quant ideas backtest" && mkdir -p data && YQ_END=20161231 node fetch.js data && cd -
//   YQ_DATA="$PWD/../Quant ideas backtest/data" node check_funds.js
// 1. VFINX against the S&P 500 index: days where the fund falls more than 1 point against the index and the gap is not
//    undone on the day before or after (a payout the "adjusted" price does not contain).
// 2. A cruder screen of every fund in the list: big one-day falls on a day when the stock index and the Treasury funds are quiet.
//    Gold, commodity, property and foreign funds move on their own, so for them a hit is a suspect, not a finding.
const Q=require('../Quant ideas backtest/yq.js'),C=Q.cal(),T=C.length;
const R=s=>{const a=Q.aligned(s);if(!a)return null;const r=new Float64Array(T).fill(NaN);for(let t=1;t<T;t++)if(a.ok[t]&&a.x[t-1]>0)r[t]=a.x[t]/a.x[t-1]-1;return r;};
const g=R('^GSPC'),v=R('VFINX');
console.log('1. VFINX minus ^GSPC, unexplained one-day gaps below -1 point:');
let sum=0;const bad=new Set();
for(let t=2;t<T-1;t++){const d=v[t]-g[t],p=(v[t-1]-g[t-1])||0,n=(v[t+1]-g[t+1])||0;if(d<-.01&&d+p<-.01&&d+n<-.01){bad.add(t);sum+=Math.log(1+d);console.log('  ',C[t],'fund',(v[t]*100).toFixed(2)+'%','index',(g[t]*100).toFixed(2)+'%','gap',(d*100).toFixed(2));}}
console.log('   together:',((Math.exp(sum)-1)*100).toFixed(1)+'% of fund value that holding appears to lose and did not');
const dec={};for(let t=1;t<T;t++){if(!(v[t]===v[t]))continue;const k=Math.floor(C[t]/100000)*10;dec[k]=dec[k]||[0,0,0];dec[k][0]+=v[t]-g[t];dec[k][1]+=bad.has(t)?0:v[t]-g[t];dec[k][2]++;}
console.log('   fund return minus index price return, % a year (should be about the dividend yield):');
for(const k in dec)console.log('   ',k+'s','as downloaded',(dec[k][0]/dec[k][2]*252*100).toFixed(2),'| without those days',(dec[k][1]/dec[k][2]*252*100).toFixed(2));
for(const[from,to]of[[19800101,19861231],[19870101,20161231]]){let e=1,i=1,n=0;for(let t=1;t<T;t++)if(C[t]>=from&&C[t]<=to&&v[t]===v[t]){e*=1+v[t];i*=1+g[t];n++;}
 console.log(`   ${from}-${to}: VFINX as downloaded ${((Math.pow(e,252/n)-1)*100).toFixed(2)}% a year, index without dividends ${((Math.pow(i,252/n)-1)*100).toFixed(2)}%`);}
console.log('2. Screen of all funds: falls of more than 5% in a day (3% for bond funds) while ^GSPC, VUSTX and VFITX each move less than 1%, not undone next day. SUSPECTS, not verified:');
const bonds=new Set(['VUSTX','VFITX','VFISX','VWESX','VWEHX']),u=R('VUSTX'),f=R('VFITX');
for(const s of Q.U.fund){const r=R(s);if(!r){console.log('  ',s,'no data');continue;}const th=bonds.has(s)?-.03:-.05,out=[];
 for(let t=2;t<T-1;t++){if(!(r[t]<th))continue;const quiet=x=>!(x[t]===x[t])||Math.abs(x[t])<.01;
  if(Math.abs(g[t])<.01&&(s==='VUSTX'||quiet(u))&&(s==='VFITX'||quiet(f))&&!(r[t]+(r[t+1]||0)>th/2)&&!(r[t]+(r[t-1]||0)>th/2))out.push(`${C[t]} ${(r[t]*100).toFixed(1)}%`);}
 console.log('  ',s.padEnd(6),out.length?out.join(', '):'none');}
