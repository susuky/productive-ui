#!/usr/bin/env bash
set -eu
review="$(cd "$(dirname "$0")" && pwd)"
PYTHON_BIN="${PYTHON_BIN:-/home/nvidia/miniforge3/bin/python}"
out="$(mktemp -d "$review/replay-XXXXXXXX")"
printf '%s\n' "$out"
cd "$out"
cp "$review"/{adapt,audit,collision,flow,order,public,sampletest,sources,start,supplement}.py .
sed -i "s/ROOT=Path(__file__).resolve().parents\[1\]/ROOT=Path(__file__).resolve().parents[2]/;s|REV=ROOT/'review'|REV=Path(__file__).resolve().parent|" start.py
sed -i 's/REV\.parent\//REV.parent.parent\//g' public.py sources.py order.py
sed -i "s/samplepage.locator('a\[download\]').first/samplepage.get_by_role('link',name='Download original')/;s/p.get_by_role('status').first.inner_text()/p.get_by_role('group',name='Artwork size and materials').get_by_role('status').inner_text()/" sampletest.py
"$PYTHON_BIN" -u flow.py base original
"$PYTHON_BIN" -u adapt.py trial U03 U04 U06
"$PYTHON_BIN" -u sampletest.py examples
"$PYTHON_BIN" -u collision.py conflicts
"$PYTHON_BIN" -u public.py
"$PYTHON_BIN" -u sources.py
"$PYTHON_BIN" -u supplement.py supplementary
"$PYTHON_BIN" -u audit.py audit-results
"$PYTHON_BIN" -u order.py

