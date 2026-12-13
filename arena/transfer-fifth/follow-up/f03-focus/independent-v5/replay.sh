#!/bin/bash
set -eu
cd "$(dirname "$0")"
out=$(mktemp -d replay-XXXXXX)
export EVIDENCE="$out/captures"
mkdir "$EVIDENCE"
echo "$out"
node gesture.cjs > "$out/gesture.log" 2>&1
if [ "${1:-gesture}" = all ]; then
 for route in routes flow visible swipe text-undo; do
  node "$route.cjs" > "$out/$route.log" 2>&1
 done
fi
cp bay.svg "$out/"
(cd "$out" && python3 ../inspect-svg.py > native-check.log)
head -n 1 "$out/native-check.log"
