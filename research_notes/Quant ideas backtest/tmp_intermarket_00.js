const Q=require('./yq.js');const C=Q.cal();console.log(Q.SET,C[0],C[C.length-1],C.length);
for(const c in Q.U){if(c==='stock'||c==='crypto')continue;for(const s of Q.U[c]){const d=Q.load(s);if(!d){console.log(s,'MISSING');continue;}console.log(c.padEnd(7),s.padEnd(10),d.d[0],d.d[d.n-1],d.n,d.x[d.n-1].toFixed(2));}}
