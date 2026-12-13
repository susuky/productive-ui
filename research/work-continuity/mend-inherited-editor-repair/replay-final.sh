#!/usr/bin/env bash
set -euo pipefail
dir=$(cd -- "$(dirname -- "$0")" && pwd)
repo=$(git -C "$dir" rev-parse --show-toplevel)
mkdir -p "$repo/.artifacts/joint-iteration"
out=$(mktemp -d "$repo/.artifacts/joint-iteration/mend-public-replay-XXXXXXXX")
cd "$dir"
export SITE="$dir/tx5/docs/apps/mend" STAGE="$dir/tx5" REV=resumed-workspace
export NODE_PATH="$repo/node_modules${NODE_PATH:+:$NODE_PATH}"
printf 'Replay output: %s\n' "$out"
OUT="$out/editors" node extended.cjs
PICK='^rapid-' OUT="$out/chrome-immediate" node replay-chrome.cjs
for test in triples correction correction-discard ordering-modal
do
  EVIDENCE="$out/$test" node "$test.cjs"
done
