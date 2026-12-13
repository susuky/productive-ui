#!/usr/bin/env bash
set -euo pipefail
dir=$(cd -- "$(dirname -- "$0")" && pwd)
repo=${REPO:-$(git -C "$dir" rev-parse --show-toplevel)}
base=df4704cda175daaccc944a9a42331c7d8a996340
mkdir -p "$dir/runs"
run=$(mktemp -d "$dir/runs/replay-XXXXXXXX")
printf 'Replay directory %s\n' "$run"
git -C "$repo" archive "$base" docs/apps/mend | tar -xf - -C "$run"
patch --batch -d "$run" -p1 < "$dir/frozen-candidate.patch"
export SITE="$run/docs/apps/mend" OUT="$run/results"
export NODE_PATH="$repo/node_modules${NODE_PATH:+:$NODE_PATH}"
node "$dir/replay.cjs" 2>&1 | tee "$run/console.log"

