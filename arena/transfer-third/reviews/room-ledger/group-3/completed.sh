set -eu
cd "$(dirname "$0")"
for pair in 'V23 V21' 'V11 V03'; do
 set -- $pair
 montage workflow/"$1"/phone-{390x844,320x568,390x640,320x480}/11-finished.png workflow/"$2"/phone-{390x844,320x568,390x640,320x480}/11-finished.png -tile 4x2 -geometry '320x693+2+2' -gravity North -background '#777777' "sheets/$1-$2-finished.jpg"
done
