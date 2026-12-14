#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
out=$(mktemp -d replay-XXXXXXXX)
echo "$out"
node visible.cjs "$out/visual" > "$out/visual.log" 2>&1
node second.cjs "$out/main" > "$out/main.log" 2>&1
MAIN_RUN="$out/main" node extras.cjs "$out/extra" > "$out/extra.log" 2>&1
node supplemental.cjs "$out/supplemental" > "$out/supplemental.log" 2>&1
python3 compare-supplement.py "$out/main" "$out/supplemental" > "$out/supplemental-compare.log"
python3 audit.py "$out/main" "$out/extra" "$out/audit" > "$out/audit.log"
cat "$out/audit.log"
