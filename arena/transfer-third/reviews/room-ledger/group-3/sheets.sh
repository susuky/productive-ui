set -eu
cd "$(dirname "$0")"
mkdir -p sheets
for alias in V23 V21 V11 V03; do
 for state in initial active; do
   montage visual/"$alias"-{390x844,320x568,390x640,320x480}-"$state".png -tile 4x1 -geometry '+3+0' -gravity North -background '#777777' "sheets/$alias-$state.png"
 done
 montage visual/"$alias"-1440x900-{initial,active}.png -tile 1x2 -geometry '1000x625+0+2' -background '#777777' "sheets/$alias-desktop.png"
done
