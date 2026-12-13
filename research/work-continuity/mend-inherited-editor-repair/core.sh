#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
out=${1:-$(mktemp -d "$PWD/core.XXXXXX")}
mkdir -p "$out"
for c in challenge basic rapid coordinates extra triples interactive3 final-transition; do
  echo "$c"
  EVIDENCE="$out/$c" node "$c.cjs" > "$out/$c.log" 2>&1 || { tail -35 "$out/$c.log"; exit 1; }
  tail -10 "$out/$c.log"
done
