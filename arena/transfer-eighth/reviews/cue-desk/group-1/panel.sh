set -e
cd review/group-1/visual/"$1"
mkdir -p ../../inspection
prefix=../../inspection/"$1"
montage 1440x900/step-*.png -tile 2x2 -geometry '804x503+3+3' -background '#888' "$prefix"-desk.jpg
montage 390x640/step-*.png -tile 4x1 -geometry '+3+3' -background '#888' "$prefix"-390.jpg
montage 320x480/step-*.png -tile 4x1 -geometry '+3+3' -background '#888' "$prefix"-320.jpg
convert "$prefix"-desk.jpg "$prefix"-390.jpg "$prefix"-320.jpg -background '#888' -gravity center -append -resize 1250x -quality 78 "$prefix".jpg
du -h "$prefix".jpg

