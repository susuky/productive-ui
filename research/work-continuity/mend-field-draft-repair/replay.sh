#!/usr/bin/env bash
set -euo pipefail
here=$(cd -- "$(dirname -- "$0")" && pwd)
repo=${MEND_REPO:-$(git -C "$here" rev-parse --show-toplevel)}
base=df4704cda175daaccc944a9a42331c7d8a996340
mkdir -p "$repo/.artifacts/mend-field-replay"
run=$(mktemp -d "$repo/.artifacts/mend-field-replay/run-XXXXXXXX")
export NODE_PATH="$repo/node_modules${NODE_PATH:+:$NODE_PATH}"
for version in baseline candidate; do
  mkdir -p "$run/$version"
  git -C "$repo" archive "$base" docs/apps/mend | tar -xf - -C "$run/$version"
done
patch --batch -d "$run/candidate" -p1 < "$here/frozen-candidate.patch"
for version in baseline candidate; do
  MEND_CANDIDATE_SITE="$run/$version" MEND_OUTPUT="$run/$version-results" node "$here/extensions.cjs"
done
MEND_CANDIDATE_SITE="$run/candidate" MEND_OUTPUT="$run/neighbors" node "$here/neighbors.cjs"
python3 - "$run" <<'PY'
from pathlib import Path
import json,sys
root=Path(sys.argv[1])
for rel in ['baseline-results/extensions.json','candidate-results/extensions.json','neighbors/neighbors.json']:
    data=json.loads((root/rel).read_text())
    print(rel, sum(c['pass'] for c in data['cases']), '/', len(data['cases']))
    if not rel.startswith('baseline') and not all(c['pass'] for c in data['cases']): raise SystemExit(1)
PY
printf 'Evidence: %s\n' "$run"
if [[ "${1:-}" == maintained ]]; then
  cd "$run/candidate"
  WORK_PRODUCTS_OUTPUT_DIR="$run/maintained" node "$here/mend-test.mjs"
fi
