#!/usr/bin/env python3
from pathlib import Path
import json,subprocess,shutil,difflib
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/kanso')
W=R/'.artifacts/kanso-refinement-59';E=R/'evidence/v08/kanso-refinement-59';S=W/'source'
paths=json.loads((E/'source-scope.json').read_text())['paths']
current={p:(A/p).read_text() for p in paths}
for p in paths:
 assert current[p]==(E/'source-before'/p).read_text(),'Concurrent change needs inspection: '+p
for p in paths:(A/p).write_text((S/p).read_text())
source_diff=[]
for area in ['src','public','server','shared']:
 for p in (S/area).rglob('*'):
  if p.is_file():
   q=A/p.relative_to(S)
   if not q.is_file() or p.read_bytes()!=q.read_bytes():source_diff.append(str(p.relative_to(S)))
record={'paths':paths,'precisePreimagesMatched':True,'candidateVsActualSourceDifferences':source_diff,'backendSourceChanged':False,'actualGitOperations':False}
(E/'actual-source-integration.json').write_text(json.dumps(record,indent=2)+'\n')
with (E/'actual-build.log').open('w') as log:
 result=subprocess.run(['npm','run','build','--','--outDir',str(W/'dist-integrated-actual')],cwd=A,stdout=log,stderr=subprocess.STDOUT)
(E/'actual-build.json').write_text(json.dumps({'exitCode':result.returncode,'outDir':str(W/'dist-integrated-actual')},indent=2)+'\n')
print('ACTUAL_BUILD',result.returncode,'SOURCE_DIFFERENCES',source_diff,flush=True)
if result.returncode:print((E/'actual-build.log').read_text()[-8000:])
raise SystemExit(result.returncode)
