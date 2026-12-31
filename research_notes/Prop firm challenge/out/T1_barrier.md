| Risk per trade (share of loss limit) | Static limit: simulated | Static: formula L/(T+L) | End-of-day trailing: simulated | Intraday trailing: simulated | Trailing, tiny bets: formula exp(-1) x L/T (limit stops at start) | Trailing that never stops: formula exp(-T/L) |
|---|---|---|---|---|---|---|
| 0.05 | 39.9% | 40.0% | 25.6% | 24.7% | 24.5% | 22.3% |
| 0.10 | 40.0% | 40.0% | 26.9% | 24.7% | 24.5% | 22.3% |
| 0.20 | 40.2% | 40.0% | 29.1% | 24.5% | 24.5% | 22.3% |
| 0.33 | 39.8% | 40.0% | 32.1% | 24.6% | 24.5% | 22.3% |
| 0.50 | 39.8% | 40.0% | 33.4% | 24.5% | 24.5% | 22.3% |
| 1.00 | 40.0% | 40.0% | 37.6% | 33.4% | 24.5% | 22.3% |

Same, risk 0.10, by number of trades per day (the end-of-day limit only looks once a day):

| Trades per day | TYPICAL static limit | TYPICAL end-of-day trailing | TYPICAL intraday trailing |
|---|---|---|---|
| 1 | 40.1% | 25.9% | 24.4% |
| 2 | 40.0% | 26.9% | 24.7% |
| 5 | 40.0% | 27.3% | 24.6% |

Same with wins twice the size of losses and a 33.3% win rate (still no edge):

| Risk per trade | TYPICAL static limit | TYPICAL end-of-day trailing | TYPICAL intraday trailing |
|---|---|---|---|
| 0.05 | 40.2% | 26.0% | 24.6% |
| 0.10 | 40.1% | 27.1% | 24.3% |
| 0.20 | 40.0% | 29.8% | 24.4% |
| 0.33 | 39.9% | 33.0% | 24.4% |
| 0.50 | 39.9% | 34.6% | 27.0% |
| 1.00 | 39.8% | 39.7% | 34.3% |
