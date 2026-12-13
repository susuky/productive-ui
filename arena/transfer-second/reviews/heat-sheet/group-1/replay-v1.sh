#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
run=$(mktemp -d ./replay-XXXXXXXX)
echo "$run"
for f in harness.cjs edit.cjs visual.cjs usable.cjs handoff.cjs restore.cjs inputs.cjs panels.py audit.py
do
  sed -e "s|'../../|'../../../|g" -e "s|Path('../..')|Path('../../..')|g" -e "s|'journey2'|'journey'|g" -e "s|'journey2/'|'journey/'|g" "$f" > "$run/$f"
done
cd "$run"
node visual.cjs > views.log 2>&1
python3 panels.py
node usable.cjs > phone.log 2>&1
node handoff.cjs > journey.log 2>&1
node restore.cjs > restore.log 2>&1
node inputs.cjs > inputs.log 2>&1
for a in Q08 Q06 Q10 Q03
do
  (
    cd "restore/$a"
    pdftotext -layout current.pdf current-pdf.txt
    pdftoppm -scale-to 1020 -png current.pdf sheet
    convert sheet-*.png +append sheets.png
  )
done
python3 audit.py
