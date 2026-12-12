#!/bin/bash
set -eu
export NODE_PATH=/home/nvidia/ping/productive-ui/node_modules
export TMPDIR="$PWD/observations"
export ENTRY="http://127.0.0.1:41909/productive-ui/apps/court-score/"
python3 -m http.server 41909 --bind 127.0.0.1 --directory site > "observations/$1-http.log" 2>&1 &
pid=$!
trap 'kill "$pid"; wait "$pid" || true' EXIT
sleep .3
python3 guide/scripts/audit.py "$ENTRY" --max-pages 20 --output "observations/$1-audit.json" --markdown "observations/$1-audit.md"
cat "observations/$1-audit.md"
node observations/"$2".cjs "$1"
