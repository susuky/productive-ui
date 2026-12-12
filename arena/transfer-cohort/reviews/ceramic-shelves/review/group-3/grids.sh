#!/bin/bash
set -eu
cd "$(dirname "$0")"
for alias in $(node -p 'require("./base.cjs").names.join(" ")'); do
  prefix=visual/$alias
  montage "$prefix"-1440x900-{start,changed}.png -geometry '790x494+2+2' -tile 2x1 -background '#888' "$prefix"-desktop.jpg
  montage "$prefix"-{390x844,320x568,390x640,320x480}-start.png "$prefix"-{390x844,320x568,390x640,320x480}-changed.png -geometry '305x660+2+2' -tile 4x2 -gravity North -background '#888' "$prefix"-phones.jpg
  montage "$prefix"-{390x844,320x568,390x640,320x480}-result.png "$prefix"-{390x844,320x568,390x640,320x480}-shelf.png -geometry '305x660+2+2' -tile 4x2 -gravity North -background '#888' "$prefix"-results.jpg
done
