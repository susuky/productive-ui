#!/usr/bin/env bash
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
out="$here/replay-$(date -u +%Y%m%dT%H%M%S)"
mkdir "$out"
cd "$out"
echo "Writing the replay to $out"
node "$here/matched.cjs" | tee matched.log
node "$here/trial.cjs" run | tee trial.log
node "$here/adjacent.cjs" | tee adjacent.log
export PAPERFORM_EVIDENCE="$out"
/usr/bin/python3 "$here/native.py" | tee native.log
python3 "$here/audit.py" | tee audit.log
python3 "$here/printed.py"
python3 "$here/examine.py" | tee examine.log
echo "Complete. See $out/run/<alias>/<width>/audit.json"

