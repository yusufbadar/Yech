// 1. Rebuild all four candidates from the written rule and compare weights day by day with the family's module.
const L=require('./tmp_sk_meanrev_lib.js'),{Q,C,T}=L;const M=require('./fam/meanrev.js');
const mine={meanrev_two_check_dip:L.twoCheck,meanrev_trend_or_dip:L.trendOrDip,meanrev_one_check_dip:L.oneCheck,meanrev_connors_rsi2_200:L.connors};
let i0=0;while(C[i0]<20000101)i0++;
for(const c of M.candidates){const A=c.build(),B=L.book(mine[c.name]);let diff=0,n=0,first=null,inA=0,inB=0;
 for(const s of c.traded)for(let t=i0;t<T;t++){n++;if(A[s][t]>0)inA++;if(B[s][t]>0)inB++;if(Math.abs(A[s][t]-B[s][t])>1e-9){diff++;if(!first)first=[s,C[t],A[s][t],B[s][t]];}}
 const ra=Q.stats(Q.run(A,{from:20000101})),rb=Q.stats(Q.run(B,{from:20000101}));
 console.log(c.name.padEnd(26),'days',n,'differ',diff,'in(theirs)',inA,'in(mine)',inB,'first',JSON.stringify(first),'| theirs',Q.fmt(ra),'| mine',Q.fmt(rb));}
// their headline numbers
const W=M.candidates[0].build();const r=Q.run(W,{from:20000101});const h=L.holdBook(['SPY','QQQ'],{from:20000101});
console.log('two-check',Q.fmt(Q.stats(r)),'exp',r.exposure.toFixed(2),'to',r.turnover.toFixed(1));console.log('hold SPY+QQQ',Q.fmt(Q.stats(h)));console.log('alpha vs same hold',JSON.stringify(Q.alpha(r,h)),'vs SPY',JSON.stringify(Q.alpha(r,Q.hold('SPY',{from:20000101}))));
// data sanity for SPY/QQQ opens and ranges
for(const s of ['SPY','QQQ']){const D=Q.load(s);let bad=0,flat=0,oeqpc=0,byDec={};for(let i=1;i<D.n;i++){const dec=Math.floor(D.d[i]/50000)*5;byDec[dec]=byDec[dec]||{n:0,bad:0,flat:0,oeq:0};const b=byDec[dec];b.n++;if(D.o[i]>D.h[i]*1.0001||D.o[i]<D.l[i]*.9999||D.x[i]>D.h[i]*1.0001||D.x[i]<D.l[i]*.9999){bad++;b.bad++;}if(D.h[i]===D.l[i]){flat++;b.flat++;}if(Math.abs(D.o[i]/D.x[i-1]-1)<1e-9){oeqpc++;b.oeq++;}}
 console.log(s,'first',D.d[0],'bars',D.n,'open/close outside range',bad,'flat range',flat,'open==prev close',oeqpc,JSON.stringify(byDec));}
