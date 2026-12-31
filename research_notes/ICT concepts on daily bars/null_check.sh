#!/bin/sh
# Calibration on noise: runs the peek test and the whole grid on MADE-UP random-walk bars, where there is nothing to find.
# A sound pipeline must report about zero winners here. Output goes to results_null/ so it can never mix with real results.
set -e
cd "$(dirname "$0")"
TMP="${TMPDIR:-/tmp}/ict_null_bars"
node null_bars.js "$TMP"
export YQ_DATA="$TMP" ICT_OUT="$PWD/results_null"
mkdir -p "$ICT_OUT"
{ node peek.js; node study.js; } 2>&1 | tee "$ICT_OUT/log.txt"
node -e "const g=require(process.env.ICT_OUT+'/grid.json');const t=g.filter(r=>r.A.n>=100).map(r=>r.A.t);const m=t.reduce((a,b)=>a+b,0)/t.length,sd=Math.sqrt(t.reduce((a,b)=>a+b*b,0)/t.length-m*m);console.log('on noise: t-values in A have mean '+m.toFixed(2)+' and spread '+sd.toFixed(2)+' over '+t.length+' cells (a fair test gives 0 and 1); largest |t| '+Math.max(...t.map(Math.abs)).toFixed(2))" | tee -a "$ICT_OUT/log.txt"
rm -f "$ICT_OUT"/*.json
