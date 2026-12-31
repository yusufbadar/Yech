// 3. Stress on my own rebuild (identical weights to theirs): costs, delay, drop best year / best 1% days, sub-periods, same-volatility comparison.
const L=require('./tmp_sk_meanrev_lib.js'),{Q,C,T,f}=L;
const FROM=20000101,S=['SPY','QQQ'];const hold=L.holdBook(S,{from:FROM}),hs=Q.stats(hold);
const rules={two_check:L.twoCheck,trend_or_dip:L.trendOrDip,one_check:L.oneCheck,connors:L.connors};
const PER=[[20000101,20031231],[20040101,20071231],[20080101,20111231],[20120101,20161231]],PER3=[[20000101,20071231],[20080101,20121231],[20130101,20161231]],BULL=[[20030401,20071031],[20090401,20161231]];
function dropBestYear(res){const y={};for(let i=0;i<res.r.length;i++){const k=Math.floor(res.d[i]/10000);y[k]=(y[k]||1)*(1+res.r[i]);}let best=null;for(const k in y)if(best===null||y[k]>y[best])best=k;
 const r=[],d=[];for(let i=0;i<res.r.length;i++)if(Math.floor(res.d[i]/10000)!=best){r.push(res.r[i]);d.push(res.d[i]);}return{best,ret:(y[best]-1)*100,res:{r:Float64Array.from(r),d:Int32Array.from(d)}};}
function dropTopDays(res,frac){const n=res.r.length,k=Math.round(n*frac);const ord=Array.from(res.r.keys()).sort((a,b)=>res.r[b]-res.r[a]).slice(0,k);const cut=new Set(ord);const cs=Q.cash(),pos=new Map();for(let t=0;t<T;t++)pos.set(C[t],t);
 const r=res.r.slice();for(const i of cut)r[i]=cs[pos.get(res.d[i])];return{r,d:res.d};}
for(const name in rules){const W=L.book(rules[name],S);const r=Q.run(W,{from:FROM}),st=Q.stats(r),al=Q.alpha(r,hold);
 console.log('\n=== '+name+' ===');console.log('base   ',Q.fmt(st),'exp',f(r.exposure),'to',f(r.turnover,1),'alpha',al.alphaYr,'t',al.t,'beta',al.beta);
 for(const cm of [2,3,5]){const x=Q.run(W,{from:FROM,costMult:cm});const a=Q.alpha(x,hold);console.log(('cost x'+cm).padEnd(7),Q.fmt(Q.stats(x)),'alpha',a.alphaYr,'t',a.t);Q.logTrial('sk_meanrev',name+' cost x'+cm,{cm},Q.stats(x));}
 for(const k of [1,2,3]){const x=Q.run(L.delay(W,k),{from:FROM});const a=Q.alpha(x,hold);console.log(('delay'+k).padEnd(7),Q.fmt(Q.stats(x)),'alpha',a.alphaYr,'t',a.t);Q.logTrial('sk_meanrev',name+' delay'+k,{k},Q.stats(x));
  if(k===1){const x2=Q.run(L.delay(W,1),{from:FROM,costMult:2});const a2=Q.alpha(x2,hold);console.log('delay1 + cost x2',Q.fmt(Q.stats(x2)),'alpha',a2.alphaYr,'t',a2.t);}}
 {const x=Q.run(W,{from:FROM,lag:'close'});const a=Q.alpha(x,hold);console.log('nextClose',Q.fmt(Q.stats(x)),'alpha',a.alphaYr,'t',a.t);}
 {const db=dropBestYear(r);const hb={r:hold.r.filter((_,i)=>Math.floor(hold.d[i]/10000)!=db.best),d:hold.d.filter(d=>Math.floor(d/10000)!=db.best)};const a=Q.alpha(db.res,hb);console.log('drop best year',db.best,'('+f(db.ret,1)+'%)',Q.fmt(Q.stats(db.res)),'alpha',a.alphaYr,'t',a.t,'| hold w/o that year Sharpe',Q.stats(hb).sharpe);}
 for(const fr of [.01,.02]){const x=dropTopDays(r,fr);const a=Q.alpha(x,hold);console.log('drop best '+fr*100+'% days',Q.fmt(Q.stats(x)),'alpha',a.alphaYr,'t',a.t);}
 // same volatility: one fixed scale (full-period vol ratio, capped at 2)
 const sc=Math.min(2,hs.vol/st.vol);const rs=Q.run(L.scaleW(W,sc),{from:FROM}),ss=Q.stats(rs);console.log('scaled x'+f(sc),Q.fmt(ss),'| hold',Q.fmt(hs));
 const rows=(P,tag)=>{for(const [a,b] of P){const x=L.slice(r,a,b),h=L.slice(hold,a,b),xs=L.slice(rs,a,b);const sx=Q.stats(x),sh=Q.stats(h),sxs=Q.stats(xs),al=Q.alpha(x,h);
   console.log(tag,a,b,'strat Sh',f(sx.sharpe),'cagr',f(sx.cagr),'| hold Sh',f(sh.sharpe),'cagr',f(sh.cagr),'vol',f(sh.vol),'| scaled cagr',f(sxs.cagr),'vol',f(sxs.vol),'dd',sxs.maxdd,'| alpha',al.alphaYr,'t',al.t,'beta',al.beta,sxs.cagr>sh.cagr?'MORE':'LESS');}};
 rows(PER,'4y');rows(PER3,'3p');rows(BULL,'bull');
 // by year
 const yrs=[];for(let y=2000;y<=2016;y++){const x=L.slice(r,y*10000,y*10000+1231),h=L.slice(hold,y*10000,y*10000+1231);const cx=x.r.reduce((p,v)=>p*(1+v),1)-1,ch=h.r.reduce((p,v)=>p*(1+v),1)-1;yrs.push(y+':'+(cx*100).toFixed(0)+'/'+(ch*100).toFixed(0));}
 console.log('year strat/hold %:',yrs.join(' '));}
