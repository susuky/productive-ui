#!/bin/bash
set -eu
cd "$(dirname "$0")"
mkdir -p "$1" && cd "$1"
outcome=0
for run in "history.cjs" "matrix.cjs upstream" "matrix.cjs tide" "matrix.cjs direct"; do
  set -- $run
  name=${2:-history}
  result=0
  node "../$@" > "$name.log" 2>&1 || result=$?
  echo "$name" "$result"
  if [ "$result" != "0" ]; then outcome=1; fi
  head -12 "$name.log" | cut -c1-185
done
exit "$outcome"
