#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
out=${1:-replay}
mkdir "$out"
run() {
  name=$1
  shift
  node "$@" > "$out/$name.log" 2>&1
  cat "$out/$name.log"
}
run text text.cjs "$out/primary" candidate
run original text.cjs "$out/controls" original
run timing timing.cjs "$out/sensitivity" candidate 390,320 0,200,900,200_ime,200_paste
run timing-original timing.cjs "$out/sensitivity" original 390,320 0,200,900,200_ime,200_paste
run palette palette.cjs "$out/primary" palette
run disabled palette.cjs "$out/primary" transfer
run focus-first palette.cjs "$out/primary" focus
run transfer transfer.cjs "$out/followup" transfer 1440,390,320 "$out/primary"
run stable retest.cjs "$out/followup" candidate 1440,390,320 new
run loss loss.cjs "$out/evidence" candidate
run loss-mobile loss.cjs "$out/evidence" original 390,320 new,chinese
run loss-desktop loss.cjs "$out/baseline" original 1440 new,chinese
run focus verified.cjs "$out/confirmed" focus 1440,390,320 "$out/primary"
run direct direct.cjs "$out/confirmed"
run draw draw.cjs "$out/evidence" candidate
run swipe swipe.cjs "$out/evidence" candidate
run swipe2 swipe2.cjs "$out/confirmed" candidate
/usr/bin/python3 verify.py "$out" > "$out/final-verify.log" 2>&1
cat "$out/final-verify.log"
