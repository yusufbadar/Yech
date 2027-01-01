#!/usr/bin/env bash
# Install freqtrade 2026.12 (with its hyperopt extra) from PyPI into .venv and let freqtrade write its two shipped strategies.
set -e; cd "$(dirname "$0")"
if command -v uv >/dev/null; then uv venv --python 3.12 .venv && uv pip install --python .venv/bin/python "freqtrade[hyperopt]==2026.12"
else python3.12 -m venv .venv && .venv/bin/pip install "freqtrade[hyperopt]==2026.12"; fi
. .venv/bin/activate
freqtrade --version
freqtrade create-userdir --userdir user_data                                             # writes user_data/strategies/sample_strategy.py (e1)
[ -f user_data/strategies/GeneratedMinimal.py ] || freqtrade new-strategy --userdir user_data --strategy GeneratedMinimal --template minimal   # e2
sha256sum -c results/shipped_strategies.sha256   # the two shipped files must be byte for byte what was tested
