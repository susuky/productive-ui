#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
run="$(mktemp -d "$PWD/replay-XXXXXXXX")"
printf '本次輸出 %s\n' "$run"
if [[ "${1:-all}" != regression ]]; then
  for w in 1440 390 320; do
    node suite.cjs "$run/main" documents,mixed,units,spinner,identity,focus,fast,ime-Control,ime-Meta,glyphs,text-bank,text-moss,text-trail,drawing,timeline,input-Control,input-Meta,visible "$w" | tee "$run/main-$w.log"
    node suite.cjs "$run/serial" unitmatrix "$w" | tee "$run/serial-$w.log"
  done
  python visible.py "$run/main"
  node suite.cjs "$run/supplement" drafts,invalid | tee "$run/supplement.log"
fi
node compare-candidate.cjs "$run/comparison-v15" compare | tee "$run/comparison-v15.log"
node compare-upstream.cjs "$run/comparison-original" compare | tee "$run/comparison-original.log"
python summarize.py "$run"

