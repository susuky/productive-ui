#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
export REVIEW_OUT="${1:-$(mktemp -d "${TMPDIR:-/tmp}/markdown-review-3.XXXXXXXX")}"
mkdir -p -- "$REVIEW_OUT"
printf '輸出位置 %s\n' "$REVIEW_OUT"
unset ONLY_ALIAS
node visual.cjs
node functions.cjs
node <<'JS'
const fs = require('node:fs'), path = require('node:path');
const report = JSON.parse(fs.readFileSync(path.join(process.env.REVIEW_OUT, 'functions.json')));
for(const [id,p] of Object.entries(report.products)){
 const pending=p.checks.filter(c=>c.status!=='passed');
 console.log(id, p.checks.length-pending.length+'/'+p.checks.length, pending.map(c=>c.id+' '+c.status));
}
JS
