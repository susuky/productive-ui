#!/bin/bash
set -e
mkdir -p proof
for a in V16 V15 V23 V32; do
 for state in "$@"; do
  montage -background '#888' -gravity NorthWest -tile 4x1 -geometry '+2+0' screens/$a/{390x844,320x568,390x640,320x480}/$state.png proof/$a-$state-mobile.png
  if [ -e screens/$a/1440x900/$state.png ]; then cp screens/$a/1440x900/$state.png proof/$a-$state-desktop.png; fi
 done
done
