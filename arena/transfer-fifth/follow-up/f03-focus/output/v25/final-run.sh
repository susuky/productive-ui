#!/bin/bash
set -eu
cd "$(dirname "$0")"
mkdir -p "$1"
out="$1"
date -u
result=0
bash run-matrix.sh "$out" || result=1
(cd "$out" && node ../extras.cjs > extras.log 2>&1) || result=1
head -7 "$out/extras.log" | cut -c1-168
bash replay.sh "$out-events" > "$out-events.log" 2>&1 || result=1
echo "original events $(wc -l < "$out-events.log")"
bash run-fresh.sh "$out" || result=1
date -u
exit $result
