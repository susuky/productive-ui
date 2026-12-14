set -eu
cd visual/$1
for s in SV1 SV2 SV3 SV4; do 
 convert \( 1440x900/$s.png -resize 880x550 \) 390x640/$s.png 320x480/$s.png -gravity north -background '#585760' +append -bordercolor '#585760' -border 2x2 $s-strip.png
done
convert SV{1,2,3,4}-strip.png -append overview.png
rm SV{1,2,3,4}-strip.png
du -h overview.png
