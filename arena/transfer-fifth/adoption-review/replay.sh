#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
export CHROME="${CHROME:-/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome}"
export PYTHONDONTWRITEBYTECODE=1
W="$PWD/workspace"
D="$PWD/replay"
mkdir "$D"
run_group(){
    local group="$1" label="$2"
    shift 2
    echo "$(date -u +%FT%T) $label" 
    (cd "$W/$group" && "$@") >"$D/$label.log" 2>&1 || echo "Failed $label"
}
clearance_meter(){
    local c=clearance-stack/review m=meter-intervals/review
    run_group "$c/group-1" C1 env ONLY=Z06,Z32 CASES=revision node run.cjs adopt-core
    run_group "$c/group-2" C2 env PHASE=handoff node replay.cjs adopt-core Z18 Z33
    for a in Z01 Z03; do run_group "$c/group-3" "C3-$a" node follow.cjs "$a" adopt-core C06 C12; done
    for a in Z16 Z24; do run_group "$m/group-1" "M1-$a" node run.cjs adopt-core "$a"; done
    run_group "$m/group-2" M2 env RUN=adopt-core ONLY=Z19,Z29 node replay.cjs
    for a in Z07 Z14; do run_group "$m/group-3" "M3-$a" node run.cjs "adopt-$a" "$a"; done
}
svg(){
    local s=svg-palettes/review
    run_group "$s/group-1" S1-focus node focus.cjs adopt-focus
    run_group "$s/group-1" S1 node complete.cjs adopt-core Z09 Z34
    run_group "$s/group-2" S2-arrow node arrow-retest.cjs adopt-arrow
    run_group "$s/group-2" S2 node trials.cjs adopt-core Z36 Z30
    run_group "$s/group-3" S3-original node run.cjs original adopt-original original fixed
    for a in Z20 Z11; do
        run_group "$s/group-3" "S3-$a-first" node run.cjs "$a" adopt-first A exp imp A8
        run_group "$s/group-3" "S3-$a-next" env FROM=adopt-first node run.cjs "$a" adopt-next reopenE reopenI draw B C mobile custom fixed
        run_group "$s/group-3" "S3-$a-recovery" env FROM=adopt-first node retry.cjs "$a" adopt-recovery restore
    done
}
svg &
p=$!
clearance_meter
wait "$p"
for family in clearance-stack meter-intervals svg-palettes; do
 for i in 1 2 3; do
    dest="$D/$family/group-$i"
    mkdir -p "$dest"
    find "$W/$family/review/group-$i" -mindepth 1 -maxdepth 1 -type d \( -name 'adopt-*' -o -name 'run-adopt-*' \) -exec mv -t "$dest/" {} +
 done
done
date -u +%FT%T
