#!/bin/bash
# Self-test of the machinery on MADE-UP random walks (no real prices): pure noise must give nothing, a planted effect must be found.
set -e; cd "$(dirname "$0")"; mkdir -p out
node synth.js "$PWD/data_synth" > /dev/null; node synth.js "$PWD/data_synth_plant" plant > /dev/null
{ echo "--- pure noise: the 'real' run and two slid runs must look alike, nothing at the strict bar"
  for SH in 0 377 1597; do YQ_DATA="$PWD/data_synth" M_OUT="$PWD/out_synth" TOP=0 node miner2.js $SH; done
  YQ_DATA="$PWD/data_synth" M_OUT="$PWD/out_synth" M_EXCL=20 TOP=0 node miner2.js 0
  echo "--- planted effect (+0.4% in the day session after a fall of 2 standard deviations): must be found, as a 1-day BUY, and vanish when slid"
  YQ_DATA="$PWD/data_synth_plant" M_OUT="$PWD/out_synth_plant" TOP=5 node miner2.js 0
  YQ_DATA="$PWD/data_synth_plant" M_OUT="$PWD/out_synth_plant" TOP=0 node miner2.js 987
  echo "--- peek test on the made-up data"; YQ_DATA="$PWD/data_synth" node peek2.js; } | tee out/selftest.txt
