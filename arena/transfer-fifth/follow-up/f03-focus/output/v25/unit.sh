#!/bin/bash
set -eu
cd "$(dirname "$0")/../../app"
out="../output/v25/$1"
mkdir -p "$out"
result=0
./node_modules/.bin/vitest run tests/unit/{text-actions,elem-get-set,history,historyrecording,import-undo-atomic,move-resize-undo}.test.js > "$out/unit.log" 2>&1 || result=$?
sed -r 's/\x1B\[[0-9;]*[mK]//g' "$out/unit.log" | grep -E '^ *(TypeError:|AssertionError:|Error:|Tests +[0-9]|Test Files|FAIL )' | sort | uniq -c | head -16
exit $result
