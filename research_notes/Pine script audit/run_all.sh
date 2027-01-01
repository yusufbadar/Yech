#!/bin/sh
# Reruns every check behind AUDIT.md. No price data is used. Needs node and curl.
#   ./run_all.sh
# Step 4 needs network access to www.tradingview.com (the Pine Script documentation). Without it, steps 1 to 3 and 5 still run.
cd "$(dirname "$0")" || exit 1
status=0
echo "## 1. Every line quoted in AUDIT.md is in the scripts where AUDIT.md says"
node checks/verify_quotes.js || status=1
echo
echo "## 2. Cost sensitivity of the published v3 and Gann totals (arithmetic)"
node checks/cost_sensitivity.js || status=1
echo
echo "## 3. What Yech NQ's declared costs come to in index points (arithmetic)"
node checks/nq_cost_points.js || status=1
echo
echo "## 4. The documentation sentences the audit relies on are still on TradingView's pages"
if node checks/doc_quotes.js > checks/pine_doc_quotes.tmp; then
  mv checks/pine_doc_quotes.tmp checks/pine_doc_quotes.md; echo "all sentences found, checks/pine_doc_quotes.md rewritten"
else
  rm -f checks/pine_doc_quotes.tmp; echo "NOT VERIFIED: pages unreachable or a sentence changed. checks/pine_doc_quotes.md left as it was."; status=1
fi
echo
echo "## 5. Differences between the originals and the copies in fixed/"
sh checks/diff_summary.sh | grep "^==="
echo
[ $status -eq 0 ] && echo "ALL CHECKS PASSED" || echo "SOME CHECKS FAILED"
exit $status
