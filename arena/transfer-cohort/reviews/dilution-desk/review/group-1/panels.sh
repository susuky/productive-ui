set -e
cd "$(dirname "$0")"
for id in "$@"; do
  (
    cd "visual/$id"
    montage 1440x900-{initial,modified}.png -tile 2x1 -geometry 793x497+1+1 -background '#b0b0b0' d.jpg
    montage 390x844-{initial,modified}.png 320x568-{initial,modified}.png -tile 4x1 -geometry +1+1 -background '#b0b0b0' m.jpg
    montage 390x640-{initial,modified}.png 320x480-{initial,modified}.png -tile 4x1 -geometry +1+1 -background '#b0b0b0' s.jpg
    montage 390x844-after.png 320x568-after.png 390x640-after.png 320x480-after.png -tile 4x1 -geometry +1+1 -background '#b0b0b0' a.jpg
    if [ -f 320x480-editing.png ];then montage 1440x900-typed.png 390x844-typed.png 320x480-typed.png -tile 3x1 -geometry '820x660>+1+1' -background '#b0b0b0' e.jpg;fi
    montage d.jpg m.jpg s.jpg a.jpg -tile 1x4 -geometry '1070x610>+1+1' -background '#dedede' grid.jpg
  )
done
