#!/usr/bin/env bash
set -eu
python3 -m http.server 41385 --directory site --bind 127.0.0.1 >observations/preview.log 2>&1 &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
sleep .4
"$@"
