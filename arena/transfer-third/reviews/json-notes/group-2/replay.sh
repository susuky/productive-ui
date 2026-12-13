#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
RESULTS="${RESULTS:-$PWD/replay/$(date -u +%Y%m%dT%H%M%SZ)}"
export RESULTS
printf '本次結果 %s\n' "$RESULTS"
node visual.cjs
node workflow.cjs desktop
node workflow.cjs roundtrip
node parse-downloads.cjs
node read-steps.cjs

