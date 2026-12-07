from pathlib import Path
from datetime import datetime,timezone
import json,os,subprocess,shutil,difflib,time
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/training-atlas')
D=R/'docs/reviews/v08/atlas-evolution-166';E=R/'evidence/v08/atlas-evolution-166';W=R/'.artifacts/atlas-evolution-166'
snap=W/'current-source';manifest=[]
build=W/'dist-current-before';assert not build.exists();build.mkdir()
for p in (A/'apps/web/public').iterdir():
 dst=build/p.name
 if p.name=='exercise-media':dst.symlink_to(p,target_is_directory=True)
 elif p.is_dir():
  for f in p.rglob('*'):
   if f.is_file():
    out=dst/f.relative_to(p);out.parent.mkdir(parents=True,exist_ok=True);os.link(f,out)
 else:os.link(p,dst)
overrides={str(A/p.relative_to(snap)):str(p) for p in snap.rglob('*') if p.is_file() and p.suffix in {'.ts','.tsx','.js','.jsx','.mts','.cts','.css','.json'}}

mapping=W/'before-source-inputs.json';mapping.write_text(json.dumps(overrides))
code="import {build} from 'vite';import {readFileSync} from 'node:fs';const overrides=JSON.parse(readFileSync("+json.dumps(str(mapping))+",'utf8'));await build({configFile:'apps/web/vite.config.ts',plugins:[{name:'atlas-current-recording166',enforce:'pre',load(id){if(overrides[id])return readFileSync(overrides[id],'utf8')}}],build:{outDir:"+json.dumps(str(build))+",emptyOutDir:false,copyPublicDir:false}});"
script=W/'build-current-before.mjs';script.write_text(code)
# Run through the actual Vite package while keeping every source input explicit.
env=os.environ.copy();env.pop('ATLAS_ANDROID_MEDIA_REMOTE',None);start=time.monotonic()
with (E/'current-before-build.log').open('w') as log:
 p=subprocess.run(['node','--input-type=module','-e',code],cwd=A,env=env,stdout=log,stderr=subprocess.STDOUT)
assert p.returncode==0,(E/'current-before-build.log').read_text()[-3000:]
result={'at':datetime.now(timezone.utc).isoformat(),'exitCode':p.returncode,'seconds':round(time.monotonic()-start,3),'build':str(build),'sourceSnapshot':str(snap),'frozenInputFiles':len(overrides),'sourceBytes':sum(p.stat().st_size for p in snap.rglob('*') if p.is_file()),'actualSourceEdited':False,'sourcePaths':[r['path'] for r in manifest],'preservedConcurrentChanges':['sticky plan access','pending plan access','previous-set values','advanced set fields','reference-only plan creation']}
(E/'current-before-build.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result),flush=True)
