// Are the alpha t-values honest? Daily OLS t (engine) vs White-robust t vs t on 21-day blocks. Also 60/40 same-vol table for the three candidates.
const L=require('./tmp_sk_trend_lib.js'),Q=L.Q;const C=Q.cal(),T=C.length,cs=Q.cash(),idx=new Map();for(let t=0;t<T;t++)idx.set(C[t],t);
function pair(res,ben){const bm=new Map();for(let i=0;i<ben.r.length;i++)bm.set(ben.d[i],ben.r[i]);const X=[],Y=[];for(let i=0;i<res.r.length;i++){const b=bm.get(res.d[i]);if(b===undefined)continue;const c=cs[idx.get(res.d[i])];X.push(b-c);Y.push(res.r[i]-c);}return[X,Y];}
function ols(X,Y,robust){const n=X.length;let mx=0,my=0;for(let i=0;i<n;i++){mx+=X[i];my+=Y[i];}mx/=n;my/=n;let sxx=0,sxy=0;for(let i=0;i<n;i++){sxx+=(X[i]-mx)**2;sxy+=(X[i]-mx)*(Y[i]-my);}const b=sxy/sxx,a=my-b*mx;
 if(!robust){let se=0;for(let i=0;i<n;i++)se+=(Y[i]-a-b*X[i])**2;return{a,t:a/Math.sqrt(se/(n-2)*(1/n+mx*mx/sxx))};}
 // White: var(a) from sandwich with regressors [1, x]
 let m00=0,m01=0,m11=0;for(let i=0;i<n;i++){const e=Y[i]-a-b*X[i],e2=e*e;m00+=e2;m01+=e2*X[i];m11+=e2*X[i]*X[i];}const sx=mx*n,sx2=sxx+n*mx*mx,det=n*sx2-sx*sx,i00=sx2/det,i01=-sx/det;const va=i00*i00*m00+2*i00*i01*m01+i01*i01*m11;return{a,t:a/Math.sqrt(va)};}
function blocks(X,Y,k){const x=[],y=[];for(let i=0;i+k<=X.length;i+=k){let a=0,b=0;for(let j=0;j<k;j++){a+=X[i+j];b+=Y[i+j];}x.push(a);y.push(b);}return[x,y];}
const mix=(a,b,from)=>{const W={[a]:new Float64Array(T),[b]:new Float64Array(T)},x=Q.aligned(a),y=Q.aligned(b);for(let t=0;t<T;t++){W[a][t]=x.x[t]>0?.6:0;W[b][t]=y.x[t]>0?.4:0;}return Q.run(W,{from});};
const rows=[['sized long vs twin',Q.run(L.build(L.SLOTS,{sized:true,avail:true}),{from:19870601}),Q.run(L.build(L.SLOTS,{sized:true,avail:true,always:true}),{from:19870601})],
 ['sized long vs VFINX',Q.run(L.build(L.SLOTS,{sized:true,avail:true}),{from:19870601}),Q.hold('VFINX',{from:19870601})],
 ['sized long vs 60/40',Q.run(L.build(L.SLOTS,{sized:true,avail:true}),{from:19870601}),mix('VFINX','VUSTX',19870601)],
 ['equal long vs twin',Q.run(L.build(L.SLOTS,{avail:true}),{from:19870601}),Q.run(L.build(L.SLOTS,{avail:true,always:true}),{from:19870601})],
 ['equal long vs 60/40',Q.run(L.build(L.SLOTS,{avail:true}),{from:19870601}),mix('VFINX','VUSTX',19870601)],
 ['SPY 1994+ vs SPY',Q.run(L.build(['SPY'],{}),{from:19940201}),Q.hold('SPY',{from:19940201})],
 ['VFINX 1981+ vs VFINX',Q.run(L.build(['VFINX'],{}),{from:19810101}),Q.hold('VFINX',{from:19810101})]];
for(const [nm,r,b] of rows){const [X,Y]=pair(r,b),d=ols(X,Y),w=ols(X,Y,true),[x2,y2]=blocks(X,Y,21),m=ols(x2,y2),mw=ols(x2,y2,true),[x3,y3]=blocks(X,Y,63),qd=ols(x3,y3,true);
 console.log(`${nm.padEnd(24)} alpha ${(d.a*252*100).toFixed(2)}%/yr | daily t ${d.t.toFixed(2)} | daily robust t ${w.t.toFixed(2)} | 21-day blocks: alpha ${(m.a*12*100).toFixed(2)}% t ${m.t.toFixed(2)} robust ${mw.t.toFixed(2)} | 63-day blocks robust t ${qd.t.toFixed(2)} (alpha ${(qd.a*4*100).toFixed(2)}%)`);}
