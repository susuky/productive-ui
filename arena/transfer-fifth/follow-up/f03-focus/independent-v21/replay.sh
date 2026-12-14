#!/bin/bash
set -eu
cd "$(dirname "$0")"
dest="repeat/$(date -u +%Y%m%dT%H%M%SZ)"
node review.cjs --replay "$dest"
node unit-button.cjs "$dest"
/usr/bin/python3 render.py "$dest"
node new-chromium.cjs "$dest"
/usr/bin/python3 results.py "$dest"
printf 'Report: %s/results.json\n' "$dest"
