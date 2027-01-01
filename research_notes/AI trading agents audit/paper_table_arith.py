#!/usr/bin/env python3
"""Arithmetic checks on Table 1 of arXiv 2412.20138v7 (TradingAgents paper).

Every input below is a figure QUOTED from the paper (its claim, not a fact we verified) or a
calendar date the paper states. No market price is used anywhere. The script only asks whether the
paper's numbers agree with each other and with the paper's own formulas (its Appendix 8.2).
"""
import math
from datetime import date, timedelta

# Table 1 as printed in https://arxiv.org/html/2412.20138v7 : (CR%, ARR%, SR, MDD%)
# The paper's buy-and-hold row is left out on purpose: it states what three US stocks did in 2024,
# which the rulebook locks. Only the strategy rows (the claims under audit) are entered.
T = {
    "AAPL": {"MACD": (-1.49, -1.48, -0.81, 4.53),
             "KDJ&RSI": (2.05, 2.07, 1.64, 1.09), "ZMR": (0.57, 0.57, 0.17, 0.86),
             "SMA": (-3.2, -2.97, -1.72, 3.67), "TradingAgents": (26.62, 30.5, 8.21, 0.91)},
    "GOOGL": {"MACD": (6.20, 6.26, 2.31, 1.22),
              "KDJ&RSI": (0.4, 0.4, 0.02, 1.58), "ZMR": (-0.58, 0.58, 2.12, 2.34),
              "SMA": (6.23, 6.43, 2.12, 2.34), "TradingAgents": (24.36, 27.58, 6.39, 1.69)},
    "AMZN": {"KDJ&RSI": (-0.77, -0.76, -2.25, 1.08),
             "ZMR": (-0.77, -0.77, -2.45, 0.82), "SMA": (11.01, 11.6, 2.22, 3.97),
             "TradingAgents": (23.21, 24.90, 5.60, 2.11)},
}
IMPROVEMENT = {"AAPL": (24.57, 28.43, 6.57), "GOOGL": (16.58, 19.49, 4.26), "AMZN": (6.10, 7.30, 2.07)}
START, END = date(2024, 1, 1), date(2024, 3, 29)   # the paper's section 5.1

cal_days = (END - START).days
years = cal_days / 365.25
weekdays = sum(1 for i in range(cal_days + 1) if (START + timedelta(i)).weekday() < 5)
print(f"1. Test window stated by the paper: {START} to {END} = {cal_days} calendar days = {years:.3f} years,")
print(f"   {weekdays} weekdays (trading sessions are fewer: exchange holidays fall in the window).")
print(f"   Symbols with results: {len(T)}. Runs reported per symbol: 1. Trade counts reported: none.\n")

print("2. Annualized return. Paper's formula (App. 8.2.2): ARR = (1+CR)^(1/N) - 1, N = years in the simulation.")
print(f"   symbol method          CR%  ARR% printed  ARR% by formula at N={years:.3f}  N implied by the printed pair")
for sym, rows in T.items():
    for m, (cr, arr, _, _) in rows.items():
        by_formula = ((1 + cr / 100) ** (1 / years) - 1) * 100
        same_sign = (cr > 0) == (arr > 0)
        implied = math.log(1 + cr / 100) / math.log(1 + arr / 100) if same_sign and cr != arr else float("nan")
        note = "" if same_sign else "   <- CR and ARR have opposite signs"
        print(f"   {sym:5s} {m:14s} {cr:7.2f} {arr:10.2f} {by_formula:16.1f} {implied:26.2f}{note}")
print("   Reading: the printed ARR is close to the CR in every row (implied N near 1), so the 'annualized'")
print("   column is not the 3-month return scaled to a year by the paper's own formula.\n")

print("3. 'Improvement' row. The paper says it is the gain over the top-performing baseline.")
print("   Checked only where the comparison does not need the buy-and-hold row (left out, see top of file).")
ta, kdj = T["AAPL"]["TradingAgents"], T["AAPL"]["KDJ&RSI"]
print(f"   AAPL: TradingAgents minus KDJ&RSI = {[round(ta[i]-kdj[i],2) for i in range(3)]}, printed {list(IMPROVEMENT['AAPL'])}.")
print("   So 'Improvement(%)' is a difference in percentage points (and in Sharpe units), not a percent gain.")
g = T["GOOGL"]
print(f"   GOOGL Sharpe: MACD prints {g['MACD'][2]}, so the gap to the best baseline is at most "
      f"{g['TradingAgents'][2]-g['MACD'][2]:.2f}; the paper prints {IMPROVEMENT['GOOGL'][2]},")
print(f"   which is what subtracting the SMA/ZMR figure {g['SMA'][2]} gives ({g['TradingAgents'][2]-g['SMA'][2]:.2f}).\n")

print("4. Internal consistency of rows.")
z, s = T["GOOGL"]["ZMR"], T["GOOGL"]["SMA"]
print(f"   GOOGL ZMR prints CR {z[0]} and ARR {z[1]} (opposite signs), and its SR/MDD ({z[2]}, {z[3]})")
print(f"   are identical to GOOGL SMA's SR/MDD ({s[2]}, {s[3]}): identical={z[2:]==s[2:]}.")
print("   AMZN MACD: no figures printed (all four cells are '-').\n")

print("5. Text claim (6.1.3): maximum drawdown 'not exceeding 2' [%].")
for sym, rows in T.items():
    mdd = rows["TradingAgents"][3]
    lower = [k for k, v in rows.items() if k != "TradingAgents" and v[3] < mdd]
    print(f"   {sym:5s} TradingAgents MDD {mdd:.2f}  exceeds 2: {mdd > 2}   rule baselines with a smaller MDD: {lower or 'none'}")
print()

print("6. How uncertain is a Sharpe ratio measured on this few days? (Lo 2002, independent returns:")
print("   standard error of the per-day Sharpe = sqrt((1 + SR_day^2/2)/n); annualized by sqrt(252).)")
for n in (weekdays, weekdays - 4):
    for sym, rows in T.items():
        sr = rows["TradingAgents"][2]
        d = sr / math.sqrt(252)
        se = math.sqrt((1 + d * d / 2) / n) * math.sqrt(252)
        print(f"   n={n}{' (if 4 weekdays were holidays)' if n != weekdays else ' (every weekday)':31s} {sym:5s} printed SR {sr:5.2f}   standard error about {se:4.2f}   ({sr-2*se:5.2f} to {sr+2*se:5.2f} at two standard errors)")
print("   This is the error from the short sample alone, for one run. It says nothing about run-to-run")
print("   differences of the language model, costs, or how the three symbols and the window were chosen.")
