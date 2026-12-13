#!/bin/bash
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
cd "$here"
dest="$(mktemp -d "$here/replay-XXXXXXXX")"
printf '重播結果 %s\n' "$dest"
cd "$dest"
node "$here/base.cjs"
node "$here/human.cjs" initial-trial
python3 "$here/summ.py" initial-trial img
node "$here/access.cjs" access2
node "$here/measure.cjs" native-final controls
node "$here/measure.cjs" xy-fields controls V30
node "$here/measure.cjs" audit flow
python3 "$here/verify.py"
