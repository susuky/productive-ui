#!/bin/bash
set -eu
export NODE_PATH=/home/nvidia/ping/productive-ui/node_modules
export DIR=site/productive-ui/apps/area-studio
export URL=http://127.0.0.1:38461/productive-ui/apps/area-studio/
export SKILL_DIR=guide
python3 -m http.server 38461 --bind 127.0.0.1 -d site >checks/$1-http.log 2>&1 &
server=$!
trap 'kill "$server"' EXIT
sleep .35
python3 "$SKILL_DIR/scripts/audit.py" "$URL" --output "checks/$1.json" --markdown "checks/$1.md" --max-pages 3
python3 "$SKILL_DIR/scripts/evidence.py" "$URL" --claim "Move B one square left" --source sample.json --evidence '"dx": -1' > "checks/$1-link.json" || cat "checks/$1-link.json"
node replay.cjs "$1"
