#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
bash ./freeze.sh
run_dir=$(mktemp -d "$PWD/replay-XXXXXX")
printf 'Output: %s\n' "$run_dir"
OUT="$run_dir/mend" node mend.cjs
OUT="$run_dir/mend-discard" node discard.cjs
OUT="$run_dir/mend-two-tabs" node multi.cjs
OUT="$run_dir/frame" node frame.cjs
OUT="$run_dir/work" node work.cjs
node - "$run_dir" <<'NODE'
const r=process.argv[2]
const load=part=>require(r+'/'+part+'/result.json')
const summary={mend:load('mend').checks.filter(x=>x.pass).length,frame:load('frame').results.filter(x=>x.pass).length,work:load('work').rows.filter(x=>x.pass).length,twoTabs:load('mend-two-tabs').results.map(({id,note,shift,savedIntact})=>({id,note,shift,savedIntact}))}
console.log(JSON.stringify(summary,null,2))
NODE
