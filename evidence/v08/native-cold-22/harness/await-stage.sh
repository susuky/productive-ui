#!/bin/bash
set -euo pipefail
STAGE="$1"
ROOT="$PWD"
BASE="$ROOT/.artifacts/native-cold-22/runner-output"
mkdir -p "$BASE/$STAGE"
python3 - "$STAGE" "$ROOT" "$GITHUB_RUN_ID" <<'PY'
import json,os,pathlib,subprocess,sys,time
stage,root,run=sys.argv[1:]
root=pathlib.Path(root)
out=root/'.artifacts/native-cold-22/runner-output'/stage
for attempt in range(100):
    subprocess.run(['git','fetch','--quiet','origin','review/native-cold-22'],check=True)
    p=subprocess.run(['git','show','FETCH_HEAD:evidence/v08/native-cold-22/harness/continue.json'],capture_output=True,text=True)
    try: control=json.loads(p.stdout) if p.returncode==0 else {}
    except json.JSONDecodeError: control={}
    if str(control.get('run_id'))==run and control.get('stage') in [stage,'finish']:
        (out/'control.json').write_text(json.dumps(control,indent=2)+'\n')
        if control['stage']=='finish':
            with open(os.environ['GITHUB_OUTPUT'],'a') as f:f.write('skip=true\n')
            print('Review task requested finished state.',flush=True)
            sys.exit(0)
        names=['host.py','NativeCold22FullTests.swift' if stage=='full' else 'NativeCold22FollowupTests.swift']
        for name in names:
            content=subprocess.check_output(['git','show','FETCH_HEAD:evidence/v08/native-cold-22/harness/'+name])
            (root/'evidence/v08/native-cold-22/harness'/name).write_bytes(content)
        with open(os.environ['GITHUB_OUTPUT'],'a') as f:f.write('skip=false\n')
        print('Reviewer-owned continuation loaded for '+stage,flush=True)
        sys.exit(0)
    time.sleep(12)
raise SystemExit('No matching reviewer continuation in the bounded 20-minute interval')
PY
