const L=require('./tmp_rotation_lib.js'),{Q,mapS,rebFlags,mom,cashRet,holdW,topK}=L;
const M=(list,fund)=>list.map(s=>mapS(s,fund));
// p: {fund, off, delay}
function gem(p={}){const us=mapS(p.us||'SPY',p.fund),intl=mapS(p.intl||'EFA',p.fund),bond=mapS(p.bond||'AGG',p.fund),n=p.L||252;
 const mu=mom(us,n),mi=mom(intl,n),cr=cashRet(n),mb=mom(bond,n);const f=rebFlags(p.off??0);
 return holdW([us,intl,bond],f,t=>{if(!(mu[t]===mu[t]&&mi[t]===mi[t]&&mb[t]===mb[t]))return null;const thr=p.zero?0:cr[t];
  if(mu[t]>thr)return mu[t]>=mi[t]?{[us]:1,[intl]:0,[bond]:0}:{[us]:0,[intl]:1,[bond]:0};
  if(p.bondAbs&&!(mb[t]>thr))return{[us]:0,[intl]:0,[bond]:0};return{[us]:0,[intl]:0,[bond]:1};},p.delay||0);}
function gtaa5(p={}){const S=M(p.syms||['SPY','EFA','IEF','DBC','VNQ'],p.fund),n=p.n||200,ms=S.map(s=>mom(s,'sma'+n)),f=rebFlags(p.off??0);
 return holdW(S,f,t=>{const o={};let any=false;S.forEach((s,i)=>{if(ms[i][t]===ms[i][t])any=true;o[s]=ms[i][t]>0?1/S.length:0;});return any?o:null;},p.delay||0);}
function gtaaAgg(p={}){const S=M(p.syms,p.fund),k=p.k||3,ms=S.map(s=>mom(s,p.mom||'avg')),tr=S.map(s=>mom(s,'sma'+(p.n||200))),f=rebFlags(p.off??0);
 return holdW(S,f,t=>{const o={};S.forEach(s=>o[s]=0);const top=topK(S.map((s,i)=>[s,ms[i][t],i]),k);if(!top.length)return null;for(const z of top)if(tr[z[2]][t]>0)o[z[0]]=1/k;return o;},p.delay||0);}
function paa(p={}){const S=M(p.syms,p.fund),safe=mapS(p.safe||'IEF',p.fund),N=S.length,k=p.k||6,a=p.a??2,ms=S.map(s=>mom(s,'sma'+(p.n||252))),f=rebFlags(p.off??0);const all=[...new Set([...S,safe])];
 return holdW(all,f,t=>{if(ms.some(m=>m[t]!==m[t]))return null;const o={};all.forEach(s=>o[s]=0);let n=0;ms.forEach(m=>{if(m[t]>0)n++;});const n1=a*N/4;const bf=Math.min(1,Math.max(0,(N-n)/(N-n1)));
  const top=topK(S.map((s,i)=>[s,ms[i][t]]),k).filter(z=>z[1]>0);for(const z of top)o[z[0]]+=(1-bf)/k;o[safe]+=bf+(1-bf)*(k-top.length)/k;return o;},p.delay||0);}
function vaa(p={}){const O=M(p.off_||['SPY','EFA','EEM','AGG'],p.fund),D=M(p.def||['LQD','IEF','SHY'],p.fund),kind=p.mom||'13612W',mo=O.map(s=>mom(s,kind)),md=D.map(s=>mom(s,kind)),f=rebFlags(p.off??0);const all=[...new Set([...O,...D])];const k=p.k||1;
 return holdW(all,f,t=>{if(mo.some(m=>m[t]!==m[t])||md.some(m=>m[t]!==m[t]))return null;const o={};all.forEach(s=>o[s]=0);
  if(mo.some(m=>!(m[t]>0))){const b=topK(D.map((s,i)=>[s,md[i][t]]),1)[0];if(!p.defAbs||b[1]>0)o[b[0]]=1;}else{for(const z of topK(O.map((s,i)=>[s,mo[i][t]]),k))o[z[0]]+=1/k;}return o;},p.delay||0);}
function daa(p={}){const R=M(p.risky,p.fund),CN=M(p.canary||['EEM','AGG'],p.fund),D=M(p.def||['SHY','IEF','LQD'],p.fund),kind=p.mom||'13612W',k=p.k||6;
 const mr=R.map(s=>mom(s,kind)),mc=CN.map(s=>mom(s,kind)),md=D.map(s=>mom(s,kind)),f=rebFlags(p.off??0);const all=[...new Set([...R,...D])];
 return holdW(all,f,t=>{if(mc.some(m=>m[t]!==m[t])||md.some(m=>m[t]!==m[t]))return null;const cand=R.map((s,i)=>[s,mr[i][t]]).filter(z=>z[1]===z[1]);if(cand.length<Math.min(k,R.length))return null;
  const o={};all.forEach(s=>o[s]=0);let b=0;mc.forEach(m=>{if(!(m[t]>0))b++;});const cf=b/CN.length;const kk=Math.round(k*(1-cf));
  for(const z of topK(cand,kk)){if(p.riskAbs&&!(z[1]>0)){continue;}o[z[0]]+=1/k;}
  let used=0;for(const s in o)used+=o[s];const rest=1-used;if(rest>1e-9){const bd=topK(D.map((s,i)=>[s,md[i][t]]),1)[0];if(!p.defAbs||bd[1]>0)o[bd[0]]+=rest;}return o;},p.delay||0);}
// generic rotation: top k of risky by momentum; a pick must have positive absolute momentum, otherwise its slot goes to the safe asset (if safe's own momentum > 0, else cash)
function rot(p={}){const R=M(p.risky,p.fund),k=p.k,kind=p.mom||'avg',mr=R.map(s=>mom(s,kind)),S=p.safe?M([].concat(p.safe),p.fund):[],ms=S.map(s=>mom(s,p.safeMom||kind)),f=rebFlags(p.off??0);
 const gate=p.gate?mom(mapS(p.gate,p.fund),p.gateMom||'sma200'):null;const all=[...new Set([...R,...S])];const minN=p.minN||R.length;
 return holdW(all,f,t=>{const cand=R.map((s,i)=>[s,mr[i][t]]).filter(z=>z[1]===z[1]);if(cand.length<minN)return null;if(S.length&&ms.some(m=>m[t]!==m[t]))return null;if(gate&&gate[t]!==gate[t])return null;
  const o={};all.forEach(s=>o[s]=0);let safeShare=0;if(gate&&!(gate[t]>0))safeShare=1;else for(const z of topK(cand,k)){if(p.noAbs||z[1]>0)o[z[0]]+=1/k;else safeShare+=1/k;}
  if(safeShare>1e-9&&S.length){const b=topK(S.map((s,i)=>[s,ms[i][t]]),1)[0];if(p.safeNoAbs||b[1]>0)o[b[0]]+=safeShare;}return o;},p.delay||0);}
module.exports={gem,gtaa5,gtaaAgg,paa,vaa,daa,rot};
