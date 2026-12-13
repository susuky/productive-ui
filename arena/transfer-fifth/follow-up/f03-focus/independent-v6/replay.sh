#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
prefix="repeat-$(date -u +%Y%m%d-%H%M%S)-"
echo "Output prefix: records/$prefix"
node replay.cjs "${prefix}touch" swipes,rename,clone,delete,move_top v6,v5 390,320
node replay.cjs "${prefix}controlled" fromgrid_swipe,fromgrid_tap v6,v5 320,390
node replay.cjs "${prefix}oldloss" onlyswipe v5 320,390
if [ "${1:-all}" = all ]; then
  node replay.cjs "${prefix}exercises" draw,fresh,existing,palette,type,pure v6 320,390,1440
  node replay.cjs "${prefix}comparison" existing,pure v5 320,390,1440
  node replay.cjs "${prefix}crossing" named,switchfield v6 320,390,1440
  node replay.cjs "${prefix}equivalent" clean_swipe,clean_move_top,clean_clone,clean_delete v6,v5 320,390
fi
/usr/bin/python3 check_downloads.py "${prefix}xml" "$prefix"
