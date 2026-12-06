from pathlib import Path
import json,subprocess,shutil
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/kanso');W=R/'.artifacts/kanso-evolution-68';S=W/'candidate';E=R/'evidence/v08/release-integration-70/kanso68';E.mkdir(parents=True,exist_ok=True)
manifest=json.loads((R/'evidence/v08/kanso-evolution-68/exact-touched-paths.json').read_text());paths=manifest['paths'];B=R/'evidence/v08/kanso-evolution-68/source-before'
for p in paths:
 if p in manifest['created']:assert not (A/p).exists(),p
 else:assert (A/p).read_text()==(B/p).read_text(),'Concurrent source change: '+p
for p in paths:
 (A/p).parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(S/p,A/p)
source_diff=[]
for area in ['src','public','server','shared']:
 for p in (S/area).rglob('*'):
  if p.is_file():
   q=A/p.relative_to(S)
   if not q.is_file() or p.read_bytes()!=q.read_bytes():source_diff.append(str(p.relative_to(S)))
record={'paths':paths,'created':manifest['created'],'precisePreimagesMatched':True,'candidateVsActualSourceDifferences':source_diff,'backendSourceChanged':False,'actualGitOperations':False,'sourceBefore':'evidence/v08/kanso-evolution-68/source-before','sourceAfter':'evidence/v08/kanso-evolution-68/source-after'}
(E/'actual-source-integration.json').write_text(json.dumps(record,indent=2)+'\n')
with (E/'actual-build.log').open('w') as log:result=subprocess.run(['npm','run','build','--','--outDir',str(W/'dist-integrated-actual')],cwd=A,stdout=log,stderr=subprocess.STDOUT)
(E/'actual-build.json').write_text(json.dumps({'exitCode':result.returncode,'outDir':str(W/'dist-integrated-actual')},indent=2)+'\n')
print('ACTUAL_BUILD',result.returncode,'SOURCE_DIFFERENCES',source_diff,flush=True)
if result.returncode:print((E/'actual-build.log').read_text()[-8000:])
raise SystemExit(result.returncode)
