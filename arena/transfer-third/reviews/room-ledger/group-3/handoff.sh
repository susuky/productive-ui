set -eu
cd "$(dirname "$0")"
for a in V23 V21 V11 V03; do
 montage workflow/"$a"/phone-{390x844,320x568,390x640,320x480}/10-received-first.png -tile 4x1 -geometry +3+0 -gravity North -background '#777777' "sheets/$a-first.png"
 montage workflow/"$a"/phone-320x480/{11-undo,11-lounge,11-select-306,11-finished}.png -tile 4x1 -geometry +3+0 -background '#777777' "sheets/$a-working.png"
 montage workflow/"$a"/{desktop/08-reopened,original/09-original-received-first,original/09-original-undo,phone-320x480/back/12-received-first,phone-320x480/back/12-undo}.png -tile 2x3 -geometry '670x420+2+2' -background '#777777' "sheets/$a-handoff.jpg"
done
for pair in 'V23 V21' 'V11 V03'; do set -- $pair; montage sheets/"$1"-working.png sheets/"$2"-working.png -tile 1x2 -geometry +0+2 -background '#777777' "sheets/$1-$2-working.png"; done
