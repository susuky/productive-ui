from pathlib import Path
from datetime import datetime,timezone
import json,os,subprocess,shutil,difflib,time
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/training-atlas')
D=R/'docs/reviews/v08/atlas-evolution-166';E=R/'evidence/v08/atlas-evolution-166';W=R/'.artifacts/atlas-evolution-166'
rels=[r['path'] for r in json.loads((D/'source-manifest.json').read_text())]
before={r:(D/'source-before'/r).read_text() for r in rels}
build=W/'dist-final';assert not build.exists();build.mkdir()
for p in (A/'apps/web/public').iterdir():
 dst=build/p.name
 if p.name=='exercise-media':dst.symlink_to(p,target_is_directory=True)
 elif p.is_dir():
  for f in p.rglob('*'):
   if f.is_file():
    out=dst/f.relative_to(p);out.parent.mkdir(parents=True,exist_ok=True);os.link(f,out)
 else:os.link(p,dst)
# The two source files are read from this overlay; the actual checkout stays unchanged.
overrides={str(A/r):str(D/'source-after'/r) for r in rels}
code="import {build} from 'vite';import {readFileSync} from 'node:fs';const overrides="+json.dumps(overrides)+";await build({configFile:'apps/web/vite.config.ts',plugins:[{name:'atlas-recording-date166',enforce:'pre',load(id){if(overrides[id])return readFileSync(overrides[id],'utf8')}}],build:{outDir:"+json.dumps(str(build))+",emptyOutDir:false,copyPublicDir:false}});"
env=os.environ.copy();env.pop('ATLAS_ANDROID_MEDIA_REMOTE',None);start=time.monotonic()
with (E/'final-build.log').open('w') as log:p=subprocess.run(['node','--input-type=module','-e',code],cwd=A,env=env,stdout=log,stderr=subprocess.STDOUT)
assert p.returncode==0,(E/'final-build.log').read_text()[-3000:]
assert all((A/r).read_text()==before[r] for r in rels)
result={'at':datetime.now(timezone.utc).isoformat(),'exitCode':p.returncode,'seconds':round(time.monotonic()-start,3),'build':str(build),'actualSourceUnchanged':True,'frozen161BuildUnchanged':True,'changedFiles':rels}
(E/'final-build.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result),flush=True)
