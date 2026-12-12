#!/usr/bin/env bash
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
export ROOT="${ROOT:-$(cd "$here/../.." && pwd)}"
export OUT="${OUT:-$here/replay-$(date -u +%Y%m%dT%H%M%SZ)}"
mkdir -p "$OUT"
export OUT="$(cd "$OUT" && pwd)"
cd "$here"
unset IDS ATTEMPT CASES SIZE VIS
if [ "$OUT" = "$here" ] || [ -e "$OUT/run-1" ] || [ -e "$OUT/visual" ]; then
  printf '%s\n' '請指定新的 OUT 目錄，保留已有的判決和實測記錄。' >&2
  exit 1
fi
printf 'OUT=%s\n' "$OUT"
node intro.cjs
node probe.cjs
node visual.cjs
python3 sheets.py
node keys.cjs
node key-toggle.cjs
node main.cjs
node edges.cjs
node long.cjs
node editor-keys.cjs
node assess.cjs
printf '報告已產生於 %s/functions.json\n' "$OUT"

