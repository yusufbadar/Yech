// validate the rule-based holiday calendar against the real NYSE calendar (dates only)
const L=require('./tmp_calendar_lib.js');const C=L.Q.cal();const S=new Set(C);
let miss=[],extra=[];for(let d=C[0];d<=C[C.length-1];d=L.addDays(d,1)){const r=L.isTD(d),a=S.has(d);if(r&&!a)miss.push(d);if(!r&&a)extra.push(d);}
console.log('rule says open but market closed:',miss.length,miss.join(' '));console.log('rule says closed but market open:',extra.length,extra.join(' '));
const {F,T}=L.dates();console.log(JSON.stringify(F[T]));console.log(JSON.stringify(F[T-1]));
// check tdr rule vs actual
let bad=0;for(let t=0;t<T-25;t++){let k=0;for(let u=t+1;u<T&&Math.floor(C[u]/100)===Math.floor(C[t]/100);u++)k++;if(k!==F[t].tdr)bad++;}console.log('tdr mismatches',bad,'of',T);
