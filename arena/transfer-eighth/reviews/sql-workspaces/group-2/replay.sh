#!/usr/bin/env bash
# Replays a single anonymous core journey into a new directory inside group-2.
set -euo pipefail
cd "$(dirname "$0")"
case "$1" in Y17|Y08|Y18|Y11) ;; *) exit 2 ;; esac
export DEST="$(mktemp -d replay-XXXXXXXX)" NATIVE=1
echo "$DEST"
{
 cat common.cjs
 echo 'async function unit(idx){'
 sed -n '/^let c,p,w/,$p' common.cjs
 cat core.cjs
 echo 'await main()}'
 echo "alias='$1';"
 cat <<'JS'
(async()=>{try{await begin();await Promise.all([0,1,2].map(unit))}finally{await end()}})()
JS
} | node
