#!/bin/bash
set -eu
cd "$(dirname "$0")"
out=$(mktemp -d replay-XXXXXX)
echo "$out"
export EVIDENCE="$out"
cp bay.svg "$out/"
node gestures.cjs > "$out/gestures.log" 2>&1
node routes.cjs > "$out/routes.log" 2>&1
(cd "$out"; python3 ../inspect-svg.py > native-check.log; python3 ../verify.py)
