# Sell-off day paper test

A small script that tries the "sell-off day" rule with **paper money only**.
It talks to Alpaca's paper account and price data. It cannot trade real money.

## The rule

- Look at 9 US sector funds after the market closes.
- A fund is "near its low" if it closed in the bottom 20% of that day's range.
- If 7 or more are near their low, it is a **sell-off day**.
- Buy at the next open. Hold while any of the last 3 days was a sell-off day.

## Setup

You need Node.js 18 or newer and **paper** API keys from Alpaca.
Set them in your terminal (never save them in this folder):

    export APCA_API_KEY_ID=your_paper_key_id
    export APCA_API_SECRET_KEY=your_paper_secret

## Run it

Run it once each evening after 16:15 New York, or before the next open.

    node paper/selloff_paper.js                  # dry run: shows, sends nothing
    node paper/selloff_paper.js --send           # places PAPER orders
    node paper/selloff_paper.js --symbol QQQ     # trade QQQ instead of SPY
    node paper/selloff_paper.js --notional 5000  # dollars per buy (default 10000)
    node paper/selloff_paper.js --history 250    # past signals, no orders

Orders are market orders for the opening auction. Alpaca accepts these only
from 19:00 New York until 09:28 the next morning. So use `--send` in that
window. A send between 16:15 and 19:00 is likely to be refused.

The script does not run by itself. If you skip a day, it acts on the latest
finished day the next time you run it.

## What the printout means

- `near-low 7/9`: 7 of the 9 funds closed near their low.
- `sell-off YES`: that day counts as a sell-off day.
- `Target LONG`: the rule wants to own the fund at the next open.
- `Target FLAT`: the rule wants to own nothing.
- `Would send`: the order a `--send` run would place.

Each normal run adds a line to `paper/log.csv`, so you have a record.

## Warning

A good paper result is **not a promise** for real money. Paper fills can be
better than real ones, a few months is a small sample, and markets change.
This is a test, not financial advice.
