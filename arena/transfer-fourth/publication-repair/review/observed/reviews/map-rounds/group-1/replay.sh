#!/usr/bin/env bash
# 新紀錄在本組目錄之下。固定的兩次盲審判斷不重寫。
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
run="$here/replay-$(date -u +%Y%m%dT%H%M%SZ)"
mkdir "$run"
cd "$run"
printf '%s\n' "$run"
node "$here/original.cjs"
node "$here/replay-session.cjs"
node "$here/keyboard.cjs"
node "$here/keyboard-reverse.cjs"
bash "$here/sheets.sh" initial active editor received-first rechecked back
node "$here/native.cjs"
node "$here/records.cjs"
node "$here/live-view.cjs"
node "$here/first-row.cjs"
python3 "$here/audit.py"
