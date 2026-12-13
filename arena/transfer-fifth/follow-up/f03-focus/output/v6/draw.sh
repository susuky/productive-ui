#!/bin/bash
set -eu
cd "$(dirname "$0")"
out=$(mktemp -d drawing-XXXXXX)
echo "$out"
export EVIDENCE="$out"
node draw.cjs > "$out/draw.log" 2>&1
(cd "$out"; cat draw.log; python3 ../draw.py)
