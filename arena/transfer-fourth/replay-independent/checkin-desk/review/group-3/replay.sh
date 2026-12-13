#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
run="replay-$(date -u +%Y%m%dT%H%M%SZ)"
mkdir "$run"
cd "$run"
# 沿用兩份已封存判斷。重播只產生操作和功能證據。
cp ../visual-first.json ../first-judgments.json ../continue.cjs .
if [ "${1:-}" = "--include-first-adapter" ]; then
  node ../inspect.cjs
  node ../explore.cjs
  node ../open.cjs
  node ../visual.cjs
fi
node ../round.cjs
node ../quick.cjs
node ../core.cjs
bash ../sheets.sh
python3 ../ops.py
python3 ../score.py
printf '重播結果 %s\n' "$PWD"
