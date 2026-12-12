#!/usr/bin/env bash
set -euo pipefail
here="$(cd -- "$(dirname -- "$0")" && pwd)"
root="${MEND_REPO:-$(git -C "$here" rev-parse --show-toplevel)}"
cd "$root"
export NODE_PATH="$PWD/node_modules${NODE_PATH:+:$NODE_PATH}"
export MEND_OUTPUT="replay-$(date -u +%Y%m%dT%H%M%SZ)-$$"
unset MEND_LIMIT
case "${1:-all}" in
  all) groups=(races edges mixed workflow extensions) ;;
  core) groups=(races edges mixed workflow) ;;
  races|edges|mixed|workflow|extensions) groups=("$1") ;;
  *) echo "Usage: replay.sh [all|core|races|edges|mixed|workflow|extensions]" >&2; exit 2 ;;
esac
mkdir -p "$here/site" "$here/$MEND_OUTPUT"
ref="$(node -p 'require(process.argv[1]).ref' "$here/serve.cjs")"
git archive "$ref" docs/apps/mend | tar -x -C "$here/site"
for group in "${groups[@]}"; do node "$here/$group.cjs"; done
node - "$here" "${groups[@]}" <<'JS'
const fs=require('node:fs'),path=require('node:path');
const [here,...groups]=process.argv.slice(2),dir=path.join(here,process.env.MEND_OUTPUT);
const result=require(path.join(here,'summarize.cjs'))(dir,groups);
fs.writeFileSync(path.join(dir,'verdict.json'),JSON.stringify(result,null,2)+'\n');
console.log(dir,result.passed+'/'+result.total,result.failed.map(t=>t.name));
if(!result.pass)process.exitCode=1
JS
