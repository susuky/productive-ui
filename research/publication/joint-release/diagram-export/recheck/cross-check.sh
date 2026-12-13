#!/bin/sh
set -eu
work=.artifacts/joint-iteration/export-diagram-review/recheck/project-test
mkdir -p "$work/scripts" "$work/skills/productive-ui/scripts"
cp scripts/export-diagram.test.mjs "$work/scripts/"
cp skills/productive-ui/scripts/export-diagram.mjs "$work/skills/productive-ui/scripts/"
node "$work/scripts/export-diagram.test.mjs" > "$work/run.json"
cat "$work/run.json"
