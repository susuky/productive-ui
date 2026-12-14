#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
mkdir -p native traces render
mode="${1:-full}"
case "$mode" in
  quick) targets="repeat"; controls="middle repeat" ;;
  full) targets="text multiword palette pick focus toolbar motion docs meta caret draw baseline limits newCJK explicit bound repeat"; controls="middle repeat baseline" ;;
  *) echo 'Use ./replay.sh or ./replay.sh quick' >&2; exit 2 ;;
esac
RUN=replay JOBS=3 node review.cjs $targets
RUN=replay W=1440 JOBS=1 node review.cjs middle
if [ "$mode" = full ]; then
  RUN=replay JOBS=1 node review.cjs radius prefer units
fi
UPSTREAM=1 RUN=upReplay W=1440 JOBS=1 node review.cjs $controls
/usr/bin/python3 readback.py
/usr/bin/python3 results.py "$mode"

