#!/bin/sh
set -eu
here=.artifacts/joint-iteration/export-diagram-review/independent
mkdir -p "$here/isolated/scripts" "$here/isolated/skills/productive-ui/scripts"
cp scripts/export-diagram.test.mjs "$here/isolated/scripts/"
cp skills/productive-ui/scripts/export-diagram.mjs "$here/isolated/skills/productive-ui/scripts/"
node "$here/isolated/scripts/export-diagram.test.mjs" > "$here/existing-test-run.json"
cat "$here/existing-test-run.json"

