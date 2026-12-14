#!/bin/bash
set -eu
cd "$(dirname "$0")"
dir=$(mktemp -d "$PWD/arena-replay-XXXXXXXX")
echo "Replay output $dir"
cp grid.cjs travel.cjs legacy.cjs checktitles.cjs "$dir/"
for t in heat-sheet label-sheet graph-notes; do
  d=cli/.artifacts/arena/isolated-$t/candidate
  mkdir -p "$dir/$d"
  cp "$d/TASK.md" "$dir/$d/"
done
cd "$dir"
for fn in grid travel legacy checktitles; do
  sed -i "s@../../../docs'@../../../../docs'@g" "$fn.cjs"
  node "$fn.cjs"
done
