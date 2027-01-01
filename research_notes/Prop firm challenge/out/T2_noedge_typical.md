**No edge (average trade = 0)**

| Rule set | Risk per trade | Chance of passing | Trading days when passing | Fee payments per pass (first fee, renewals, retries) | Cost per funded account (fees + activation) | Funded accounts that get any payout | Average payout per funded account, 12 months | Expected value per funded account | Expected value per attempt |
|---|---|---|---|---|---|---|---|---|---|
| TYPICAL static limit | 0.05 | 39.9% | 350 | 37.0 | $3,802 | 75.9% | $1,296 | -$2,506 | -$999 |
| TYPICAL static limit | 0.10 | 40.0% | 88 | 10.2 | $1,116 | 70.7% | $1,784 | $668 | $267 |
| TYPICAL static limit | 0.20 | 40.2% | 22 | 3.6 | $457 | 64.6% | $1,804 | $1,347 | $542 |
| TYPICAL static limit | 0.33 | 39.8% | 9 | 2.6 | $361 | 50.9% | $1,811 | $1,451 | $578 |
| TYPICAL static limit | 0.50 | 39.8% | 4 | 2.5 | $351 | 38.9% | $1,808 | $1,457 | $580 |
| TYPICAL static limit | 1.00 | 40.0% | 2 | 2.5 | $350 | 22.2% | $1,631 | $1,282 | $513 |
| TYPICAL end-of-day trailing | 0.05 | 25.6% | 224 | 34.2 | $3,517 | 74.4% | $1,176 | -$2,340 | -$599 |
| TYPICAL end-of-day trailing | 0.10 | 26.9% | 58 | 9.9 | $1,092 | 68.1% | $1,181 | $90 | $24 |
| TYPICAL end-of-day trailing | 0.20 | 29.1% | 16 | 4.0 | $497 | 61.7% | $990 | $493 | $144 |
| TYPICAL end-of-day trailing | 0.33 | 32.1% | 7 | 3.1 | $412 | 44.3% | $925 | $512 | $165 |
| TYPICAL end-of-day trailing | 0.50 | 33.4% | 3 | 3.0 | $399 | 28.8% | $911 | $512 | $171 |
| TYPICAL end-of-day trailing | 1.00 | 37.6% | 2 | 2.7 | $366 | 17.3% | $1,104 | $738 | $278 |
| TYPICAL intraday trailing | 0.05 | 24.7% | 218 | 33.6 | $3,461 | 73.5% | $1,167 | -$2,293 | -$567 |
| TYPICAL intraday trailing | 0.10 | 24.7% | 55 | 9.9 | $1,093 | 65.6% | $1,111 | $19 | $5 |
| TYPICAL intraday trailing | 0.20 | 24.5% | 14 | 4.4 | $541 | 55.1% | $799 | $258 | $63 |
| TYPICAL intraday trailing | 0.33 | 24.6% | 6 | 4.1 | $507 | 28.0% | $678 | $171 | $42 |
| TYPICAL intraday trailing | 0.50 | 24.5% | 3 | 4.1 | $507 | 20.0% | $672 | $164 | $40 |
| TYPICAL intraday trailing | 1.00 | 33.4% | 2 | 3.0 | $399 | 12.4% | $813 | $414 | $138 |

**No edge after costs (average trade = -0.05 risk units)**

| Rule set | Risk per trade | Chance of passing | Trading days when passing | Fee payments per pass (first fee, renewals, retries) | Cost per funded account (fees + activation) | Funded accounts that get any payout | Average payout per funded account, 12 months | Expected value per funded account | Expected value per attempt |
|---|---|---|---|---|---|---|---|---|---|
| TYPICAL static limit | 0.05 | 4.3% | 242 | 206.8 | $20,784 | 50.8% | $538 | -$20,246 | -$875 |
| TYPICAL static limit | 0.10 | 15.3% | 79 | 22.3 | $2,335 | 54.9% | $911 | -$1,424 | -$218 |
| TYPICAL static limit | 0.20 | 26.2% | 22 | 5.3 | $631 | 55.5% | $1,187 | $556 | $145 |
| TYPICAL static limit | 0.33 | 30.9% | 9 | 3.3 | $435 | 43.3% | $1,240 | $805 | $249 |
| TYPICAL static limit | 0.50 | 34.0% | 4 | 2.9 | $394 | 32.9% | $1,209 | $814 | $277 |
| TYPICAL static limit | 1.00 | 36.8% | 2 | 2.7 | $372 | 18.3% | $893 | $521 | $192 |
| TYPICAL end-of-day trailing | 0.05 | 3.3% | 194 | 184.9 | $18,591 | 50.0% | $508 | -$18,082 | -$604 |
| TYPICAL end-of-day trailing | 0.10 | 10.9% | 55 | 21.3 | $2,233 | 53.1% | $723 | -$1,511 | -$165 |
| TYPICAL end-of-day trailing | 0.20 | 19.3% | 16 | 5.9 | $688 | 52.8% | $757 | $70 | $13 |
| TYPICAL end-of-day trailing | 0.33 | 25.0% | 7 | 4.0 | $501 | 37.6% | $705 | $204 | $51 |
| TYPICAL end-of-day trailing | 0.50 | 28.6% | 3 | 3.5 | $449 | 23.7% | $633 | $184 | $53 |
| TYPICAL end-of-day trailing | 1.00 | 34.5% | 2 | 2.9 | $390 | 14.1% | $607 | $217 | $75 |
| TYPICAL intraday trailing | 0.05 | 3.3% | 188 | 177.0 | $17,799 | 49.5% | $504 | -$17,294 | -$571 |
| TYPICAL intraday trailing | 0.10 | 10.1% | 52 | 21.2 | $2,219 | 51.3% | $690 | -$1,529 | -$154 |
| TYPICAL intraday trailing | 0.20 | 16.4% | 14 | 6.5 | $748 | 47.1% | $621 | -$126 | -$21 |
| TYPICAL intraday trailing | 0.33 | 19.2% | 6 | 5.2 | $621 | 27.9% | $504 | -$118 | -$23 |
| TYPICAL intraday trailing | 0.50 | 20.7% | 3 | 4.8 | $582 | 16.3% | $441 | -$141 | -$29 |
| TYPICAL intraday trailing | 1.00 | 30.0% | 2 | 3.3 | $434 | 10.0% | $439 | $6 | $2 |

