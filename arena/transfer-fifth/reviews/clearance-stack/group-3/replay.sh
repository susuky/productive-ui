#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
run="repeat-$(date -u +%Y%m%dT%H%M%SZ)"
mkdir "$run"
node live.cjs "$run/live"
for product in Z01 Z31 Z03 Z26; do
  node follow.cjs "$product" "$run"
  python3 compact.py "$run" "$product"
  python3 stats.py "$run" "$product"
done
python3 readback.py "$run"
node continuity.cjs "$run/continuity" "$run"
printf 'Review replay saved to %s\n' "$run"
