#!/usr/bin/env python3
"""Apply the four frozen Atlas 120 frontend edits to their exact current preimages."""
from pathlib import Path
import difflib,json,os,shutil,subprocess,time,datetime
R=Path('/home/nvidia/ping/productive-ui')
A=Path('/home/nvidia/ping/training-atlas')
D=R/'docs/reviews/v08/atlas-evolution-120'
E=R/'evidence/v08/atlas-evolution-120'
W=R/'.artifacts/atlas-evolution-120'
def save(name,obj):(E/(name+'.json')).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
manifest=json.loads((D/'source-manifest.json').read_text())
assert manifest['phase']=='Final freeze after bounded selector-scope follow-up'
assert json.loads((E/'followup-candidate-checks.json').read_text())['passed']
for name in ['native-original-to-main.json','native-original-to-fresh.json']:
    proof=json.loads((E/name).read_text())
    assert proof['all_records_except_owner_userId_equal'] and proof['IDs_in_stream_order_equal'] and not proof['timestamp_differences']
    assert proof['original_record_count']==proof['reexport_record_count']==20 and proof['timestamp_field_count']==60
assert all(x['note_exact'] and x['values_exact'] and x['all_controls_enabled'] for x in json.loads((E/'whole-restart-offline-full-content.json').read_text()))
assert json.loads((E/'followup-native-keyboard-save-reload.json').read_text())['same_values_after_save_reload']
paths=[item['path'] for item in manifest['files']]
assert len(paths)==4
before=W/'root-actual-before'
after=W/'root-source-after'
build=W/'dist-integrated-actual'
assert not before.exists() and not after.exists() and not build.exists()
for rel in paths:
    assert (A/rel).read_bytes()==(E/'preimages'/rel).read_bytes(),f'Concurrent change: {rel}'
    assert (E/'source'/rel).is_file(),rel
files=[]
patch=[]
for rel in paths:
    b=before/rel;c=after/rel
    b.parent.mkdir(parents=True,exist_ok=True);c.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(A/rel,b);shutil.copy2(E/'source'/rel,c)
    patch.extend(difflib.unified_diff(b.read_text().splitlines(True),c.read_text().splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
    files.append({'path':rel,'before':str(b),'after':str(c),'beforeMatchesFrozenPreimage':True})
(D/'root-actual-source.patch').write_text(''.join(patch))
for item in files:shutil.copy2(item['after'],A/item['path'])
save('actual-source-integration',{'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'files':files,'scope':'four frontend source files','actualGitIndexTouched':False,'backendChanged':False,'databaseChanged':False})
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
