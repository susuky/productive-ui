#!/bin/bash
set -u
BASE="$PWD/.artifacts/native-cold-22-refinement2/runner-output"
mkdir -p "$BASE/environment"
exec > >(tee "$BASE/environment/cleanup.log") 2>&1
python3 - "$BASE" <<'PY'
import pathlib,subprocess,sys,os,signal
base=pathlib.Path(sys.argv[1])
for path in base.glob('*/host-pid.txt'):
    try: os.kill(int(path.read_text().strip()),signal.SIGTERM)
    except ProcessLookupError: pass
    path.unlink(missing_ok=True)
sid=base/'simulator-id.txt'
if sid.exists():
    result=subprocess.run(['xcrun','simctl','shutdown',sid.read_text().strip()],timeout=60)
    print('task-owned simulator shutdown exit',result.returncode)
PY
date -u +"%Y-%m-%dT%H:%M:%SZ"
