#!/usr/bin/env bash
# Reruns everything behind RESULTS.md from clean clones at the audited commits.
#   ./run_all.sh [work directory]        (default: a new folder under $TMPDIR or /tmp)
# Needs: git, node 22+, npm, python 3.11+, uv. Needs NO key and no login. Never contacts a broker.
# Takes about 30 minutes; most of that is Vibe-Trading's 29,000 tests.
# Network use: github.com (clone), the npm and PyPI registries (install). No price is downloaded,
# except optionally pre-2017 SPY bars if you set YQ_DATA to a folder made by this repository's
# fetch.js with YQ_END=20161231 (used only for one buy-and-hold arithmetic check).
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
W="${1:-${TMPDIR:-/tmp}/ai-agents-audit-$$}"
mkdir -p "$W"; W="$(cd "$W" && pwd)"
LOG="$W/run_all.log"; : > "$LOG"
TA=d25ed9596a620534371509bad36966af32d732e0        # TradingAgents 1.0.4
TA071=c4544913a14ed3df5f1ed7b9e8483270ce20682a     # TradingAgents tag v0.7.1
VT=530e66790bbeb338141f1698768d5af895a85144        # Vibe-Trading
say() { printf '\n===== %s =====\n' "$*" | tee -a "$LOG"; }
run() { printf '$ %s\n' "$*" >> "$LOG"; "$@" >> "$LOG" 2>&1; local rc=$?; printf '[exit %s] %s\n' "$rc" "$*" | tee -a "$LOG"; return 0; }
# No keys may leak in from the caller's shell.
for v in $(env | grep -E '_API_KEY=|_TOKEN=|^TAURIC|^OPENAI|^ANTHROPIC|^GEMINI|^GOOGLE_API|^DEEPSEEK|^OPENROUTER|^TUSHARE|^LANGCHAIN' | cut -d= -f1); do unset "$v"; done

say "0. Arithmetic that needs no clone"
run python3 -I "$HERE/paper_table_arith.py"
run python3 -I "$HERE/cost_per_decision.py"

say "1. Clone at the audited commits (into $W)"
[ -d "$W/TradingAgents/.git" ] || run git clone --quiet https://github.com/TauricResearch/TradingAgents.git "$W/TradingAgents"
[ -d "$W/Vibe-Trading/.git" ]  || run git clone --quiet https://github.com/HKUDS/Vibe-Trading.git "$W/Vibe-Trading"
run git -C "$W/TradingAgents" checkout --quiet --detach "$TA"
run git -C "$W/Vibe-Trading" checkout --quiet --detach "$VT"
[ -d "$W/TradingAgents-v0.7.1" ] || run git -C "$W/TradingAgents" worktree add --quiet --detach "$W/TradingAgents-v0.7.1" "$TA071"

say "2. TradingAgents 1.0.4: install (no install scripts), typecheck, lint, build"
cd "$W/TradingAgents" || exit 1
echo "test files tracked in the repository: $(git ls-files | grep -ciE '(\.|/)(test|spec)\.[a-z]+$|/__tests__/|^tests?/')" | tee -a "$LOG"
run npm ci --ignore-scripts --no-audit --no-fund
run npx tsc -p tsconfig.json --noEmit
run npx biome check .
run npx tsc -p tsconfig.build.json
export TRADINGAGENTS_HOME="$W/ta-home" TRADINGAGENTS_NO_UPDATE_CHECK=1 TRADINGAGENTS_SYNC=off
run node dist/cli/main.js --version
echo "(next command is expected to exit 2: no model is configured)" | tee -a "$LOG"
run node dist/cli/main.js -p "What is the trend of SPY?"
printf '#!/bin/sh\nexec node "%s/TradingAgents/dist/cli/main.js" "$@"\n' "$W" > "$W/ta_wrap.sh"; chmod +x "$W/ta_wrap.sh"
echo "(the project's own smoke test: one question answered by a local stub server, no real model)" | tee -a "$LOG"
( unset TRADINGAGENTS_HOME TRADINGAGENTS_SYNC; run sh scripts/smoke.sh "$W/ta_wrap.sh" "$W/ta-smoke" )
run node "$HERE/ta104_compute_check.mjs" "$W/TradingAgents/dist"

say "3. TradingAgents 0.7.1: unit tests with no key (the suite blocks the network itself)"
cd "$W/TradingAgents-v0.7.1" || exit 1
run uv venv --quiet --python 3.13 "$W/ta071-venv"
VIRTUAL_ENV="$W/ta071-venv" run uv pip install --quiet -e ".[dev]"
HOME="$W/ta071-home" run "$W/ta071-venv/bin/python" -m pytest -q -p no:cacheprovider
echo "(next command is expected to fail: no model key)" | tee -a "$LOG"
HOME="$W/ta071-home" run "$W/ta071-venv/bin/tradingagents" backtest SYN1 --start 2010-01-04 --end 2010-01-04

say "4. Vibe-Trading: install the clone (dependencies from PyPI), then unit tests with no key and outbound HTTP pointed at a dead proxy"
cd "$W/Vibe-Trading" || exit 1
run uv venv --quiet --python 3.13 "$W/vibe-venv"
VIRTUAL_ENV="$W/vibe-venv" run uv pip install --quiet -e ".[dev,stats]"
mkdir -p "$W/vibe-home"
clean() { env -i PATH="$W/vibe-venv/bin:/usr/local/bin:/usr/bin:/bin" HOME="$W/vibe-home" LANG=C.UTF-8 TZ=UTC \
  PYTHONDONTWRITEBYTECODE=1 HTTPS_PROXY=http://127.0.0.1:9 HTTP_PROXY=http://127.0.0.1:9 https_proxy=http://127.0.0.1:9 \
  http_proxy=http://127.0.0.1:9 ALL_PROXY=http://127.0.0.1:9 NO_PROXY=localhost,127.0.0.1,::1 no_proxy=localhost,127.0.0.1,::1 "$@"; }
echo "(flags below are the ones the project's own CI uses, minus its sharding plugin; takes about 10 minutes)" | tee -a "$LOG"
run clean python -m pytest -q -p no:cacheprovider -n auto --reruns 2 --reruns-delay 1 \
  --ignore=agent/tests/e2e_backtest --ignore=agent/tests/test_e2e_harness_v2.py --tb=no --junitxml="$W/vibe-pytest.xml"
run python3 -I "$HERE/summarize_junit.py" "$W/vibe-pytest.xml"

say "5. Vibe-Trading: backtest engine on made-up prices with answers worked out by hand"
YQ_ARG=(); [ -n "${YQ_DATA:-}" ] && [ -f "$YQ_DATA/SPY.json" ] && YQ_ARG=(--yqdata "$YQ_DATA")
run clean python "$HERE/vibe_engine_check/engine_check.py" --vibe "$W/Vibe-Trading" \
  --python "$W/vibe-venv/bin/python" --work "$W/vibe-engine" "${YQ_ARG[@]}"

say "6. Vibe-Trading: command line with no key"
run clean timeout 120 vibe-trading --version
run clean timeout 120 vibe-trading alpha list --zoo alpha101
echo "(next command is expected to fail: no model key is configured)" | tee -a "$LOG"
run clean timeout 180 vibe-trading run -p "Say hello."

say "Done. Full log: $LOG"
grep -E '^\[exit|passed|failed|checks match|PASS|FAIL' "$LOG" | tail -60
