# Scoreboard (made by report.js from the search output; do not edit by hand)

t-values: tN = against the market's own normal days, tC = against other markets in the same context on the same day without the pattern, tM = as tC but also the same size of move. A = discovery, B = confirmation. STRICT = |t| >= 4 in A and same sign with |t| >= 2.5 in B. SOFT = 3 and 2. "slid" = the 20 luck runs with signals slid in time.

## 1. Counts by class: real against luck

| Class | Markets | A / B | Tests (enough data) | STRICT N-pass: real / slid avg / slid max | STRICT C-pass: real / slid avg / slid max | SOFT N: real / avg / max | SOFT C: real / avg / max | One bar late, strict N / C | Biggest abs tN, tC in A: real (slid max) |
|---|---|---|---|---|---|---|---|---|---|
| ETF | 43 | 1994-2006 / 2007-2016 | 1600 (1385) | 0 / 0.0 / 0 | 0 / 0.0 / 0 | 0 / 0.0 / 0 | 0 / 0.1 / 1 | 0 / 0 | 3.3 (3.8), 3.0 (3.9) |
| STOCK | 77 | 1994-2006 / 2007-2016 | 1600 (1531) | 0 / 0.0 / 0 | 0 / 0.0 / 0 | 3 / 0.1 / 1 **above luck** | 3 / 0.0 / 0 **above luck** | 0 / 0 | 4.4 (4.1), 5.0 (4.0) |
| INDEX | 9 | 1994-2006 / 2007-2016 | 1600 (1161) | 0 / 0.0 / 0 | 3 / 0.0 / 0 **above luck** | 1 / 0.1 / 1 | 10 / 0.1 / 1 **above luck** | 0 / 0 | 3.9 (3.7), 5.0 (4.3) |
| VOLRATE | 9 | 1994-2006 / 2007-2016 | 1600 (1030) | 0 / 0.0 / 0 | 0 / 0.0 / 0 | 0 / 0.1 / 2 | 0 / 0.0 / 0 | 0 / 0 | 4.4 (4.5), 2.8 (3.6) |
| FUTURE | 15 | 2000-2008 / 2009-2016 | 1600 (1296) | 0 / 0.0 / 0 | 0 / 0.0 / 0 | 0 / 0.0 / 0 | 0 / 0.0 / 0 | 0 / 0 | 3.2 (4.0), 3.4 (4.2) |
| FOREX | 7 | 1997-2006 / 2007-2016 | 1440 (749) | 0 / 0.0 / 0 | 0 / 0.0 / 0 | 0 / 0.0 / 0 | 0 / 0.0 / 0 | 0 / 0 | 2.9 (3.2), 2.5 (3.5) |

## 1b. Is there a weak edge spread over many tests? Medium t-values, real against luck

Pure chance puts about 4.6% of tests at abs t >= 2 in one period and about 0.1% at abs t >= 2 with the same sign in both.

| Class | Tests with enough data (tN / tC / tM) | abs tN >= 2 in A: real / slid avg / slid max | abs tN >= 2, same sign, in A and B: real / avg / max | abs tC >= 2 in A: real / avg / max | abs tC >= 2, same sign, in A and B: real / avg / max | abs tM >= 2 in A: real / avg / max | abs tM >= 2, same sign, in A and B: real / avg / max |
|---|---|---|---|---|---|---|---|
| ETF | 1385 / 1372 / 1332 | 48 / 28.2 / 48 | 2 / 0.3 / 1 | 37 / 51.1 / 71 | 0 / 1.4 / 4 | 50 / 49.9 / 76 | 2 / 0.8 / 2 |
| STOCK | 1531 / 1531 / 1527 | 118 / 36.3 / 49 | 13 / 0.4 / 2 | 145 / 60.6 / 85 | 10 / 1.1 / 4 | 87 / 62.3 / 87 | 5 / 1.6 / 4 |
| INDEX | 1161 / 1096 / 989 | 69 / 38.9 / 77 | 8 / 0.8 / 3 | 85 / 32.9 / 47 | 13 / 0.2 / 2 | 49 / 26.3 / 41 | 4 / 0.1 / 2 |
| VOLRATE | 1030 / 942 / 808 | 77 / 27.1 / 46 | 4 / 1.0 / 4 | 30 / 24.9 / 40 | 0 / 0.4 / 3 | 22 / 21.8 / 34 | 0 / 0.2 / 2 |
| FUTURE | 1296 / 1273 / 1172 | 57 / 42.6 / 64 | 1 / 0.8 / 4 | 68 / 49.7 / 68 | 3 / 0.8 / 3 | 47 / 44.2 / 64 | 1 / 0.8 / 4 |
| FOREX | 749 / 586 / 435 | 8 / 15.8 / 45 | 0 / 0.3 / 2 | 14 / 7.8 / 34 | 1 / 0.1 / 1 | 12 / 4.5 / 20 | 0 / 0.1 / 1 |

## 1c. Textbook tally: does the sign the books claim show up?

The directional textbook tests (context the books demand, hold 5 bars) with enough data. "Right" = the claimed sign in BOTH periods, "wrong" = the opposite sign in both. Pure chance gives one in four for each.

| Class | Textbook tests with enough data | Right on tN | Wrong on tN | Right on tC | Wrong on tC | Right on tM | Wrong on tM | Cleared the strict bar | Average tC in A / in B, signed so that plus = as the books say | Average tM in A / in B, same signing |
|---|---|---|---|---|---|---|---|---|---|---|
| ETF | 42 | 21 | 8 | 10 | 9 | 10 | 5 | 0 | +0.0 / -0.2 | +0.1 / +0.0 |
| STOCK | 42 | 15 | 14 | 5 | 18 | 6 | 16 | 0 | -0.6 / -0.2 | -0.2 / -0.1 |
| INDEX | 35 | 10 | 8 | 4 | 14 | 5 | 12 | 0 | -0.4 / -0.3 | -0.2 / -0.3 |
| VOLRATE | 32 | 19 | 5 | 4 | 7 | 8 | 5 | 0 | -0.0 / -0.0 | -0.0 / -0.0 |
| FUTURE | 37 | 8 | 13 | 5 | 17 | 9 | 8 | 0 | -0.5 / -0.0 | -0.3 / +0.1 |
| FOREX | 23 | 6 | 5 | 3 | 5 | 5 | 6 | 0 | -0.0 / -0.2 | -0.2 / -0.1 |

## 2. ETF: every pattern (43 markets, A 19940101-20061231, B 20070101-20161231)

Textbook test = the context the books demand, hold 5 bars, shown as tN A/B and tC A/B. Strongest test = the largest abs tC in discovery among the pattern's 40 tests. Excess per trade is measured in B only (the strongest test was picked on A, so A would flatter it), against the market's own normal, in the direction of the discovery sign, after a round trip of costs (and at double cost). For a sell sign it is what stepping aside would have saved.

| Pattern | Textbook test: tN A/B, tC A/B | As the books say? | Strongest test | its tN A/B | its tC A/B | its tM A/B | Strict passes N / C (of 40) | Soft C: real / slid avg | Strongest test in B: excess per trade after cost (2x cost), bp | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|
| hammer_shape | hammer = dec5 buy: +0.6/+0.3, +2.6/-0.2<br>hanging man = adv5 sell: -1.0/-1.1, +0.2/-0.5 | no | dec5, hold 10, buy | +1.1/+0.1 | +2.7/-0.7 | +1.3/+0.1 | 0 / 0 | 0 / 0.0 | -6 (-12) | fail: nothing at the bar |
| star_shape | shooting star = adv5 sell: -0.8/-1.6, -0.1/-1.2<br>inverted hammer = dec5 buy: +0.3/+1.1, -0.5/-0.1 | no | high20, hold 3, sell | -2.2/-0.7 | -1.7/-0.2 | -1.6/-1.5 | 0 / 0 | 0 / 0.0 | -4 (-10) | fail: nothing at the bar |
| pin_bull | dec5 buy: +0.1/+1.5, +0.4/-0.1 | no | adv5, hold 1, buy | +0.5/-1.2 | +1.9/-0.8 | +1.6/-0.4 | 0 / 0 | 0 / 0.0 | -23 (-29) | fail: nothing at the bar |
| pin_bear | adv5 sell: -1.1/-0.1, +0.5/+0.8 | no | dec5, hold 10, buy | +2.3/+0.4 | +2.5/+0.2 | +2.5/+0.4 | 0 / 0 | 0 / 0.0 | -18 (-24) | fail: nothing at the bar |
| doji | adv5 sell: -1.2/-0.2, -0.5/+1.0<br>dec5 buy: +1.4/+0.5, +1.0/-0.1 | no | low20, hold 3, buy | +1.6/+0.7 | +2.2/+1.0 | +2.8/+0.4 | 0 / 0 | 0 / 0.0 | +14 (+8) | fail: nothing at the bar |
| doji_longleg | adv5 sell: -0.1/-1.1, +0.2/-0.7<br>dec5 buy: -0.1/+0.3, -0.7/+0.7 | no | low20, hold 3, buy | +1.7/+0.4 | +1.7/+1.1 | +1.3/+1.5 | 0 / 0 | 0 / 0.0 | +23 (+17) | fail: nothing at the bar |
| doji_dragonfly | dec5 buy: -0.2/-0.7, +0.3/-0.3 | no | adv20, hold 10, sell | -1.4/-0.3 | -2.3/-0.9 | -1.6/-0.6 | 0 / 0 | 0 / 0.0 | +11 (+5) | fail: nothing at the bar |
| doji_gravestone | adv5 sell: -0.0/+0.6, -0.4/+0.7 | no | low20, hold 5, buy | -0.3/-0.4 | +1.7/+0.3 | +1.0/+1.1 | 0 / 0 | 0 / 0.0 | -1 (-7) | fail: nothing at the bar |
| spinning_top | adv5 sell: -2.1/-0.7, -1.1/+0.1<br>dec5 buy: +0.3/+0.4, +0.0/-0.4 | no | below200, hold 1, sell | -0.5/+0.8 | -2.4/+0.3 | -0.6/-0.3 | 0 / 0 | 0 / 0.0 | -11 (-17) | fail: nothing at the bar |
| marubozu_white | none buy: -0.4/+0.8, +0.6/+0.4 | no | above200, hold 10, sell | -1.8/+0.8 | -2.3/+0.7 | -1.4/+0.1 | 0 / 0 | 0 / 0.1 | -19 (-25) | fail: nothing at the bar |
| marubozu_black | none sell: +0.7/+0.9, -0.2/+1.4 | no | low20, hold 5, sell | -0.6/-0.1 | -2.0/-0.3 | -1.9/+0.8 | 0 / 0 | 0 / 0.0 | +15 (+9) | fail: nothing at the bar |
| wide_up | none buy: +0.6/+0.4, +1.1/+0.6 | no | above200, hold 5, buy | +1.1/+0.9 | +2.0/+1.0 | +0.9/+1.2 | 0 / 0 | 0 / 0.0 | -18 (-24) | fail: nothing at the bar |
| wide_down | none sell: +2.5/+0.4, +2.6/+0.6 | no | none, hold 5, buy | +2.5/+0.4 | +2.6/+0.6 | +2.2/-1.1 | 0 / 0 | 0 / 0.0 | -21 (-27) | fail: nothing at the bar |
| nr4 | none no direction: -0.0/+0.2, -0.4/-0.0 | n/a | below200, hold 10, sell | -0.4/+0.1 | -1.6/-2.0 | -1.1/-0.6 | 0 / 0 | 0 / 0.0 | -6 (-12) | fail: nothing at the bar |
| nr7 | none no direction: -0.5/-0.0, -0.2/-1.0 | n/a | dec20, hold 10, sell | -0.9/-0.3 | -1.7/-0.9 | -1.2/+0.1 | 0 / 0 | 0 / 0.0 | -6 (-12) | fail: nothing at the bar |
| inside | none no direction: +0.3/+0.2, +0.7/+0.5 | n/a | above200, hold 3, sell | -1.4/+0.0 | -2.0/+0.9 | -1.6/+2.1 | 0 / 0 | 0 / 0.0 | -4 (-10) | fail: nothing at the bar |
| outside_up | dec5 buy: +0.3/-0.8, +0.0/-0.3 | no | none, hold 1, buy | -0.2/-2.0 | +1.8/-1.1 | +1.2/-0.4 | 0 / 0 | 0 / 0.0 | -12 (-18) | fail: nothing at the bar |
| outside_down | adv5 sell: +1.0/+0.5, +1.2/+1.1 | no | adv5, hold 10, buy | +1.1/+0.5 | +2.1/+1.2 | +0.7/-0.7 | 0 / 0 | 0 / 0.0 | -6 (-12) | fail: nothing at the bar |
| keyrev_up | low20 buy: +0.8/+0.0, +1.2/-1.1 | no | dec20, hold 5, buy | +0.5/-0.7 | +2.6/-0.8 | +1.8/+0.6 | 0 / 0 | 0 / 0.0 | +6 (-0) | fail: nothing at the bar |
| keyrev_down | high20 sell: -1.1/-0.6, -0.8/-0.5 | no | hivol, hold 1, sell | -1.4/+1.2 | -2.3/+2.3 | -1.7/+0.8 | 0 / 0 | 0 / 0.0 | -16 (-22) | fail: nothing at the bar |
| engulf_bull | dec5 buy: +0.2/-1.0, -0.7/-2.0 | no | adv20, hold 1, buy | +1.6/+0.4 | +2.3/+0.5 | +2.0/+0.9 | 0 / 0 | 0 / 0.0 | -5 (-11) | fail: nothing at the bar |
| engulf_bear | adv5 sell: -0.7/-0.6, -1.4/-0.2 | no | high20, hold 1, sell | -1.6/-0.2 | -1.6/-0.6 | -1.1/-1.5 | 0 / 0 | 0 / 0.0 | -10 (-16) | fail: nothing at the bar |
| harami_bull | dec5 buy: +1.0/+1.6, -0.9/+1.4 | no | dec20, hold 1, buy | +2.5/+0.4 | +2.0/+0.4 | +1.6/+0.6 | 0 / 0 | 0 / 0.0 | +13 (+7) | fail: nothing at the bar |
| harami_bear | adv5 sell: -0.5/-1.6, +0.4/-1.0 | no | high20, hold 5, buy | +0.2/-1.4 | +2.2/-0.7 | +2.5/+0.6 | 0 / 0 | 0 / 0.0 | -34 (-40) | fail: nothing at the bar |
| piercing | dec5 buy: -0.6/-0.8, -1.2/-1.2 | no | below200, hold 5, sell | -2.1/-0.3 | -1.9/-0.1 | -2.1/-0.4 | 0 / 0 | 0 / 0.0 | -6 (-12) | fail: nothing at the bar |
| darkcloud | adv5 sell: -0.0/+0.0, +0.5/-0.2 | no | adv5, hold 10, buy | +1.1/+0.7 | +2.4/+0.8 | +2.0/+0.1 | 0 / 0 | 0 / 0.0 | +20 (+14) | fail: nothing at the bar |
| tweezer_bottom | dec5 buy: +1.2/+1.6, +0.3/+1.1 | no | dec20, hold 10, sell | -0.6/+0.8 | -2.1/+0.8 | -1.7/+0.7 | 0 / 0 | 0 / 0.0 | -40 (-46) | fail: nothing at the bar |
| tweezer_top | adv5 sell: -1.2/+0.0, -0.5/-0.3 | no | dec5, hold 10, buy | +0.9/-0.3 | +1.6/-1.7 | +1.9/-1.6 | 0 / 0 | 0 / 0.0 | +16 (+10) | fail: nothing at the bar |
| tworev_up | dec5 buy: +2.1/-0.3, +1.2/+0.1 | no | hivol, hold 5, buy | +2.3/-1.5 | +2.5/-1.4 | +2.0/-1.3 | 0 / 0 | 0 / 0.0 | -76 (-82) | fail: nothing at the bar |
| tworev_down | adv5 sell: -0.0/+1.3, -0.1/+1.4 | no | adv5, hold 10, sell | -0.6/+0.6 | -1.2/+0.7 | -0.9/+1.0 | 0 / 0 | 0 / 0.0 | -36 (-42) | fail: nothing at the bar |
| morning_star | dec5 buy: -0.1/-0.7, -0.8/-0.7 | no | low20, hold 5, sell | -0.2/-0.1 | -1.7/+0.0 | -0.5/+0.0 | 0 / 0 | 0 / 0.0 | -21 (-27) | fail: nothing at the bar |
| evening_star | adv5 sell: -1.8/+0.4, +0.7/-0.5 | no | below200, hold 3, sell | -0.6/+1.1 | -2.1/+1.1 | -1.5/+1.5 | 0 / 0 | 0 / 0.0 | -38 (-44) | fail: nothing at the bar |
| morning_star_gap | dec5 buy: +0.4/+0.3, +0.1/+0.6 | no | dec20, hold 5, sell | -0.8/+0.9 | -1.7/+1.4 | -1.9/+1.5 | 0 / 0 | 0 / 0.0 | -4 (-10) | fail: nothing at the bar |
| evening_star_gap | adv5 sell: -1.9/-0.0, -0.6/-0.4 | no | adv5, hold 3, sell | -1.7/-0.5 | -1.8/-0.3 | -0.9/-0.7 | 0 / 0 | 0 / 0.0 | -13 (-19) | fail: nothing at the bar |
| soldiers | none buy: +0.6/-1.4, +0.4/-1.5 | no | adv5, hold 10, sell | -0.5/-0.8 | -0.6/-1.0 | +0.3/-1.2 | 0 / 0 | 0 / 0.0 | +10 (+4) | fail: nothing at the bar |
| crows | none sell: +0.5/+0.5, -0.6/+0.5 | no | above200, hold 5, sell | +1.5/-0.0 | -1.0/+0.2 | -1.1/+0.1 | 0 / 0 | 0 / 0.0 | -37 (-43) | fail: nothing at the bar |
| threerev_up | dec5 buy: +0.8/+0.4, +0.3/-0.3 | no | hivol, hold 10, sell | -1.8/-0.3 | -1.9/+0.3 | -0.8/+0.8 | 0 / 0 | 0 / 0.1 | +6 (+0) | fail: nothing at the bar |
| threerev_down | adv5 sell: +0.2/-0.3, +2.0/+0.4 | no | above200, hold 5, buy | +1.6/-0.6 | +3.0/-0.4 | +2.4/-1.3 | 0 / 0 | 0 / 0.0 | -10 (-16) | fail: nothing at the bar |
| gap_up | none buy: -0.9/-1.3, -1.0/-1.4 | no | low20, hold 1, sell | -2.6/-1.9 | -2.9/-1.6 | -1.7/-1.5 | 0 / 0 | 0 / 0.0 | +8 (+2) | fail: nothing at the bar |
| gap_down | none sell: -0.2/+0.2, -0.3/+1.0 | no | dec20, hold 5, buy | +1.6/-0.2 | +1.4/-0.6 | +2.0/-0.5 | 0 / 0 | 0 / 0.0 | +7 (+1) | fail: nothing at the bar |

## 2. STOCK: every pattern (77 markets, A 19940101-20061231, B 20070101-20161231)

Textbook test = the context the books demand, hold 5 bars, shown as tN A/B and tC A/B. Strongest test = the largest abs tC in discovery among the pattern's 40 tests. Excess per trade is measured in B only (the strongest test was picked on A, so A would flatter it), against the market's own normal, in the direction of the discovery sign, after a round trip of costs (and at double cost). For a sell sign it is what stepping aside would have saved.

| Pattern | Textbook test: tN A/B, tC A/B | As the books say? | Strongest test | its tN A/B | its tC A/B | its tM A/B | Strict passes N / C (of 40) | Soft C: real / slid avg | Strongest test in B: excess per trade after cost (2x cost), bp | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|
| hammer_shape | hammer = dec5 buy: +0.7/+0.7, +0.0/+0.1<br>hanging man = adv5 sell: -1.4/-1.4, -0.2/-0.0 | no | below200, hold 1, sell | -4.1/-1.2 | -3.5/-0.4 | -2.9/-0.9 | 0 / 0 | 0 / 0.0 | +12 (+2) | fail: nothing at the bar |
| star_shape | shooting star = adv5 sell: -0.6/-1.3, -0.1/-0.8<br>inverted hammer = dec5 buy: +2.4/-1.2, +1.6/-1.8 | no | below200, hold 1, buy | +2.6/+0.8 | +2.9/-0.1 | +2.7/-0.4 | 0 / 0 | 0 / 0.0 | +6 (-4) | fail: nothing at the bar |
| pin_bull | dec5 buy: -0.3/-0.3, -1.8/-0.9 | no | dec5, hold 3, sell | -1.3/-0.1 | -2.9/-0.4 | -2.3/-0.5 | 0 / 0 | 0 / 0.0 | +2 (-8) | fail: nothing at the bar |
| pin_bear | adv5 sell: +0.0/+0.1, +1.1/+1.0 | no | low20, hold 1, buy | +2.7/+1.8 | +3.3/+0.5 | +2.8/+0.6 | 0 / 0 | 0 / 0.0 | +26 (+16) | fail: nothing at the bar |
| doji | adv5 sell: -1.0/-0.1, +0.3/+2.3<br>dec5 buy: +1.5/-1.5, +0.2/-2.0 | no | below200, hold 5, buy | +1.9/-0.2 | +2.8/-0.6 | +2.0/-0.5 | 0 / 0 | 0 / 0.0 | -11 (-21) | fail: nothing at the bar |
| doji_longleg | adv5 sell: -0.6/+0.5, +0.2/+1.2<br>dec5 buy: -0.3/-0.1, -1.1/-0.2 | no | dec5, hold 10, sell | -0.7/-0.1 | -1.5/+0.2 | -0.9/-0.2 | 0 / 0 | 0 / 0.0 | -8 (-18) | fail: nothing at the bar |
| doji_dragonfly | dec5 buy: -0.1/-0.1, -0.5/+0.5 | no | high20, hold 5, sell | -2.2/+1.1 | -1.9/+1.7 | -1.2/+1.2 | 0 / 0 | 0 / 0.0 | -45 (-55) | fail: nothing at the bar |
| doji_gravestone | adv5 sell: -0.9/-0.4, -0.8/+0.2 | no | dec20, hold 10, buy | +2.3/+1.3 | +2.1/+0.7 | +1.2/+1.0 | 0 / 0 | 0 / 0.0 | +124 (+114) | fail: nothing at the bar |
| spinning_top | adv5 sell: +0.0/-0.5, +2.1/+1.4<br>dec5 buy: +0.9/-0.3, +0.4/-0.4 | no | low20, hold 10, sell | -0.8/-0.0 | -2.9/-0.2 | -2.2/+0.6 | 0 / 0 | 0 / 0.0 | -23 (-33) | fail: nothing at the bar |
| marubozu_white | none buy: -2.6/-0.9, -2.6/-0.8 | no | none, hold 5, sell | -2.6/-0.9 | -2.6/-0.8 | -0.7/-0.9 | 0 / 0 | 0 / 0.0 | -14 (-24) | fail: nothing at the bar |
| marubozu_black | none sell: +1.0/+0.7, +0.6/-0.2 | no | adv5, hold 10, buy | +2.0/+0.2 | +2.3/-0.4 | +2.2/-0.6 | 0 / 0 | 0 / 0.0 | -11 (-21) | fail: nothing at the bar |
| wide_up | none buy: -0.1/-0.2, -0.1/+0.3 | no | high20, hold 10, buy | +0.7/+0.3 | +2.2/+1.0 | +1.5/+1.1 | 0 / 0 | 0 / 0.0 | -12 (-22) | fail: nothing at the bar |
| wide_down | none sell: -0.6/-0.3, -1.3/-0.2 | no | low20, hold 5, sell | -1.6/-1.2 | -3.2/-2.0 | -0.9/-0.5 | 0 / 0 | 0 / 0.0 | -24 (-34) | fail: nothing at the bar |
| nr4 | none no direction: -0.2/+0.0, -0.8/+0.8 | n/a | dec20, hold 5, sell | -0.8/-0.5 | -1.9/+0.5 | -1.8/+0.6 | 0 / 0 | 0 / 0.0 | -6 (-16) | fail: nothing at the bar |
| nr7 | none no direction: -0.2/+0.2, -0.4/+1.3 | n/a | adv20, hold 10, buy | +0.4/-0.3 | +2.1/-0.6 | +2.0/-0.8 | 0 / 0 | 0 / 0.0 | +3 (-7) | fail: nothing at the bar |
| inside | none no direction: +0.4/-0.1, +2.2/+0.1 | n/a | hivol, hold 1, sell | -2.4/-0.0 | -2.4/-0.3 | -1.7/-0.0 | 0 / 0 | 0 / 0.0 | -26 (-36) | fail: nothing at the bar |
| outside_up | dec5 buy: -0.7/-0.4, -1.9/-0.3 | no | dec20, hold 5, sell | -1.9/-0.8 | -2.4/-0.6 | -0.7/-0.9 | 0 / 0 | 0 / 0.0 | -9 (-19) | fail: nothing at the bar |
| outside_down | adv5 sell: -1.2/-1.6, +0.6/-1.0 | no | none, hold 1, sell | -2.6/-0.2 | -2.9/-1.2 | -2.6/-0.9 | 0 / 0 | 0 / 0.0 | -18 (-28) | fail: nothing at the bar |
| keyrev_up | low20 buy: -0.1/-0.6, -1.5/-0.5 | no | dec5, hold 3, sell | -0.8/-0.5 | -3.2/-1.2 | -1.8/-0.7 | 0 / 0 | 0 / 0.0 | -7 (-17) | fail: nothing at the bar |
| keyrev_down | high20 sell: -1.1/-0.9, +0.4/+0.1 | no | above200, hold 1, sell | -2.0/-0.3 | -2.5/-1.0 | -3.0/-0.9 | 0 / 0 | 0 / 0.0 | -13 (-23) | fail: nothing at the bar |
| engulf_bull | dec5 buy: -1.1/-0.8, -1.8/-0.5 | no | dec20, hold 10, sell | -1.9/-0.8 | -2.7/+0.2 | -1.5/+1.0 | 0 / 0 | 0 / 0.0 | +14 (+4) | fail: nothing at the bar |
| engulf_bear | adv5 sell: -0.2/-0.9, +0.8/-0.5 | no | below200, hold 1, sell | -1.8/+0.8 | -2.5/-0.1 | -2.2/+0.6 | 0 / 0 | 0 / 0.0 | -37 (-47) | fail: nothing at the bar |
| harami_bull | dec5 buy: +0.6/+0.3, -0.2/-0.3 | no | high20, hold 3, sell | -3.8/-0.8 | -3.8/-0.2 | -3.2/-0.5 | 0 / 0 | 1 / 0.0 | +3 (-7) | fail: nothing at the bar |
| harami_bear | adv5 sell: -0.8/-1.1, +1.5/+0.8 | no | below200, hold 10, sell | -2.0/+0.3 | -2.8/+1.2 | -1.8/+1.2 | 0 / 0 | 0 / 0.0 | -20 (-30) | fail: nothing at the bar |
| piercing | dec5 buy: -1.3/+0.4, -2.2/-0.0 | no | low20, hold 1, sell | -2.6/-2.1 | -2.8/-1.7 | -1.8/-2.1 | 0 / 0 | 0 / 0.0 | +4 (-6) | fail: nothing at the bar |
| darkcloud | adv5 sell: +0.3/-1.2, +0.7/-0.9 | no | above200, hold 3, buy | +1.3/-0.1 | +1.7/-0.2 | +1.4/-0.0 | 0 / 0 | 0 / 0.0 | -16 (-26) | fail: nothing at the bar |
| tweezer_bottom | dec5 buy: -0.0/+0.9, -1.0/+1.8 | no | hivol, hold 10, buy | +2.1/-1.2 | +2.5/-0.4 | +2.6/-0.4 | 0 / 0 | 0 / 0.0 | -56 (-66) | fail: nothing at the bar |
| tweezer_top | adv5 sell: -0.9/-0.5, +0.3/+0.1 | no | above200, hold 1, sell | -1.5/-1.4 | -2.0/-2.3 | -2.1/-2.0 | 0 / 0 | 0 / 0.0 | -6 (-16) | fail: nothing at the bar |
| tworev_up | dec5 buy: -1.3/+1.3, -2.0/+1.1 | no | high20, hold 1, buy | +2.2/-0.8 | +2.2/-1.5 | +1.8/-1.4 | 0 / 0 | 0 / 0.0 | -22 (-32) | fail: nothing at the bar |
| tworev_down | adv5 sell: +0.1/-1.6, +0.4/-1.3 | no | hivol, hold 10, sell | -2.8/+1.6 | -2.1/+1.7 | -2.1/+0.2 | 0 / 0 | 0 / 0.0 | -143 (-153) | fail: nothing at the bar |
| morning_star | dec5 buy: +1.0/+0.9, +0.3/+0.1 | no | hivol, hold 1, buy | +1.2/-0.5 | +1.4/+0.2 | +0.7/-0.2 | 0 / 0 | 0 / 0.0 | -17 (-27) | fail: nothing at the bar |
| evening_star | adv5 sell: +0.4/-0.8, +1.5/+0.0 | no | high20, hold 10, buy | +1.5/-0.6 | +2.8/-0.2 | +2.7/+0.2 | 0 / 0 | 0 / 0.0 | -43 (-53) | fail: nothing at the bar |
| morning_star_gap | dec5 buy: +1.3/+0.2, +1.9/-0.3 | no | above200, hold 5, buy | +1.6/-0.5 | +2.4/-0.3 | +2.1/-0.4 | 0 / 0 | 0 / 0.0 | -11 (-21) | fail: nothing at the bar |
| evening_star_gap | adv5 sell: +0.2/+0.1, +0.7/-0.3 | no | none, hold 1, sell | -0.9/-1.0 | -1.8/-1.0 | -1.2/-0.3 | 0 / 0 | 0 / 0.0 | +4 (-6) | fail: nothing at the bar |
| soldiers | none buy: -1.2/+1.8, -0.6/+1.9 | no | above200, hold 10, sell | -1.9/+1.9 | -0.9/+1.9 | -1.1/+1.6 | 0 / 0 | 0 / 0.0 | -144 (-154) | fail: nothing at the bar |
| crows | none sell: +0.4/+0.9, -0.2/+0.6 | no | adv20, hold 10, sell | -1.2/-0.5 | -1.5/-0.3 | +0.3/-0.8 | 0 / 0 | 0 / 0.0 | +43 (+33) | fail: nothing at the bar |
| threerev_up | dec5 buy: -0.7/-0.3, -2.9/-1.1 | no | none, hold 10, sell | -1.0/-0.0 | -3.8/+0.2 | -2.5/+0.3 | 0 / 0 | 0 / 0.0 | +9 (-1) | fail: nothing at the bar |
| threerev_down | adv5 sell: -0.2/-1.3, +1.6/-0.8 | no | low20, hold 1, sell | -2.7/+0.6 | -3.5/-0.1 | -2.3/-0.1 | 0 / 0 | 1 / 0.0 | -25 (-35) | fail: nothing at the bar |
| gap_up | none buy: -0.6/-1.1, -1.3/-2.4 | no | none, hold 10, sell | -1.1/-0.5 | -2.8/-1.5 | -0.6/-0.7 | 0 / 0 | 0 / 0.0 | -9 (-19) | fail: nothing at the bar |
| gap_down | none sell: -0.1/+0.2, -0.4/+0.4 | no | hivol, hold 1, sell | -4.4/-1.5 | -5.0/-2.0 | -0.8/-1.4 | 0 / 0 | 1 / 0.0 | +11 (+1) | fail: nothing at the bar |

## 2. INDEX: every pattern (9 markets, A 19940101-20061231, B 20070101-20161231, signal-only)

Textbook test = the context the books demand, hold 5 bars, shown as tN A/B and tC A/B. Strongest test = the largest abs tC in discovery among the pattern's 40 tests. Excess per trade is measured in B only (the strongest test was picked on A, so A would flatter it), against the market's own normal, in the direction of the discovery sign, after a round trip of costs (and at double cost). For a sell sign it is what stepping aside would have saved.

| Pattern | Textbook test: tN A/B, tC A/B | As the books say? | Strongest test | its tN A/B | its tC A/B | its tM A/B | Strict passes N / C (of 40) | Soft C: real / slid avg | Strongest test in B: excess per trade after cost (2x cost), bp | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|
| hammer_shape | hammer = dec5 buy: +0.8/+0.8, -0.7/+0.7<br>hanging man = adv5 sell: +0.0/+1.1, -0.2/+0.5 | no | above200, hold 1, sell | -2.1/+0.3 | -2.1/+0.7 | -1.2/+1.6 | 0 / 0 | 0 / 0.0 | -7 (-13) | fail: nothing at the bar |
| star_shape | shooting star = adv5 sell: +1.4/-0.0, +0.3/+0.6<br>inverted hammer = dec5 buy: +1.2/+0.5, +0.9/+0.1 | no | below200, hold 3, buy | +2.0/+1.3 | +2.0/-0.0 | +0.1/-1.0 | 0 / 0 | 0 / 0.0 | +59 (+53) | fail: nothing at the bar |
| pin_bull | dec5 buy: -0.4/+1.3, -2.1/+0.4 | no | dec5, hold 5, sell | -0.4/+1.3 | -2.1/+0.4 | -2.4/+0.1 | 0 / 0 | 0 / 0.0 | -82 (-88) | fail: nothing at the bar |
| pin_bear | adv5 sell: +1.0/-0.1, +0.1/+1.2 | no | dec20, hold 5, buy | +0.6/+0.3 | +1.6/-0.6 | +1.7/-0.7 | 0 / 0 | 0 / 0.0 | +8 (+2) | fail: nothing at the bar |
| doji | adv5 sell: -1.9/-1.7, -1.0/-0.9<br>dec5 buy: +1.3/-0.5, +0.1/-1.3 | no | adv5, hold 1, sell | -0.2/-2.9 | -1.3/-0.8 | -2.5/-1.1 | 0 / 0 | 0 / 0.0 | +13 (+7) | fail: nothing at the bar |
| doji_longleg | adv5 sell: too rare (100/55 days)<br>dec5 buy: -0.2/+0.0, -1.0/+0.5 | no | adv5, hold 10, sell | -0.7/-0.7 | -1.5/-0.2 | -0.8/-0.2 | 0 / 0 | 0 / 0.0 | +55 (+49) | fail: nothing at the bar |
| doji_dragonfly | dec5 buy: too rare (65/70 days) | no | none, hold 3, sell | -1.5/-0.5 | -1.9/-0.8 | -0.6/-1.0 | 0 / 0 | 0 / 0.0 | +5 (-1) | fail: nothing at the bar |
| doji_gravestone | adv5 sell: too rare (63/35 days) | no | none, hold 5, sell | -2.0/+1.4 | -1.6/+1.0 | -1.4/+0.7 | 0 / 0 | 0 / 0.0 | -85 (-91) | fail: nothing at the bar |
| spinning_top | adv5 sell: -1.4/-0.4, +0.2/+0.8<br>dec5 buy: +2.0/-0.2, -0.3/+0.2 | no | high20, hold 3, sell | -1.4/-0.0 | -1.8/-0.1 | -0.3/+1.1 | 0 / 0 | 0 / 0.0 | -7 (-13) | fail: nothing at the bar |
| marubozu_white | none buy: -1.2/+0.1, -0.0/+0.1 | no | high20, hold 1, buy | +0.2/-1.1 | +2.2/+0.4 | +1.0/-1.5 | 0 / 0 | 0 / 0.0 | -18 (-24) | fail: nothing at the bar |
| marubozu_black | none sell: +0.7/+1.2, +0.2/+1.1 | no | adv20, hold 10, buy | +1.5/+0.4 | +2.2/+0.1 | +1.9/+0.6 | 0 / 0 | 0 / 0.0 | +59 (+53) | fail: nothing at the bar |
| wide_up | none buy: +0.6/-0.2, +0.0/-0.0 | no | high20, hold 5, buy | +0.5/-0.4 | +1.2/-0.4 | +0.3/+0.1 | 0 / 0 | 0 / 0.0 | -9 (-15) | fail: nothing at the bar |
| wide_down | none sell: +0.8/+0.9, +1.4/+1.1 | no | none, hold 1, buy | +0.9/+2.3 | +2.2/+2.5 | -0.6/+2.1 | 0 / 0 | 0 / 0.0 | +16 (+10) | fail: nothing at the bar |
| nr4 | none no direction: -0.9/+0.1, -1.2/+0.6 | n/a | high20, hold 1, sell | -1.6/-0.5 | -2.5/-1.0 | -1.5/-0.2 | 0 / 0 | 0 / 0.1 | -1 (-7) | fail: nothing at the bar |
| nr7 | none no direction: -0.7/-0.4, -0.7/-0.1 | n/a | low20, hold 5, sell | -0.7/-0.8 | -2.1/-0.6 | -1.7/-0.6 | 0 / 0 | 0 / 0.0 | -4 (-10) | fail: nothing at the bar |
| inside | none no direction: -0.2/-0.1, +0.2/-0.8 | n/a | high20, hold 1, sell | -1.5/-1.1 | -1.8/-1.7 | -0.2/-0.3 | 0 / 0 | 0 / 0.0 | +1 (-5) | fail: nothing at the bar |
| outside_up | dec5 buy: -0.5/+0.1, -0.9/-1.0 | no | above200, hold 1, sell | -2.2/+0.6 | -3.1/+0.6 | -2.1/+1.2 | 0 / 0 | 0 / 0.0 | -10 (-16) | fail: nothing at the bar |
| outside_down | adv5 sell: -0.3/+0.6, +1.0/+0.9 | no | adv5, hold 1, buy | +3.1/+0.6 | +4.3/+1.6 | +2.1/+1.0 | 0 / 0 | 1 / 0.0 | +0 (-6) | fail: nothing at the bar |
| keyrev_up | low20 buy: -1.8/+0.6, -1.8/+0.9 | no | none, hold 1, sell | -2.0/-0.9 | -3.1/-1.9 | -1.3/-0.2 | 0 / 0 | 0 / 0.0 | -5 (-11) | fail: nothing at the bar |
| keyrev_down | high20 sell: +0.4/+0.4, +1.6/-0.1 | no | none, hold 1, buy | +2.3/+2.8 | +4.7/+3.2 | +3.3/+1.8 | 0 / 1 | 3 / 0.0 | +5 (-1) | fail: size of the move, not the candle (tM) |
| engulf_bull | dec5 buy: +0.8/+0.2, -0.2/-0.7 | no | none, hold 3, sell | -0.9/-0.3 | -1.8/+0.1 | -1.1/+0.1 | 0 / 0 | 0 / 0.0 | -1 (-7) | fail: nothing at the bar |
| engulf_bear | adv5 sell: -0.1/+0.0, +1.0/+0.5 | no | adv20, hold 1, buy | +2.6/+1.7 | +3.3/+1.5 | +2.6/+1.6 | 0 / 0 | 1 / 0.0 | +9 (+3) | fail: nothing at the bar |
| harami_bull | dec5 buy: +0.8/-0.6, +1.2/-0.8 | no | dec5, hold 1, buy | +2.3/+0.9 | +1.9/+0.1 | +0.9/-0.3 | 0 / 0 | 0 / 0.0 | -5 (-11) | fail: nothing at the bar |
| harami_bear | adv5 sell: -0.1/-0.7, +0.7/-0.1 | no | adv20, hold 1, sell | -0.9/-1.8 | -1.6/-2.0 | -0.4/-2.0 | 0 / 0 | 0 / 0.0 | -1 (-7) | fail: nothing at the bar |
| piercing | dec5 buy: -0.4/+0.5, -1.2/+0.2 | no | above200, hold 3, sell | -1.7/-1.5 | -2.6/-1.1 | -2.3/-1.2 | 0 / 0 | 0 / 0.0 | +22 (+16) | fail: nothing at the bar |
| darkcloud | adv5 sell: +1.0/+1.5, +0.7/-0.7 | no | below200, hold 5, buy | +1.8/+1.4 | +2.5/+0.9 | +2.0/+0.9 | 0 / 0 | 0 / 0.0 | +79 (+73) | fail: nothing at the bar |
| tweezer_bottom | dec5 buy: +0.5/+1.7, +0.1/+0.2 | no | high20, hold 5, buy | +0.2/+0.3 | +2.0/-0.2 | +1.3/+0.3 | 0 / 0 | 0 / 0.0 | +12 (+6) | fail: nothing at the bar |
| tweezer_top | adv5 sell: -1.0/-0.2, -0.9/+0.1 | no | low20, hold 3, buy | +0.4/+1.0 | +2.6/-0.7 | +1.7/-0.2 | 0 / 0 | 0 / 0.0 | +18 (+12) | fail: nothing at the bar |
| tworev_up | dec5 buy: +0.2/-0.1, +0.0/+0.0 | no | adv20, hold 10, sell | -0.8/+0.5 | -1.3/+1.2 | -0.4/-0.1 | 0 / 0 | 0 / 0.0 | -20 (-26) | fail: nothing at the bar |
| tworev_down | adv5 sell: -0.1/-0.4, +0.6/-0.8 | no | none, hold 3, buy | +1.4/+1.4 | +2.6/+1.0 | +2.1/+1.2 | 0 / 0 | 0 / 0.0 | +19 (+13) | fail: nothing at the bar |
| morning_star | dec5 buy: +0.1/-0.4, -0.7/-0.8 | no | none, hold 3, sell | -2.4/-0.6 | -2.7/-0.0 | -2.3/+0.5 | 0 / 0 | 0 / 0.0 | -0 (-6) | fail: nothing at the bar |
| evening_star | adv5 sell: -0.7/+0.8, -0.3/+0.4 | no | low20, hold 10, buy | +1.4/+0.1 | +1.5/+0.3 | +1.0/+0.1 | 0 / 0 | 0 / 0.0 | -28 (-34) | fail: nothing at the bar |
| morning_star_gap | dec5 buy: too rare (70/110 days) | no | low20, hold 10, sell | +1.3/+0.4 | -1.1/+0.8 | -0.6/+0.6 | 0 / 0 | 0 / 0.0 | +15 (+9) | fail: nothing at the bar |
| evening_star_gap | adv5 sell: too rare (85/88 days) | no | adv5, hold 10, buy | +1.3/-0.5 | +1.1/+0.0 | +0.6/-0.6 | 0 / 0 | 0 / 0.0 | -11 (-17) | fail: nothing at the bar |
| soldiers | none buy: too rare (40/61 days) | no | - | - | - | - | 0 / 0 | 0 / 0.0 | - | fail: too rare to test |
| crows | none sell: too rare (30/27 days) | no | - | - | - | - | 0 / 0 | 0 / 0.0 | - | fail: too rare to test |
| threerev_up | dec5 buy: -1.0/-0.4, -1.4/-1.9 | no | dec5, hold 1, sell | -3.9/-1.9 | -5.0/-3.2 | -3.5/-1.8 | 0 / 2 | 5 / 0.0 | +10 (+4) | fail: size of the move, not the candle (tM); sign lost one bar late |
| threerev_down | adv5 sell: -0.5/-0.3, +0.8/+0.4 | no | adv20, hold 1, buy | +1.9/+1.1 | +3.0/+1.2 | +3.3/+0.8 | 0 / 0 | 0 / 0.0 | -1 (-7) | fail: nothing at the bar |
| gap_up | none buy: -2.2/-1.3, -0.3/-0.7 | no | dec20, hold 3, sell | -1.7/-0.9 | -2.2/-0.6 | -0.8/-0.3 | 0 / 0 | 0 / 0.0 | +2 (-4) | fail: nothing at the bar |
| gap_down | none sell: +0.7/+1.6, +0.7/+0.4 | no | below200, hold 1, sell | -0.4/-0.4 | -2.1/+0.1 | -2.3/-0.7 | 0 / 0 | 0 / 0.0 | -3 (-9) | fail: nothing at the bar |

## 2. VOLRATE: every pattern (9 markets, A 19940101-20061231, B 20070101-20161231, signal-only)

Textbook test = the context the books demand, hold 5 bars, shown as tN A/B and tC A/B. Strongest test = the largest abs tC in discovery among the pattern's 40 tests. Excess per trade is measured in B only (the strongest test was picked on A, so A would flatter it), against the market's own normal, in the direction of the discovery sign, after a round trip of costs (and at double cost). For a sell sign it is what stepping aside would have saved.

| Pattern | Textbook test: tN A/B, tC A/B | As the books say? | Strongest test | its tN A/B | its tC A/B | its tM A/B | Strict passes N / C (of 40) | Soft C: real / slid avg | Strongest test in B: excess per trade after cost (2x cost), bp | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|
| hammer_shape | hammer = dec5 buy: +0.7/+0.6, -0.6/+0.6<br>hanging man = adv5 sell: -0.5/-0.8, +0.2/-0.5 | no | none, hold 1, sell | -1.2/-1.3 | -1.1/-1.4 | -1.7/+0.1 | 0 / 0 | 0 / 0.0 | +43 (+37) | fail: nothing at the bar |
| star_shape | shooting star = adv5 sell: -0.3/-0.5, +0.9/-0.4<br>inverted hammer = dec5 buy: +0.1/+0.8, -0.2/+0.6 | no | adv5, hold 3, buy | +0.1/-0.1 | +2.4/-0.3 | +1.6/-1.5 | 0 / 0 | 0 / 0.0 | -112 (-118) | fail: nothing at the bar |
| pin_bull | dec5 buy: +1.1/+1.1, -0.2/+0.5 | no | low20, hold 5, buy | +0.9/+0.0 | +1.9/-2.3 | +0.4/-1.0 | 0 / 0 | 0 / 0.0 | -20 (-26) | fail: nothing at the bar |
| pin_bear | adv5 sell: -0.9/-0.1, +0.0/-1.4 | no | below200, hold 10, buy | +1.7/+0.8 | +1.9/-0.1 | +1.1/-0.2 | 0 / 0 | 0 / 0.0 | +193 (+187) | fail: nothing at the bar |
| doji | adv5 sell: +1.1/-0.7, +1.3/+0.2<br>dec5 buy: +0.7/+0.3, -0.6/+0.0 | no | dec5, hold 10, sell | -1.3/+0.3 | -2.4/+0.1 | -2.8/-0.4 | 0 / 0 | 0 / 0.0 | -85 (-91) | fail: nothing at the bar |
| doji_longleg | adv5 sell: too rare (85/139 days)<br>dec5 buy: too rare (30/49 days) | no | dec20, hold 10, sell | -1.3/-0.2 | -1.9/+1.3 | -1.0/+1.1 | 0 / 0 | 0 / 0.0 | +126 (+120) | fail: nothing at the bar |
| doji_dragonfly | dec5 buy: too rare (50/15 days) | no | above200, hold 10, buy | -0.1/-2.1 | +1.3/+0.4 | +3.0/-0.5 | 0 / 0 | 0 / 0.0 | -1028 (-1034) | fail: nothing at the bar |
| doji_gravestone | adv5 sell: too rare (62/30 days) | no | none, hold 5, buy | +1.2/+1.5 | +1.4/+1.7 | +0.8/+1.4 | 0 / 0 | 0 / 0.0 | +432 (+426) | fail: nothing at the bar |
| spinning_top | adv5 sell: -0.9/-1.5, -1.5/+1.3<br>dec5 buy: +1.5/-1.0, +0.4/-1.5 | no | adv20, hold 3, sell | -1.2/-1.4 | -2.8/+1.6 | -1.2/+0.8 | 0 / 0 | 0 / 0.0 | +106 (+100) | fail: nothing at the bar |
| marubozu_white | none buy: -1.5/-1.4, -0.3/-0.9 | no | high20, hold 5, buy | -0.3/-1.8 | +2.2/-0.0 | +1.0/-1.2 | 0 / 0 | 0 / 0.0 | -383 (-389) | fail: nothing at the bar |
| marubozu_black | none sell: -1.0/-0.5, -0.9/-0.0 | no | none, hold 1, sell | -1.1/+0.3 | -1.2/+0.7 | -1.2/-1.2 | 0 / 0 | 0 / 0.0 | -38 (-44) | fail: nothing at the bar |
| wide_up | none buy: -0.2/-1.6, +0.3/-0.9 | no | above200, hold 3, sell | -1.6/-1.8 | -1.6/-2.0 | -0.5/-0.7 | 0 / 0 | 0 / 0.0 | +153 (+147) | fail: nothing at the bar |
| wide_down | none sell: -0.4/-2.1, +0.1/-1.9 | no | dec20, hold 3, sell | -0.7/-0.4 | -2.3/+0.2 | -0.1/-1.3 | 0 / 0 | 0 / 0.0 | -12 (-18) | fail: nothing at the bar |
| nr4 | none no direction: +1.3/+0.0, +1.3/+0.7 | n/a | high20, hold 3, buy | +0.6/-1.6 | +2.3/+1.4 | +2.1/+1.7 | 0 / 0 | 0 / 0.0 | -78 (-84) | fail: nothing at the bar |
| nr7 | none no direction: +1.1/-0.3, +0.7/+0.4 | n/a | low20, hold 1, sell | +0.1/+1.6 | -2.1/-0.8 | -0.7/-2.0 | 0 / 0 | 0 / 0.0 | -35 (-41) | fail: nothing at the bar |
| inside | none no direction: +0.3/-0.5, -0.2/+0.0 | n/a | dec20, hold 10, sell | +0.5/-0.2 | -2.2/+0.4 | -2.5/-0.3 | 0 / 0 | 0 / 0.0 | -35 (-41) | fail: nothing at the bar |
| outside_up | dec5 buy: +1.5/-0.3, +1.6/-0.3 | no | below200, hold 1, buy | +1.2/+0.3 | +2.3/+0.8 | +1.0/+0.8 | 0 / 0 | 0 / 0.0 | -4 (-10) | fail: nothing at the bar |
| outside_down | adv5 sell: -1.3/-0.7, -0.2/-1.3 | no | low20, hold 5, buy | +1.8/+1.5 | +2.1/+1.3 | +1.6/+1.6 | 0 / 0 | 0 / 0.0 | +139 (+133) | fail: nothing at the bar |
| keyrev_up | low20 buy: +1.5/+1.0, +1.8/-0.8 | no | low20, hold 1, buy | +1.4/-0.8 | +2.6/+1.3 | +1.7/+1.1 | 0 / 0 | 0 / 0.0 | -15 (-21) | fail: nothing at the bar |
| keyrev_down | high20 sell: -0.9/-0.7, +1.2/-0.2 | no | below200, hold 10, buy | +2.3/+0.9 | +1.9/+0.7 | +1.3/+0.4 | 0 / 0 | 0 / 0.0 | +143 (+137) | fail: nothing at the bar |
| engulf_bull | dec5 buy: +1.1/-1.4, +1.6/-1.0 | no | below200, hold 10, sell | -1.1/-0.3 | -1.7/+0.8 | -1.1/+0.4 | 0 / 0 | 0 / 0.0 | +87 (+81) | fail: nothing at the bar |
| engulf_bear | adv5 sell: -4.2/-0.2, -0.3/+0.2 | no | below200, hold 1, sell | -0.0/+0.6 | -2.2/+1.7 | -2.8/+1.1 | 0 / 0 | 0 / 0.0 | -25 (-31) | fail: nothing at the bar |
| harami_bull | dec5 buy: +2.5/+1.8, +1.5/+0.6 | no | high20, hold 5, sell | -1.6/-0.6 | -2.2/-0.0 | -0.4/-0.0 | 0 / 0 | 0 / 0.0 | -30 (-36) | fail: nothing at the bar |
| harami_bear | adv5 sell: -0.6/-2.0, -0.7/+0.2 | no | below200, hold 5, buy | +0.6/-2.2 | +1.2/-1.6 | +0.4/-0.4 | 0 / 0 | 0 / 0.0 | -145 (-151) | fail: nothing at the bar |
| piercing | dec5 buy: too rare (93/141 days) | no | low20, hold 10, buy | +0.3/-1.2 | +1.7/+0.3 | +1.3/+0.3 | 0 / 0 | 0 / 0.0 | -244 (-250) | fail: nothing at the bar |
| darkcloud | adv5 sell: +0.8/-1.3, +1.8/+0.4 | no | high20, hold 5, buy | +1.4/-1.2 | +2.1/-0.4 | +1.6/-0.3 | 0 / 0 | 0 / 0.0 | -221 (-227) | fail: nothing at the bar |
| tweezer_bottom | dec5 buy: -1.0/+0.5, -0.0/-0.2 | no | none, hold 3, sell | -2.2/-0.1 | -2.6/-0.1 | -1.1/+1.6 | 0 / 0 | 0 / 0.0 | +19 (+13) | fail: nothing at the bar |
| tweezer_top | adv5 sell: -1.3/-0.6, +0.4/+0.4 | no | low20, hold 10, sell | +0.2/+1.0 | -2.3/+1.3 | -2.6/+1.0 | 0 / 0 | 0 / 0.0 | -331 (-337) | fail: nothing at the bar |
| tworev_up | dec5 buy: too rare (99/79 days) | no | high20, hold 10, buy | -0.3/+0.1 | +0.9/+0.1 | +0.9/+1.9 | 0 / 0 | 0 / 0.0 | +53 (+47) | fail: nothing at the bar |
| tworev_down | adv5 sell: -1.3/-0.9, +0.2/-1.1 | no | below200, hold 10, buy | +1.5/-1.0 | +1.5/+0.1 | +1.1/-0.2 | 0 / 0 | 0 / 0.0 | -170 (-176) | fail: nothing at the bar |
| morning_star | dec5 buy: -1.2/-0.3, -1.6/+0.4 | no | below200, hold 10, sell | -1.6/+1.0 | -1.9/+1.6 | -1.7/+1.2 | 0 / 0 | 0 / 0.0 | -173 (-179) | fail: nothing at the bar |
| evening_star | adv5 sell: -1.0/-0.3, -0.2/-1.9 | no | none, hold 3, sell | -2.0/-0.6 | -2.0/-1.7 | -1.4/-2.1 | 0 / 0 | 0 / 0.0 | +123 (+117) | fail: nothing at the bar |
| morning_star_gap | dec5 buy: too rare (35/55 days) | no | none, hold 5, buy | +0.2/+0.4 | +0.7/+0.9 | +0.4/+0.4 | 0 / 0 | 0 / 0.0 | +78 (+72) | fail: nothing at the bar |
| evening_star_gap | adv5 sell: too rare (65/50 days) | no | high20, hold 10, buy | -0.0/-0.9 | +1.5/-1.7 | +2.5/-1.0 | 0 / 0 | 0 / 0.0 | -319 (-325) | fail: nothing at the bar |
| soldiers | none buy: too rare (20/20 days) | no | - | - | - | - | 0 / 0 | 0 / 0.0 | - | fail: too rare to test |
| crows | none sell: too rare (113/30 days) | no | none, hold 10, buy | +1.0/-0.5 | +1.2/-0.5 | +0.8/-0.6 | 0 / 0 | 0 / 0.0 | -301 (-307) | fail: nothing at the bar |
| threerev_up | dec5 buy: +0.4/-0.1, -0.3/+0.4 | no | low20, hold 1, buy | +1.4/-2.2 | +2.0/-0.7 | +1.6/-2.0 | 0 / 0 | 0 / 0.0 | -74 (-80) | fail: nothing at the bar |
| threerev_down | adv5 sell: +0.6/-0.0, +0.2/+0.2 | no | adv20, hold 1, sell | -1.3/+1.8 | -1.3/+1.4 | -1.4/-0.5 | 0 / 0 | 0 / 0.0 | -92 (-98) | fail: nothing at the bar |
| gap_up | none buy: -0.0/-2.4, +0.2/-2.5 | no | dec5, hold 10, sell | +0.2/-1.6 | -2.2/-0.7 | -0.2/+0.2 | 0 / 0 | 0 / 0.0 | +117 (+111) | fail: nothing at the bar |
| gap_down | none sell: +1.6/+0.9, +1.8/+1.0 | no | below200, hold 5, buy | +2.0/+1.0 | +2.1/-0.2 | +1.5/-1.6 | 0 / 0 | 0 / 0.0 | +87 (+81) | fail: nothing at the bar |

## 2. FUTURE: every pattern (15 markets, A 20000329-20081231, B 20090101-20161231, signal-only)

Textbook test = the context the books demand, hold 5 bars, shown as tN A/B and tC A/B. Strongest test = the largest abs tC in discovery among the pattern's 40 tests. Excess per trade is measured in B only (the strongest test was picked on A, so A would flatter it), against the market's own normal, in the direction of the discovery sign, after a round trip of costs (and at double cost). For a sell sign it is what stepping aside would have saved.

| Pattern | Textbook test: tN A/B, tC A/B | As the books say? | Strongest test | its tN A/B | its tC A/B | its tM A/B | Strict passes N / C (of 40) | Soft C: real / slid avg | Strongest test in B: excess per trade after cost (2x cost), bp | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|
| hammer_shape | hammer = dec5 buy: -0.4/-1.4, -0.9/-0.9<br>hanging man = adv5 sell: +2.1/-1.5, +2.6/-1.8 | no | adv5, hold 5, buy | +2.1/-1.5 | +2.6/-1.8 | +2.3/-1.2 | 0 / 0 | 0 / 0.0 | -60 (-64) | fail: nothing at the bar |
| star_shape | shooting star = adv5 sell: +0.8/+1.3, +1.0/+1.1<br>inverted hammer = dec5 buy: -0.2/+0.7, +0.3/+0.7 | no | above200, hold 10, buy | +1.7/+0.3 | +2.6/+0.5 | +2.2/+0.3 | 0 / 0 | 0 / 0.0 | -37 (-41) | fail: nothing at the bar |
| pin_bull | dec5 buy: -1.9/+0.1, -2.2/-0.8 | no | low20, hold 3, sell | -3.2/+0.3 | -2.6/-1.1 | -1.4/-0.4 | 0 / 0 | 0 / 0.0 | -3 (-7) | fail: nothing at the bar |
| pin_bear | adv5 sell: +2.2/+0.4, +2.7/+0.3 | no | adv20, hold 5, buy | +2.4/-0.3 | +3.4/-0.7 | +2.4/-0.3 | 0 / 0 | 0 / 0.0 | -0 (-4) | fail: nothing at the bar |
| doji | adv5 sell: -0.2/-0.1, +0.6/+0.5<br>dec5 buy: +0.3/-1.4, +0.4/-2.4 | no | below200, hold 10, sell | -0.9/-1.0 | -1.4/-2.3 | -1.7/-2.3 | 0 / 0 | 0 / 0.0 | +11 (+7) | fail: nothing at the bar |
| doji_longleg | adv5 sell: -0.0/-1.8, -0.0/-0.9<br>dec5 buy: +0.4/-0.1, -0.5/-0.1 | no | adv20, hold 10, sell | -1.4/+0.7 | -1.7/+1.4 | -2.1/+2.1 | 0 / 0 | 0 / 0.0 | -107 (-111) | fail: nothing at the bar |
| doji_dragonfly | dec5 buy: too rare (81/41 days) | no | dec20, hold 5, buy | +1.3/-0.2 | +1.4/-2.6 | +1.3/-2.1 | 0 / 0 | 0 / 0.0 | -23 (-27) | fail: nothing at the bar |
| doji_gravestone | adv5 sell: too rare (80/60 days) | no | below200, hold 10, buy | +0.3/+1.1 | +1.1/+0.9 | +0.1/+1.2 | 0 / 0 | 0 / 0.0 | +129 (+125) | fail: nothing at the bar |
| spinning_top | adv5 sell: -0.5/-0.4, -0.3/+0.0<br>dec5 buy: -1.0/-0.2, -0.6/-0.3 | no | dec20, hold 1, sell | -2.1/-1.2 | -2.0/-1.5 | -1.5/-1.0 | 0 / 0 | 0 / 0.0 | +9 (+5) | fail: nothing at the bar |
| marubozu_white | none buy: +0.1/-0.5, -0.0/-0.6 | no | adv5, hold 1, sell | -2.0/-0.1 | -3.0/+0.7 | -1.1/+1.5 | 0 / 0 | 0 / 0.0 | +2 (-2) | fail: nothing at the bar |
| marubozu_black | none sell: +0.4/+0.7, +0.4/+1.3 | no | hivol, hold 5, sell | -1.2/+1.0 | -1.9/+0.6 | +0.1/+1.5 | 0 / 0 | 0 / 0.0 | -52 (-56) | fail: nothing at the bar |
| wide_up | none buy: -0.3/+0.8, -0.0/+0.9 | no | hivol, hold 3, buy | +1.3/+0.4 | +1.6/-0.0 | +1.2/-1.0 | 0 / 0 | 0 / 0.0 | +0 (-4) | fail: nothing at the bar |
| wide_down | none sell: -0.8/+0.5, -1.3/+1.1 | no | low20, hold 10, sell | -2.2/-0.9 | -2.4/-1.7 | +0.0/-1.7 | 0 / 0 | 0 / 0.0 | +33 (+29) | fail: nothing at the bar |
| nr4 | none no direction: +0.4/+0.1, +1.0/+2.0 | n/a | low20, hold 3, sell | -1.6/+0.1 | -2.5/+0.0 | -0.6/+0.3 | 0 / 0 | 0 / 0.0 | -9 (-13) | fail: nothing at the bar |
| nr7 | none no direction: +0.5/+0.1, +1.6/+1.2 | n/a | adv5, hold 10, sell | -0.6/-0.4 | -2.3/-0.3 | -2.0/+0.0 | 0 / 0 | 0 / 0.0 | -13 (-17) | fail: nothing at the bar |
| inside | none no direction: -0.0/-0.1, -0.2/+0.1 | n/a | adv20, hold 10, sell | +0.2/-0.2 | -1.8/-0.9 | -0.9/-1.2 | 0 / 0 | 0 / 0.0 | -3 (-7) | fail: nothing at the bar |
| outside_up | dec5 buy: -1.0/+0.7, -0.3/+1.7 | no | dec20, hold 5, sell | -2.5/-0.9 | -2.5/-0.9 | -1.5/-0.3 | 0 / 0 | 0 / 0.0 | -1 (-5) | fail: nothing at the bar |
| outside_down | adv5 sell: +1.2/+0.1, +1.0/-0.1 | no | none, hold 3, buy | +1.5/-1.6 | +1.9/-1.6 | +0.7/-0.7 | 0 / 0 | 0 / 0.0 | -20 (-24) | fail: nothing at the bar |
| keyrev_up | low20 buy: -2.4/+0.2, -1.9/-0.3 | no | none, hold 5, sell | -2.1/-0.5 | -2.6/-0.2 | -1.9/+0.5 | 0 / 0 | 0 / 0.0 | +6 (+2) | fail: nothing at the bar |
| keyrev_down | high20 sell: +1.4/+0.5, +1.2/+0.2 | no | above200, hold 10, buy | +1.3/-0.3 | +2.0/+0.5 | +0.9/+1.1 | 0 / 0 | 0 / 0.0 | -4 (-8) | fail: nothing at the bar |
| engulf_bull | dec5 buy: +1.4/-0.3, +1.4/-0.5 | no | adv20, hold 10, buy | +2.0/-0.2 | +1.8/+0.4 | +0.3/+0.6 | 0 / 0 | 0 / 0.0 | -15 (-19) | fail: nothing at the bar |
| engulf_bear | adv5 sell: +1.0/+0.6, +0.6/+0.3 | no | adv5, hold 3, buy | +1.5/+0.2 | +1.6/+0.2 | +1.5/-0.3 | 0 / 0 | 0 / 0.0 | -1 (-5) | fail: nothing at the bar |
| harami_bull | dec5 buy: -1.5/+0.5, -1.7/+0.7 | no | low20, hold 3, sell | -2.5/+0.0 | -2.2/+0.7 | -1.4/+0.4 | 0 / 0 | 0 / 0.0 | +2 (-2) | fail: nothing at the bar |
| harami_bear | adv5 sell: -0.2/+0.6, +0.6/+0.4 | no | above200, hold 10, buy | +1.3/-0.8 | +1.8/-0.3 | +1.8/+0.2 | 0 / 0 | 0 / 0.0 | -25 (-29) | fail: nothing at the bar |
| piercing | dec5 buy: +0.4/+0.7, -0.1/+0.5 | no | high20, hold 3, buy | +2.0/+0.2 | +2.1/+0.5 | +2.3/+0.8 | 0 / 0 | 0 / 0.0 | +12 (+8) | fail: nothing at the bar |
| darkcloud | adv5 sell: +1.3/+0.4, +0.3/+0.3 | no | above200, hold 1, sell | -2.2/-0.1 | -2.2/-0.3 | -1.6/-0.2 | 0 / 0 | 0 / 0.0 | -4 (-8) | fail: nothing at the bar |
| tweezer_bottom | dec5 buy: -1.6/-0.5, -0.9/+0.3 | no | adv20, hold 5, sell | -1.6/-0.5 | -3.2/-0.1 | -1.9/+0.1 | 0 / 0 | 0 / 0.0 | +29 (+25) | fail: nothing at the bar |
| tweezer_top | adv5 sell: -0.1/-1.5, +0.1/-1.3 | no | hivol, hold 5, sell | -0.3/-0.0 | -1.6/-1.5 | -0.9/-1.0 | 0 / 0 | 0 / 0.0 | +13 (+9) | fail: nothing at the bar |
| tworev_up | dec5 buy: +0.9/+1.7, +0.4/+0.9 | no | hivol, hold 10, buy | +2.5/-1.7 | +1.6/-1.5 | +0.9/-1.9 | 0 / 0 | 0 / 0.0 | -185 (-189) | fail: nothing at the bar |
| tworev_down | adv5 sell: +0.7/-0.4, +0.7/+0.1 | no | none, hold 1, buy | +2.0/+1.5 | +2.2/+1.8 | +1.6/+1.5 | 0 / 0 | 0 / 0.0 | +14 (+10) | fail: nothing at the bar |
| morning_star | dec5 buy: -0.4/+0.3, -0.3/+0.9 | no | adv20, hold 5, sell | -1.8/-1.5 | -1.9/-1.0 | -1.8/-1.4 | 0 / 0 | 0 / 0.0 | +137 (+133) | fail: nothing at the bar |
| evening_star | adv5 sell: +0.1/+0.6, +1.2/+0.6 | no | none, hold 3, buy | +2.4/-1.1 | +2.9/-0.7 | +2.7/-0.6 | 0 / 0 | 0 / 0.0 | -21 (-25) | fail: nothing at the bar |
| morning_star_gap | dec5 buy: too rare (95/65 days) | no | below200, hold 10, buy | +0.3/+0.9 | +1.0/+1.1 | +0.5/+0.4 | 0 / 0 | 0 / 0.0 | +91 (+87) | fail: nothing at the bar |
| evening_star_gap | adv5 sell: too rare (80/100 days) | no | below200, hold 10, sell | -1.3/+0.6 | -1.7/+0.0 | -1.0/-0.4 | 0 / 0 | 0 / 0.0 | -160 (-164) | fail: nothing at the bar |
| soldiers | none buy: +0.7/+0.3, +0.4/+0.7 | no | none, hold 3, buy | +2.1/+0.9 | +1.5/+1.4 | +1.1/+1.0 | 0 / 0 | 0 / 0.0 | +74 (+70) | fail: nothing at the bar |
| crows | none sell: too rare (96/109 days) | no | none, hold 10, buy | +1.2/-0.4 | +0.5/-0.2 | +0.9/+0.6 | 0 / 0 | 0 / 0.0 | -74 (-78) | fail: nothing at the bar |
| threerev_up | dec5 buy: +0.4/-0.1, +0.0/-0.1 | no | high20, hold 1, sell | -2.3/-0.5 | -2.8/+0.3 | -1.7/-0.3 | 0 / 0 | 0 / 0.0 | -2 (-6) | fail: nothing at the bar |
| threerev_down | adv5 sell: +0.2/+0.3, +0.7/-0.2 | no | adv5, hold 1, buy | +0.9/+0.7 | +1.6/-0.2 | -0.6/+0.4 | 0 / 0 | 0 / 0.0 | +3 (-1) | fail: nothing at the bar |
| gap_up | none buy: -1.0/-0.1, -0.7/-0.2 | no | hivol, hold 5, sell | -0.5/+1.7 | -1.3/+0.5 | -0.5/+1.6 | 0 / 0 | 0 / 0.0 | -102 (-106) | fail: nothing at the bar |
| gap_down | none sell: -0.9/-0.3, -0.8/-0.9 | no | none, hold 1, buy | +1.9/+0.5 | +1.8/+0.1 | +1.6/+0.8 | 0 / 0 | 0 / 0.0 | -1 (-5) | fail: nothing at the bar |

## 2. FOREX: every pattern (7 markets, A 19970130-20061231, B 20070101-20161231, signal-only)

Textbook test = the context the books demand, hold 5 bars, shown as tN A/B and tC A/B. Strongest test = the largest abs tC in discovery among the pattern's 40 tests. Excess per trade is measured in B only (the strongest test was picked on A, so A would flatter it), against the market's own normal, in the direction of the discovery sign, after a round trip of costs (and at double cost). For a sell sign it is what stepping aside would have saved.

| Pattern | Textbook test: tN A/B, tC A/B | As the books say? | Strongest test | its tN A/B | its tC A/B | its tM A/B | Strict passes N / C (of 40) | Soft C: real / slid avg | Strongest test in B: excess per trade after cost (2x cost), bp | Verdict |
|---|---|---|---|---|---|---|---|---|---|---|
| hammer_shape | hammer = dec5 buy: too rare (67/108 days)<br>hanging man = adv5 sell: too rare (54/59 days) | no | low20, hold 10, sell | -1.3/-0.5 | -1.5/+0.4 | -0.1/+0.3 | 0 / 0 | 0 / 0.0 | -21 (-25) | fail: nothing at the bar |
| star_shape | shooting star = adv5 sell: too rare (50/50 days)<br>inverted hammer = dec5 buy: too rare (45/65 days) | no | dec20, hold 10, sell | +0.2/-0.7 | -1.4/+0.1 | -0.7/-0.2 | 0 / 0 | 0 / 0.0 | +73 (+69) | fail: nothing at the bar |
| pin_bull | dec5 buy: too rare (44/118 days) | no | none, hold 10, sell | -0.9/+0.8 | -2.3/+0.8 | -2.2/+0.3 | 0 / 0 | 0 / 0.0 | -24 (-28) | fail: nothing at the bar |
| pin_bear | adv5 sell: too rare (50/60 days) | no | dec20, hold 10, sell | -0.7/-1.6 | -1.8/-0.5 | -1.5/-2.2 | 0 / 0 | 0 / 0.0 | +118 (+114) | fail: nothing at the bar |
| doji | adv5 sell: -1.3/+0.2, -1.5/+0.2<br>dec5 buy: -0.2/-0.4, -0.2/-1.2 | no | adv20, hold 5, sell | -1.7/-0.3 | -1.8/-0.2 | -1.2/+0.7 | 0 / 0 | 0 / 0.0 | +1 (-3) | fail: nothing at the bar |
| doji_longleg | adv5 sell: too rare (0/40 days)<br>dec5 buy: too rare (15/34 days) | no | - | - | - | - | 0 / 0 | 0 / 0.0 | - | fail: too rare to test |
| doji_dragonfly | dec5 buy: too rare (15/25 days) | no | - | - | - | - | 0 / 0 | 0 / 0.0 | - | fail: too rare to test |
| doji_gravestone | adv5 sell: too rare (15/5 days) | no | - | - | - | - | 0 / 0 | 0 / 0.0 | - | fail: too rare to test |
| spinning_top | adv5 sell: +0.0/+0.5, +1.1/-0.2<br>dec5 buy: -0.1/-0.1, -1.0/+0.3 | no | adv5, hold 3, buy | -0.4/-0.0 | +2.1/-0.2 | +1.6/-1.5 | 0 / 0 | 0 / 0.0 | -1 (-5) | fail: nothing at the bar |
| marubozu_white | none buy: -1.3/-0.6, -0.7/-0.7 | no | none, hold 3, sell | -1.4/-1.1 | -1.0/-0.5 | -1.1/-1.4 | 0 / 0 | 0 / 0.0 | +37 (+33) | fail: nothing at the bar |
| marubozu_black | none sell: -0.5/-0.5, -0.5/+0.0 | no | above200, hold 10, sell | -0.2/-0.0 | -0.6/+1.1 | -0.0/-0.4 | 0 / 0 | 0 / 0.0 | -48 (-52) | fail: nothing at the bar |
| wide_up | none buy: -0.5/+1.5, -1.5/+1.1 | no | high20, hold 10, buy | +0.5/-0.1 | +1.6/+0.9 | +0.0/+1.0 | 0 / 0 | 0 / 0.0 | +43 (+39) | fail: nothing at the bar |
| wide_down | none sell: -1.2/-0.5, -1.2/+0.1 | no | below200, hold 10, sell | -1.5/-0.3 | -1.3/+0.1 | +1.7/-0.3 | 0 / 0 | 0 / 0.0 | +8 (+4) | fail: nothing at the bar |
| nr4 | none no direction: -0.0/-1.1, -0.6/-0.2 | n/a | above200, hold 10, sell | -0.3/+0.4 | -2.1/-2.5 | +1.0/-1.1 | 0 / 0 | 0 / 0.0 | -92 (-96) | fail: nothing at the bar |
| nr7 | none no direction: +0.3/-1.5, -1.2/-1.8 | n/a | below200, hold 10, sell | +0.0/-0.7 | -1.5/-0.9 | -0.8/+0.2 | 0 / 0 | 0 / 0.0 | +58 (+54) | fail: nothing at the bar |
| inside | none no direction: +0.4/-0.9, +0.2/-0.4 | n/a | adv5, hold 5, sell | -0.8/+0.4 | -2.2/+0.7 | -1.4/-0.6 | 0 / 0 | 0 / 0.0 | -19 (-23) | fail: nothing at the bar |
| outside_up | dec5 buy: +0.3/-0.5, +0.9/-0.8 | no | dec5, hold 10, buy | +1.6/+0.8 | +2.4/+1.3 | +0.3/-0.1 | 0 / 0 | 0 / 0.0 | +52 (+48) | fail: nothing at the bar |
| outside_down | adv5 sell: -0.7/-1.5, -1.5/+1.3 | no | high20, hold 10, buy | -0.0/-0.6 | +2.2/-0.9 | +0.2/-0.0 | 0 / 0 | 0 / 0.0 | -18 (-22) | fail: nothing at the bar |
| keyrev_up | low20 buy: +0.2/-0.7, +0.2/-0.4 | no | high20, hold 5, sell | -1.6/-0.1 | -2.4/-0.3 | -0.0/-0.7 | 0 / 0 | 0 / 0.0 | -19 (-23) | fail: nothing at the bar |
| keyrev_down | high20 sell: +0.3/-0.3, +0.9/-0.6 | no | high20, hold 3, buy | +0.2/-0.6 | +2.1/-0.5 | +0.2/-0.1 | 0 / 0 | 0 / 0.0 | -13 (-17) | fail: nothing at the bar |
| engulf_bull | dec5 buy: +0.4/+2.3, -0.3/+1.4 | no | none, hold 5, sell | -1.8/+1.7 | -1.4/+1.5 | -0.6/+1.3 | 0 / 0 | 0 / 0.0 | -24 (-28) | fail: nothing at the bar |
| engulf_bear | adv5 sell: -0.7/-2.1, -0.8/-0.6 | no | dec20, hold 5, buy | +1.0/-0.2 | +1.7/-0.4 | +1.3/-0.2 | 0 / 0 | 0 / 0.0 | +8 (+4) | fail: nothing at the bar |
| harami_bull | dec5 buy: -0.6/-0.9, -0.6/-1.7 | no | adv20, hold 10, buy | +0.8/-0.2 | +1.5/-1.1 | +0.5/-2.0 | 0 / 0 | 0 / 0.0 | -30 (-34) | fail: nothing at the bar |
| harami_bear | adv5 sell: -0.3/+0.2, -0.9/-0.6 | no | dec20, hold 10, sell | -0.8/-0.3 | -1.9/-0.3 | -0.6/+0.2 | 0 / 0 | 0 / 0.0 | +8 (+4) | fail: nothing at the bar |
| piercing | dec5 buy: too rare (76/87 days) | no | dec5, hold 10, sell | -1.6/-0.2 | -1.4/+0.5 | -0.3/+0.2 | 0 / 0 | 0 / 0.0 | +18 (+14) | fail: nothing at the bar |
| darkcloud | adv5 sell: -0.1/+0.5, +1.1/+1.5 | no | none, hold 5, buy | +0.3/+0.5 | +1.6/+0.3 | +1.5/+0.7 | 0 / 0 | 0 / 0.0 | +9 (+5) | fail: nothing at the bar |
| tweezer_bottom | dec5 buy: +1.1/+1.2, +1.0/+0.3 | no | dec5, hold 10, buy | +2.4/+1.2 | +2.5/+0.6 | +1.8/+0.8 | 0 / 0 | 0 / 0.0 | +29 (+25) | fail: nothing at the bar |
| tweezer_top | adv5 sell: +0.4/-0.2, -0.1/+0.8 | no | below200, hold 3, buy | +1.4/+0.3 | +1.7/+1.1 | +1.5/+2.0 | 0 / 0 | 0 / 0.0 | -6 (-10) | fail: nothing at the bar |
| tworev_up | dec5 buy: too rare (41/72 days) | no | dec20, hold 10, buy | +0.1/-0.0 | +0.8/+0.0 | +1.0/-0.6 | 0 / 0 | 0 / 0.0 | -1 (-5) | fail: nothing at the bar |
| tworev_down | adv5 sell: too rare (40/59 days) | no | none, hold 10, sell | -1.1/-0.1 | -1.0/+0.6 | -1.2/+0.4 | 0 / 0 | 0 / 0.0 | +39 (+35) | fail: nothing at the bar |
| morning_star | dec5 buy: too rare (95/108 days) | no | none, hold 5, sell | -1.8/+0.6 | -2.1/+0.0 | -1.9/+0.2 | 0 / 0 | 0 / 0.0 | -38 (-42) | fail: nothing at the bar |
| evening_star | adv5 sell: too rare (82/109 days) | no | adv20, hold 10, sell | -0.7/-1.2 | -1.1/+0.3 | -1.4/+1.0 | 0 / 0 | 0 / 0.0 | +71 (+67) | fail: nothing at the bar |
| morning_star_gap | dec5 buy: too rare (5/10 days) | no | - | - | - | - | 0 / 0 | 0 / 0.0 | - | fail: too rare to test |
| evening_star_gap | adv5 sell: too rare (5/0 days) | no | - | - | - | - | 0 / 0 | 0 / 0.0 | - | fail: too rare to test |
| soldiers | none buy: too rare (41/35 days) | no | - | - | - | - | 0 / 0 | 0 / 0.0 | - | fail: too rare to test |
| crows | none sell: too rare (25/31 days) | no | - | - | - | - | 0 / 0 | 0 / 0.0 | - | fail: too rare to test |
| threerev_up | dec5 buy: -1.0/+0.2, +1.0/-0.2 | no | low20, hold 10, buy | +1.0/-1.3 | +2.2/+0.6 | +0.7/-0.4 | 0 / 0 | 0 / 0.0 | -42 (-46) | fail: nothing at the bar |
| threerev_down | adv5 sell: +1.2/-0.1, +1.7/+0.9 | no | dec5, hold 10, sell | -0.9/-0.6 | -1.9/-0.8 | -0.3/-1.9 | 0 / 0 | 0 / 0.0 | +14 (+10) | fail: nothing at the bar |
| gap_up | none buy: -0.2/+0.1, -0.7/+0.6 | no | adv5, hold 10, sell | +0.8/-1.5 | -1.4/-1.4 | -0.5/-0.7 | 0 / 0 | 0 / 0.0 | +56 (+52) | fail: nothing at the bar |
| gap_down | none sell: -0.0/+0.4, +0.5/-0.1 | no | adv20, hold 10, buy | +0.0/-1.0 | +1.4/-0.0 | +2.4/-0.4 | 0 / 0 | 0 / 0.0 | -59 (-63) | fail: nothing at the bar |

## 3. Every test that cleared the strict bar on tN or tC, or the soft bar on tC

| Class | Pattern | Context | Hold | Days A/B | tN A/B | tC A/B | tM A/B | One bar late tN A/B, tC A/B | Excess per trade bp A/B | Bar cleared | REAL? |
|---|---|---|---|---|---|---|---|---|---|---|---|
| STOCK | gap_down | hivol | 1 | 1172/944 | -4.4/-1.5 | -5.0/-2.0 | -0.8/-1.4 | -3.1/-1.7, -3.6/-1.8 | -30/-21 | soft C | no |
| STOCK | threerev_down | hivol | 1 | 989/788 | -2.5/-0.9 | -3.5/-3.2 | -2.8/-1.5 | +1.9/-0.8, +0.1/-0.6 | -15/+7 | soft C | no |
| STOCK | harami_bull | high20 | 5 | 2351/1772 | -3.7/-2.1 | -3.3/-2.2 | -2.7/-2.3 | -2.0/-2.0, -1.7/-1.7 | -47/-32 | soft C | no |
| INDEX | threerev_up | dec5 | 1 | 460/346 | -3.9/-1.9 | -5.0/-3.2 | -3.5/-1.8 | -1.3/+1.0, +0.2/-1.0 | -23/-16 | strict C | no: size of the move, not the candle (tM); sign lost one bar late |
| INDEX | threerev_up | low20 | 1 | 317/231 | -3.6/-1.9 | -5.0/-2.3 | -3.2/-2.1 | -1.0/+0.5, +0.4/-0.9 | -29/-24 | soft C | no |
| INDEX | keyrev_down | none | 1 | 1740/1246 | +2.3/+2.8 | +4.7/+3.2 | +3.3/+1.8 | +0.0/+1.0, +0.6/+1.1 | +3/+11 | strict C | no: size of the move, not the candle (tM) |
| INDEX | threerev_up | dec20 | 1 | 372/260 | -2.9/-2.6 | -4.7/-2.2 | -4.7/-0.7 | -0.5/+0.3, -1.2/-0.7 | -21/-25 | soft C | no |
| INDEX | threerev_up | none | 1 | 1078/803 | -2.4/-3.2 | -4.1/-2.8 | -3.2/-1.6 | -1.0/-0.2, -0.2/-1.7 | -7/-13 | strict C | no: size of the move, not the candle (tM) |
| INDEX | threerev_up | below200 | 1 | 475/335 | -3.1/-2.7 | -4.0/-2.7 | -3.4/-1.7 | -0.0/-0.4, -0.2/-1.5 | -19/-24 | soft C | no |
| INDEX | outside_down | none | 1 | 880/696 | +1.2/+2.3 | +4.0/+3.1 | +1.7/+1.5 | -0.1/-0.7, -0.2/+0.2 | +4/+11 | soft C | no |
| INDEX | engulf_bear | none | 1 | 609/410 | +0.9/+2.9 | +3.2/+3.2 | +3.5/+2.8 | +0.2/+0.6, +0.7/+1.2 | +2/+16 | soft C | no |
| INDEX | keyrev_down | above200 | 1 | 1190/867 | +2.0/+2.3 | +3.0/+2.0 | +2.8/+1.8 | -0.2/-0.0, +0.5/+0.3 | +4/+7 | soft C | no |
| INDEX | keyrev_down | below200 | 1 | 754/519 | +0.9/+2.4 | +3.0/+3.2 | +1.4/+1.7 | -0.3/+0.8, -0.2/+1.0 | +0/+19 | soft C | no |

Tests called REAL under the plan's four conditions: 0
