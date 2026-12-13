#!/bin/bash
set -eu
cd "$(dirname "$0")"
dir=$(mktemp -d ./replay-XXXXX)
echo "$dir"
if [[ -d ../reviewed-v4/site ]]; then
  export SITE="${SITE:-../reviewed-v4/site}"
fi
OUT="$dir/repro" node reproduce.cjs
OUT="$dir/adjacent" node adjacent.cjs
OUT="$dir/first" node simple.cjs
OUT="$dir/fields" node field.cjs
OUT="$dir/words" node words.cjs
OUT="$dir/colors" node colors.cjs
SITE=../reviewed-v3/site OUT="$dir/v3" SHORT=1 node simple.cjs
/usr/bin/python3 readback.py "$dir"
