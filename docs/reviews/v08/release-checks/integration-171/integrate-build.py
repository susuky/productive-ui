#!/usr/bin/env python3
"""Integrate Atlas166/167 frontend patches while preserving concurrent work."""
from pathlib import Path
from datetime import datetime, timezone
import difflib,json,os,shutil,subprocess,time
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/training-atlas')
D=R/'docs/reviews/v08/release-checks/integration-171'
E=R/'evidence/v08/release-checks/integration-171'
W=R/'.artifacts/release-integration-171'
for p in [D,E,W]:p.mkdir(parents=True,exist_ok=True)
def save(name,obj):(E/(name+'.json')).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
assert int(subprocess.check_output(['df','-P','/'],text=True).splitlines()[-1].split()[4].rstrip('%'))<80
manifest=json.loads((R/'docs/reviews/v08/atlas-evolution-166/source-manifest-current.json').read_text())+json.loads((R/'docs/reviews/v08/atlas-evolution-167/source-manifest.json').read_text())
assert len(manifest)==len({r['path'] for r in manifest})==17
assert not (E/'actual-preimages').exists()
merge_paths={'apps/web/src/pages/Training.tsx','apps/web/src/components/WorkoutPlanReference.tsx'}
records=[];patch=[];concurrent=[]
for row in manifest:
    rel=row['path'];target=A/rel;current=target.read_bytes()
    base=Path(row['before']).read_bytes();desired=Path(row['after']).read_bytes()
    merged=desired
    if current!=base:
        assert rel in merge_paths,'New concurrent target: '+rel
        oldlines=base.decode().splitlines(True);newlines=desired.decode().splitlines(True)
        text=current.decode();edits=[]
        for op,i,j,k,l in difflib.SequenceMatcher(None,oldlines,newlines,autojunk=False).get_opcodes():
            if op=='equal':continue
            old=''.join(oldlines[i:j]);new=''.join(newlines[k:l])
            assert old and text.count(old)==1,'Overlapping edit: '+rel
            edits.append({'old':old,'new':new});text=text.replace(old,new,1)
        merged=text.encode()
        concurrent.append({'path':rel,'preservedDifference':''.join(difflib.unified_diff(base.decode().splitlines(True),current.decode().splitlines(True),fromfile='frozen',tofile='actual')),'appliedChanges':edits})
    pre=E/'actual-preimages'/rel;post=E/'actual-source'/rel
    pre.parent.mkdir(parents=True,exist_ok=True);post.parent.mkdir(parents=True,exist_ok=True)
    pre.write_bytes(current);post.write_bytes(merged)
    patch.extend(difflib.unified_diff(current.decode().splitlines(True),merged.decode().splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
    records.append({'path':rel,'before':str(pre),'after':str(post),'frozenBefore':row['before'],'frozenAfter':row['after'],'beforeMatchesFrozen':current==base,'afterMatchesFrozen':merged==desired})
(D/'actual-source.patch').write_text(''.join(patch))
save('preserved-concurrent-changes',concurrent)
for row in records:assert (A/row['path']).read_bytes()==Path(row['before']).read_bytes()
for row in records:shutil.copy2(row['after'],A/row['path'])
save('actual-source-integration',{'at':datetime.now(timezone.utc).isoformat(),'files':records,'sourcePaths':[r['path'] for r in records],'preservedConcurrentPaths':[r['path'] for r in concurrent],'actualGitIndexTouched':False,'backendChanged':False,'databaseChanged':False,'configurationChanged':False})
print('ATLAS171_INTEGRATED',len(records),flush=True)
inputs={}
for rel in subprocess.check_output(['rg','--files','apps/web/src','packages'],cwd=A,text=True).splitlines():
    p=A/rel
    if p.is_file() and p.suffix in {'.ts','.tsx','.js','.jsx','.css','.json','.html','.d.ts'}:inputs[rel]=p.read_bytes()
for rel in ['package.json','tsconfig.json','apps/web/index.html','apps/web/vite.config.ts']:
    if (A/rel).exists():inputs[rel]=(A/rel).read_bytes()
for rel,raw in inputs.items():
    p=W/'current-source'/rel;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(raw)
checks=[]
def run(label,args,logname):
    start=time.monotonic()
    with (E/logname).open('w') as log:r=subprocess.run(args,cwd=A,stdout=log,stderr=subprocess.STDOUT)
    checks.append({'label':label,'exitCode':r.returncode,'durationSeconds':round(time.monotonic()-start,3)})
    save('actual-checks',{'checks':checks,'passed':False})
    print(label,r.returncode,flush=True);assert r.returncode==0,label
run('TypeScript',['node','node_modules/typescript/bin/tsc','--noEmit'],'actual-typecheck.log')
build=W/'dist-integrated-actual';assert not build.exists();build.mkdir()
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
with (E/'actual-build.log').open('w') as log:r=subprocess.run(['node','--input-type=module','-e',code],cwd=A,env=env,stdout=log,stderr=subprocess.STDOUT)
checks.append({'label':'Vite production build','exitCode':r.returncode,'durationSeconds':round(time.monotonic()-start,3)})
changed=[rel for rel,raw in inputs.items() if (A/rel).read_bytes()!=raw]
save('source-during-build',{'comparedInputs':len(inputs),'changedDuringBuild':changed,'snapshot':str(W/'current-source')})
result={'at':datetime.now(timezone.utc).isoformat(),'passed':r.returncode==0 and not changed,'checks':checks,'build':str(build),'sourcePaths':[r['path'] for r in records],'preservedConcurrentPaths':[r['path'] for r in concurrent],'sharedPublicFiles':shared,'sourceInputsStableDuringBuild':len(inputs) if not changed else False,'actualGitIndexTouched':False,'backendChanged':False,'databaseChanged':False,'configurationChanged':False}
save('actual-checks',result);print(json.dumps(result,ensure_ascii=False),flush=True)
assert result['passed']
