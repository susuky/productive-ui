#!/usr/bin/env bash
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
cd "$here"
destination=$(mktemp -d "$here/replay-XXXXXX")
echo "$destination"
cd "$destination"
if [[ "${1:-all}" == "parse" ]]; then
  for folder in visual receive fixed transfer reverse-import fit-visit receive-attempt1 fixed-attempt1; do
    ln -s "../$folder" "$folder"
  done
else
  # Replays keep the two human judgments from the original run untouched.
  REPLAY=1 node ../visual.cjs visual
  node ../receive.cjs receive
  node ../fixed.cjs fixed
  FROM=fixed node ../receive.cjs transfer
  node ../reverse-import.cjs
  node ../fit-visit.cjs
fi
python3 -B ../verify.py
python3 -B - <<'PY'
import json
from pathlib import Path
for f in sorted(Path('measurements').glob('*.json')):
 d=json.load(open(f))
 print(f.stem,len(d),'observations')
 for name,test in d.items():
  if test['discrepancies']:print(name,test['discrepancies'])
PY
