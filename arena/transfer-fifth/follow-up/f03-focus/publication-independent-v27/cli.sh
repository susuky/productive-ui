#!/bin/bash
set -eu
# Run from the independent reviewer directory. Keep all temporary CLI products below it.
folder=$(mktemp -d "$PWD/cli-XXXXXXXX")
repo=$(cd ../../.. && pwd)
mkdir "$folder/scripts"
cp "$repo"/scripts/arena*.mjs "$folder/scripts/"
cd "$folder"
ln -s "$repo/arena" arena
trap 'unlink arena' EXIT
for t in heat-sheet label-sheet graph-notes; do
  node scripts/arena-run.mjs prepare --task "sixth-$t" --cohort sixth --arm no-skill --id "isolated-$t" > "$t-prepare.log"
  d=".artifacts/arena/isolated-$t"
  cp "$d/run.json" "$d/prepared.json"
  node scripts/arena-run.mjs evaluate --metadata "$d/run.json" > "$t-eval-null.log" 2>&1 || cat "$t-eval-null.log"
  node -e 'let fs=require("fs"),fn=process.argv[1],o=JSON.parse(fs.readFileSync(fn));o.model="NO_GENERATION";o.modelSource="Independent CLI dry run";o.modelSettings={generation:false};o.tools=["Node CLI only"];o.notes="CLI routing only. No candidate generated. No scores or publishing.";fs.writeFileSync(fn,JSON.stringify(o,null,2))' "$d/run.json"
  node scripts/arena-run.mjs evaluate --metadata "$d/run.json" | tee "$t-eval.log"
done
