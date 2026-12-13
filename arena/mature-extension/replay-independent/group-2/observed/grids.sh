set -e
for a in X12 X04 X10 X01; do
 files=()
 for d in 390x844 320x568 390x640 320x480;do
 for stage in received-first compare-first restore-first undo-first edited-first name-phone reopened;do files+=("bridge/$a/$d/$stage.png");done
 done
 montage "${files[@]}" -background '#989898' -tile 7x4 -gravity North -geometry '178x349+2+2' "real-$a.png"
 done
for stage in read night spell share-context/received-first;do
 montage upstream/{X12,X04,X10,X01}/$stage.png -background '#999' -tile 2x2 -geometry '520x325+2+2' "modes-${stage##*/}.png"
done