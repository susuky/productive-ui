#!/usr/bin/env bash
# Run from the productive-ui root at f1933af04645a7c7742744ce8479dbe78b780bb7.
# Existing evidence stays in place. Every run writes to a new directory.
set -eu -o pipefail
here="$(cd "$(dirname "$0")" && pwd)"
out="$(mktemp -d "$here/replay-XXXXXX")"
echo "Evidence $out"
cp "$here"/*.cjs "$here"/{cent.py,sheets.py,render.sh,reader.sh} "$out/"
run_case(){
    local source="$1" report="$2"
    shift 2
    node "$out/$source.cjs" "$@" 2>&1 | tee "$out/$report.log"
}
run_case open open
run_case dialogs dialogs
run_case feedback feedback
run_case matrix2 matrix2 matrix2
run_case receipts3 bill3 bill3
python3 "$out/cent.py"
bash "$out/reader.sh" 2>&1 | tee "$out/reader.log"
run_case pdf-grid pdf
run_case shapes build
(cd "$out" && bash render.sh pdf-*.pdf build-*.pdf)
run_case subtitles caption
run_case play2 replay replay
run_case extra extra
run_case compare compare
run_case play2 fare fare compare.vtt $'票價 < $5。\nTickets < $5.'
run_case play2 touchfare touchfare compare-touch.vtt $'票價 < $5。\nTickets < $5.'
sed 's/</\&lt;/g' "$out/compare.vtt" > "$out/comparison-control.vtt"
run_case play2 encoded encoded comparison-control.vtt $'票價 < $5。\nTickets < $5.'
run_case entities entities
run_case paths paths
for sheet in initial mobile pdf;do python3 "$out/sheets.py" "$sheet";done
(cd "$out" && python3 - <<'PY'
from sheets import montage
import json,glob
montage(['build-'+str(i)+'-'+s+'-page' for i in range(3) for s in ('question','worked-solution','my-work')],'print-contact',3,486,686)
montage(['build-'+str(i)+'-answer' for i in range(3)]+['bill3-all','caption-reopened-2','bill3-reader-2'],'build-contact',3,635,793)
montage(['replay-'+q+'-'+str(t) for q in ('external','provided') for t in (3.65,5.82)],'live-contact',2,670,491)
for path in sorted(glob.glob('*-results.json')):
    obj=json.load(open(path))
    print(path, 'failed assertions:',[c['id'] for c in obj['checks'] if c['status']=='fail'],'adapter errors:',[c['caseid'] for c in obj['errors']])
PY
)
echo "Completed $out"
