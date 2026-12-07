#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime,timezone
import subprocess,os,json,shutil,time
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/training-atlas')
W=R/'.artifacts/release-integration-171';E=R/'evidence/v08/release-checks/integration-171'
assert int(subprocess.check_output(['df','-P','/'],text=True).splitlines()[-1].split()[4].rstrip('%'))<80
inputs={}
for rel in subprocess.check_output(['rg','--files','apps/web/src','packages'],cwd=A,text=True).splitlines():
 p=A/rel
 if p.is_file() and p.suffix in {'.ts','.tsx','.js','.jsx','.css','.json','.html','.d.ts'}:inputs[rel]=p.read_bytes()
for rel in ['package.json','tsconfig.json','apps/web/index.html','apps/web/vite.config.ts']:
 if (A/rel).exists():inputs[rel]=(A/rel).read_bytes()
snapshot=W/'final-layout-verified-source';assert not snapshot.exists()
for rel,raw in inputs.items():
 p=snapshot/rel;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(raw)
ts_start=time.monotonic()
with (E/'final-layout-verified-typecheck.log').open('w') as log:ts=subprocess.run(['node','node_modules/typescript/bin/tsc','--noEmit'],cwd=A,stdout=log,stderr=subprocess.STDOUT)
(E/'final-layout-verified-typecheck.json').write_text(json.dumps({'exitCode':ts.returncode,'durationSeconds':round(time.monotonic()-ts_start,3)},indent=2)+'\n')
assert ts.returncode==0,'TypeScript'
build=W/'dist-final-layout';assert not build.exists();build.mkdir()
shared=0
for source in (A/'apps/web/public').iterdir():
 target=build/source.name
 if source.name=='exercise-media':target.symlink_to(source,target_is_directory=True)
 elif source.is_dir():
  for p in source.rglob('*'):
   if not p.is_file():continue
   dest=target/p.relative_to(source);dest.parent.mkdir(parents=True,exist_ok=True);os.link(p,dest);shared+=1
 else:os.link(source,target);shared+=1
env=os.environ.copy();env.pop('ATLAS_ANDROID_MEDIA_REMOTE',None)
start=time.monotonic()
code="import {build} from 'vite';await build({configFile:'apps/web/vite.config.ts',build:{outDir:"+json.dumps(str(build))+",emptyOutDir:false,copyPublicDir:false}})"
with (E/'final-layout-verified-build.log').open('w') as log:r=subprocess.run(['node','--input-type=module','-e',code],cwd=A,env=env,stdout=log,stderr=subprocess.STDOUT)
changed=[rel for rel,raw in inputs.items() if (A/rel).read_bytes()!=raw]
result={'at':datetime.now(timezone.utc).isoformat(),'passed':r.returncode==0 and not changed,'exitCode':r.returncode,'durationSeconds':round(time.monotonic()-start,3),'build':str(build),'snapshot':str(snapshot),'sharedPublicFiles':shared,'inputs':len(inputs),'changedDuringBuild':changed}
(E/'final-layout-verified-build.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result),flush=True)
assert result['passed']
