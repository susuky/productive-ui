set -e
mkdir -p sheets
for a in V24 V36 V31 V13; do
  montage visual/$a-1440x900-{initial,import,active}.png -tile 1x -geometry '990x620+1+2' -background '#919FA7' sheets/$a-desktop.png
  montage visual/$a-{390x844,320x568,390x640,320x480}-{initial,active}.png -tile 2x -geometry '+2+2' -background '#919FA7' -gravity NorthWest sheets/$a-phones.png
  montage visual/$a-{390x844,320x568,390x640,320x480}-import.png -tile 4x -geometry '+1+2' -background '#919FA7' -gravity NorthWest sheets/$a-import.png
done
du -h sheets/*
