#!/usr/bin/env bash
set -eu
root="$(cd "$(dirname "$0")" && pwd)"
target="$root/replay-$(date -u +%Y%m%dT%H%M%SZ)"
mkdir "$target"
cd "$target"
printf '本次輸出 %s\n' "$target"
mkdir visual first verify remeasure remeasure2
node "$root/start.cjs" > start.log 2>&1
node "$root/probe.cjs" > probe.log 2>&1
touch first/start
node "$root/visual.cjs" > visual.log 2>&1
bash "$root/sheets.sh" V01 V12 V13 V10
node "$root/controls.cjs" > controls.log 2>&1
node "$root/controls-v10-retry.cjs" > controls-v10-retry.log 2>&1
node "$root/controls-v10-blank.cjs" > controls-v10-blank.log 2>&1
node "$root/desktop.cjs" > desktop.log 2>&1
node "$root/phone.cjs" > phone.log 2>&1
bash "$root/receive-sheets.sh" V01 V12 V13 V10
python3 "$root/compare.py" > comparisons.log
cat comparisons.log
