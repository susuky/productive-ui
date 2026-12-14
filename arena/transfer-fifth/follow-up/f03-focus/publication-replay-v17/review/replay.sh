#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
export OUT="${OUT:-repeat}"
for t in probe corners words redo position open keyboard units edges palette mixed harbor provided drawing after; do
 node "$t.cjs"
done
ORIG=1 node corners.cjs
ORIG=1 node edges.cjs
node resume.cjs
/usr/bin/python3 render.py
/usr/bin/python3 collect.py
