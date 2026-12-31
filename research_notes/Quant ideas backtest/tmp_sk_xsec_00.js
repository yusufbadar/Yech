// skeptic xsec: data sanity for the stock list (dev data only)
const Q=require('./yq.js');const C=Q.cal(),T=C.length;console.log(Q.SET,C[0],C[T-1],T);
const L=Q.U.stock;let have=0,rows=[];
for(const s of L){const d=Q.load(s);if(!d||!d.n){rows.push(s+':none');continue;}have++;
 let badO=0,oeqc=0,gaps=0,big=0;for(let i=1;i<d.n;i++){if(!(d.o[i]>0)||d.o[i]>d.h[i]*1.001||d.o[i]<d.l[i]*0.999)badO++;if(d.o[i]===d.x[i])oeqc++;const r=d.x[i]/d.x[i-1]-1;if(Math.abs(r)>.35)big++;}
 const a=Q.aligned(s);let miss=0,started=false;for(let t=0;t<T;t++){if(a.ok[t])started=true;else if(started)miss++;}
 rows.push(`${s.padEnd(6)} ${d.d[0]} n ${d.n} badOpen ${badO} open==close ${oeqc} missDays ${miss} |ret|>35% ${big}`);}
console.log('have',have,'of',L.length);console.log(rows.join('\n'));
// count eligible by year
for(const y of [1981,1982,1985,1990,1995,2000,2005,2010,2016]){let t=0;while(t<T&&C[t]<y*10000+101)t++;let k=0;for(const s of L){const a=Q.aligned(s);if(a&&a.x[t]>0&&t>=252&&a.x[t-252]>0)k++;}console.log(y,'eligible',k);}
