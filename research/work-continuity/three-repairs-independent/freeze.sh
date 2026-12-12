#!/usr/bin/env bash
set -euo pipefail
top=$(git rev-parse --show-toplevel)
here=$(cd "$(dirname "$0")"; pwd)
mkdir -p "$here/product"
cd "$top"
rev=3c5585b2fb0c8ea07716371d4b299e4a91db8aab
mapfile -t previews < <(node -e 'console.log(require(process.argv[1]).filter(x=>!/^\/(work|apps\/(court-score|mend))\//.test(x)).map(x=>"docs"+x).join("\n"))' "$here/walk3/previews.json")
git archive "$rev" docs/apps/mend docs/apps/court-score docs/studies/frame-studio docs/work docs/site.css docs/site.js docs/assets/fonts/manrope-latin.woff2 docs/assets/mark.svg "${previews[@]}" | tar -xf - -C "$here/product"

