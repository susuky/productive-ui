#!/bin/bash
set -eu
cd "$(dirname "$0")"
base=$PWD
dir=$(mktemp -d "$base/svg-replay-XXXXXXXX")
cp pilot.cjs steps.jsonl readback.py "$dir/"
cd "$dir"
echo "Replay output $dir"
/usr/bin/python3 - <<'PY'
import json
records=[json.loads(line) for line in open("steps.jsonl")]
# Keep the initial observations untouched in the parent. Account for the GTK prompt
# and asynchronous storage dialog discovered during the first pass.
records[0]['code']=records[0]['code'].replace("await start();","await start();await R('button','OK').waitFor({timeout:16000});")
records[4]['code']=records[4]['code'].split("await keep.as('desktop-Bcopy.svg'")[0]
records[12]['code']=records[12]['code'].split("await keep.welcome(1)")[0]
records[13]['code']=records[13]['code'].replace("await act(R('button','OK'),500);","await keep.welcome(1);")
records[15]['code']=records[15]['code'].replace("L('#plainB').innerText()","L('#plainB').textContent()")
with open("replay.jsonl","w") as f:
    for entry in records:
        print(json.dumps(entry),file=f)
PY
mv steps.jsonl first-pass.jsonl
xvfb-run -a -s '-screen 0 1600x1050x24 -nolisten tcp' node pilot.cjs replay.jsonl > console.log 2>&1
/usr/bin/python3 readback.py
if test -e errors.jsonl; then cat errors.jsonl; exit 1; fi
