#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
out="$1"
shift
for a in "$@"; do
  node host.cjs "${out}host-key" "$a" 2>&1 | tee "${out}host-$a.log"
  node core.cjs "${out}core" "$a-1440,$a-390,$a-320" 2>&1 | tee "${out}core-$a.log"
  node adjacent.cjs "${out}adjacent" "${out}core" "$a" 2>&1 | tee "${out}adjacent-$a.log"
done
