const Q=require('./yq.js');const C=Q.cal();console.log(Q.SET,C[0],C[C.length-1],C.length);
for(const c of ['sector','stock']){const out=[];for(const s of Q.U[c]){const d=Q.load(s);out.push(d?`${s}:${d.d[0]}`:`${s}:NONE`);}console.log(c,out.join(' '));}
