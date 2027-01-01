# Old mutual-fund prices from the shared downloader are not true total returns before 1989

Found 2026-12-31 by the macro session while checking its own data; verified again with the shared downloader (`fetch.js`) and
the shared engine (`yq.js`), data up to 2016-12-31 only. Every number below is printed by `check_funds.js` in this folder:

    cd "research_notes/Quant ideas backtest" && mkdir -p data && YQ_END=20161231 node fetch.js data
    cd "../Macro data timing" && YQ_DATA="$PWD/../Quant ideas backtest/data" node check_funds.js

## What is wrong

The price source's "adjusted" close adds dividends back. For the old funds it does not add back capital-gain payouts: its event
list for `VFINX` 1980-1988 holds dividends only (asking for capital-gain events returns none). On a payout day the fund's price
drops by the payout and the adjusted series drops with it, while the market does not move.

`VFINX` against the S&P 500 index (`^GSPC`), days where the fund falls more than 1 point against the index and the gap is not
undone on the day before or after:

| Day | Fund | Index | Gap |
|---|---|---|---|
| 1980-12-30 | -2.68% | +0.22% | -2.90 |
| 1981-12-29 | -3.99% | -0.49% | -3.50 |
| 1982-12-28 | -2.33% | -0.98% | -1.35 |
| 1983-12-28 | -3.09% | +0.35% | -3.44 |
| 1984-12-28 | -2.07% | +0.31% | -2.38 |
| 1985-12-27 | -5.67% | +0.94% | -6.61 |
| 1986-12-09 | -6.97% | -0.75% | -6.22 |
| 1986-12-30 | -1.73% | -0.53% | -1.20 |

Together: 24.6% of fund value that holding appears to lose and did not. Two cross-checks from the same script:

- `VFINX` as downloaded, 1980-1986: 12.74% a year. The index without any dividends: 12.53% a year. A fund that pays the
  dividends cannot be level with the index that leaves them out. From 1987 to 2016 the same comparison is 10.01% against 7.69%.
- Fund return minus index price return, by decade, % a year: 1980s 1.11 as downloaded and 3.86 without those 8 days;
  1990s 2.36; 2000s 1.72; 2010s 1.97. Only the repaired 1980s figure looks like a dividend yield.

Other funds, screened only (falls of more than 5% in a day, 3% for bond funds, while `^GSPC`, `VUSTX` and `VFITX` each move
less than 1%, not undone the next day). There is no reference index for them in the data set, so these are suspects:

- `NAESX`: 16 days from 1980 to 1987, between -5.3% and -16.9% each
- `VTRIX`: 1984-05-31 -7.9%, 1985-12-27 -6.7%, 1986-12-09 -12.1%, 1987-12-29 -39.7%, 1988-12-29 -12.6%
- `VWEHX`: 1980-02-28, 1981-09-30, 1981-12-29, 1984-05-30, each -3.6% to -3.9%
- `VUSTX`: 1992-12-11 -5.7% (the macro session found the matching +6.8% on 1992-12-31: a payout booked on the wrong day)
- `VFITX`: 1993-12-31 -3.2%
- `VEIEX`, `VGSIX`, `VPACX`, `FSAGX`, `PCRIX` also show hits, but these markets move on their own; not judged.
- `VFISX`, `VWESX`, `VGTSX`, `VEURX`: none.

## Why it matters

- Holding one of these funds before 1989 looks worse than it was, so every "beats holding" comparison on those years is too easy.
- A rule that happens to be out of the market on a payout day is credited with dodging a loss that never happened. The days are
  almost all in the last week of December, so calendar rules, month-end rules and slow in-and-out rules are the ones exposed.
- `VFINX` from 1987 on is clean. Tests on ETFs are not touched at all.

## Repair used by the macro session (`macro.py`, `Data.__init__`)

On each of the 8 `VFINX` days the fund's return is replaced by the index's price return for that day. For the two Treasury
funds: when `VFITX` minus 0.45 times `VUSTX` is off by more than 2 points on a day with no reversal next to it, the fund that
moved gets the other fund's return, scaled. The rule was written into `PLAN.md` (A2, A3) before any test was run.

## Earlier work that may be affected

Nothing has been re-run. These scripts in `Quant ideas backtest/` name one of the old funds and contain a start date before
1988, so their pre-1988 figures used the unrepaired prices:

`tmp_calendar_02 05 07 08 11 12 14`, `tmp_intermarket_01 05 07 09 10 11`, `tmp_meanrev_7`, `tmp_mix_03 04 05 06 07 08 09 12`,
`tmp_rotation_08 09 10`, `tmp_sk_meanrev_04 08`, `tmp_sk_rotation_02`, `tmp_sk_trend_02 03 04 05 06`, `tmp_sk_volreg_04`,
`tmp_sk_xsec_05`, `tmp_trend_e2 e3 e4 e6 e7 e9 e10 e11`, `tmp_trend_final`, `tmp_trend_final2`, `tmp_trend_lib`,
`tmp_volreg_1 3 4 5 9 12`, `tmp_xsec_06 07 09`.

Most exposed by their design: the seasonal tests on `VFINX` from 1980 (`tmp_calendar_08`, `_11`, `_12`, `_14`), the long-history
trend and rotation tests that use `VFINX`, `NAESX` or `VTRIX` as stand-ins before the ETFs exist (`tmp_trend_*`,
`tmp_sk_trend_*`, `tmp_rotation_08 09 10`, `tmp_sk_rotation_02`), and volatility targeting on `VFINX` from 1981 (`tmp_volreg_5`).
The two findings listed as "already known" in `START_HERE.md` (washout bounce, lagging stock pops) were measured on SPY,
sector ETFs and stocks from the 1990s on and do not depend on these funds.

## Decision: `yq.js` stays as it is (owner, 2027-01-01)

The owner chose option 1 below. `yq.js` is not repaired; the warning in `START_HERE.md` is the fix. Earlier figures stay
reproducible as they were handed in, and the long-history fund tests listed above keep the caveat that their pre-1989
fund returns are too low.

`yq.js` is the shared engine and earlier results were produced with it as it is. The two ways forward that were weighed:

1. Leave `yq.js` alone and keep the warning in `START_HERE.md` (done). Old numbers stay reproducible; each new session
   repairs in its own code or starts fund tests in 1989.
2. Put the `VFINX` repair into `yq.js` `load()`. Cleaner for everyone from then on, but every earlier figure that used
   `VFINX` before 1987 changes, so those would have to be re-run and the change announced.

The macro session recommended 1, and 2 only together with a re-run of the long-history trend and seasonal tests.
