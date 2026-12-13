#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
target="replay-$(date -u +%Y%m%dT%H%M%SZ)"
mkdir "$target"
python3 - "$target" <<'PY'
from pathlib import Path
import sys
target=Path(sys.argv[1])
for file in ('base.cjs','matched.cjs','history.cjs','resume.cjs','bridge.cjs','switch.cjs','transfer.cjs','source.cjs','controls.cjs','report.py','short.sh','grids.sh','montage.sh'):
    script=Path(file).read_text().replace('../..','../../..')
    (target/file).write_text(script)
print(target)
PY
cd "$target"
node matched.cjs 0 1 2 3 4
bash montage.sh
node resume.cjs 0 4 1 2 3
node history.cjs
node switch.cjs
node transfer.cjs
node source.cjs
node bridge.cjs
node controls.cjs
bash short.sh
bash grids.sh
python3 report.py
