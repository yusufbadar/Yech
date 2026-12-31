// Is the 1-day lead of oil / dollar / FX real or a time-stamp artefact? Correlate predictor's day-D return with pieces of the target's return.
const L=require('./tmp_intermarket_lib.js');const {Q,X,A,C,T}=L;
function corr(a,b,t0,t1){let n=0,sa=0,sb=0,saa=0,sbb=0,sab=0;for(let t=t0;t<t1;t++){const x=a[t],y=b[t];if(!(x===x&&y===y)||!isFinite(x)||!isFinite(y))continue;n++;sa+=x;sb+=y;saa+=x*x;sbb+=y*y;sab+=x*y;}const c=(sab-sa*sb/n)/Math.sqrt((saa-sa*sa/n)*(sbb-sb*sb/n));return{c,t:c*Math.sqrt(n-2)/Math.sqrt(1-c*c),n};}
const i0=C.findIndex(d=>d>=20050103);
const f=v=>(v.c>=0?' ':'')+v.c.toFixed(3)+'('+v.t.toFixed(1)+')';
for(const [p,tg] of [['CL=F','SPY'],['CL=F','GLD'],['CL=F','EEM'],['CL=F','USO'],['HG=F','SPY'],['DX-Y.NYB','GLD'],['DX-Y.NYB','EEM'],['DX-Y.NYB','SPY'],['DX-Y.NYB','UUP'],['USDJPY=X','SPY'],['USDJPY=X','FXY'],['EURUSD=X','FXE'],['GC=F','GLD'],['^N225','SPY'],['^GDAXI','SPY'],['^TNX','TLT'],['TLT','SPY'],['HYG','SPY']]){
 const px=X(p),a=A(tg),pr=new Float64Array(T).fill(NaN),ok=A(p).ok;for(let t=1;t<T;t++)if(ok[t]&&ok[t-1])pr[t]=px[t]/px[t-1]-1;
 const same=new Float64Array(T).fill(NaN),prev=new Float64Array(T).fill(NaN),on1=new Float64Array(T).fill(NaN),id1=new Float64Array(T).fill(NaN),on2=new Float64Array(T).fill(NaN),cc1=new Float64Array(T).fill(NaN);
 for(let t=1;t<T-2;t++){same[t]=a.x[t]/a.x[t-1]-1;prev[t]=t>1?a.x[t-1]/a.x[t-2]-1:NaN;on1[t]=a.o[t+1]/a.x[t]-1;id1[t]=a.x[t+1]/a.o[t+1]-1;on2[t]=a.o[t+2]/a.x[t+1]-1;cc1[t]=a.x[t+1]/a.x[t]-1;}
 console.log(`${p.padEnd(9)}->${tg.padEnd(4)} prevday ${f(corr(pr,prev,i0,T))} same ${f(corr(pr,same,i0,T))} | next overnight ${f(corr(pr,on1,i0,T))} next intraday ${f(corr(pr,id1,i0,T))} next-next overnight ${f(corr(pr,on2,i0,T))} | next close-close ${f(corr(pr,cc1,i0,T))}`);}
