# Luck check

Slid pooled t-values (N and B yardsticks, 16768 values): mean -0.13, spread 0.90 (1.00 would be textbook), 99th percentile of |t| 2.49, 99.9th 3.22.
Bar used for a winner: pooled |t| >= 4.00.

| group family | cells | real winners | slid winners (8 runs) | real soft | slid soft (8 runs) |
|---|---|---|---|---|---|
| stock A1 | 48 | 0 | 0 0 0 0 0 0 0 0 | 0 | 0 0 0 1 0 0 0 0 |
| stock A2 | 24 | 0 | 0 0 0 0 0 0 0 0 | 0 | 0 0 0 0 0 0 0 0 |
| stock A3 | 12 | 0 | 0 0 0 0 0 0 0 0 | 0 | 0 0 0 0 0 0 0 0 |
| stock A4 | 168 | 0 | 0 0 0 0 0 0 0 0 | 1 | 0 0 0 0 0 0 0 0 |
| stock A5 | 48 | 0 | 0 0 0 0 0 0 0 0 | 0 | 0 0 0 0 0 0 0 0 |
| stock B1 | 24 | 4 | 0 0 0 0 0 0 0 0 | 6 | 0 0 0 0 0 0 0 0 |
| stock B3 | 200 | 2 | 0 0 0 0 0 0 0 0 | 11 | 0 0 0 0 0 0 0 0 |
| etf A1 | 48 | 0 | 0 0 0 0 0 0 0 0 | 0 | 0 0 0 0 0 0 0 0 |
| etf A2 | 24 | 0 | 0 0 0 0 0 0 0 0 | 0 | 0 0 0 0 0 0 0 0 |
| etf A3 | 12 | 0 | 0 0 0 0 0 0 0 0 | 0 | 0 0 0 0 0 0 0 0 |
| etf A4 | 168 | 0 | 0 0 0 0 0 0 0 0 | 0 | 0 0 0 0 0 0 0 0 |
| etf A5 | 48 | 0 | 0 0 0 0 0 0 0 0 | 0 | 0 0 0 0 0 0 0 0 |
| etf B1 | 24 | 1 | 0 0 0 0 0 0 0 0 | 2 | 0 0 0 0 0 0 0 0 |
| etf B3 | 200 | 0 | 0 0 0 0 0 0 0 0 | 0 | 0 0 0 0 0 0 0 0 |
| ALL | 1048 | 7 | 0 0 0 0 0 0 0 0 | 20 | 0 0 0 1 0 0 0 0 |

Cells whose weaker pooled |t| (of N and B) is at least:

| level | real | slid average | slid max |
|---|---|---|---|
| 2 | 110 | 6.1 | 14 |
| 2.5 | 53 | 1.3 | 6 |
| 3 | 23 | 0.4 | 2 |
| 3.5 | 11 | 0.0 | 0 |
| 4 | 7 | 0.0 | 0 |
| 5 | 1 | 0.0 | 0 |

The same count split by part and by the sign of the effect (real / slid average):

| level | Part A positive | Part A negative | Part B positive | Part B negative |
|---|---|---|---|---|
| 2 | 6 / 0.6 | 33 / 1.9 | 30 / 1.8 | 41 / 1.9 |
| 3 | 2 / 0.0 | 1 / 0.4 | 8 / 0.0 | 12 / 0.0 |
| 3.5 | 1 / 0.0 | 0 / 0.0 | 4 / 0.0 | 6 / 0.0 |
| 4 | 0 / 0.0 | 0 / 0.0 | 4 / 0.0 | 3 / 0.0 |
