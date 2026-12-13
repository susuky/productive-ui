#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
trace="$(node run.cjs --replay)"
printf '%s\n' "$trace"
directory="$(printf '%s\n' "$trace" | sed -n 's/^Replay directory //p')"
python3 compare.py "$directory"
