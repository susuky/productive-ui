#!/usr/bin/env python3
from pathlib import Path
import datetime,json,os,shutil,subprocess
R=Path('/home/nvidia/ping/productive-ui'); A=Path('/home/nvidia/ping/training-atlas')
E=R/'evidence/v08/release-checks/integration-80/atlas78';E.mkdir(parents=True,exist_ok=True)
D=R/'.artifacts/atlas-evolution-78/dist-integrated-actual'
M=json.loads((R/'docs/reviews/v08/atlas-evolution-78/source-change-manifest.json').read_text())
def save(n,v):(E/(n+'.json')).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
percent=int(subprocess.check_output(['df','-P','/'],text=True).splitlines()[-1].split()[4].rstrip('%'))
assert percent<80,percent
assert not D.exists(),'An integrated review build already exists; observe its prior process.'
rows=M['changedFiles']
mismatch=[r['path'] for r in rows if (A/r['path']).read_bytes()!=(R/r['before']).read_bytes()]
save('actual-preimages',{'sourcePaths':[r['path'] for r in rows],'mismatch':mismatch})
assert not mismatch,mismatch
for r in rows:shutil.copy2(R/r['after'],A/r['path'])
save('actual-source-integration',{'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'sourcePaths':[r['path'] for r in rows],'preimagesMatch':True,'changedOnlyListedPaths':True,'actualSourceStaged':False,'actualSourceCommitted':False})
out=[]
commands=[('typecheck',['npm','run','typecheck']),('affected-tests',['node','--experimental-transform-types','--test','tests/meal-totals.test.ts','tests/training-save-planned.test.ts','tests/training-logging.test.ts','tests/training-batch-entry.test.ts','tests/overview-reading.test.ts'])]
for label,cmd in commands:
 with (E/(label+'.log')).open('w') as f:result=subprocess.run(cmd,cwd=A,stdout=f,stderr=subprocess.STDOUT)
 out.append({'label':label,'command':cmd,'exitCode':result.returncode});save('actual-checks',{'checks':out,'passed':False,'build':str(D)})
 print(label,result.returncode,flush=True)
 assert result.returncode==0,(label,(E/(label+'.log')).read_text()[-8000:])
D.mkdir()
public=A/'apps/web/public';linked=0
for source in public.rglob('*'):
 if not source.is_file():continue
 target=D/source.relative_to(public);target.parent.mkdir(parents=True,exist_ok=True);os.link(source,target);linked+=1
code="import {build} from 'vite';await build({configFile:'apps/web/vite.config.ts',build:{outDir:"+json.dumps(str(D))+",emptyOutDir:false,copyPublicDir:false}})"
cmd=['node','--input-type=module','-e',code]
with (E/'build.log').open('w') as f:result=subprocess.run(cmd,cwd=A,stdout=f,stderr=subprocess.STDOUT)
out.append({'label':'build','command':cmd,'exitCode':result.returncode})
save('actual-checks',{'checks':out,'passed':all(x['exitCode']==0 for x in out),'build':str(D),'publicAssetsSharedByHardlink':linked})
assert result.returncode==0,(E/'build.log').read_text()[-8000:]
print('ATLAS78_ACTUAL_BUILD_READY',str(D),flush=True)
