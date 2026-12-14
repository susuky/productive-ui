#!/bin/bash
set -eu
cd "$(dirname "$0")"
mkdir -p "$1" && cd "$1"
result=0
for ((i=1;i<=$2;i++)); do
 node ../field.cjs post "$i" > "post-$i.log" 2>&1 || result=1
 echo "$i/$(grep 'renamed' "post-$i.log" | grep -cF '["fir247"]')"
 if [ "$(grep 'renamed' "post-$i.log" | grep -cF '["fir247"]')" != 3 ]; then
    grep -E 'renamed|ERROR' "post-$i.log" | cut -c1-150
    result=1
 fi
done
exit "$result"
