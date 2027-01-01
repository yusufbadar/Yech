#!/usr/bin/env bash
# Re-checks every quoted line and every count in RESULTS.md and IDEAS.md.
#
#   bash "research_notes/Tools review/verify_sources.sh"            # clones into a temp folder
#   bash "research_notes/Tools review/verify_sources.sh" /some/dir  # or reuse a folder
#
# It clones three public repositories at the exact commits recorded in RESULTS.md into a folder OUTSIDE this
# repository, reads them, and prints the cited lines. It builds nothing, runs nothing from them, installs nothing,
# and needs no key or login. The clones are untrusted input: do not open them with an agent that follows AGENTS.md
# or CLAUDE.md files, both StockSharp repositories contain them.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
WORK="${1:-$(mktemp -d)}"
mkdir -p "$WORK"
echo "work folder: $WORK"

SS_SHA=bed978256be5095a08c2267b60ad339c86c55b90   # StockSharp/StockSharp
SC_SHA=802e1ac4631dc3463ab81414c4ba38d5edb1ebd0   # StockSharp/Connectors
SP_SHA=522986dabe61efd8bee711a6ffe30df679cf6195   # obra/superpowers

get() { # name url sha
  if [ ! -d "$WORK/$1/.git" ]; then
    git init -q "$WORK/$1" && git -C "$WORK/$1" remote add origin "$2" \
      && git -C "$WORK/$1" fetch -q --depth 1 origin "$3" && git -C "$WORK/$1" checkout -q FETCH_HEAD
  fi
  printf '%-12s %s\n' "$1" "$(git -C "$WORK/$1" log -1 --format='%H %cI' 2>/dev/null || echo CLONE-FAILED)"
}
echo "== commits =="
get StockSharp  https://github.com/StockSharp/StockSharp.git "$SS_SHA"
get Connectors  https://github.com/StockSharp/Connectors.git "$SC_SHA"
get superpowers https://github.com/obra/superpowers.git      "$SP_SHA"

show() { # repo file from to
  echo "--- $1/$2:$3-$4"
  sed -n "$3,$4p" "$WORK/$1/$2" | cut -c1-400
}

echo; echo "== A1 licence, platforms, what is free =="
show StockSharp LICENSE 11 17
show StockSharp README.md 17 21
show StockSharp README.md 26 26
show StockSharp README.md 38 38
show StockSharp README.md 51 51
show StockSharp README.md 63 63
show StockSharp README.md 75 75
show StockSharp Samples/10_CrossPlatform/README.md 5 5
show StockSharp Samples/10_CrossPlatform/README.md 16 17
show StockSharp AGENTS.md 9 9
show StockSharp AGENTS.md 17 24
show StockSharp README.md 9 13
show StockSharp .github/workflows/dotnet.yml 73 73
echo "--- tracked files in StockSharp: $(git -C "$WORK/StockSharp" ls-files | wc -l)"
echo "--- file types in StockSharp (top 6)"
git -C "$WORK/StockSharp" ls-files | sed 's/.*\.//' | sort | uniq -c | sort -rn | head -6

echo; echo "== A2 connectors =="
show StockSharp README.md 158 159
show StockSharp README.md 236 236
show StockSharp README.md 248 248
show StockSharp README.md 427 427
echo "--- README connector rows by section (rows that start with a logo cell)"
awk '/^## /{s=$0} /^\|<img/{n[s]++} END{for(k in n) print n[k], k}' "$WORK/StockSharp/README.md" | sort -rn
show Connectors LICENSE 11 12
show Connectors README.md 48 48
show Connectors Alpaca/README.md 4 4
show Connectors Alpaca/README.md 17 17
show Connectors Alpaca/AlpacaMessageAdapter_Settings.cs 11 39
show Connectors Alpaca/AlpacaMessageAdapter_Settings.cs 51 63
show Connectors Alpaca/AlpacaMessageAdapter_Settings.cs 65 70
show Connectors Alpaca/AlpacaMessageAdapter_Settings.cs 119 131
show Connectors Alpaca/AlpacaMessageAdapter_MarketData.cs 361 366
show Connectors Robinhood/README.md 4 4
show Connectors Robinhood/RobinhoodMessageAdapter_Settings.cs 5 17
show Connectors Robinhood/RobinhoodMessageAdapter_Settings.cs 41 41
show Connectors Robinhood/RobinhoodMessageAdapter_Settings.cs 53 53
echo "--- Robinhood tool names the connector calls"
grep -o 'Call<[^>]*>("[a-z_]*"' "$WORK/Connectors/Robinhood/Native/RobinhoodMcpClient.cs" | sed 's/.*("//; s/"//' | sort -u | tr '\n' ' '; echo
show Connectors Robinhood/RobinhoodMessageAdapter_Transaction.cs 219 222
show Connectors InteractiveBrokers/README.md 4 4
show Connectors InteractiveBrokers/InteractiveBrokersMessageAdapter_Settings.cs 45 48
show Connectors InteractiveBrokers/InteractiveBrokersMessageAdapter_Settings.cs 54 59
echo "--- 'tradingview' anywhere in either StockSharp repository (case-insensitive)"
grep -rIil 'tradingview\|trading view' "$WORK/StockSharp" "$WORK/Connectors" --exclude-dir=.git | sed "s#$WORK/##"
echo "--- 'pine script' anywhere in either StockSharp repository: $(grep -rIil 'pine ?script\|pinescript' "$WORK/StockSharp" "$WORK/Connectors" --exclude-dir=.git | wc -l) files"
echo "--- connector category tags"
python3 -I "$HERE/tally_connectors.py" "$WORK/Connectors" OrderLog Paid

echo; echo "== A3 backtesting =="
show StockSharp Algo.Testing/README.md 3 3
show StockSharp Algo.Testing/README.md 11 11
show StockSharp Algo.Testing/MarketEmulatorSettings.cs 73 73
show StockSharp Algo.Testing/MarketEmulatorSettings.cs 90 93
show StockSharp Algo.Testing/MarketEmulatorSettings.cs 206 210
show StockSharp Algo.Testing/MarketEmulatorSettings.cs 231 234
show StockSharp Algo.Testing/Emulation/MarketEmulator.cs 438 453
show StockSharp Algo.Testing/Emulation/MarketEmulator.cs 1047 1058
show StockSharp MatchingEngine/README.md 3 3

echo; echo "== B5 superpowers: skills, commands, hook =="
echo "--- skills (folders with SKILL.md): $(ls "$WORK/superpowers/skills"/*/SKILL.md | wc -l)"
for f in "$WORK/superpowers/skills"/*/SKILL.md; do
  printf '%s | %s\n' "$(basename "$(dirname "$f")")" "$(grep -m1 '^description:' "$f" | cut -c1-230)"
done
echo "--- files under commands/ or agents/: $(git -C "$WORK/superpowers" ls-files | grep -c -E '^(commands|agents)/')"
show superpowers RELEASE-NOTES.md 569 569
show superpowers hooks/hooks.json 3 9
show superpowers skills/using-superpowers/SKILL.md 11 13
show superpowers skills/using-superpowers/SKILL.md 65 65
show superpowers skills/brainstorming/SKILL.md 30 36
show superpowers skills/brainstorming/SKILL.md 190 197
show superpowers skills/brainstorming/SKILL.md 266 285
show superpowers skills/brainstorming/SKILL.md 306 312
show superpowers skills/writing-plans/SKILL.md 16 17
show superpowers skills/writing-plans/SKILL.md 157 161
show superpowers skills/verification-before-completion/SKILL.md 17 20
show superpowers skills/verification-before-completion/SKILL.md 47 47
show superpowers skills/systematic-debugging/SKILL.md 17 17
show superpowers skills/test-driven-development/SKILL.md 34 37
show superpowers skills/subagent-driven-development/SKILL.md 19 23
show superpowers skills/writing-plans/SKILL.md 191 191
show superpowers skills/diagnosing-superpowers/SKILL.md 66 67
show superpowers README.md 344 365
show superpowers skills/finishing-a-development-branch/SKILL.md 125 135
show superpowers skills/requesting-code-review/SKILL.md 7 7

echo; echo "== B8 install =="
show superpowers README.md 54 82
show superpowers README.md 324 324
show superpowers README.md 392 392
echo "--- README.md:400 (telemetry), trimmed"; sed -n 400p "$WORK/superpowers/README.md" | cut -c1-760
show superpowers LICENSE 1 3

echo; echo "== web pages (read 2026-12-31; these can change) =="
page() { # url phrase...
  local url="$1"; shift
  local body; body="$(curl -sS -L -m 40 -A 'Mozilla/5.0' "$url" 2>/dev/null | python3 -I "$HERE/html_text.py")"
  for p in "$@"; do
    if printf '%s' "$body" | grep -qiF -- "$p"; then echo "FOUND   $url :: $p"; else echo "MISSING $url :: $p"; fi
  done
}
page https://stocksharp.com/en/products/eula/ \
  "This Software requires the Windows operating system 7 and higher" \
  "download a copy of the Software for your personal purposes only" \
  "not copy the Software, Documentation or Services"
page https://stocksharp.com/en/pricing/ \
  "1 connector of your choice out of 389" "API — free" "Free Forever" \
  '$796' '$1,596' "we convert one strategy from MQL or Pine to C# ourselves"
page https://doc.stocksharp.com/en/topics/api/connectors/stock_market/robinhood.html \
  "Robinhood integrates StockSharp with Robinhood Agentic Trading" "REST polling for subscriptions"
page https://doc.stocksharp.com/en/topics/api/connectors/stock_market/alpaca.html "Alpaca - financial broker."
page https://doc.stocksharp.com/en/topics/api/connectors/stock_market/interactive_brokers.html \
  "Enable ActiveX and Socket Clients"
page https://doc.stocksharp.com/en/topics/api/testing/historical_data.html \
  "Tick trades" "Order books" "Candles of different timeframes" "OrderLog" "Level1" \
  "they can be generated based on trades using MarketDepthGenerator" \
  "downloaded and saved in a special S# format in advance"
page https://doc.stocksharp.com/en/topics/api/testing/extended_settings.html \
  "It's disabled by default" "a subscription to tick trades is required" "The default is TimeSpan.Zero"
page https://doc.stocksharp.com/en/topics/api/testing/simulator.html \
  "their execution is emulated based on market order books"
page https://doc.stocksharp.com/en/topics/runner.html "can be run on both Windows and Linux systems"
page https://doc.stocksharp.com/en/topics/installer/setup.html "stocksharp_setup.exe"
page https://doc.stocksharp.com/en/topics/installer/console.html "runs on any OS where the .NET 10 runtime is available"
page https://doc.stocksharp.com/en/topics/designer/installing_designer.html "Designer (Avalonia)"
page https://doc.stocksharp.com/en/topics/designer/strategies/using_code/python.html \
  "Designer uses IronPython" "Compatibility with Python version 3.4" "pandas, scipy"

echo; echo "== this repository =="
ROOT="$(cd "$HERE/../.." && pwd)"
echo "Pine lines in scripts/: $(cat "$ROOT"/scripts/*.pine | wc -l)"
echo "JavaScript lines in research_notes/ (outside this folder): $(find "$ROOT/research_notes" -name '*.js' -not -path '*Tools review*' -print0 | xargs -0 cat | wc -l)"
echo "IDEAS.md numbered questions: $(grep -c -E '^\| *[0-9]+ *\|' "$HERE/IDEAS.md")"
echo "IDEAS.md duplicate numbers: $(grep -o -E '^\| *[0-9]+ *\|' "$HERE/IDEAS.md" | tr -d '| ' | sort -n | uniq -d | wc -l)"
echo "IDEAS.md priors: $(grep -E '^\| *[0-9]+ *\|' "$HERE/IDEAS.md" | awk -F'|' '{gsub(/ /,"",$6); split($6,a,":"); print tolower(a[1])}' | sort | uniq -c | tr '\n' ' ')"
echo "IDEAS.md top-15 rows: $(grep -c -E '^\| *T[0-9]+ *\|' "$HERE/IDEAS.md")"
