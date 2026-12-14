#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
out="rerun-$(date -u +%Y%m%dT%H%M%S)"
mkdir "$out"
export PAPER_REVIEW_OUT="$out"
unset ONLY
node visual.cjs "$out/visual-replay"
node migration.cjs "$out/migration"
node core.cjs "$out/core"
INPUT="$out/core" node print.cjs "$out/print"
node extras.cjs "$out/extra"
node occluded.cjs "$out/occluded"
ONLY="Y17-390 Y17-320 Y21-390 Y21-320 Y11-390 Y11-320 Y33-390 Y33-320" node touch.cjs "$out/touch"
/usr/bin/python3 -B measure.py
python3 -B compare.py
printf 'Evidence stored under %s\n' "$out"
