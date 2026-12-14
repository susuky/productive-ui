#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
dir="replay-$(date -u +%Y%m%dT%H%M%SZ)"
mkdir "$dir"
printf '%s\n' "$dir"
node native.cjs "$dir/v1" > "$dir/v1.log" 2>&1
node baseline.cjs "$dir/b1" > "$dir/b1.log" 2>&1
node edit.cjs "$dir/e1" > "$dir/e1.log" 2>&1
node receive.cjs "$dir/r1" "$dir/e1" > "$dir/r1.log" 2>&1
node original.cjs "$dir/o1" "$dir/e1" > "$dir/o1.log" 2>&1
node extra.cjs "$dir/x1" > "$dir/x1.log" 2>&1
node stack.cjs "$dir/s1" > "$dir/s1.log" 2>&1
node original-stack.cjs "$dir/os1" "$dir/s1" > "$dir/os1.log" 2>&1
/usr/bin/python3 -B geometry.py > "$dir/geometry.log"
/usr/bin/python3 -B art.py "$dir/art1" "$dir/b1" "$dir/e1" "$dir/r1" "$dir/o1" > "$dir/art1.log" 2>&1
/usr/bin/python3 -B observations.py "$dir/audit1" "$dir/b1" "$dir/e1" "$dir/r1" "$dir/x1" "$dir/s1" "$dir/art1" > "$dir/audit1.log" 2>&1
cat "$dir/art1.log" "$dir/audit1.log"
