#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
root="$(git rev-parse --show-toplevel)"
out=${1:-"$(mktemp -d "$root/.artifacts/mend-transaction-replay.XXXXXX")"}
mkdir -p "$out/site"
out="$(cd "$out" && pwd)"
revision=df4704cda175daaccc944a9a42331c7d8a996340
git -C "$root" archive "$revision" docs/apps/mend | tar -x -C "$out/site"
export MEND_REPLAY_ROOT="$out/site"
export REV="$revision"
for c in basic rapid coordinates extra triples interactive3 challenge final-transition; do
  EVIDENCE="$out/$c" node "$c.cjs" > "$out/$c.log" 2>&1 || { tail -35 "$out/$c.log"; exit 1; }
  tail -10 "$out/$c.log"
done
