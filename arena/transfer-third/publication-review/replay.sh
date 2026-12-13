#!/usr/bin/env bash
set -euo pipefail
d=$(cd "$(dirname "$0")" && pwd)
a=arena/transfer-third
for topic in kitchen-batch room-ledger json-notes; do
 python3 -B "$a/prepare-replay.py" "$topic" --output "$d/replay/$topic"
done
python3 -B "$a/follow-up/prepare-replay.py" --output "$d/replay/retry"
diff -u "$a/follow-up/common.cjs" "$d/replay/retry/common.cjs" || test "$?" = 1
for src in json kitchen room retry; do diff "$a/follow-up/$src.cjs" "$d/replay/retry/$src.cjs"; done
node "$d/replay/retry/retry.cjs"
