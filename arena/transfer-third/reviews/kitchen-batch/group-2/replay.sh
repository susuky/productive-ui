#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
RUN=$(mktemp -d replay.XXXXXXXX)
export RUN
printf 'Output: %s/%s\n' "$PWD" "$RUN"
node visual.cjs
node desktop.cjs
node mobile.cjs
python3 -B verify.py
python3 -B results.py
if python3 -B -c 'import PIL' 2>/dev/null; then python3 -B sheet.py; fi

