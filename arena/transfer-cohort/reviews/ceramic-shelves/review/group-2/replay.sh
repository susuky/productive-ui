#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
export REPLAY_OUT="$PWD/replay"
mkdir -p "$REPLAY_OUT"
for f in probe visual drag; do node "$f.cjs"; done
if [[ -f dest.cjs ]]; then node dest.cjs; node placed.cjs; fi
node verify.cjs | tee "$REPLAY_OUT/verify.log"
node touch-rejection.cjs | tee "$REPLAY_OUT/touch-rejection.log"
node plate.cjs
node results.cjs

