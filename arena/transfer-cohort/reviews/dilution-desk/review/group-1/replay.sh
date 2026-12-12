#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
export REPLAY_OUT="${1:-$PWD/replay-$(date -u +%Y%m%dT%H%M%SZ)}"
mkdir -p "$REPLAY_OUT"
node visual-final.cjs
node campaign.cjs
node invalid-keys.cjs
python3 evaluate.py
printf '%s\n' "$REPLAY_OUT/functions.json"

