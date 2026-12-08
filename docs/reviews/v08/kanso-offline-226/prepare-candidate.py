#!/usr/bin/env python3
"""Build one isolated Kanso226 candidate from the frozen222 frontend; no actual writes."""
from pathlib import Path
from datetime import datetime, timezone
import json, os, re, shutil, subprocess

ROOT=Path('/home/nvidia/ping/productive-ui')
ACTUAL=Path('/home/nvidia/ping/kanso')
FROZEN=ROOT/'.artifacts/release-integration-222/kanso-source'
OLD_DIST=ROOT/'.artifacts/release-integration-222/kanso-dist'
DOC=ROOT/'docs/reviews/v08/kanso-offline-226'
ART=ROOT/'.artifacts/kanso-offline-226'
EVIDENCE=ROOT/'evidence/v08/kanso-offline-226/build'
NODE=Path('/home/nvidia/.nvm/versions/node/v24.15.0/bin')
CHANGED='src/lib/blockIdentity.ts'

def save(name, value):
    (EVIDENCE/name).write_text(json.dumps(value, ensure_ascii=False, indent=2)+'\n')

assert shutil.disk_usage('/').used/shutil.disk_usage('/').total < .8
assert not (ART/'candidate-source').exists() and not EVIDENCE.exists()
ART.mkdir(exist_ok=True)
EVIDENCE.mkdir(parents=True)
files=sorted(set(subprocess.check_output(['rg','--files','src','public','shared','scripts'],cwd=FROZEN,text=True).splitlines()+['AGENTS.md','index.html','package-lock.json','package.json','tsconfig.json','vite.config.ts']))
snapshot=ART/'candidate-source'
snapshot.mkdir()
comparison=[]
for relative in files:
    original=FROZEN/relative
    target=snapshot/relative
    target.parent.mkdir(parents=True,exist_ok=True)
    target.write_bytes(original.read_bytes())
    current=ACTUAL/relative
    if not current.is_file() or current.read_bytes()!=original.read_bytes():
        comparison.append(relative)
assert (ACTUAL/CHANGED).read_bytes()==(ROOT/'evidence/v08/kanso-offline-226/preimage'/CHANGED).read_bytes()
assert (FROZEN/CHANGED).read_bytes()==(ROOT/'evidence/v08/kanso-offline-226/preimage'/CHANGED).read_bytes()
(snapshot/CHANGED).write_bytes((DOC/'source'/CHANGED).read_bytes())
(snapshot/'node_modules').symlink_to(ACTUAL/'node_modules',target_is_directory=True)
(snapshot/'server').symlink_to(ACTUAL/'server',target_is_directory=True)
(ART/'before-dist').symlink_to(OLD_DIST,target_is_directory=True)
save('source-inputs.json',{'at':datetime.now(timezone.utc).isoformat(),'frozenSource':str(FROZEN),'candidateSource':str(snapshot),'beforeDist':str(OLD_DIST),'files':files,'changedFiles':[CHANGED],'currentDifferencesFromFrozen':comparison,'actualFilesWritten':[]})
environment={**os.environ,'PATH':str(NODE)+':'+os.environ['PATH']}
with (EVIDENCE/'candidate.log').open('w') as log:
    process=subprocess.run([str(NODE/'npm'),'run','build','--','--outDir',str(ART/'candidate-dist')],cwd=snapshot,env=environment,stdout=log,stderr=subprocess.STDOUT,text=True)
report={'at':datetime.now(timezone.utc).isoformat(),'complete':process.returncode==0,'exitCode':process.returncode,'log':'candidate.log','currentDifferencesFromFrozen':comparison}
if process.returncode==0:
    report['beforeEntry']=re.search(r'/assets/index-[^"]+\.js',(OLD_DIST/'index.html').read_text()).group()
    report['candidateEntry']=re.search(r'/assets/index-[^"]+\.js',(ART/'candidate-dist/index.html').read_text()).group()
save('results.json',report)
print(json.dumps(report),flush=True)
raise SystemExit(process.returncode)
