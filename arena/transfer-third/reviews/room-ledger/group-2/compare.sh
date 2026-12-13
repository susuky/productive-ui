set -e
mkdir -p sheets
for a in V24 V36 V31 V13; do
  montage evidence/$a/{390x844,320x568,390x640,320x480}-received-first.png -tile 4x -geometry '+2+2' -background '#919FA7' -gravity NorthWest sheets/$a-received.png
  montage evidence/$a/{390x844,320x568,390x640,320x480}-{phone-undo,lounge,selected,306}.png -tile 4x -geometry '265x565+1+1' -background '#919FA7' -gravity NorthWest -quality 89 sheets/$a-route.jpg
  montage evidence/$a/{upgrade,import-undo,filtered2,filtered3,changed,changed-undo,reopen,reopen-undo,original-received,original-undo,320x480-desktop,320x480-desktop-undo}.png -tile 2x -geometry '620x390+1+1' -background '#919FA7' -quality 91 sheets/$a-desktop-checks.jpg
done
