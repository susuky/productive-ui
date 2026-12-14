#!/usr/bin/env bash
set -eu
D=$(cd "$(dirname "$0")" && pwd)
export ROOT=$(cd "${1:-.}" && pwd)
export ENTRY=${2:-$D/../reviewed-v29/site}
if test -f "$ENTRY"; then ENTRY=$(dirname "$ENTRY"); fi
export ENTRY=$(cd "$ENTRY" && pwd)
DEST=${3:-$D/replay-$(date +%s)}
mkdir "$DEST"
DEST=$(cd "$DEST" && pwd)
export NODE_PATH="$ROOT/node_modules"
cd "$ROOT"
for stage in suite:input files:docs paints:paints native-actions:actions finish:finish matched:matched; do
 OUT="$DEST/${stage#*:}" node "$D/${stage%:*}.cjs"
done
HEAD=1 OUT="$DEST/values" xvfb-run -a -s '-screen 0 1680x1080x24 -nolisten tcp' node "$D/numbers-b.cjs"
OUT="$DEST/filesystem" xvfb-run -a -s '-screen 0 1664x1050x24 -nolisten tcp' node "$D/native-all.cjs"
REOPEN="$DEST/filesystem" OUT="$DEST/filesystem-open" xvfb-run -a -s '-screen 0 1664x1050x24 -nolisten tcp' node "$D/native-all.cjs"
/usr/bin/python3 "$D/independent.py" "$DEST" "$DEST/renders"
python3 "$D/audit.py" "$DEST" "$DEST/audit.json"
