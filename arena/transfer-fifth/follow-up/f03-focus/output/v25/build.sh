#!/bin/bash
set -eu
cd "$(dirname "$0")/../../app"
out="../output/v25/$1"
mkdir -p "$out"
files=(packages/svgcanvas/core/text-actions.js packages/svgcanvas/core/elem-get-set.js packages/svgcanvas/core/undo.js src/editor/EditorStartup.js src/editor/components/seInput.js tests/unit/text-actions.test.js)
for f in "${files[@]}"; do
  echo node --check "$f"
  node --check "$f"
done
echo "./node_modules/.bin/standard ${files[*]}"
./node_modules/.bin/standard "${files[@]}" >"$out/standard.log" 2>&1 || { head -32 "$out/standard.log"; exit 1; }
echo npm run build --offline
npm run build --offline > "$out/build.log" 2>&1 || { tail -20 "$out/build.log"; exit 1; }
tail -3 "$out/build.log"
