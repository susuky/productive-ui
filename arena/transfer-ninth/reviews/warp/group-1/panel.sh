#!/bin/bash
cd visual/$1
montage 1440x900/WV{1,2,3,4}.png -tile 2x2 -geometry '700x438+1+1' -background "#a9a9a9" ../$1-wide.png
montage 390x640/WV{1,2,3,4}.png 320x480/WV{1,2,3,4}.png -tile 4x2 -geometry '+2+2' -background "#a9a9a9" ../$1-narrow.png
for art in ../$1-*.png; do convert "$art" -quality 91 "${art%.png}.jpg"; done
