#!/usr/bin/env python3
"""Apply the six frozen Atlas 104 frontend edits to their exact current preimages."""
from pathlib import Path
import difflib,json,os,shutil,subprocess,time,datetime
R=Path('/home/nvidia/ping/productive-ui')
A=Path('/home/nvidia/ping/training-atlas')
D=R/'docs/reviews/v08/atlas-evolution-104'
E=R/'evidence/v08/atlas-evolution-104'
W=R/'.artifacts/atlas-evolution-104'
def save(name,obj):(E/(name+'.json')).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
manifest=json.loads((D/'manifest.json').read_text())
results=json.loads((D/'results.json').read_text())
assert results['gates']['sixRequestedFixesVerified']
assert results['gates']['originalIDsOrderRelationshipsAndPayload']
paths=manifest['changedFiles']
assert len(paths)==6
before=W/'root-actual-before'
after=W/'root-source-after'
build=W/'dist-integrated-actual'
assert not before.exists() and not after.exists() and not build.exists()
for rel in paths:
    assert (A/rel).read_bytes()==(D/'preimages'/rel).read_bytes(),f'Concurrent change: {rel}'
    assert (W/'source'/rel).is_file(),rel
files=[]
patch=[]
for rel in paths:
    b=before/rel;c=after/rel
    b.parent.mkdir(parents=True,exist_ok=True);c.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(A/rel,b);shutil.copy2(W/'source'/rel,c)
    patch.extend(difflib.unified_diff(b.read_text().splitlines(True),c.read_text().splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
    files.append({'path':rel,'before':str(b),'after':str(c),'beforeMatchesFrozenPreimage':True})
(D/'root-actual-source.patch').write_text(''.join(patch))
for item in files:shutil.copy2(item['after'],A/item['path'])
save('actual-source-integration',{'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'files':files,'scope':'six frontend source files','actualGitIndexTouched':False,'backendChanged':False,'databaseChanged':False})
checks=[]
started=time.monotonic()
with (E/'actual-typecheck.log').open('w') as log:
    result=subprocess.run(['node','node_modules/typescript/bin/tsc','--noEmit'],cwd=A,stdout=log,stderr=subprocess.STDOUT)
checks.append({'label':'typecheck','exitCode':result.returncode,'durationSeconds':round(time.monotonic()-started,3)})
build.mkdir()
public=A/'apps/web/public';shared=0;copied=0
for source in public.iterdir():
    target=build/source.name
    if source.name=='exercise-media':
        target.symlink_to(source,target_is_directory=True)
        shared+=1
    elif source.is_dir():
        shutil.copytree(source,target,copy_function=shutil.copy2);copied+=sum(x.is_file() for x in target.rglob('*'))
    else:
        shutil.copy2(source,target);copied+=1
code="import {build} from 'vite';await build({configFile:'apps/web/vite.config.ts',build:{outDir:"+json.dumps(str(build))+",emptyOutDir:false,copyPublicDir:false}})"
env=os.environ.copy();env.pop('ATLAS_ANDROID_MEDIA_REMOTE',None)
started=time.monotonic()
with (E/'actual-build.log').open('w') as log:
    result=subprocess.run(['node','--input-type=module','-e',code],cwd=A,env=env,stdout=log,stderr=subprocess.STDOUT)
checks.append({'label':'build','exitCode':result.returncode,'durationSeconds':round(time.monotonic()-started,3)})
record={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'checks':checks,'passed':all(x['exitCode']==0 for x in checks),'build':str(build),'sharedMediaDirectories':shared,'copiedPublicFiles':copied}
save('actual-checks',record)
print(json.dumps(record,ensure_ascii=False),flush=True)
assert record['passed'],checks
