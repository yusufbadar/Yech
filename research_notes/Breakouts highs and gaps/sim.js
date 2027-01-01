// Daily simulator for rules that trade at the open or the close of the signal day (yq.run only trades at the next open).
// Same conventions as yq.run: additive overnight + intraday pieces, cost per side on every change of position, idle cash earns T-bills.
const L=require('./lib.js'),S=require('./signals.js');const Q=L.Q,C=L.C,T=L.T;
// gap-size signal on one symbol: returns Float64Array of gap/vol (NaN when the open is not usable). Known at the open of bar j.
function gapSize(r,win=20){const sd=L.rstd(r.cc,win),z=new Float64Array(r.n).fill(NaN);for(let j=Math.max(52,win+2);j<r.n;j++)if(r.openOK[j]&&sd[j-1]>0)z[j]=r.gap[j]/sd[j-1];return z;}
// The frozen rules. Each returns {night,day}: share held from the previous close to the open of bar j, and from the open to the close of bar j.
const RULES={
 hold:(r)=>{const n=r.n,night=new Float64Array(n).fill(1),day=new Float64Array(n).fill(1);return{night,day};},
 // R1: stock gapped down 3 volatilities or more -> out from that close to the next close (out = days out)
 R1:(r,p={})=>{const z=gapSize(r,p.win||20),thr=p.thr||3,out=p.out||1,n=r.n,night=new Float64Array(n).fill(1),day=new Float64Array(n).fill(1),sig=new Uint8Array(n);
  for(let j=0;j<n;j++)if(z[j]<=-thr){sig[j]=1;for(let k=1;k<=out&&j+k<n;k++){night[j+k]=0;day[j+k]=0;}}return{night,day,sig};},
 // R1 one bar late, exactly what yq.run does: sell at the next open, buy back at the open after
 R1late:(r,p={})=>{const z=gapSize(r,p.win||20),thr=p.thr||3,n=r.n,night=new Float64Array(n).fill(1),day=new Float64Array(n).fill(1),sig=new Uint8Array(n);
  for(let j=0;j<n;j++)if(z[j]<=-thr){sig[j]=1;if(j+1<n)day[j+1]=0;if(j+2<n)night[j+2]=0;}return{night,day,sig};},
 // R2: stock gapped down between lo and hi volatilities -> buy that open, sell that close. Otherwise cash.
 R2:(r,p={})=>{const z=gapSize(r,p.win||20),lo=p.lo||1,hi=p.hi||2,n=r.n,night=new Float64Array(n),day=new Float64Array(n),sig=new Uint8Array(n);
  for(let j=0;j<n;j++)if(z[j]<=-lo&&z[j]>-hi){sig[j]=1;day[j]=1;}return{night,day,sig};},
 // R3: ETF gapped up 3 volatilities or more -> not held from that open to that close
 R3:(r,p={})=>{const z=gapSize(r,p.win||20),thr=p.thr||3,n=r.n,night=new Float64Array(n).fill(1),day=new Float64Array(n).fill(1),sig=new Uint8Array(n);
  for(let j=0;j<n;j++)if(z[j]>=thr){sig[j]=1;day[j]=0;}return{night,day,sig};},
};
// per-bar net return of a position path on one symbol. slip: extra cost charged on trades made at an open (not getting the printed open).
function barReturns(r,pos,cost,slip=0){const cs=Q.cash(),n=r.n,out=new Float64Array(n);for(let j=1;j<n;j++){const t=r.pos[j];if(t<0)continue;const g=r.o[j]/r.x[j-1]-1,d=r.x[j]/r.o[j]-1;
  const trC=Math.abs(pos.night[j]-pos.day[j-1]),trO=Math.abs(pos.day[j]-pos.night[j]);
  out[j]=pos.night[j]*g+pos.day[j]*d-cost*(trC+trO)-slip*trO+(1-pos.day[j])*cs[t];}return out;}
// equal-weight book over a group for a stay-out style rule (each symbol always has its 1/N slot). Returns {r,d,exposure,trades/yr per symbol}
function book(G,rule,prm,o={}){const from=o.from||19000101,to=o.to||99999999,cm=o.costMult??1,sum=new Float64Array(T),cnt=new Float64Array(T),ex=new Float64Array(T);let ns=0;
 for(const r of G.S){const pos=RULES[rule](r,prm),br=barReturns(r,pos,G.cost*cm,o.slip||0);for(let j=L.WARM;j<r.n;j++){const t=r.pos[j];if(t<0||C[t]<from||C[t]>to)continue;sum[t]+=br[j];cnt[t]++;ex[t]+=pos.day[j];if(pos.sig&&pos.sig[j])ns++;}}
 const R=[],D=[];let e=0;for(let t=0;t<T;t++)if(cnt[t]>0){R.push(sum[t]/cnt[t]);D.push(C[t]);e+=ex[t]/cnt[t];}
 return{r:Float64Array.from(R),d:Int32Array.from(D),exposure:e/R.length,signals:ns};}
// day-trade book for R2: each day the account is split equally among the symbols that signal; cash when none does
function dayBook(G,rule,prm,o={}){const from=o.from||19000101,to=o.to||99999999,cm=o.costMult??1,cs=Q.cash(),sum=new Float64Array(T),cnt=new Float64Array(T),alive=new Uint8Array(T);let ns=0;
 for(const r of G.S){const pos=RULES[rule](r,prm),c=G.cost*cm;for(let j=L.WARM;j<r.n;j++){const t=r.pos[j];if(t<0||C[t]<from||C[t]>to)continue;alive[t]=1;if(pos.sig[j]){sum[t]+=r.x[j]/r.o[j]-1-2*c-(o.slip||0);cnt[t]++;ns++;}}}
 const R=[],D=[];let e=0;for(let t=0;t<T;t++)if(alive[t]){R.push(cnt[t]>0?sum[t]/cnt[t]:cs[t]);D.push(C[t]);if(cnt[t]>0)e++;}
 return{r:Float64Array.from(R),d:Int32Array.from(D),exposure:e/R.length,signals:ns};}
// one line of "against holding" figures
function line(name,res,ben){const s=Q.stats(res),b=Q.stats(ben),a=Q.alpha(res,ben),cs=Q.cash();let c=0;for(const d of res.d)c+=cs[L.ci(d)];c=c/res.d.length*252*100;
 const same=c+s.sharpe*b.vol;return{name,cagr:s.cagr,vol:s.vol,sharpe:s.sharpe,maxdd:s.maxdd,exposure:+(100*res.exposure).toFixed(1),alphaYr:a.alphaYr,alphaT:a.t,beta:a.beta,sameRisk:+same.toFixed(2),signals:res.signals,years:s.years};}
const HEAD='| rule | return %/yr | volatility | Sharpe | worst drop % | time invested % | alpha %/yr | alpha t | beta | return at holding\'s risk %/yr | signals |\n|---|---|---|---|---|---|---|---|---|---|---|\n';
const row=x=>`| ${x.name} | ${x.cagr} | ${x.vol} | ${x.sharpe} | ${x.maxdd} | ${x.exposure} | ${x.alphaYr} | ${x.alphaT} | ${x.beta} | ${x.sameRisk} | ${x.signals??''} |\n`;
module.exports={RULES,gapSize,barReturns,book,dayBook,line,HEAD,row};
