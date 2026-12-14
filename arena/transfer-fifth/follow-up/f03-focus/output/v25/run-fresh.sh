#!/bin/bash
set -eu
cd "$(dirname "$0")/$1"
outcome=0
for kind in upstream tide direct history; do
  versions="edit undo redo"
  if [ "$kind" = history ]; then versions=ime; fi
  for version in $versions; do
    name="fresh-$kind-$version"
    result=0
    node ../fresh.cjs "$kind" "$version" > "$name.log" 2>&1 || result=$?
    echo "$name" "$result" "$(grep -c PASS "$name.log")"
    if [ "$result" != "0" ]; then outcome=1; head -5 "$name.log" | cut -c1-185; fi
  done
done
exit "$outcome"
