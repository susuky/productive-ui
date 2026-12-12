#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
project=$(git rev-parse --show-toplevel)
out=$(mktemp -d "$PWD/replay.XXXXXX")
printf '本次證據位於 %s\n' "$out"
mkdir "$out/build"
git -C "$project" archive 3c6714e1ae601c4e211e241a59f62943a2df6cde docs/apps/mend docs/assets/fonts | tar -x -C "$out/build"
cp driver.cjs helpers.cjs basic.cjs triples.cjs rapid.cjs coordinates.cjs interactive3.cjs extra.cjs "$out"
cd "$out"
status=0
for script in basic triples interactive3 rapid coordinates extra
do
  mkdir "$script"
  if ! EVIDENCE="$script" node "$script.cjs" >"$script/run.log" 2>&1
  then
    status=1
  fi
  printf '\n%s\n' "$script"
  tail -9 "$script/run.log"
done
exit "$status"

