#!/bin/bash
set -eu
cd "$(dirname "$0")"
files=(packages/svgcanvas/core/text-actions.js packages/svgcanvas/core/elem-get-set.js packages/svgcanvas/core/undo.js src/editor/EditorStartup.js src/editor/components/seInput.js tests/unit/text-actions.test.js)
for f in "${files[@]}"; do
  diff -u --label "a/$f" --label "b/$f" "before/${f##*/}" "../../app/$f" || [ $? -eq 1 ]
done
