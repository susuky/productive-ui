set -e
for a in "$@"
do
 montage -tile 1x2 -geometry +0+3 visual/$a-1440x900-{initial,active}.png visual/$a-desktop.png
 montage -gravity NorthWest -tile 4x2 -geometry +2+2 -background '#AAA' visual/$a-{390x844,320x568,390x640,320x480}-initial.png visual/$a-{390x844,320x568,390x640,320x480}-active.png visual/$a-phone.png
done
