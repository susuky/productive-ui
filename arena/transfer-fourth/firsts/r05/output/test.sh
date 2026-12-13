#!/bin/bash
set -euo pipefail
date -u +%FT%TZ
node --check site/app.js
node output/flow.cjs
python3 output/verify_csv.py
node output/special.cjs
node output/sizes.cjs
node output/visual.cjs
date -u +%FT%TZ
