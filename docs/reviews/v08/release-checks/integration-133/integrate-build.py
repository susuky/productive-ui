#!/usr/bin/env python3
"""Integrate the twelve frozen Kanso126 frontend files without touching actual git or backend."""
from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,os,difflib,shutil,time
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/kanso')
D=R/'docs/reviews/v08/release-checks/integration-133';E=R/'evidence/v08/release-checks/integration-133';W=R/'.artifacts/release-integration-133'
for p in (D,E,W):p.mkdir(parents=True,exist_ok=True)
def save(name,value):(E/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
disk=subprocess.check_output(['df','-P','/'],text=True);assert int(disk.splitlines()[-1].split()[4].rstrip('%'))<80
sourceEvidence=R/'evidence/v08/kanso-evolution-126'
manifest=json.loads((sourceEvidence/'source-manifest.json').read_text())
assert manifest['actualRoot']==str(A) and manifest['buildExit']==0 and len(manifest['files'])==12
proofs=[]
for name in ['offline-output-to-fresh-native-import.json','features-output-to-fresh-native-import.json']:
 proof=json.loads((sourceEvidence/name).read_text());assert proof['noExcludedFields']
 assert all(item['before']==item['after'] for item in proof['counts'].values())
 assert all(item['sameBytes'] for item in proof['logicalAttachmentBytes'])
 binaries=[item for item in proof['allFileBytes'] if item['path'].startswith(('documents/','versions/'))]
 assert len(binaries)==proof['counts']['notes']['before']+proof['counts']['versions']['before']
 assert all(item['equal'] for item in binaries)
 assert all(item['path']=='$.exported_at' or item['path'].startswith('$.sourceOrigins[') or (item['path'].startswith('$.attachments[') and item['path'].endswith('].path')) for item in proof['manifestDifferences'])
 proofs.append(dict(file=str((sourceEvidence/name).relative_to(R)),counts=proof['counts'],binaryFiles=len(binaries),binaryFilesEqual=True,attachmentFilesEqual=True,rawDifferencesRetained=True))
before=E/'actual-preimages';after=E/'actual-source';build=W/'dist-integrated-actual'
assert not before.exists() and not after.exists() and not build.exists()
for item in manifest['files']:
 rel=item['path'];assert rel.startswith('src/') and Path(rel).suffix in ('.tsx','.ts','.mjs','.css')
 if item['change']=='added':assert not (A/rel).exists(),rel
 else:assert (A/rel).read_bytes()==Path(item['preimage']).read_bytes(),'Concurrent source change: '+rel
 assert Path(item['source']).is_file()
records=[];patch=[]
for item in manifest['files']:
 rel=item['path'];original=(A/rel).read_bytes() if item['change']!='added' else b''
 savedBefore=before/rel;savedAfter=after/rel
 savedBefore.parent.mkdir(parents=True,exist_ok=True);savedAfter.parent.mkdir(parents=True,exist_ok=True)
 savedBefore.write_bytes(original);shutil.copy2(item['source'],savedAfter)
 patch.extend(difflib.unified_diff(original.decode().splitlines(True),savedAfter.read_text().splitlines(True),fromfile='a/'+rel if item['change']!='added' else '/dev/null',tofile='b/'+rel))
 records.append(dict(path=rel,change=item['change'],before=str(savedBefore),after=str(savedAfter),frozenBefore=item['preimage'],frozenAfter=item['source'],beforeMatchesFrozenPreimage=True))
(D/'actual-source.patch').write_text(''.join(patch))
for item in records:
 target=A/item['path'];target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(item['after'],target)
save('actual-source-integration',dict(at=datetime.now(timezone.utc).isoformat(),sourcePaths=[item['path'] for item in records],files=records,frozenAt=manifest['frozenAt'],proofs=proofs,actualSourceStaged=False,actualSourceCommitted=False,backendModified=False,configurationModified=False,candidateOnlyConfigNotIntegrated=True))
print('INTEGRATED_KANSO126',len(records),flush=True)
checks=[];started=time.monotonic()
with (E/'actual-typecheck.log').open('w') as log:run=subprocess.run(['node','node_modules/typescript/bin/tsc','-b'],cwd=A,stdout=log,stderr=subprocess.STDOUT)
checks.append(dict(label='TypeScript project build',exitCode=run.returncode,durationSeconds=round(time.monotonic()-started,3)))
save('actual-checks',dict(checks=checks,passed=False));assert run.returncode==0,'actual TypeScript build'
build.mkdir();shared=0
for source in (A/'public').rglob('*'):
 if not source.is_file():continue
 rel=source.relative_to(A/'public')
 if str(rel)=='sw.js':continue
 target=build/rel;target.parent.mkdir(parents=True,exist_ok=True);os.link(source,target);shared+=1
code="import {build} from 'vite';await build({configFile:'vite.config.ts',build:{outDir:"+json.dumps(str(build))+",emptyOutDir:false,copyPublicDir:false}})"
started=time.monotonic()
with (E/'actual-build.log').open('w') as log:run=subprocess.run(['node','--input-type=module','-e',code],cwd=A,stdout=log,stderr=subprocess.STDOUT)
checks.append(dict(label='Vite production build',exitCode=run.returncode,durationSeconds=round(time.monotonic()-started,3)))
result=dict(at=datetime.now(timezone.utc).isoformat(),checks=checks,passed=all(item['exitCode']==0 for item in checks),build=str(build),sharedPublicFiles=shared,sourcePaths=[item['path'] for item in records])
save('actual-checks',result);print(json.dumps(result,ensure_ascii=False),flush=True);assert result['passed']
