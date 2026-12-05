#!/bin/bash
set -u
BASE="$PWD/.artifacts/native-cold-22/runner-output"
curl --max-time 20 -fsS http://127.0.0.1:8766/offline/finish > "$BASE/final-network-cleanup.json" 2>/dev/null || true
python3 - "$BASE" <<'PY'
import pathlib,json,subprocess,sys,os,signal
base=pathlib.Path(sys.argv[1])
for path in base.glob('*/host-pid.txt'):
    try:os.kill(int(path.read_text().strip()),signal.SIGTERM)
    except ProcessLookupError:pass
for path in base.glob('*/host-events.jsonl'):
    for line in path.read_text().splitlines():
        row=json.loads(line)
        if row.get('kind')=='interface-disconnected':
            subprocess.run(['sudo','/sbin/ifconfig',row['argv'][-2],'up'])
        if row.get('kind')=='restoration-scheduled-before-disconnect':
            try:os.killpg(row['pid'],signal.SIGTERM)
            except ProcessLookupError:pass
for path in base.glob('*simulator-id.txt'):
    subprocess.run(['xcrun','simctl','shutdown',path.read_text().strip()],timeout=60)
PY
