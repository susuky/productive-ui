#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
export EVIDENCE="$PWD/replay-$(date -u +%Y%m%dT%H%M%SZ)"
mkdir "$EVIDENCE"
node visual.cjs visual-live 2>&1 | tee "$EVIDENCE/visual.log"
node functional.cjs functional 2>&1 | tee "$EVIDENCE/functional.log"
node additional.cjs additional 2>&1 | tee "$EVIDENCE/additional.log"
node history.cjs 2>&1 | tee "$EVIDENCE/history.log"
python -B read_outputs.py 2>&1 | tee "$EVIDENCE/readers.log"
python -B report.py 2>&1 | tee "$EVIDENCE/report.log"
printf '%s\n' "$EVIDENCE"

