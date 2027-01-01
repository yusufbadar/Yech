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
| V4 funded, no edge, static, keep=1.0: mean(withdrawn + final balance - start) | 9.0980 | 0.0000 | 17.6742 | PASS | dollars; must be 0 |
| V4 funded, no edge, eod, keep=1.0: mean(withdrawn + final balance - start) | 2.0780 | 0.0000 | 16.5926 | PASS | dollars; must be 0 |
| V4 funded, no edge, intraday, keep=0.0: mean(withdrawn + final balance - start) | -3.0278 | 0.0000 | 10.8385 | PASS | dollars; must be 0 |
| V4 funded, no edge, eod, keep=0.0: mean(withdrawn + final balance - start) | 3.2300 | 0.0000 | 12.3617 | PASS | dollars; must be 0 |
| V5 profit-band split with one band of 80%: largest gap between paid and 0.8 x withdrawn | 0.0000 | 0.0000 | 0.0000 | PASS | dollars; must be 0 |
| V5 profit-band split 50% up to $4,000 then 80%: overall share paid lies between the two rates | 0.5001 | 0.6500 | 0.1500 | PASS | between 0.50 and 0.80 |
| V5 funded deadline that is always met changes nothing: gap in total withdrawn | 0.0000 | 0.0000 | 0.0000 | PASS | dollars; must be 0 |
| V5 funded deadline that cannot be met: longest account life in days | 5.0000 | 5.0000 | 0.0000 | PASS | must be 5 |
