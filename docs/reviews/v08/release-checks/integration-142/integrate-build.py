#!/usr/bin/env python3
"""Integrate frozen Atlas139 frontend backup support and build the actual source."""
from pathlib import Path
from datetime import datetime, timezone
import difflib, json, os, shutil, subprocess, time
R=Path('/home/nvidia/ping/productive-ui'); A=Path('/home/nvidia/ping/training-atlas')
D=R/'docs/reviews/v08/release-checks/integration-142'; E=R/'evidence/v08/release-checks/integration-142'; W=R/'.artifacts/release-integration-142'
S=R/'docs/reviews/v08/atlas-evolution-139'; F=R/'evidence/v08/atlas-evolution-139'
for p in (D,E,W): p.mkdir(parents=True,exist_ok=True)
def save(name,value): (E/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
disk=subprocess.check_output(['df','-P','/'],text=True); assert int(disk.splitlines()[-1].split()[4].rstrip('%'))<80
freeze=json.loads((F/'61-freeze-inventory.json').read_text()); facts=json.loads((F/'58-final-facts.json').read_text())
assert facts['recordCount']==43 and facts['original134RecordsRetained']==34
assert facts['recordIdsRevisionsTimestampsOrderingRelationsAndDataExactlyPreservedAcrossNativeTransfer']
assert facts['nonrecordFramesExactBeforeOfflineComposition'] and facts['nonrecordFrameCount']==4
assert facts['rawDifferenceCounts']['offlineToFreshTransfer']==56
assert len(facts['media'])==3 and all(x['allBytesEqual'] for x in facts['media'])
assert len(facts['localEditCost'])==3 and all(x['backupRequests']==0 and x['downloadBytes']==0 for x in facts['localEditCost'])
assert len(facts['text200Matrix'])==4
for row in facts['text200Matrix']:
 assert all(v==0 for v in row['fontMismatchCounts']+row['finiteLineMismatchCounts'])
assert facts['coldLifecycle']['offlineBeforeFirstNavigation'] and facts['coldLifecycle']['runtimeStillStopped']
assert facts['finalOfflineColdConditions']['offlineSavedNoteMatchesNative']
allowed={'apps/web/src/App.tsx','apps/web/src/lib/api.ts','apps/web/src/lib/offline-backup.ts','apps/web/src/components/BackupBundles.tsx','packages/domain/backup-manifest.ts'}
assert set(x['path'] for x in freeze['sourceFiles'])==allowed
before=E/'actual-preimages'; after=E/'actual-source'; build=W/'dist-integrated-actual'
assert not before.exists() and not after.exists() and not build.exists()
for item in freeze['sourceFiles']:
 rel=item['path']; old=S/'source-before'/rel; new=S/'source-after'/rel
 assert new.is_file() and new.stat().st_size==item['postimageBytes']
 if item['preimageBytes'] is None: assert not (A/rel).exists(), 'Concurrent new source: '+rel
 else: assert (A/rel).read_bytes()==old.read_bytes(), 'Concurrent source change: '+rel
 if rel.startswith('packages/'): assert new.read_bytes().startswith(old.read_bytes()), 'Existing native implementation must remain intact'
records=[]; patch=[]
for item in freeze['sourceFiles']:
 rel=item['path']; original=(A/rel).read_bytes() if item['preimageBytes'] is not None else b''
 b=before/rel; a=after/rel
 b.parent.mkdir(parents=True,exist_ok=True); a.parent.mkdir(parents=True,exist_ok=True)
 b.write_bytes(original); shutil.copy2(S/'source-after'/rel,a)
 patch.extend(difflib.unified_diff(original.decode().splitlines(True),a.read_text().splitlines(True),fromfile='a/'+rel if item['preimageBytes'] is not None else '/dev/null',tofile='b/'+rel))
 records.append(dict(path=rel,change='added' if item['preimageBytes'] is None else 'modified',before=str(b),after=str(a),frozenBefore=str(S/'source-before'/rel) if item['preimageBytes'] is not None else None,frozenAfter=str(S/'source-after'/rel),beforeMatchesFrozenPreimage=True))
(D/'actual-source.patch').write_text(''.join(patch))
for row in records:
 target=A/row['path']; target.parent.mkdir(parents=True,exist_ok=True); shutil.copy2(row['after'],target)
save('actual-source-integration',dict(at=datetime.now(timezone.utc).isoformat(),files=records,frozenAt=freeze['frozenAt'],sourceBase=freeze['sourceBase'],actualGitIndexTouched=False,backendSourceChanged=False,databaseChanged=False,sharedDomainChange='Append browser-only native writer exports; existing exports, validation, algorithms and API imports unchanged',nativeEvidence=str(F/'58-final-facts.json'),sourceProofs=str(F/'61-freeze-inventory.json')))
print('ATLAS139_INTEGRATED',len(records),flush=True)
checks=[]; started=time.monotonic()
with (E/'actual-typecheck.log').open('w') as log: run=subprocess.run(['node','node_modules/typescript/bin/tsc','--noEmit'],cwd=A,stdout=log,stderr=subprocess.STDOUT)
checks.append(dict(label='typecheck',exitCode=run.returncode,durationSeconds=round(time.monotonic()-started,3)))
save('actual-checks',dict(checks=checks,passed=False)); assert run.returncode==0, 'actual typecheck'
build.mkdir(); shared=0; copied=0
for source in (A/'apps/web/public').iterdir():
 target=build/source.name
 if source.name=='exercise-media': target.symlink_to(source,target_is_directory=True); shared+=1
 elif source.is_dir(): shutil.copytree(source,target,copy_function=shutil.copy2); copied+=sum(x.is_file() for x in target.rglob('*'))
 else: shutil.copy2(source,target); copied+=1
code="import {build} from 'vite';await build({configFile:'apps/web/vite.config.ts',build:{outDir:"+json.dumps(str(build))+",emptyOutDir:false,copyPublicDir:false}})"
env=os.environ.copy(); env.pop('ATLAS_ANDROID_MEDIA_REMOTE',None); started=time.monotonic()
with (E/'actual-build.log').open('w') as log: run=subprocess.run(['node','--input-type=module','-e',code],cwd=A,env=env,stdout=log,stderr=subprocess.STDOUT)
checks.append(dict(label='build',exitCode=run.returncode,durationSeconds=round(time.monotonic()-started,3)))
result=dict(at=datetime.now(timezone.utc).isoformat(),checks=checks,passed=all(x['exitCode']==0 for x in checks),build=str(build),sharedMediaDirectories=shared,copiedPublicFiles=copied,exactCandidateSource=str(S/'source-after'),nativeRecordCount=43,rawTransferDifferences=56,allThreeMediaExact=True,ordinaryLocalEditBackupJobs=[0,0,0])
save('actual-checks',result); print(json.dumps(result,ensure_ascii=False),flush=True); assert result['passed']
