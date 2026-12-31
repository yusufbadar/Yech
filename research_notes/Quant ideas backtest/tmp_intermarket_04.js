// By year: is the Yahoo futures / dollar-index / forex daily bar stamped one day early?
const L=require('./tmp_intermarket_lib.js');const {Q,X,A,C,T}=L;
function corr(a,b,t0,t1){let n=0,sa=0,sb=0,saa=0,sbb=0,sab=0;for(let t=t0;t<t1;t++){const x=a[t],y=b[t];if(!(x===x&&y===y)||!isFinite(x)||!isFinite(y))continue;n++;sa+=x;sb+=y;saa+=x*x;sbb+=y*y;sab+=x*y;}if(n<50)return NaN;return (sab-sa*sb/n)/Math.sqrt((saa-sa*sa/n)*(sbb-sb*sb/n));}
const pairs=[['GC=F','GLD'],['CL=F','USO'],['CL=F','XLE'],['HG=F','XLB'],['ES=F','SPY'],['ZN=F','IEF'],['DX-Y.NYB','UUP'],['DX-Y.NYB','FXE'],['EURUSD=X','FXE'],['USDJPY=X','FXY'],['USDJPY=X','EWJ'],['GC=F','FSAGX'],['DX-Y.NYB','VTRIX']];
for(const [p,tg] of pairs){const px=X(p),a=A(tg),ok=A(p).ok,pr=new Float64Array(T).fill(NaN),same=new Float64Array(T).fill(NaN),nxt=new Float64Array(T).fill(NaN);
 for(let t=1;t<T-1;t++){if(ok[t]&&ok[t-1])pr[t]=px[t]/px[t-1]-1;same[t]=a.x[t]/a.x[t-1]-1;nxt[t]=a.x[t+1]/a.x[t]-1;}
 let row=`${p.padEnd(9)}->${tg.padEnd(5)} same/next by 2y: `;for(let y=1985;y<=2015;y+=2){const t0=C.findIndex(d=>d>=y*10000+101),t1=C.findIndex(d=>d>=(y+2)*10000+101);const e=t1<0?T:t1;if(t0<0)continue;const s=corr(pr,same,t0,e),n=corr(pr,nxt,t0,e);if(s===s)row+=`${y}:${s.toFixed(2)}/${n.toFixed(2)} `;}console.log(row);}
