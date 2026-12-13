#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
out="replay-$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$out"
launch_review() {
    script="$1"
    product="$2"
    stage="$3"
    shift 3
    mkdir -p "$out/$stage/$product"
    FROM="$out/first" node "$script" "$product" "$out/$stage" "$@" > "$out/$stage/$product/console.log" 2>&1
    grep -E 'EXCEPTION|failure' "$out/$stage/$product/console.log" || true
}
launch_review run.cjs original first original fixed
launch_review more.cjs original retest unsaved restore
launch_review keys.cjs original keys opacity
launch_review access.cjs original tab tabFirst
for a in Z25 Z20 Z23 Z11; do
    echo "$out $a"
    launch_review run.cjs "$a" first A exp imp A8
    launch_review run.cjs "$a" second reopenE reopenI draw
    launch_review run.cjs "$a" transfer B C
    launch_review run.cjs "$a" phone mobile
    launch_review run.cjs "$a" adjacent custom keyboard fixed
    launch_review retry.cjs "$a" workaround restore noSelection
    launch_review keys.cjs "$a" keys opacity
    if [ "$a" = Z11 ]; then
        launch_review access.cjs "$a" tab tabFirst onKeys direct
    else
        launch_review access.cjs "$a" tab tabFirst onKeys
    fi
done
/usr/bin/python3 - "$out" <<'END'
import os,sys
sys.path.insert(0, os.getcwd())
from audit import verifySVG, dump
from pathlib import Path
for p in Path(sys.argv[1]).glob('*/*/*.svg'):
    dump(p.with_suffix('.xml.json'),verifySVG(p))
END
echo "$out"
