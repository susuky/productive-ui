#!/bin/bash
cd "$(dirname "$0")" || exit
mkdir -p comparison
for stage in 01 02 03 04 05; do
  for size in 1440x900 390x640 320x480; do
    spec='4x1'; geom='+4+4'
    if [ "$size" = 1440x900 ]; then spec=2x2; geom='800x500+4+4'; fi
    montage ../../visual/{Y25,Y31,Y18,Y24}/"$size"/"$stage"-*.png -depth 8 -background '#718094' -tile "$spec" -geometry "$geom" comparison/"$stage"-"$size".png
  done
done
