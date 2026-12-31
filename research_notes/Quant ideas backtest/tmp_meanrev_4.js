// event study: forward returns (bps) by signal bucket. pooled over US equity ETFs. missed overnight (c->o), then o->c day1, then c->c day 2..5
const L=require('./tmp_meanrev_lib.js'),{Q,T,C}=L;
const syms=['SPY','QQQ','IWM','DIA','MDY','XLF','XLK','XLE','XLV','XLI','XLP','XLY','XLU','XLB'];
const V=Q.aligned('^VIX').x,spy=L.ind('SPY');
function study(name,bucketOf,nb,labels,from=19940101,to=20161231,symsUse=syms){const acc=Array.from({length:nb},()=>({n:0,on:0,d1:0,d2:0,d3:0,d5:0,all:0}));
 for(const s of symsUse){const I=L.ind(s);for(let t=250;t<T-6;t++){if(C[t]<from||C[t]>to||!I.ok[t]||!(I.x[t-250]>0))continue;const b=bucketOf(I,t);if(b<0||b>=nb||b!==b)continue;const A=acc[b];A.n++;A.on+=I.o[t+1]/I.x[t]-1;A.d1+=I.x[t+1]/I.o[t+1]-1;A.d2+=I.x[t+2]/I.x[t+1]-1;A.d3+=I.x[t+3]/I.x[t+2]-1;A.d5+=I.x[t+5]/I.x[t+3]-1;A.all+=I.x[t+5]/I.o[t+1]-1;}}
 console.log('--',name,from,to);console.log('bucket'.padEnd(14)+'      n   c>o  o>c1    d2    d3  d4-5  o1>c5 (bps)');
 acc.forEach((A,b)=>A.n&&console.log(String(labels?labels[b]:b).padEnd(14)+String(A.n).padStart(7)+[A.on,A.d1,A.d2,A.d3,A.d5,A.all].map(v=>(v/A.n*1e4).toFixed(1).padStart(6)).join('')));}
const q5=v=>Math.min(4,Math.floor(v*5));
study('IBS quintile',(I,t)=>q5(I.ibs[t]),5,['<.2','.2-.4','.4-.6','.6-.8','>.8']);
study('RSI2',(I,t)=>{const r=I.rsi2[t];return r<5?0:r<10?1:r<20?2:r<50?3:r<80?4:r<90?5:r<95?6:7;},8,['<5','5-10','10-20','20-50','50-80','80-90','90-95','>95']);
study('down streak',(I,t)=>Math.min(5,I.dn[t]),6,['0','1','2','3','4','5+']);
study('IBS<.2 by 200d',(I,t)=>I.ibs[t]<.2?(I.x[t]>I.s200[t]?0:1):-1,2,['above200','below200']);
study('RSI2<10 by 200d',(I,t)=>I.rsi2[t]<10?(I.x[t]>I.s200[t]?0:1):-1,2,['above200','below200']);
study('all days by 200d',(I,t)=>(I.x[t]>I.s200[t]?0:1),2,['above200','below200']);
study('IBS<.2 by VIX',(I,t)=>I.ibs[t]<.2?(V[t]<15?0:V[t]<20?1:V[t]<25?2:V[t]<30?3:4):-1,5,['vix<15','15-20','20-25','25-30','>30']);
study('all days by VIX',(I,t)=>(V[t]<15?0:V[t]<20?1:V[t]<25?2:V[t]<30?3:4),5,['vix<15','15-20','20-25','25-30','>30']);
study('RSI2<10 by VIX',(I,t)=>I.rsi2[t]<10?(V[t]<15?0:V[t]<20?1:V[t]<25?2:V[t]<30?3:4):-1,5,['vix<15','15-20','20-25','25-30','>30']);
for(const[a,b]of[[19940101,19991231],[20000101,20071231],[20080101,20121231],[20130101,20161231]]){study('IBS q',(I,t)=>q5(I.ibs[t]),5,['<.2','.2-.4','.4-.6','.6-.8','>.8'],a,b);study('RSI2',(I,t)=>{const r=I.rsi2[t];return r<10?0:r<30?1:r<70?2:r<90?3:4;},5,['<10','10-30','30-70','70-90','>90'],a,b);}
