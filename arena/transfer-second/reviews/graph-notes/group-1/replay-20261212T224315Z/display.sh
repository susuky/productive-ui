set -e
cd "${1:-first}"
for a in Q12 Q27 Q22 Q32; do
 if test -e "$a-320x480-edited.png";then
  for state in initial edited;do
  montage "$a"-{390x844,320x568,390x640,320x480}-$state.png -tile 4x1 -gravity north -background '#384054' -geometry +4+4 "$a-mobiles-$state.png"
  done
 fi
done
