#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
target="rerun-${1:-$(date -u +%Y%m%dT%H%M%SZ)}"
mkdir "$target"
for entry in history:hist2 dirty:dirty1 saveas:save2 type:type2 middle:middle1 quick:quick1 ime:ime1 keyboard:keys1 gestures:gestures1 fields:fields1 fieldfocus:focus1 shapes:shapes2 layer:layer1 poem:poem1 poemedit:poemedit1 position:position1 positionx:xpos1 positionrel:ypos1 positionlist:list1 palette:pal1; do
  script=${entry%:*}
  dir="$target/${entry#*:}"
  node "$script.cjs" "$dir"
  if compgen -G "$dir/*.svg" >/dev/null; then
    /usr/bin/python3 render.py "$dir"/*.svg > "$dir/rendered.txt"
  fi
done
/usr/bin/python3 history.py "$target/hist2" > "$target/history.txt"
/usr/bin/python3 audit.py "$target" > "$target/pairs.txt"
printf '%s\n' "$target"
