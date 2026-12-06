#!/usr/bin/env python3
from pathlib import Path
import json,os,shutil,subprocess,time,datetime
R=Path('/home/nvidia/ping/productive-ui')
W=R/'.artifacts/atlas-evolution-112';S=W/'source';E=R/'evidence/v08/atlas-evolution-112';B=W/'dist-frozen'
usage=int(subprocess.check_output(['df','--output=pcent','/'],text=True).splitlines()[1].strip().rstrip('%'));assert usage<80
checks=[]
started=time.monotonic()
with (E/'candidate-typecheck.log').open('w') as log:r=subprocess.run(['node','node_modules/typescript/bin/tsc','--noEmit'],cwd=S,stdout=log,stderr=subprocess.STDOUT)
checks.append({'name':'typecheck','exitCode':r.returncode,'seconds':round(time.monotonic()-started,3)})
assert r.returncode==0,(E/'candidate-typecheck.log').read_text()[-8000:]
assert not B.exists()
B.mkdir()
for source in (S/'apps/web/public').iterdir():
    target=B/source.name
    if source.name=='exercise-media':target.symlink_to(source.resolve(),target_is_directory=True)
    elif source.is_dir():shutil.copytree(source,target)
    else:shutil.copy2(source,target)
code="import {build} from 'vite';await build({configFile:'apps/web/vite.config.ts',build:{outDir:"+json.dumps(str(B))+",emptyOutDir:false,copyPublicDir:false}})"
env=os.environ.copy();env.pop('ATLAS_ANDROID_MEDIA_REMOTE',None)
started=time.monotonic()
with (E/'candidate-build.log').open('w') as log:r=subprocess.run(['node','--input-type=module','-e',code],cwd=S,env=env,stdout=log,stderr=subprocess.STDOUT)
checks.append({'name':'build','exitCode':r.returncode,'seconds':round(time.monotonic()-started,3)})
record={'time':datetime.datetime.now(datetime.timezone.utc).isoformat(),'rootUsagePercent':usage,'checks':checks,'passed':all(x['exitCode']==0 for x in checks),'dist':str(B),'sharedMedia':True}
(E/'candidate-checks.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(record,ensure_ascii=False),flush=True)
assert record['passed'],(E/'candidate-build.log').read_text()[-8000:]
