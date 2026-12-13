#!/usr/bin/env bash
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
out="$(mktemp -d "$here/replay.XXXXXX")"
cd "$out"
echo "重播資料夾 $out"
export PYTHONDONTWRITEBYTECODE=1
node "$here/intro.cjs"
REPLAY=1 node "$here/visual.cjs"
bash "$here/montage.sh"
node "$here/retry.cjs" V02
FILTER=V06,V08 node "$here/handoff.cjs"
FILTER=V02,V24 ROUND=received-retry node "$here/handoff.cjs"
TEST=natural,reimport node "$here/other.cjs"
OTHER=other-retry TEST=empty node "$here/other.cjs"
node "$here/return.cjs"
node "$here/touch.cjs"
FILTER=V06 ROUND=touch-retry ONLY=320x568 node "$here/touch.cjs"
node "$here/plain-type.cjs"
mkdir -p chart
node "$here/inspect-chart.cjs"
node "$here/numeric.cjs"
python3 "$here/verify.py"
python3 "$here/grade.py"
echo "$out/functions.json"
