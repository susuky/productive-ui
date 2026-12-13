set -e
mkdir -p panels 
for a in V28 V19 V20 V21; do
  if [ -f round/$a/320x480/active.png ]; then
    for name in initial active; do
      montage round/$a/{390x844,320x568,390x640,320x480}/$name.png -tile 4x1 -geometry '+3+3' -gravity North -background '#999' panels/$a-$name.png
    done
  fi
done
