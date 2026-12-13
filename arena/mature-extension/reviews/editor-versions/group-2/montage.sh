for a in X12 X04 X10 X01;do
 montage matched/$a/1440x900/{open/initial,import/received-first,import/active}.png -background '#bbb' -tile 1x3 -geometry '920x575+2+2' "$a-desk.png"
 for k in open/initial import/received-first import/active;do
  montage matched/$a/{390x844,320x568,390x640,320x480}/$k.png -background '#aaa' -tile 4x1 -gravity North -geometry +2+2 "$a-${k##*/}.png"
 done
done