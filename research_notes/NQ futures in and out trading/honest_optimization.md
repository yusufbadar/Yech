# Honest optimization: testing thousands of trading rules on Nasdaq futures without fooling yourself

Written 2026-12-21. "Own calculation" and "own simulation" mean numbers I computed in Node for these notes; they are not from a paper. "Search summary only" means I saw the claim in a search result and did not open the source.

## Objective: the test protocol to code today

### Takeaway
Test every rule on its edge over holding, not on its raw return. Correct for all rules tried, then use a locked holdout once as a veto. With 5,000 rules and 20 years of daily data, pure luck gives a best annual Sharpe of about 0.83, and about 1.19 is needed to pass a 95% deflated Sharpe test.

### Cited Findings
The formulas and their sources are in the sections below. The thresholds that come from sources are:
- PBO above 0.05 is a customary reject level — [Bailey, Borwein, Lopez de Prado, Zhu, section 3.1](https://escholarship.org/content/qt4w1110bb/qt4w1110bb.pdf). A looser gate of PBO <= 0.50 is used by [a 2026 arXiv paper](https://arxiv.org/html/2608.23808).
- DSR of at least 0.95 is used as the pass level — [arXiv 2608.27734](https://arxiv.org/html/2608.27734)
- t-statistic of at least 3.0 instead of 2.0 for a newly mined factor (search summary only) — [Harvey, Liu, Zhu, NBER 20592](https://nber.org/papers/w20592)

### Inferences
The protocol. Steps marked (J) use a threshold that is my judgement, not a published rule.

1. **Freeze the plan first.** Write down the rule families, parameter grid, costs, benchmark, main metric and holdout dates. Log every variant ever run, including earlier sessions and hand tweaks. That count is N.
2. **Split the data.** Daily bars: develop on the first ~20 years and lock the last ~5. Do not plot or score the locked part. For 4-5 years of 1-minute bars, test at most ~25-45 variants, or use the minute data only to check fills for a rule already chosen on daily bars.
3. **Build net daily returns for every variant** on the same dates, with zeros when flat, after commission and slippage. Signals use only past bars and fill on the next bar.
4. **Convert to edge over holding.** For variant k: `beta_k = cov(r_k, r_b) / var(r_b)` and `d_k,t = r_k,t - beta_k * r_b,t`. Here r_b is buy-and-hold of the same contract. Run steps 5-7 on d_k, never on raw r_k.
5. **Pick a plateau, not the peak (J).** Score each parameter cell by the median score of itself and its one-step neighbours. Reject a cell if any one-step neighbour has negative alpha, or if the neighbour median is under 70% of the cell's own score.
6. **Search-wide tests on all N variants.** All of these must hold:
   - Hansen SPA p < 0.05, with White's Reality Check p reported beside it.
   - PBO (CSCV, S = 16) < 0.05 to pass. Treat 0.05-0.20 as "unproven" and above 0.20 as fail (J).
   - DSR on the edge series >= 0.95. Report it for raw N and for an estimated effective N. If only the effective-N version passes, call it "unproven".
7. **Benchmark tests on the one chosen rule.** All must hold: alpha > 0 with Newey-West t >= 3.0; 90% paired block-bootstrap interval for (Sharpe_rule - Sharpe_hold) entirely above 0; ending wealth above holding after scaling to equal volatility.
8. **Robustness (J).** Alpha must stay positive with costs doubled, with one extra bar of delay, in at least 3 of 4 equal sub-periods, after deleting the 10 best days, and with the same untouched parameters in at least 2 of ES, RTY and YM. It must also beat 95% of 1,000 day-shifted or random-entry copies with the same holding times.
9. **Open the holdout once, for one rule.** Pass means alpha > 0 and a Sharpe gap over holding > 0. A fail ends that rule. If you tweak and look again, the holdout is now development data.
10. **Label the result.** All pass: "beat holding in this test". Steps 6 or 7 fail: "not distinguishable from luck", however good the chart looks. Plan on 50-75% less edge live, then forward-test on paper.

If nothing passes, report that. Searching harder does not fix it, because each new round raises N and the hurdle.

**Tested JavaScript** is at the end of this section. My checks on simulated data (own simulation):
- 100 or 400 no-edge runs: SPA rejected 6.5-8% and Reality Check 6-7% at the 5% level. That is close to the target, slightly too lenient with only 300 resamples.
- 3 rules with a true information ratio of 1.5 hidden among 200, 10 years: SPA found an edge in 100 of 100 runs, and mean PBO fell from 0.48 to 0.00.
- Speed: SPA on 1,000 variants x 6,300 days x 1,000 resamples took 3.9 seconds. PBO at S = 16 on the same data took 0.3 seconds.

```js
// R: array of N Float64Array(T) daily returns. All Sharpe ratios are per day unless "ann".
function normCdf(x){const z=Math.abs(x)/Math.SQRT2,t=1/(1+z/2);
 const r=t*Math.exp(-z*z-1.26551223+t*(1.00002368+t*(0.37409196+t*(0.09678418+t*(-0.18628806+t*(0.27886807+t*(-1.13520398+t*(1.48851587+t*(-0.82215223+t*0.17087277)))))))));
 return x>=0?1-r/2:r/2;}
function normInv(p){let lo=-10,hi=10;for(let i=0;i<80;i++){const m=(lo+hi)/2;normCdf(m)<p?lo=m:hi=m;}return(lo+hi)/2;}
const EG=0.5772156649015329;
const eMaxZ=N=>N<=1?0:(1-EG)*normInv(1-1/N)+EG*normInv(1-1/(N*Math.E));
function mom(x){const T=x.length;let m=0;for(const v of x)m+=v;m/=T;let a=0,b=0,c=0;for(const v of x){const d=v-m;a+=d*d;b+=d*d*d;c+=d*d*d*d;}
 a/=T;const s=Math.sqrt(a);return{T,m,s,sr:m/s,sk:b/T/(s*a),ku:c/T/(a*a)};}
function psr(x,sr0){const q=mom(x);return normCdf((q.sr-sr0)*Math.sqrt(q.T-1)/Math.sqrt(1-q.sk*q.sr+(q.ku-1)/4*q.sr*q.sr));}
function dsr(R,best,N=R.length){const s=R.map(x=>mom(x).sr),m=s.reduce((a,b)=>a+b)/s.length;
 const V=s.reduce((a,b)=>a+(b-m)**2,0)/(s.length-1);return psr(R[best],Math.sqrt(V)*eMaxZ(N));}
function pbo(R,S=16){const N=R.length,L=Math.floor(R[0].length/S),A=new Float64Array(N*S),B=new Float64Array(N*S);
 for(let n=0;n<N;n++)for(let s=0;s<S;s++)for(let t=s*L;t<(s+1)*L;t++){A[n*S+s]+=R[n][t];B[n*S+s]+=R[n][t]**2;}
 const h=L*S/2,sh=(a,b)=>{const m=a/h;return m/Math.sqrt(b/h-m*m);};let c=0,bad=0,loss=0;const o=new Float64Array(N);
 const ta=new Float64Array(N),tb=new Float64Array(N);for(let n=0;n<N;n++)for(let s=0;s<S;s++){ta[n]+=A[n*S+s];tb[n]+=B[n*S+s];}
 for(let k=0;k<1<<S;k++){let q=k,cnt=0;while(q){cnt+=q&1;q>>=1;}if(cnt!==S/2)continue;const id=[];for(let s=0;s<S;s++)if(k>>s&1)id.push(s);
  let bi=-1,bv=-1e9;for(let n=0;n<N;n++){let a=0,b=0;for(const s of id){a+=A[n*S+s];b+=B[n*S+s];}const v=sh(a,b);o[n]=sh(ta[n]-a,tb[n]-b);if(v>bv){bv=v;bi=n;}}
  let r=1;for(let n=0;n<N;n++)if(o[n]<o[bi])r++;const w=r/(N+1);c++;if(Math.log(w/(1-w))<=0)bad++;if(o[bi]<0)loss++;}
 return{combos:c,pbo:bad/c,probLoss:loss/c};}
// stationary bootstrap blocks: list of [start,len], mean block length L, circular
function blocks(T,L,rnd){const out=[];let n=0;while(n<T){let l=1+Math.floor(Math.log(1-rnd())/Math.log(1-1/L));if(n+l>T)l=T-n;out.push([Math.floor(rnd()*T),l]);n+=l;}return out;}
// D: N series of daily edge over benchmark (positive = better). Returns White RC and Hansen SPA p-values.
function realityCheck(D,{L=20,B=1000,rnd=Math.random}={}){const N=D.length,T=D[0].length,P=[],m=new Float64Array(N),w=new Float64Array(N);
 for(let k=0;k<N;k++){const d=D[k],p=new Float64Array(2*T+1);for(let t=0;t<2*T;t++)p[t+1]=p[t]+d[t%T];P.push(p);m[k]=p[T]/T;
  let v=0;for(let i=0;i<=Math.min(T-1,8*L);i++){let g=0;for(let t=i;t<T;t++)g+=(d[t]-m[k])*(d[t-i]-m[k]);g/=T;const q=1-1/L,kw=(1-i/T)*q**i+(i/T)*q**(T-i);v+=(i?2*kw:1)*g;}
  w[k]=Math.sqrt(Math.max(v,1e-18));}
 const rt=Math.sqrt(T),thr=-Math.sqrt(2*Math.log(Math.log(T)));let V=-1e9,Z=0;for(let k=0;k<N;k++){V=Math.max(V,rt*m[k]);Z=Math.max(Z,rt*m[k]/w[k]);}
 let rc=0,sp=0;for(let b=0;b<B;b++){const bl=blocks(T,L,rnd);let v=-1e9,z=0;for(let k=0;k<N;k++){const p=P[k];let s=0;for(const[a,l]of bl)s+=p[a+l]-p[a];s/=T;
   v=Math.max(v,rt*(s-m[k]));const g=rt*m[k]/w[k]>=thr?m[k]:0;z=Math.max(z,rt*(s-g)/w[k]);}
  if(v>=V)rc++;if(z>=Z)sp++;}
 return{rcP:(rc+1)/(B+1),spaP:(sp+1)/(B+1)};}
// paired block bootstrap of Sharpe(strategy)-Sharpe(benchmark), annualised, and of log-wealth gap
function pairBoot(x,y,{L=20,B=5000,rnd=Math.random}={}){const T=x.length,f=(ix)=>{let a=0,b=0,c=0,d=0,w=0;for(const i of ix){a+=x[i];b+=x[i]**2;c+=y[i];d+=y[i]**2;w+=Math.log((1+x[i])/(1+y[i]));}
  a/=T;c/=T;return[Math.sqrt(252)*(a/Math.sqrt(b/T-a*a)-c/Math.sqrt(d/T-c*c)),w/T*252];};
 const all=[...Array(T).keys()],o=f(all),S=[],W=[];for(let k=0;k<B;k++){const ix=[];for(const[a,l]of blocks(T,L,rnd))for(let j=0;j<l;j++)ix.push((a+j)%T);const r=f(ix);S.push(r[0]);W.push(r[1]);}
 S.sort((a,b)=>a-b);W.sort((a,b)=>a-b);const q=(A,p)=>A[Math.floor(p*(B-1))];return{dSR:o[0],dSR90:[q(S,.05),q(S,.95)],logGap:o[1],logGap90:[q(W,.05),q(W,.95)]};}
// alpha regression with Newey-West t-stat
function alphaNW(x,y,lag=10){const T=x.length,mx=mom(x).m,q=mom(y);let c=0;for(let t=0;t<T;t++)c+=(x[t]-mx)*(y[t]-q.m);const beta=c/T/(q.s*q.s),a=mx-beta*q.m;
 const u=new Float64Array(T);for(let t=0;t<T;t++)u[t]=(x[t]-a-beta*y[t])*(1-q.m*(y[t]-q.m)/(q.s*q.s));
 let v=0;for(let i=0;i<=lag;i++){let g=0;for(let t=i;t<T;t++)g+=u[t]*u[t-i];v+=(i?2*(1-i/(lag+1)):1)*g/T;}
 return{beta,alphaAnn:a*252,t:a/Math.sqrt(v/T)};}
module.exports={normCdf,normInv,eMaxZ,mom,psr,dsr,pbo,blocks,realityCheck,pairBoot,alphaNW};
```

### Gaps
- No source gives one agreed end-to-end protocol with these exact steps. The combination is mine.
- The code was tested on simulated normal returns only, not on real NQ data.

## Exact formulas, and how to count the effective number of trials

### Takeaway
All the tests ask whether the best result beats what the best of N lucky rules would show. Bootstrap tests (SPA) handle correlated rules automatically, so use SPA as the main test and treat the effective-N estimate as a secondary check.

### Cited Findings
**Expected best Sharpe from luck, and minimum backtest length**
- `E[max_N] = (1 - g) * Zinv(1 - 1/N) + g * Zinv(1 - 1/(N*e))`, where g = 0.5772 and Zinv is the inverse normal CDF — [R translation of Bailey et al.](https://timelyportfolio.github.io/research_lopezdePrado)
- `MinBTL (years) = (E[max_N] / target annual Sharpe)^2`. For N = 45 and target 1 it gives 4.998 years — [same page](https://timelyportfolio.github.io/research_lopezdePrado)
- With 5 years of daily data, no more than 45 independent variations should be tried, or the winner is likely to show a Sharpe of 1 by chance. With 2 years the limit is 7 (search summary only) — [Bailey et al.](https://carmamaths.org/jon/backtest.pdf)
- Shortcut upper bound: `MinBTL < 2 ln(N) / E[max]^2`, where E[max] is the target Sharpe (search summary only) — [Bailey et al.](https://carmamaths.org/jon/backtest.pdf)

**Probabilistic and deflated Sharpe ratio**
- `PSR(SR*) = Phi( (SR - SR*) * sqrt(T-1) / sqrt(1 - skew*SR + ((kurt-1)/4)*SR^2) )`. SR is per observation, not annualised, and kurt is 3 for a normal distribution — [arXiv 2608.27734](https://arxiv.org/html/2608.27734), and the same in [an MQL5 implementation](https://www.mql5.com/en/articles/24150)
- `DSR = PSR(SR0)` with `SR0 = sqrt(V) * E[max_N]`, where V is the variance of the Sharpe ratios across the trials — [arXiv 2608.27734](https://arxiv.org/html/2608.27734)
- The original paper is Bailey and Lopez de Prado (2014) — [SSRN 2460551](https://papers.ssrn.com/abstract=2460551) (the page refused my request, so the formulas above come from the two implementations).

**Probability of backtest overfitting (CSCV)** — all from [Bailey, Borwein, Lopez de Prado, Zhu](https://escholarship.org/content/qt4w1110bb/qt4w1110bb.pdf)
- Put the returns in a matrix of T rows (days) by N columns (variants). Cut the rows into S equal blocks, S even.
- For every way of choosing S/2 blocks as in-sample: pick the variant with the best in-sample score, then find its rank among all N on the other blocks.
- `w = rank / (N + 1)`, `logit = ln(w / (1 - w))`, `PBO = share of combinations with logit <= 0`. That is how often the in-sample winner lands below the out-of-sample median.
- The authors call S = 16 a reasonable value in most cases. The paper prints 12,780 combinations for it, but 16 choose 8 is 12,870 (own calculation), so the printed figure looks like a typo.
- Leaving trials out makes overfitting look smaller. Adding trials that are doomed to fail also biases the result.

**White's Reality Check and Hansen's SPA**, with d = daily edge over the benchmark
- White: `V = max_k sqrt(T)*mean(d_k)`. Bootstrap copies: `V* = max_k sqrt(T)*(mean(d*_k) - mean(d_k))`. The p-value is the share of V* at or above V. This is the standard form; I did not open White (2000).
- Hansen divides each term by its standard error w_k. SPA is described as a studentized Reality Check that is less affected by poor rules (search summary only) — [forecastdom documentation](https://rdrr.io/cran/forecastdom/man/spa_test.html)
- SPA recentring rule: subtract mean(d_k) if `mean(d_k) >= -sqrt( (2 * w_k^2 / T) * ln(ln(T)) )`, otherwise subtract 0 — [source code of the arch package](https://raw.githubusercontent.com/bashtage/arch/main/arch/bootstrap/multiple_comparison.py)
- `w_k^2 = R(0) + 2 * sum over i of weight_i * R(i)`, with `weight_i = (1 - i/T)*q^i + (i/T)*q^(T-i)`, `q = 1 - 1/L`, where R(i) is the autocovariance at lag i and L is the mean block length. Defaults there: 1,000 resamples and L = sqrt(T) — [arch source code](https://raw.githubusercontent.com/bashtage/arch/main/arch/bootstrap/multiple_comparison.py)
- The data-driven block length grows with T^(1/3): `L = (2*G^2/D)^(1/3) * T^(1/3)` (search summary only) — [Patton's R code](https://public.econ.duke.edu/~ap172/ppw.R.txt)

**Harvey and Liu haircut**
- `t = annual Sharpe * sqrt(years)`. Get the two-sided p-value. Bonferroni: `p_adj = min(N * p, 1)`. Convert p_adj back to a t, then to a Sharpe. The haircut is the percentage lost — formulas as coded in [a community R script](https://gist.github.com/jaymon0703/50a170e4e37da951ea1192888418c82a), method described by [Man Group](https://www.man.com/insights/backtesting)
- The usual flat 50% discount is wrong: the haircut is small for very high Sharpe ratios and heavy for marginal ones — [Man Group on Harvey and Liu](https://www.man.com/insights/backtesting)

**Effective number of trials**
- Lopez de Prado (2018) proposes clustering similar strategies and using the number of clusters as N. The eigenvalues of the correlation matrix are another route (search summary only) — [Wikipedia](https://en.wikipedia.org/wiki/Deflated_Sharpe_ratio) (the page returned 404 when I opened it)
- The verdict can turn on this choice. In one example DSR was 90.6% at N = 56 and 95.2% at N = 7 — [MQL5](https://www.mql5.com/en/articles/24150)
- One recent paper avoids the problem by using the raw count of every evaluation in a trial ledger — [arXiv 2608.27734](https://arxiv.org/html/2608.27734)

### Inferences
**Worked example: 5,000 variants, 20 years of daily data (T = 5,040). Own calculation.**

| Quantity | Value |
|---|---|
| E[max_N] for N = 5,000 | 3.688 |
| Best annual Sharpe expected from luck, 3.688 / sqrt(20) | 0.825 |
| Same with 25 years / 5 years | 0.738 / 1.649 |
| MinBTL for a target Sharpe of 1.0 / 0.5 | 13.6 / 54.4 years |
| Shortcut bound 2 ln(5000) for a target of 1 | 17.0 years |
| Bonferroni 5% one-sided cutoff | z = 4.265, annual Sharpe 0.954 |
| Annual Sharpe needed for DSR >= 0.95, normal returns | 1.193 |
| Same with skew -0.5, kurtosis 10 | 1.202 |
| Same if N = 100 instead of 5,000 | 0.934 |

The luck rows assume independent, no-skill variants and `V = 1/T`. In real use, V is measured from the trials.

| Observed annual Sharpe, 20 years, N = 5,000 | t | Adjusted p | Sharpe after haircut | Haircut |
|---|---|---|---|---|
| 0.8 | 3.58 | 1.00 | 0.00 | 100% |
| 1.0 | 4.47 | 0.039 | 0.46 | 54% |
| 1.2 | 5.37 | 0.0004 | 0.79 | 34% |

- **These hurdles apply to the Sharpe of the edge series.** On raw returns, a long-only Nasdaq rule inherits the market's rise and looks skilled. In my simulation of 300 random in/out timers over 10 years, the best one passed DSR >= 0.95 on raw returns in 46% of runs, although none had skill. On the edge series it passed in 0%.
- **DSR >= 0.95 is strict.** It needs z of about 5.33 here, against 4.27 for Bonferroni. In my simulations it rejected no-skill winners at least 99% of the time but also missed weak real edges. That is why SPA is the main test.
- **Do not count correlation twice.** The formula `N_eff = rho + (1 - rho) * M` is, from memory, in the appendix of the DSR paper; I could not confirm it. For equally correlated trials, simulation shows the measured V already shrinks the hurdle by sqrt(1 - rho). With rho = 0.5 and 5,000 trials, the simulated mean maximum was 2.59, against 2.61 from sqrt(1 - rho) x E[max_5000]. Using measured V with raw N is therefore reasonable, and cutting N as well makes the test more lenient.
- A simple clustering version: compute distance `sqrt(0.5 * (1 - corr))` between edge series, cluster, choose the cluster count with the best silhouette score, and use it as the lower N.

### Gaps
- I did not open White (2000), Hansen (2005) or the DSR paper. The SPA rule comes from a widely used open-source implementation.
- I could not confirm the average-correlation formula for effective N from a readable source.

## Walk-forward, one locked holdout, or combinatorial purged cross-validation

### Takeaway
For ~25 years of daily bars, use CSCV/PBO plus walk-forward for development and keep one holdout for a single final look. For 4-5 years of 1-minute bars, no split can rescue a large search, because calendar years limit the evidence, not the number of bars.

### Cited Findings
- The PBO authors list problems with a holdout: public data has usually been seen already, researchers remember how markets moved in that period, small samples prove little, different holdouts give different answers, and it ignores how many trials were run — [Bailey, Borwein, Lopez de Prado, Zhu](https://escholarship.org/content/qt4w1110bb/qt4w1110bb.pdf)
- They cite advice not to use a holdout with fewer than 1,000 observations — [same paper](https://escholarship.org/content/qt4w1110bb/qt4w1110bb.pdf)
- Changing a model after seeing its holdout score ties the model to that holdout and breaks the method's assumption — [Google Research](https://research.google/blog/the-reusable-holdout-preserving-validity-in-adaptive-data-analysis/)
- A synthetic-data study by Arian, Norouzi and Seco (2024) found that combinatorial purged cross-validation (CPCV) had lower PBO and higher DSR than walk-forward, and that walk-forward was weaker at preventing false discoveries (search summary only) — [paper copy](https://www.scribd.com/document/725401650/SSRN-id4778909)
- CPCV cuts the data into n groups and tests every combination of k groups. With n = 6 and k = 2 there are 15 folds, and each group is tested in 5 of them. Purging drops training bars next to each test block. An embargo drops extra bars after it — [fynance documentation](https://fynance.readthedocs.io/en/latest/generated/fynance.data.combinatorial_purged_cv.html)
- One walk-forward design uses 3 rolling folds with a 5-day purge gap, starts each test flat, and passes if at least 2/3 of folds pass. It is a single USDJPY case study that assumed ideal execution — [arXiv 2603.09219](https://arxiv.org/html/2603.09219)

### Inferences
| Method | Good for | Main weakness | Use here |
|---|---|---|---|
| Walk-forward | Mimics live re-tuning | One path, and the regime order matters | Yes, yearly steps, 10-year window |
| CSCV / PBO | Measures the whole search | Trains on the future; not a trading simulation | Yes, main overfit check |
| CPCV | Many test paths for fitted models | Needs purging; adds little for fixed rules | Only if a model is trained |
| Locked holdout | Final veto | Weak evidence, usable once | Yes, last ~5 years, one look |

- **Passing a holdout is weak evidence.** In my simulation, 5,000 random in/out timers ran over 20 years, repeated 10 times. The best beat holding by 0.37 Sharpe on average. The top 20 then trailed holding by 0.18 over the next 5 years, yet 33% of them still beat holding in that window. About a third of no-skill winners would "pass".
- **Why it is weak:** the standard error of a Sharpe gap is about `sqrt(2 * (1 - corr) / years)`. With correlation 0.7 to holding, only a gap above 0.57 is detectable in 5 years (one-sided 5%), and 0.29 in 20 years.
- **More bars do not add years.** Since t = annual Sharpe x sqrt(years), 5 years of minute data has the same luck hurdle as 5 years of daily data. The most independent trials allowed for a target Sharpe of 1 is about 26 in 4 years and 46 in 5 years.
- **Regime dependence:** 5 years back from today starts in December 2021 and includes the 2022 fall. 4 years back starts in December 2022 and misses it. Require positive alpha in falling periods separately. A rule that is simply long most of the time will look good here.
- Purge at least the longest holding period plus the longest indicator overlap that touches the test block. For fixed rules with no fitting, purging matters little, but positions should start flat at each boundary.

### Gaps
- I found no study comparing these methods on Nasdaq futures.
- I did not read the full Arian et al. paper, so I have no effect sizes.

## How much optimized or published strategies decay

### Takeaway
Plan for losing half to three quarters of the backtested edge. The backtest Sharpe itself says almost nothing about the future Sharpe when many rules were tried.

### Cited Findings
| Study | Sample | Decay |
|---|---|---|
| [McLean and Pontiff, CFA digest](https://rpc.cfainstitute.org/research/cfa-digest/2016/06/does-academic-research-destroy-stock-return-predictability-digest-summary) | 97 stock predictors | 26% lower out of sample, 58% lower after publication |
| [Suhonen, Lennkh, Perez, via CXO](https://www.cxoadvisory.com/big-ideas/live-performance-of-alternative-beta-products/) | 215 bank strategies | Median Sharpe 1.20 in backtest, 0.31 live; 73% median deterioration |
| [Wiecki et al., via Quantpedia](https://quantpedia.com/quantopians-academic-paper-about-in-vs-out-of-sample-performance-of-trading-alg/) | 888 Quantopian algorithms | Backtest Sharpe explained under 2.5% of live differences (R^2 < 0.025) |

- McLean and Pontiff's average monthly returns were 0.582% in sample, 0.402% before publication and 0.264% after — [CFA digest](https://rpc.cfainstitute.org/research/cfa-digest/2016/06/does-academic-research-destroy-stock-return-predictability-digest-summary). The digest writes "percentage points" for the 26 and 58, but these are percent reductions.
- In the 215-strategy study, only 18 (8.4%) matched or beat their backtest Sharpe live, 65 (30%) had a negative live Sharpe, and the most complex strategies lost over 30 percentage points more than the simplest (search summary only) — [Alpha Architect](https://alphaarchitect.com/looking-at-alternatives-avoid-complexity-and-magical-backtests/)
- In the Quantopian data, more backtesting went with a larger gap between backtest and live Sharpe — [Quantpedia](https://quantpedia.com/quantopians-academic-paper-about-in-vs-out-of-sample-performance-of-trading-alg/)
- For technical rules on the Dow from 1897 to 2011, an investor could never have picked the future best rules in advance, and low trading costs wiped out even the in-sample gains (published version, search summary only) — [Bajgrowicz and Scaillet](https://econpapers.repec.org/RePEc:eee:jfinec:v:106:y:2012:i:3:p:473-491). I read a summary of the working-paper abstract, which covers 1897 to 2008 — [working paper](https://econpapers.repec.org/RePEc:chf:rpseri:rp0805)
- In one 2026 test of AI-generated strategies, the best of 102 had a design Sharpe of 1.69 and 0.18 afterwards. Its DSR of 0.86 had failed the 0.95 gate, while its PBO was 0.01 — [arXiv 2608.27734](https://arxiv.org/html/2608.27734)

### Inferences
- A low PBO alone is not enough, as the last example shows. Require SPA and DSR as well.
- The Suhonen figure is the closest match to "optimized rule sold on a backtest". Multiply the backtested edge by about 0.27-0.5 when setting expectations.

### Gaps
- The Suhonen and Wiecki figures come from secondary summaries. I did not open the papers.
- Sullivan, Timmermann and White (1999) is the classic data-snooping study of technical rules. I could not confirm its rule count or futures result, so I left them out.

## Robustness checks

### Takeaway
These checks can only remove bad rules. None of them corrects for having searched, so they come on top of the search-wide tests.

### Cited Findings
- **Plateau:** one published rule keeps every setting with `Sharpe >= 0.9 * best Sharpe` and rejects settings with a sharp drop one step away. The paper gives no numbers for that drop — [arXiv 2603.09219](https://arxiv.org/html/2603.09219)
- **Random entries:** replace the entry signal with a coin flip and keep exits, size and costs the same, then compare (search summary only) — [LuxAlgo](https://www.luxalgo.com/library/concept/random-entry-baselines.md)
- **Pitfall for long-only rules:** shuffling buy/sell direction does nothing when every trade is a buy. The fix described is to move each entry to a random ordinary day in the same half-year and weekday, keeping entry time and exits — [MQL5 blog](https://www.mql5.com/en/blogs/post/781288)
- **Bootstrap of the difference:** build a studentized time-series bootstrap interval for the Sharpe difference, and call the two different only if zero lies outside it — [Ledoit and Wolf](https://econpapers.repec.org/RePEc:zur:iewwpx:320)

### Inferences
| Check | How | Pass (my judgement) |
|---|---|---|
| Neighbour average | Median score of the cell and its one-step neighbours | >= 70% of the cell, no neighbour with negative alpha |
| Other markets | Same parameters on ES, RTY, YM, no re-tuning | Alpha > 0 in 2 of 3 |
| Day-shift entries | 1,000 copies, same holding times | Rule beats 95% |
| Paired block bootstrap | Resample rule and holding on the same days, mean block 10-20 days | 90% interval above 0 |
| Costs | Commission and slippage x2, plus one tick | Alpha still > 0 |
| Delay | Fill one bar later | Keeps >= 50% of alpha |
| Few big wins | Drop the 10 best days | Alpha still > 0 |

- **ES, RTY and YM are not independent proof.** They move closely with NQ, so three passes are worth much less than three separate confirmations. A failure there is more informative than a pass.
- **Beating random entries is not beating holding.** A random timer in the market a fraction f of the time has a Sharpe of about `Sharpe_hold * sqrt(f)`. At f = 0.5 and a holding Sharpe of 0.7, that is about 0.50. My simulated gap was -0.21, and only 11% of random timers had a higher Sharpe than holding. A rule can beat its random copies and still lose to holding, so run both tests.
- Use the simple percentile interval in the code as a first pass. The studentized version is more reliable for borderline cases.

### Gaps
- I found no authoritative numeric threshold for plateaus, neighbour averaging or cross-market passes.

## Testing "beats buy and hold" when time in market or leverage differs

### Takeaway
Alpha against holding is the main test. Back it with a Sharpe-gap interval, and report ending wealth and drawdown at equal volatility. Raw ending wealth alone mixes skill with leverage and time in the market.

### Cited Findings
- Equal-volatility comparison (M2): `M2 = (R_p - R_f) * (sd_benchmark / sd_portfolio) + R_f` (search summary only) — [Modigliani measure](https://en.wikipedia.org/wiki/Modigliani_risk-adjusted_performance)
- The Sharpe difference should be tested with a studentized time-series bootstrap — [Ledoit and Wolf](https://econpapers.repec.org/RePEc:zur:iewwpx:320)
- **Alpha can still mislead.** Across 103 equity strategies, volatility-managed versions tended to show significantly positive alphas, but the implied trades could not be done in real time. Reasonable out-of-sample versions generally had lower Sharpe ratios than simply holding — [Cederburg, O'Doherty, Wang, Yan](https://econpapers.repec.org/RePEc:eee:jfinec:v:138:y:2020:i:1:p:95-117)
- In direct comparison, the managed versions won in 53 of 103 cases, and only 8 differences were significant (search summary only) — [Alpha Architect](https://alphaarchitect.com/does-portfolio-timing-based-on-volatility-signals-outperform-buy-and-hold/)

### Inferences
| Claim | Statistic | Pass |
|---|---|---|
| Adds something to holding | `r_k = alpha + beta * r_b + error`, Newey-West t of alpha | t >= 3.0, plus SPA p < 0.05 over all variants |
| Better risk-adjusted | `Sharpe_k - Sharpe_b`, paired block bootstrap | 90% interval above 0 |
| More money at equal risk | Scale by `m = sd_b / sd_k`, compare ending wealth | Wealth ratio > 1, interval above 0 |
| More money, unscaled | `mean(ln((1+r_k)/(1+r_b)))`; times days = ln(wealth ratio) | Interval above 0 |
| Less pain | Max drawdown at equal volatility; return / max drawdown | Report only |

- **Equal drawdown is a description, not a test.** Maximum drawdown is one event and very noisy. Scaling both to the same drawdown makes a fair picture but gives no p-value.
- **Leverage must be tradable.** Set `m` from past data only (for example, trailing 1-year volatility) and cap it. A full-sample `m` is fine for the statistical comparison but not as a trading rule. That is the lesson of the Cederburg result.
- **Treat cash the same way.** Futures returns are already over financing, and margin cash earns interest whether in or out of the market. Compare both sides on futures returns alone, or add the same T-bill return to both for every day.
- **Use the right price series.** Percent returns from difference-back-adjusted contracts are wrong far back in time, because the old price levels are shifted. Compute daily point changes within one contract and divide by that contract's actual prior close.
- **The search itself produces "winners".** In 12 simulated 20-year histories with 5,000 random timers each, the best one beat holding by 0.38 Sharpe on average (range 0.18 to 0.52). In a separate test, the best of 300 had an alpha t above 1.645 in every one of 80 runs. So "I optimized until it beat holding" is expected with no edge at all.
- Safe wording if all tests pass: "Beat holding after costs at equal volatility, on this data, after correcting for N variants." If only wealth or drawdown is better: "had a smaller drawdown than holding; no proof of extra return."

### Gaps
- I found no source that sets one standard test for part-time-in-market futures rules. The table combines standard statistics.
- The simulations use normal returns with a holding Sharpe of 0.7 and 22% volatility. Those are assumed inputs, not measured NQ values.
