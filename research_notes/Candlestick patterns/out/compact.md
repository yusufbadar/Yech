| # | Pattern | What the books say | Textbook test, tC in A / B: ETF | Textbook test, tC in A / B: STOCK | Strongest of 40 tests, tC in A / B: ETF | Strongest of 40 tests, tC in A / B: STOCK | Strict passes, all 6 classes (tN / tC) | Soft tC passes, all classes: real / slid average | STOCK strongest test in B, bp per trade after cost (2x cost) | Pass or fail |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | hammer_shape | hammer: BUY after a 5-day decline<br>hanging man: SELL after a 5-day advance | +2.6 / -0.2<br>+0.2 / -0.5 | +0.0 / +0.1<br>-0.2 / -0.0 | dec5, 10d, buy: +2.7 / -0.7 | below200, 1d, sell: -3.5 / -0.4 | 0 / 0 | 0 / 0.0 | +12 (+2) | FAIL |
| 2 | star_shape | shooting star: SELL after a 5-day advance<br>inverted hammer: BUY after a 5-day decline | -0.1 / -1.2<br>-0.5 / -0.1 | -0.1 / -0.8<br>+1.6 / -1.8 | high20, 3d, sell: -1.7 / -0.2 | below200, 1d, buy: +2.9 / -0.1 | 0 / 0 | 0 / 0.0 | +6 (-4) | FAIL |
| 3 | pin_bull | BUY after a 5-day decline | +0.4 / -0.1 | -1.8 / -0.9 | adv5, 1d, buy: +1.9 / -0.8 | dec5, 3d, sell: -2.9 / -0.4 | 0 / 0 | 0 / 0.0 | +2 (-8) | FAIL |
| 4 | pin_bear | SELL after a 5-day advance | +0.5 / +0.8 | +1.1 / +1.0 | dec5, 10d, buy: +2.5 / +0.2 | low20, 1d, buy: +3.3 / +0.5 | 0 / 0 | 0 / 0.0 | +26 (+16) | FAIL |
| 5 | doji | SELL after a 5-day advance<br>BUY after a 5-day decline | -0.5 / +1.0<br>+1.0 / -0.1 | +0.3 / +2.3<br>+0.2 / -2.0 | low20, 3d, buy: +2.2 / +1.0 | below200, 5d, buy: +2.8 / -0.6 | 0 / 0 | 0 / 0.0 | -11 (-21) | FAIL |
| 6 | doji_longleg | SELL after a 5-day advance<br>BUY after a 5-day decline | +0.2 / -0.7<br>-0.7 / +0.7 | +0.2 / +1.2<br>-1.1 / -0.2 | low20, 3d, buy: +1.7 / +1.1 | dec5, 10d, sell: -1.5 / +0.2 | 0 / 0 | 0 / 0.0 | -8 (-18) | FAIL |
| 7 | doji_dragonfly | BUY after a 5-day decline | +0.3 / -0.3 | -0.5 / +0.5 | adv20, 10d, sell: -2.3 / -0.9 | high20, 5d, sell: -1.9 / +1.7 | 0 / 0 | 0 / 0.0 | -45 (-55) | FAIL |
| 8 | doji_gravestone | SELL after a 5-day advance | -0.4 / +0.7 | -0.8 / +0.2 | low20, 5d, buy: +1.7 / +0.3 | dec20, 10d, buy: +2.1 / +0.7 | 0 / 0 | 0 / 0.0 | +124 (+114) | FAIL |
| 9 | spinning_top | SELL after a 5-day advance<br>BUY after a 5-day decline | -1.1 / +0.1<br>+0.0 / -0.4 | +2.1 / +1.4<br>+0.4 / -0.4 | below200, 1d, sell: -2.4 / +0.3 | low20, 10d, sell: -2.9 / -0.2 | 0 / 0 | 0 / 0.0 | -23 (-33) | FAIL |
| 10 | marubozu_white | BUY any time | +0.6 / +0.4 | -2.6 / -0.8 | above200, 10d, sell: -2.3 / +0.7 | none, 5d, sell: -2.6 / -0.8 | 0 / 0 | 0 / 0.1 | -14 (-24) | FAIL |
| 11 | marubozu_black | SELL any time | -0.2 / +1.4 | +0.6 / -0.2 | low20, 5d, sell: -2.0 / -0.3 | adv5, 10d, buy: +2.3 / -0.4 | 0 / 0 | 0 / 0.0 | -11 (-21) | FAIL |
| 12 | wide_up | BUY any time | +1.1 / +0.6 | -0.1 / +0.3 | above200, 5d, buy: +2.0 / +1.0 | high20, 10d, buy: +2.2 / +1.0 | 0 / 0 | 0 / 0.0 | -12 (-22) | FAIL |
| 13 | wide_down | SELL any time | +2.6 / +0.6 | -1.3 / -0.2 | none, 5d, buy: +2.6 / +0.6 | low20, 5d, sell: -3.2 / -2.0 | 0 / 0 | 0 / 0.0 | -24 (-34) | FAIL |
| 14 | nr4 | no direction claimed | -0.4 / -0.0 | -0.8 / +0.8 | below200, 10d, sell: -1.6 / -2.0 | dec20, 5d, sell: -1.9 / +0.5 | 0 / 0 | 0 / 0.1 | -6 (-16) | FAIL |
| 15 | nr7 | no direction claimed | -0.2 / -1.0 | -0.4 / +1.3 | dec20, 10d, sell: -1.7 / -0.9 | adv20, 10d, buy: +2.1 / -0.6 | 0 / 0 | 0 / 0.0 | +3 (-7) | FAIL |
| 16 | inside | no direction claimed | +0.7 / +0.5 | +2.2 / +0.1 | above200, 3d, sell: -2.0 / +0.9 | hivol, 1d, sell: -2.4 / -0.3 | 0 / 0 | 0 / 0.0 | -26 (-36) | FAIL |
| 17 | outside_up | BUY after a 5-day decline | +0.0 / -0.3 | -1.9 / -0.3 | none, 1d, buy: +1.8 / -1.1 | dec20, 5d, sell: -2.4 / -0.6 | 0 / 0 | 0 / 0.0 | -9 (-19) | FAIL |
| 18 | outside_down | SELL after a 5-day advance | +1.2 / +1.1 | +0.6 / -1.0 | adv5, 10d, buy: +2.1 / +1.2 | none, 1d, sell: -2.9 / -1.2 | 0 / 0 | 1 / 0.0 | -18 (-28) | FAIL |
| 19 | keyrev_up | BUY at a 20-day low | +1.2 / -1.1 | -1.5 / -0.5 | dec20, 5d, buy: +2.6 / -0.8 | dec5, 3d, sell: -3.2 / -1.2 | 0 / 0 | 0 / 0.0 | -7 (-17) | FAIL |
| 20 | keyrev_down | SELL at a 20-day high | -0.8 / -0.5 | +0.4 / +0.1 | hivol, 1d, sell: -2.3 / +2.3 | above200, 1d, sell: -2.5 / -1.0 | 0 / 1 | 3 / 0.0 | -13 (-23) | FAIL (INDEX strict tC pass is a time-zone effect, see below) |
| 21 | engulf_bull | BUY after a 5-day decline | -0.7 / -2.0 | -1.8 / -0.5 | adv20, 1d, buy: +2.3 / +0.5 | dec20, 10d, sell: -2.7 / +0.2 | 0 / 0 | 0 / 0.0 | +14 (+4) | FAIL |
| 22 | engulf_bear | SELL after a 5-day advance | -1.4 / -0.2 | +0.8 / -0.5 | high20, 1d, sell: -1.6 / -0.6 | below200, 1d, sell: -2.5 / -0.1 | 0 / 0 | 1 / 0.0 | -37 (-47) | FAIL |
| 23 | harami_bull | BUY after a 5-day decline | -0.9 / +1.4 | -0.2 / -0.3 | dec20, 1d, buy: +2.0 / +0.4 | high20, 3d, sell: -3.8 / -0.2 | 0 / 0 | 1 / 0.0 | +3 (-7) | FAIL |
| 24 | harami_bear | SELL after a 5-day advance | +0.4 / -1.0 | +1.5 / +0.8 | high20, 5d, buy: +2.2 / -0.7 | below200, 10d, sell: -2.8 / +1.2 | 0 / 0 | 0 / 0.0 | -20 (-30) | FAIL |
| 25 | piercing | BUY after a 5-day decline | -1.2 / -1.2 | -2.2 / -0.0 | below200, 5d, sell: -1.9 / -0.1 | low20, 1d, sell: -2.8 / -1.7 | 0 / 0 | 0 / 0.0 | +4 (-6) | FAIL |
| 26 | darkcloud | SELL after a 5-day advance | +0.5 / -0.2 | +0.7 / -0.9 | adv5, 10d, buy: +2.4 / +0.8 | above200, 3d, buy: +1.7 / -0.2 | 0 / 0 | 0 / 0.0 | -16 (-26) | FAIL |
| 27 | tweezer_bottom | BUY after a 5-day decline | +0.3 / +1.1 | -1.0 / +1.8 | dec20, 10d, sell: -2.1 / +0.8 | hivol, 10d, buy: +2.5 / -0.4 | 0 / 0 | 0 / 0.0 | -56 (-66) | FAIL |
| 28 | tweezer_top | SELL after a 5-day advance | -0.5 / -0.3 | +0.3 / +0.1 | dec5, 10d, buy: +1.6 / -1.7 | above200, 1d, sell: -2.0 / -2.3 | 0 / 0 | 0 / 0.0 | -6 (-16) | FAIL |
| 29 | tworev_up | BUY after a 5-day decline | +1.2 / +0.1 | -2.0 / +1.1 | hivol, 5d, buy: +2.5 / -1.4 | high20, 1d, buy: +2.2 / -1.5 | 0 / 0 | 0 / 0.0 | -22 (-32) | FAIL |
| 30 | tworev_down | SELL after a 5-day advance | -0.1 / +1.4 | +0.4 / -1.3 | adv5, 10d, sell: -1.2 / +0.7 | hivol, 10d, sell: -2.1 / +1.7 | 0 / 0 | 0 / 0.0 | -143 (-153) | FAIL |
| 31 | morning_star | BUY after a 5-day decline | -0.8 / -0.7 | +0.3 / +0.1 | low20, 5d, sell: -1.7 / +0.0 | hivol, 1d, buy: +1.4 / +0.2 | 0 / 0 | 0 / 0.0 | -17 (-27) | FAIL |
| 32 | evening_star | SELL after a 5-day advance | +0.7 / -0.5 | +1.5 / +0.0 | below200, 3d, sell: -2.1 / +1.1 | high20, 10d, buy: +2.8 / -0.2 | 0 / 0 | 0 / 0.0 | -43 (-53) | FAIL |
| 33 | morning_star_gap | BUY after a 5-day decline | +0.1 / +0.6 | +1.9 / -0.3 | dec20, 5d, sell: -1.7 / +1.4 | above200, 5d, buy: +2.4 / -0.3 | 0 / 0 | 0 / 0.0 | -11 (-21) | FAIL |
| 34 | evening_star_gap | SELL after a 5-day advance | -0.6 / -0.4 | +0.7 / -0.3 | adv5, 3d, sell: -1.8 / -0.3 | none, 1d, sell: -1.8 / -1.0 | 0 / 0 | 0 / 0.0 | +4 (-6) | FAIL |
| 35 | soldiers | BUY any time | +0.4 / -1.5 | -0.6 / +1.9 | adv5, 10d, sell: -0.6 / -1.0 | above200, 10d, sell: -0.9 / +1.9 | 0 / 0 | 0 / 0.0 | -144 (-154) | FAIL |
| 36 | crows | SELL any time | -0.6 / +0.5 | -0.2 / +0.6 | above200, 5d, sell: -1.0 / +0.2 | adv20, 10d, sell: -1.5 / -0.3 | 0 / 0 | 0 / 0.0 | +43 (+33) | FAIL |
| 37 | threerev_up | BUY after a 5-day decline | +0.3 / -0.3 | -2.9 / -1.1 | hivol, 10d, sell: -1.9 / +0.3 | none, 10d, sell: -3.8 / +0.2 | 0 / 2 | 5 / 0.1 | +9 (-1) | FAIL (INDEX strict tC pass is a time-zone effect, see below) |
| 38 | threerev_down | SELL after a 5-day advance | +2.0 / +0.4 | +1.6 / -0.8 | above200, 5d, buy: +3.0 / -0.4 | low20, 1d, sell: -3.5 / -0.1 | 0 / 0 | 1 / 0.0 | -25 (-35) | FAIL |
| 39 | gap_up | BUY any time | -1.0 / -1.4 | -1.3 / -2.4 | low20, 1d, sell: -2.9 / -1.6 | none, 10d, sell: -2.8 / -1.5 | 0 / 0 | 0 / 0.0 | -9 (-19) | FAIL |
| 40 | gap_down | SELL any time | -0.3 / +1.0 | -0.4 / +0.4 | dec20, 5d, buy: +1.4 / -0.6 | hivol, 1d, sell: -5.0 / -2.0 | 0 / 0 | 1 / 0.0 | +11 (+1) | FAIL |
