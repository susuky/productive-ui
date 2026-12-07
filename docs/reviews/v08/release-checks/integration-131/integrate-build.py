#!/usr/bin/env python3
"""Integrate the eleven effective Atlas127 frontend files into exact actual preimages."""
from pathlib import Path
from datetime import datetime,timezone
import difflib,json,os,shutil,subprocess,time
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/training-atlas')
D=R/'docs/reviews/v08/release-checks/integration-131';E=R/'evidence/v08/release-checks/integration-131';W=R/'.artifacts/release-integration-131'
for p in (D,E,W):p.mkdir(parents=True,exist_ok=True)
def save(name,value):(E/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
usage=subprocess.check_output(['df','-P','/'],text=True);assert int(usage.splitlines()[-1].split()[4].rstrip('%'))<80
manifest=json.loads((R/'docs/reviews/v08/atlas-evolution-127/effective-manifest.json').read_text())
assert manifest['actualRoot']==str(A) and manifest['buildResult']['passed']
proof=json.loads(Path(manifest['finalFollowupEvidence']).read_text())
assert proof['pending']['allTextFits'] and proof['pending']['noControlOverlap'] and proof['pending']['reuseHidden']
assert proof['savedReloadedValue']=='18.25' and proof['restoredReloadedValue']=='17.5'
assert proof['savedFullValueFits'] and proof['sameOriginalRecord'] and proof['reuseReturnedAfterBothSaves']
native=json.loads(Path(manifest['finalNativeComparison']).read_text())
assert native['originalRecordCount']==native['resultRecordCount']==30
assert native['idSetEqual'] and native['streamOrderEqual'] and native['everyTimestampStringRelationshipAndArrayComparedBeforeExclusions']
assert len(native['originalRecordDifferencesBeyondOwner'])==2
assert all(item['path'].endswith(('.revision','.updatedAt')) for item in native['originalRecordDifferencesBeyondOwner'])
rows=manifest['files'];assert len(rows)==11
before=E/'actual-preimages';after=E/'actual-source';build=W/'dist-integrated-actual'
assert not before.exists() and not after.exists() and not build.exists()
for item in rows:
 rel=item['path'];assert rel.startswith('apps/web/src/') and Path(rel).suffix in ('.tsx','.css')
 assert (A/rel).read_bytes()==Path(item['beforeSnapshot']).read_bytes(),'Concurrent source change: '+rel
 assert Path(item['finalSnapshot']).is_file()
files=[];patch=[]
for item in rows:
 rel=item['path'];b=before/rel;c=after/rel
 b.parent.mkdir(parents=True,exist_ok=True);c.parent.mkdir(parents=True,exist_ok=True)
 shutil.copy2(A/rel,b);shutil.copy2(item['finalSnapshot'],c)
 patch.extend(difflib.unified_diff(b.read_text().splitlines(True),c.read_text().splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
 files.append(dict(path=rel,before=str(b),after=str(c),frozenBefore=item['beforeSnapshot'],frozenAfter=item['finalSnapshot'],beforeMatchesFrozenPreimage=True))
(D/'actual-source.patch').write_text(''.join(patch))
for item in files:shutil.copy2(item['after'],A/item['path'])
save('actual-source-integration',dict(at=datetime.now(timezone.utc).isoformat(),files=files,scope='eleven Atlas frontend source files',effectiveFrozenAt=manifest['frozenAt'],actualGitIndexTouched=False,backendChanged=False,databaseChanged=False))
checks=[];started=time.monotonic()
with (E/'actual-typecheck.log').open('w') as log:run=subprocess.run(['node','node_modules/typescript/bin/tsc','--noEmit'],cwd=A,stdout=log,stderr=subprocess.STDOUT)
checks.append(dict(label='typecheck',exitCode=run.returncode,durationSeconds=round(time.monotonic()-started,3)))
build.mkdir();shared=0;copied=0
for source in (A/'apps/web/public').iterdir():
 target=build/source.name
 if source.name=='exercise-media':target.symlink_to(source,target_is_directory=True);shared+=1
 elif source.is_dir():shutil.copytree(source,target,copy_function=shutil.copy2);copied+=sum(x.is_file() for x in target.rglob('*'))
 else:shutil.copy2(source,target);copied+=1
code="import {build} from 'vite';await build({configFile:'apps/web/vite.config.ts',build:{outDir:"+json.dumps(str(build))+",emptyOutDir:false,copyPublicDir:false}})"
env=os.environ.copy();env.pop('ATLAS_ANDROID_MEDIA_REMOTE',None);started=time.monotonic()
with (E/'actual-build.log').open('w') as log:run=subprocess.run(['node','--input-type=module','-e',code],cwd=A,env=env,stdout=log,stderr=subprocess.STDOUT)
checks.append(dict(label='build',exitCode=run.returncode,durationSeconds=round(time.monotonic()-started,3)))
record=dict(at=datetime.now(timezone.utc).isoformat(),checks=checks,passed=all(x['exitCode']==0 for x in checks),build=str(build),sharedMediaDirectories=shared,copiedPublicFiles=copied,fullColdOfflineEvidenceScope=manifest['fullColdOfflineEvidenceScope'],finalFollowupEvidence=manifest['finalFollowupEvidence'])
save('actual-checks',record);print(json.dumps(record,ensure_ascii=False),flush=True);assert record['passed'],checks
