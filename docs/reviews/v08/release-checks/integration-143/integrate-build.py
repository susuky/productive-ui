#!/usr/bin/env python3
"""Integrate the five frozen Kanso140 files into current actual source."""
from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,os,difflib,shutil,time
R=Path('/home/nvidia/ping/productive-ui'); A=Path('/home/nvidia/ping/kanso')
D=R/'docs/reviews/v08/release-checks/integration-143'; E=R/'evidence/v08/release-checks/integration-143'; W=R/'.artifacts/release-integration-143'
F=R/'evidence/v08/kanso-evolution-140'; S=R/'.artifacts/kanso-evolution-140'
for p in (D,E,W): p.mkdir(parents=True,exist_ok=True)
def save(name,value): (E/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
disk=subprocess.check_output(['df','-P','/'],text=True); assert int(disk.splitlines()[-1].split()[4].rstrip('%'))<80
manifest=json.loads((S/'manifest.json').read_text())
assert manifest['actualSourceRoot']==str(A) and manifest['buildExit']==0
allowed={'public/sw.js','src/App.tsx','src/components/NoteSurface.tsx','src/components/NoteTabs.tsx','src/writing-desk.css'}
assert set(x['path'] for x in manifest['files'])==allowed
native=json.loads((F/'fresh-native-roundtrip-comparison.json').read_text())
assert len(native['all_note_field_comparisons'])==10 and all(not x['all_raw_field_differences'] for x in native['all_note_field_comparisons'])
documents=[x for x in native['all_archive_entry_byte_comparisons'] if x['path'].startswith('documents/')]
versions=[x for x in native['all_archive_entry_byte_comparisons'] if x['path'].startswith('versions/')]
assert len(documents)==10 and len(versions)==17 and all(x['byte_equal'] for x in documents+versions)
assert len(native['native_attachment_path_mapping'])==2
assert all(x['mapped_bytes_equal'] and x['a_equals_original_fixture_bytes'] and x['b_equals_original_fixture_bytes'] for x in native['native_attachment_path_mapping'])
assert len(native['raw_manifest_differences'])==4
assert {x['path'] for x in native['raw_manifest_differences']}=={'$.attachments[0].path','$.attachments[1].path','$.exported_at','$.sourceOrigins[0]'}
fresh=json.loads((F/'fresh-native-import-proof.json').read_text())
assert fresh['oldOfflineBrowserClosed'] and fresh['emptyRuntimeAndProfileBeforeStart'] and fresh['allTenFullNotes']==10
assert len(fresh['freshParentIds'])==4
before=E/'actual-preimages'; after=E/'actual-source'; build=W/'dist-integrated-actual'
assert not before.exists() and not after.exists() and not build.exists()
for row in manifest['files']:
 assert (A/row['path']).read_bytes()==Path(row['preimage']).read_bytes(),'Concurrent target source change: '+row['path']
 assert Path(row['postimage']).stat().st_size==row['postimageBytes']
concurrent=[]
for row in manifest['concurrentSourceProvenance']:
 rel=row['path']; observed=Path(row['observedActualSource'])
 assert (A/rel).read_bytes()==observed.read_bytes(),'Further concurrent change needs review: '+rel
 saved=E/'concurrent-source'/rel; saved.parent.mkdir(parents=True,exist_ok=True); shutil.copy2(A/rel,saved)
 concurrent.append(dict(path=rel,preservedActualSource=str(saved),candidateBuildSource=row['buildTimeSource'],observedDiff=row['fullDiff'],preserved=True))
records=[]; patch=[]
for row in manifest['files']:
 rel=row['path']; b=before/rel; a=after/rel
 b.parent.mkdir(parents=True,exist_ok=True); a.parent.mkdir(parents=True,exist_ok=True)
 shutil.copy2(A/rel,b); shutil.copy2(row['postimage'],a)
 patch.extend(difflib.unified_diff(b.read_text().splitlines(True),a.read_text().splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
 records.append(dict(path=rel,before=str(b),after=str(a),frozenBefore=row['preimage'],frozenAfter=row['postimage'],beforeMatchesFrozenPreimage=True))
(D/'actual-source.patch').write_text(''.join(patch))
for row in records: shutil.copy2(row['after'],A/row['path'])
save('actual-source-integration',dict(at=datetime.now(timezone.utc).isoformat(),sourcePaths=[x['path'] for x in records],files=records,frozenAt=manifest['freezeAt'],concurrentSources=concurrent,nativeEvidence=str(F/'fresh-native-roundtrip-comparison.json'),nativeCounts={'documents':10,'versions':17,'media':2},rawManifestDifferences=4,actualSourceStaged=False,actualSourceCommitted=False,backendModified=False,configurationModified=False))
print('KANSO140_INTEGRATED',len(records),flush=True)
checks=[]; started=time.monotonic()
with (E/'actual-typecheck.log').open('w') as log: run=subprocess.run(['node','node_modules/typescript/bin/tsc','--noEmit'],cwd=A,stdout=log,stderr=subprocess.STDOUT)
checks.append(dict(label='TypeScript',exitCode=run.returncode,durationSeconds=round(time.monotonic()-started,3)))
save('actual-checks',dict(checks=checks,passed=False)); assert run.returncode==0
build.mkdir(); shared=0
for source in (A/'public').rglob('*'):
 if not source.is_file(): continue
 rel=source.relative_to(A/'public')
 if str(rel)=='sw.js': continue
 target=build/rel; target.parent.mkdir(parents=True,exist_ok=True); os.link(source,target); shared+=1
code="import {build} from 'vite';await build({configFile:'vite.config.ts',build:{outDir:"+json.dumps(str(build))+",emptyOutDir:false,copyPublicDir:false}})"
started=time.monotonic()
with (E/'actual-build.log').open('w') as log: run=subprocess.run(['node','--input-type=module','-e',code],cwd=A,stdout=log,stderr=subprocess.STDOUT)
checks.append(dict(label='Vite production build',exitCode=run.returncode,durationSeconds=round(time.monotonic()-started,3)))
for row in concurrent: assert (A/row['path']).read_bytes()==Path(row['preservedActualSource']).read_bytes(), 'Concurrent source changed during build: '+row['path']
result=dict(at=datetime.now(timezone.utc).isoformat(),checks=checks,passed=all(x['exitCode']==0 for x in checks),build=str(build),sharedPublicFiles=shared,sourcePaths=[x['path'] for x in records],preservedConcurrentPaths=[x['path'] for x in concurrent],candidateProofScope='Frozen Kanso140, before the two concurrent actual changes',actualFollowupScope='390x480 normal/true2x navigation, header and menu')
save('actual-checks',result); print(json.dumps(result,ensure_ascii=False),flush=True); assert result['passed']
