#!/bin/bash
set -eu
cd "$(dirname "$0")"
w=${1:-work-01}
o=${2:-output-01}
/usr/bin/python3 render-svg.py "$w" "$o"
for f in "$o"/*/*/02-ps-*.ps; do
 gs -q -dSAFER -dBATCH -dNOPAUSE -dEPSCrop -r96 -sDEVICE=png16m -sOutputFile="${f%.ps}.gs.png" "$f"
done
for s in 1440x900 390x640 320x480; do
 montage "$o"/{Y25,Y31,Y18,Y24}/"$s"/02-png-graphviz.png "$o"/{Y25,Y31,Y18,Y24}/"$s"/02-svg-graphviz.rsvg.png -depth 8 -tile 4x2 -geometry '+4+4' -background '#84919c' "$o"/native-"$s".png
 montage "$w"/{Y25,Y31,Y18,Y24}/"$s"/02-dot-graphviz.rsvg.png "$w"/{Y25,Y31,Y18,Y24}/"$s"/12-final-graphviz.rsvg.png -depth 8 -tile 4x2 -geometry '380x305+4+4' -background '#84919c' "$w"/svg-"$s".png
done
