#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
dest="replay-$(date -u +%Y%m%dT%H%M%SZ)"
mkdir "$dest"
node visual.cjs "$dest/verify" 2>&1 | tee "$dest/visual.log"
node core.cjs "$dest/core" 2>&1 | tee "$dest/core.log"
node explore.cjs "$dest/explore" "$dest/core" 2>&1 | tee "$dest/explore.log"
python3 reader.py "$dest/core" "$dest/explore" 2>&1 | tee "$dest/comparisons.log"
python3 render.py "$dest/core" "$dest/explore" 2>&1 | tee "$dest/render.log"
printf '%s\n' "$dest"
