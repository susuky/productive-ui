#!/usr/bin/env bash
# Run from independent-v16. Keep original outputs and replay results separate.
set -eu
cd "$(dirname "$0")"
out="replay-$(date +%Y%m%dT%H%M%S)"
mkdir "$out"
run_case () {
  local dst="$1" script="$2"
  shift 2
  env RUN="$out/$dst" "$@" node "$script" >> "$out/$dst.log" 2>&1
}
run_case mini minimal.cjs
run_case edge edge.cjs
run_case delta-bulk signed-bulk.cjs
run_case n01 numeric.cjs MODES=301
for w in 320 390 1440 ; do run_case clipboard numeric.cjs W="$w" MODES=2 ; done
run_case f01 files.cjs ONLY=focus,tools,shape
for w in 320 390 ; do run_case f01 files.cjs ONLY=docs W="$w" ; done
run_case f04 files4.cjs ONLY=docs W=1440
run_case ly3 layers3.cjs
run_case t2 text2.cjs
run_case m2 text2.cjs META=1 MODE=ime
run_case p01 palette2.cjs
run_case p02 palette2.cjs ONLY=history
cd "$out"
/usr/bin/python3 ../render.py
/usr/bin/python3 ../compare.py
