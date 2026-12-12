#!/usr/bin/env bash
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
cd "$here"
export ROOT="${ROOT:-$(cd ../.. && pwd)}"
export GROUP=2
export OUT="${OUT:-$here/replay-$(date -u +%Y%m%dT%H%M%SZ)}"
mkdir "$OUT"
export ATTEMPT=run-1
unset IDS VIS
printf 'Output %s\n' "$OUT"
node explore.cjs
node probe.cjs
node visual.cjs
python3 sheets.py
node edit.cjs
mv "$OUT/edit" "$OUT/key-probe"
node keys.cjs
node same-edit.cjs
python3 edit-sheets.py
node keyboard.cjs
node flow.cjs
node extras.cjs
node long.cjs
ATTEMPT=run-2 node long-retry.cjs
node geometry.cjs
node results.cjs

