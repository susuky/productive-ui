set -e
for a in "$@"
do
  montage -gravity NorthWest -tile 4x2 -geometry +2+2 -background '#aaa' verify/$a-{390x844,320x568,390x640,320x480}-10-received-first.png verify/$a-{390x844,320x568,390x640,320x480}-10-still.png verify/$a-received.png
  montage -gravity NorthWest -tile 4x2 -geometry +2+2 -background '#aaa' verify/$a-{390x844,320x568,390x640,320x480}-11-typed.png verify/$a-{390x844,320x568,390x640,320x480}-11-phone-ready.png verify/$a-resumed.png
done
