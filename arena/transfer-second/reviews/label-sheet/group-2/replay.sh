#!/usr/bin/env bash
set -eu
src="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "${1:-$src/../..}" && pwd)"
trial="$(mktemp -d "$src/replay-XXXXXX")"
out="$trial/review/group-2"
mkdir -p "$out"
for entry in Q16 Q19 Q13 Q15 original review.json checks.json comparison.json
do
  ln -s "$root/$entry" "$trial/$entry"
done
cp "$src"/*.cjs "$src"/*.py "$out/"
cd "$out"
printf 'Replay output %s\n' "$out"
node visual.cjs
python3 sheets.py
node menus.cjs
node ordinary.cjs
python3 work-compare.py
python3 combine.py working work-saved work-reopened work-imported work-imported-spare
python3 combine.py option menu 320x480-picker
node matrix.cjs
# Retain the first selector mismatch. retry.cjs switches to the project menu itself.
node deep.cjs
node retry.cjs
node print.cjs
node print-second.cjs
node supplement.cjs
python3 audit.py
python3 tiles.py
python3 combine.py spare-proofs spare-only-pdf

