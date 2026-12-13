#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
for a in V33 V06 V10 V22; do
 for state in received-first receiving; do
  files=()
  for xy in 390x844 320x568 390x640 320x480; do
    src=(operations/*/"$a-$xy-$state.png")
    files+=("${src[0]}")
  done
  montage "${files[@]}" -tile 4x1 -gravity North -geometry '+1+0' -background '#475569' sheets/"$a-$state.png"
 done
done
