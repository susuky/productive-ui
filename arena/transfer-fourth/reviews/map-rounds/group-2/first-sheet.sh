for a in "$@"
do
 m=first
 if [ -e retry1/$a-received-first.png ];then m=retry1;fi
 montage -tile 3x2 -geometry +2+2 $m/$a-{received-first,entry,checked,saved,water,returned}.png $m/$a-touch.png
 montage -tile 2x2 -geometry '660x415+2+2' $m/$a-{deleted,undone,reopened,desktop-received-first}.png $m/$a-desks.png
done
