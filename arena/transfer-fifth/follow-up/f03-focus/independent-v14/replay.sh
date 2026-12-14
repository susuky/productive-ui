#!/usr/bin/env bash
set -eu
cd -- "$(dirname -- "$0")"
D=$(mktemp -d replay-XXXXXXXX)
printf 'Output %s\n' "$D"
if [ "${1:-full}" = color ]; then
  node draw.cjs "$D"/phaseE tspanMulti tspanShift
  python3 render.py "$D"
  exit 0
fi
node suite.cjs "$D"/first IME newText
node suite.cjs "$D"/phaseA document arrowList explicit relative
node controls.cjs "$D"/phaseB identity toolbar unitsPaste unitsInsert
node controls.cjs "$D"/phaseC unitsType spin
node colors.cjs "$D"/phaseD multi shift order
node draw.cjs "$D"/phaseE tspanMulti tspanShift
node draw.cjs "$D"/phaseF layers
node draw.cjs "$D"/phaseG geometry
REPLAY="$D/" node extra.cjs "$D"/phaseH blank fastMenu allReadback
node menu.cjs "$D"/phaseI
python3 render.py "$D"
python3 compile.py "$D"

