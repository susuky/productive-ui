#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
mkdir -p sheets
for a in V33 V06 V10 V22; do
  montage "visual/$a-1440x900-initial.png" "visual/$a-1440x900-active.png" -tile 1x2 -geometry +0+1 -background '#475569' "sheets/$a-desktop.png"
  montage visual/"$a"-{390x844,320x568,390x640,320x480}-initial.png visual/"$a"-{390x844,320x568,390x640,320x480}-active.png -tile 4x2 -gravity North -geometry '+1+2' -background '#475569' "sheets/$a-mobile.png"
done
