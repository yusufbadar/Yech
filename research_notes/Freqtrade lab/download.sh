#!/usr/bin/env bash
# Public candles with freqtrade's own download-data. No key. Downloads land in memory (/dev/shm); trim_guard.py writes
# to disk only candles dated before 2024-01-01 (the locked years never touch the disk). See PLAN.md sections 2, 9, 10.
set -e; cd "$(dirname "$0")"; . .venv/bin/activate
M=/dev/shm/ftlab; rm -rf $M; mkdir -p $M user_data/data/okx user_data/data/bitfinex
: > commands_download.log; log() { echo "$*" >> commands_download.log; }
# 1. daily candles of every OKX USDT pair, to apply the pair-list rule
freqtrade create-userdir --userdir $M/a >/dev/null
log "freqtrade download-data -c config.json --userdir $M/a --pairs '.*/USDT' -t 1d --timerange 20170606-20231231"
freqtrade download-data -c config.json --userdir $M/a --pairs '.*/USDT' -t 1d --timerange 20170606-20231231 > $M/a.log 2>&1
python trim_guard.py $M/a/data/okx $M/a_trim | tail -1
python pick_universe.py $M/a_trim --write | tail -1
PAIRS=$(python -c "import json;print(' '.join(json.load(open('universe.json'))['pairs']))")
for p in $PAIRS; do cp $M/a_trim/${p/\//_}-1d.feather user_data/data/okx/; done
# 2. hourly candles of the 12 pairs (start chosen so that a 300-candle page ends exactly at 2024-01-01 00:00)
freqtrade create-userdir --userdir $M/h >/dev/null
log "freqtrade download-data -c config.json --userdir $M/h --pairs $PAIRS -t 1h --timerange 20171223-20231231"
freqtrade download-data -c config.json --userdir $M/h --pairs $PAIRS -t 1h --timerange 20171223-20231231 > $M/h.log 2>&1
python trim_guard.py $M/h/data/okx user_data/data/okx | tail -1
# 3. Bitfinex BTC/USD and LTC/USD, daily, for the longer-history cross-check (its pages cannot be stopped at a date: memory + trim)
freqtrade create-userdir --userdir $M/b >/dev/null
log "freqtrade download-data -c config_bitfinex.json --userdir $M/b --pairs BTC/USD LTC/USD -t 1d --timerange 19960816-20231231"
freqtrade download-data -c config_bitfinex.json --userdir $M/b --pairs BTC/USD LTC/USD -t 1d --timerange 19960816-20231231 > $M/b.log 2>&1
python trim_guard.py $M/b/data/bitfinex user_data/data/bitfinex | tail -1
rm -rf $M
