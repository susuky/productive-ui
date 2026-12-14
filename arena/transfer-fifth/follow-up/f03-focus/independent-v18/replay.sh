#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
out="replays/$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$out"
if [ "$#" -eq 0 ]; then set -- all; fi
case "$1" in
  precision)
   node extra.cjs "$out/extra" precision
   node strict.cjs "$out/strict" native
   node boundary.cjs "$out/boundary" tiny
   ;;
  all)
   node words.cjs "$out/words" text newtext
   node extra.cjs "$out/extra" meta delete precision
   node glyphs.cjs "$out/glyphs" array coast birds
   node controls.cjs "$out/controls" attrs toolbar docs
   node tools.cjs "$out/tools" draw
   node paint.cjs "$out/paint" single multi shift
   node pal.cjs "$out/pal" palette
   node geometry.cjs "$out/geometry" corners numeric
   node unitcheck.cjs "$out/unitcheck" bases
   node strict.cjs "$out/strict" native limits
   node boundary.cjs "$out/boundary" tiny
   node upstream.cjs "$out/upstream" canvas canvas-v18 spinner spinner-v18
   node oldtext.cjs "$out/oldtext" legacy
   ;;
  *) echo "bash replay.sh [all|precision]"; exit 2;;
esac
/usr/bin/python3 parse.py "$out"
/usr/bin/python3 summarize.py "$out"

