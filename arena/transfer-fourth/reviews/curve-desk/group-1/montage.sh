#!/bin/bash
set -e
mkdir -p comparison
for a in V02 V06 V08 V24; do
for state in initial active; do
montage views/$a/{390x844,320x568,390x640,320x480}/$state.png -gravity North -tile 4x1 -background '#64748b' -geometry +3+0 comparison/$a-$state.png
done
done
