#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
export ROOT="${ROOT:-$(cd ../.. && pwd)}"
export OUT="${OUT:-$PWD/replay}"
mkdir -p "$OUT"
node first.cjs 2>&1 | tee "$OUT/first.log"
node first-adapted.cjs 2>&1 | tee "$OUT/first-adapted.log"
node functions.cjs 2>&1 | tee "$OUT/functions.log"
node reopen.cjs 2>&1 | tee "$OUT/reopen.log"
python3 verify.py 2>&1 | tee "$OUT/verify.log"

