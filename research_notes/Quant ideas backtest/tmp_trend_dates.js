const Q=require('./yq.js');
const out=[];for(const c of ['etf','sector','fund'])for(const s of Q.U[c]){const d=Q.load(s);if(!d){out.push(s+' MISSING');continue;}out.push(`${s}:${d.d[0]}-${d.d[d.n-1]}`);}
console.log(out.join('  '));
for(const s of ['^IRX','^TNX','^VIX','^GSPC','DX-Y.NYB','GC=F','CL=F']){const d=Q.load(s);console.log(s,d.d[0],d.d[d.n-1],d.n);}
