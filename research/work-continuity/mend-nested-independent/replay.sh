#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
review_dir=$PWD
version="${REVIEW_VERSION:-e2a92379ca20ae3b036f284161929e346ef81929}"
root=$(git rev-parse --show-toplevel)
output=$(mktemp -d "$review_dir/replay-XXXXXX")
mkdir "$output/extracted"
printf 'Evidence will be saved under %s\n' "$output"
git -C "$root" archive "$version" -- docs/apps/mend docs/assets/fonts | tar -x -C "$output/extracted"
git -C "$root" rev-parse --verify "$version^{commit}" > "$output/version.txt"
cp runner.cjs 05-flows.cjs 06-tabs.cjs 08-controls.cjs 09-close.cjs 10-repro.cjs "$output/"
cd "$output"
case "${1:-all}" in
  all) suites=(05-flows 06-tabs 08-controls 09-close 10-repro) ;;
  blockers) suites=(09-close 10-repro) ;;
  *) printf 'Usage: bash replay.sh [all|blockers]\n'; exit 2 ;;
esac
for suite in "${suites[@]}"; do
  node runner.cjs "$suite.cjs" > "$suite.log" 2>&1 || { cat "$suite.log"; exit 2; }
  grep -E '^TC[^ ]+ (PASS|FAIL) [0-9]+$' "$suite.log"
done
node - <<'JS'
const fs=require('node:fs')
const cases=fs.readdirSync('.').filter(f=>f.endsWith('-results.json')).flatMap(f=>JSON.parse(fs.readFileSync(f)))
const failures=cases.filter(r=>r.verdict!=='PASS').map(r=>r.id)
console.log(JSON.stringify({total:cases.length,failures},null,2))
if(failures.length)process.exitCode=1
JS

