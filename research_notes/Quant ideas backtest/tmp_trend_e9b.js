const L=require('./tmp_trend_lib.js');const {Q,pos}=L;const T=Q.cal().length;
let win=0,n=0,sa=0,st_=0;for(const s of Q.U.stock){const a=Q.aligned(s);let t0=0;while(t0<T&&!(a.x[t0]>0))t0++;if(T-t0<1000)continue;const from=Q.cal()[t0+260];const h=Q.hold(s,{from}),r=Q.run({[s]:pos(s,'smab',[200,.02],{mode:'lf'})},{from});const al=Q.alpha(r,h);n++;sa+=al.alphaYr;st_+=al.t;if(Q.stats(r).sharpe>Q.stats(h).sharpe)win++;}
console.log(`per stock: trend Sharpe beats holding in ${win}/${n}; mean alpha ${(sa/n).toFixed(2)}%/yr mean t ${(st_/n).toFixed(2)}`);
Q.logTrial('trend','single_stock_smab200',{n,win},null);
