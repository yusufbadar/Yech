const Q=require('./yq.js');const M=require('./fam/meanrev.js');
const hbW={SPY:Float64Array.from(Q.aligned('SPY').x,v=>v>0?.5:0),QQQ:Float64Array.from(Q.aligned('QQQ').x,v=>v>0?.5:0)};const W=M.candidates[0].build();
for(const[a,b]of[[20120101,20161231],[20090401,20161231],[20100101,20161231],[20090401,20111231],[20130101,20161231]]){const r=Q.run(W,{from:a,to:b}),h=Q.run(hbW,{from:a,to:b});const cs=Q.cash();let m=0;for(const v of r.r)m+=v;console.log(a,b,JSON.stringify(Q.alpha(r,h)),'mean daily ret bps',(m/r.r.length*1e4).toFixed(3));}
