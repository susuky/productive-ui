#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime,timezone
import subprocess,os,json,time
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/training-atlas')
W=R/'.artifacts/release-integration-171';E=R/'evidence/v08/release-checks/integration-171'
assert int(subprocess.check_output(['df','-P','/'],text=True).splitlines()[-1].split()[4].rstrip('%'))<80
S=W/'frozen-layout-source';B=W/'dist-frozen-layout';assert not S.exists() and not B.exists()
inputs={}
for rel in subprocess.check_output(['rg','--files','apps/web/src','packages'],cwd=A,text=True).splitlines():
 p=A/rel
 if p.is_file() and p.suffix in {'.ts','.tsx','.js','.jsx','.css','.json','.html'}:inputs[rel]=p.read_bytes()
for rel in ['package.json','tsconfig.json','apps/web/index.html','apps/web/vite.config.ts','scripts/package-third-party-notices.ts','scripts/build-paths.ts','scripts/offline-worker.ts']:inputs[rel]=(A/rel).read_bytes()
changed=[r for r,b in inputs.items() if (A/r).read_bytes()!=b];assert not changed,changed
for rel,raw in inputs.items():
 p=S/rel;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(raw)
(S/'node_modules').symlink_to(A/'node_modules',target_is_directory=True)
(S/'docs').mkdir();(S/'docs/third-party-notices').symlink_to(A/'docs/third-party-notices',target_is_directory=True)
(S/'apps/web/public').symlink_to(A/'apps/web/public',target_is_directory=True)
start=time.monotonic()
with (E/'frozen-layout-typecheck.log').open('w') as log:ts=subprocess.run(['node','node_modules/typescript/bin/tsc','--noEmit'],cwd=S,stdout=log,stderr=subprocess.STDOUT)
(E/'frozen-layout-typecheck.json').write_text(json.dumps({'exitCode':ts.returncode,'durationSeconds':round(time.monotonic()-start,3),'scope':'Frozen frontend, packages and three build scripts','source':str(S)},indent=2)+'\n');assert ts.returncode==0
B.mkdir()
for p in (A/'apps/web/public').iterdir():
 dest=B/p.name
 if p.name=='exercise-media':dest.symlink_to(p,target_is_directory=True)
 elif p.is_dir():
  for f in p.rglob('*'):
   if f.is_file():out=dest/f.relative_to(p);out.parent.mkdir(parents=True,exist_ok=True);os.link(f,out)
 else:os.link(p,dest)
env=os.environ.copy();env.pop('ATLAS_ANDROID_MEDIA_REMOTE',None)
code="import {build} from 'vite';await build({configFile:'apps/web/vite.config.ts',build:{outDir:"+json.dumps(str(B))+",emptyOutDir:false,copyPublicDir:false}})"
start=time.monotonic()
with (E/'frozen-layout-build.log').open('w') as log:result=subprocess.run(['node','--input-type=module','-e',code],cwd=S,env=env,stdout=log,stderr=subprocess.STDOUT)
frozen_changed=[r for r,b in inputs.items() if (S/r).read_bytes()!=b]
actual_changed=[r for r,b in inputs.items() if (A/r).read_bytes()!=b]
report={'at':datetime.now(timezone.utc).isoformat(),'passed':result.returncode==0 and not frozen_changed,'exitCode':result.returncode,'durationSeconds':round(time.monotonic()-start,3),'inputs':len(inputs),'source':str(S),'build':str(B),'sourceChangesDuringBuild':frozen_changed,'concurrentActualChangesPreserved':actual_changed,'shared':['node_modules','public/exercise-media','docs/third-party-notices']}
(E/'frozen-layout-build.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report),flush=True);assert report['passed']
