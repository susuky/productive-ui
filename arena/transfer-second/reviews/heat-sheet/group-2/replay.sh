#!/bin/sh
set -eu
cd "$(dirname "$0")"
export REVIEW_OUT="$PWD/replay"
mkdir -p "$REVIEW_OUT"
node visual.cjs visual
node continue.cjs continue
node transfer.cjs transfer
sh pdf.sh
node reach.cjs reach
node acceptance.cjs acceptance
python3 parse.py
