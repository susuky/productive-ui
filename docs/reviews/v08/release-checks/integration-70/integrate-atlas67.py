#!/usr/bin/env python3
from pathlib import Path
import json,subprocess,shutil,datetime
R=Path('/home/nvidia/ping/productive-ui'); A=Path('/home/nvidia/ping/training-atlas')
E=R/'evidence/v08/release-integration-70/atlas67'; E.mkdir(parents=True,exist_ok=True)
M=json.loads((R/'docs/reviews/v08/atlas-evolution-67/source-manifest.json').read_text())
D=R/'.artifacts/atlas-evolution-67/dist-integrated-actual'
def save(n,v): (E/(n+'.json')).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
assert not D.exists(),'Do not overwrite a review distribution'
mismatch=[r['path'] for r in M['files'] if Path(r['actualSource']).read_bytes()!=Path(r['before']).read_bytes()]
save('actual-preimages',{'paths':[r['path'] for r in M['files']],'mismatch':mismatch})
assert not mismatch,mismatch
for r in M['files']: shutil.copy2(r['after'],r['actualSource'])
save('actual-source-integration',{'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'sourcePaths':[r['path'] for r in M['files']],'preimagesMatch':True,'changedOnlyListedPaths':True,'actualSourceStaged':False,'actualSourceCommitted':False})
tests=['workout-form','workout-form-compact-date','training-save-planned','training-logging','training-mobile-hierarchy','ux-nav-groups','nutrition-offline','nutrition-ux-drafts']
commands=[('typecheck',['npm','run','typecheck']),('affected-tests',['node','--experimental-transform-types','--test',*[f'tests/{x}.test.ts' for x in tests]]),('build',['npm','run','build','--','--outDir',str(D)])]
out=[]
for label,cmd in commands:
 with (E/(label+'.log')).open('w') as log: result=subprocess.run(cmd,cwd=A,stdout=log,stderr=subprocess.STDOUT)
 out.append({'label':label,'command':cmd,'exitCode':result.returncode})
 save('actual-checks',{'checks':out,'passed':all(x['exitCode']==0 for x in out) and len(out)==3,'build':str(D)})
 print(label,result.returncode,flush=True)
 assert result.returncode==0,(label,(E/(label+'.log')).read_text()[-6000:])
print('ATLAS67_ACTUAL_BUILD_READY',str(D),flush=True)
