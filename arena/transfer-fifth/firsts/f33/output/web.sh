#!/bin/bash
set -e
mkdir -p output/tmp
export TMPDIR="/proc/$$/cwd/output/tmp"
python3 -m http.server 33733 --bind 127.0.0.1 --directory app/dist/editor >output/server.log 2>&1 &
serverpid=$!
trap 'kill "$serverpid"' EXIT
node output/"$@"
