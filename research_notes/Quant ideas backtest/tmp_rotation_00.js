const Q=require('./yq.js');const C=Q.cal();console.log(Q.SET,C[0],C[C.length-1],C.length);
for(const c of ['etf','sector','fund'])for(const s of Q.U[c]){const d=Q.load(s);if(!d){console.log(s,'missing');continue;}console.log(s.padEnd(7),c.padEnd(7),d.d[0],d.d[d.n-1],d.n);}
for(const s of ['^VIX','^VIX3M','^TNX','^IRX','^GSPC']){const d=Q.load(s);console.log(s.padEnd(7),d.d[0],d.d[d.n-1],d.n);}
