#!/bin/bash
set -eu
export NODE_PATH=/home/nvidia/ping/productive-ui/node_modules
export URL=http://127.0.0.1:19482/productive-ui/apps/mend/
python3 -m http.server 19482 --bind 127.0.0.1 --directory site > /dev/null 2>&1 &
server=$!
trap 'kill "$server"' EXIT
sleep .3
"$@"
