#!/usr/bin/env bash
set -eu
src="$(cd "$(dirname "$0")" && pwd)"
cd "$src"
run="$src/replays/$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$src/replays"
mkdir "$run"
echo "$run"
cp visual-first.json first-judgments.json next.cjs confirm.cjs adapter-notes.json "$run/"
cd "$run"
export REVIEW_RUN="$run"
export PYTHONDONTWRITEBYTECODE=1
node "$src/orientation.cjs" > orientation.log 2>&1
node "$src/import-ui.cjs" > import-ui.log 2>&1
node "$src/visual.cjs" > visual.log 2>&1
python3 "$src/sheets.py" visual initial active
node "$src/menu.cjs" > menu.log 2>&1
SERIES=retry1 node -r "$src/confirm.cjs" "$src/visual.cjs" V14-0 V14-1 V14-2 V14-3 V14-4 > retry1.log 2>&1
python3 "$src/sheets.py" transfer 10-received-first 10-reader 10-saved 11-undone
node "$src/twins.cjs" > twins.log 2>&1
node "$src/reimport.cjs" > reimport.log 2>&1
node "$src/verify.cjs" > numbers.log 2>&1
python3 "$src/grade.py"
