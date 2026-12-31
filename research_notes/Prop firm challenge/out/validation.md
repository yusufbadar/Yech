| Check | Simulated | Known answer | Allowed gap | Result | Formula |
|---|---|---|---|---|---|
| V1 static, no edge, T=3000 L=2000 r=0.1 | 0.3998 | 0.4000 | 0.0033 | PASS | L/(T+L) |
| V1 static, no edge, T=3000 L=2000 r=0.25 | 0.4012 | 0.4000 | 0.0033 | PASS | L/(T+L) |
| V1 static, no edge, T=3000 L=2500 r=0.2 | 0.4531 | 0.4545 | 0.0033 | PASS | L/(T+L) |
| V1 static, no edge, T=6000 L=2000 r=0.5 | 0.2504 | 0.2500 | 0.0029 | PASS | L/(T+L) |
| V2 static, edge +0.05, r=0.1 | 0.6878 | 0.6889 | 0.0031 | PASS | gambler's ruin |
| V2 static, edge +0.10, r=0.25 | 0.6389 | 0.6376 | 0.0032 | PASS | gambler's ruin |
| V2 static, edge +0.20, r=0.5 | 0.6415 | 0.6398 | 0.0032 | PASS | gambler's ruin |
| V2 static, edge -0.05, r=0.1 | 0.1534 | 0.1535 | 0.0024 | PASS | gambler's ruin |
| V3 intraday trailing, no edge, T=3000 L=2000 lock=None r=0.02 | 0.2185 | 0.2231 | 0.0100 | PASS | exp(-T/L), or exp(-1) x L/T with a lock at the start |
| V3 intraday trailing, no edge, T=3000 L=2000 lock=0 r=0.02 | 0.2476 | 0.2453 | 0.0100 | PASS | exp(-T/L), or exp(-1) x L/T with a lock at the start |
| V3 intraday trailing, no edge, T=1500 L=2000 lock=None r=0.02 | 0.4700 | 0.4724 | 0.0100 | PASS | exp(-T/L), or exp(-1) x L/T with a lock at the start |
| V4 funded, no edge, static, keep=1.0: mean(withdrawn + final balance - start) | 7.8860 | 0.0000 | 17.6476 | PASS | dollars; must be 0 |
| V4 funded, no edge, eod, keep=1.0: mean(withdrawn + final balance - start) | 2.4520 | 0.0000 | 16.6411 | PASS | dollars; must be 0 |
| V4 funded, no edge, intraday, keep=0.0: mean(withdrawn + final balance - start) | -0.3745 | 0.0000 | 10.8500 | PASS | dollars; must be 0 |
| V4 funded, no edge, eod, keep=0.0: mean(withdrawn + final balance - start) | 3.4600 | 0.0000 | 12.3607 | PASS | dollars; must be 0 |
