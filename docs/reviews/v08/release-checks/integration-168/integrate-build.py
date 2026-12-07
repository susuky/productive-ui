#!/usr/bin/env python3
"""Integrate the reviewed five-file Kanso change into the current frontend."""
from pathlib import Path
from datetime import datetime, timezone
import difflib,json,os,shutil,subprocess,time
R=Path('/home/nvidia/ping/productive-ui')
A=Path('/home/nvidia/ping/kanso')
D=R/'docs/reviews/v08/release-checks/integration-168'
E=R/'evidence/v08/release-checks/integration-168'
W=R/'.artifacts/release-integration-168'
F=R/'docs/reviews/v08/kanso-evolution-165'
for p in [D,E,W]:p.mkdir(parents=True,exist_ok=True)
def save(name,value):(E/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
disk=subprocess.check_output(['df','-P','/'],text=True)
assert int(disk.splitlines()[-1].split()[4].rstrip('%'))<80
manifest=json.loads((F/'source-manifest.json').read_text())
allowed={'src/App.tsx','src/lib/captureDraft.ts','src/lib/offlineWorkspace.ts','src/styles.css','src/components/NotebookSelect.tsx'}
rows=[x for x in manifest['changed_files'] if x['category']=='product-fix']
assert {x['path'] for x in rows}==allowed
assert not (E/'actual-preimages').exists()
integration=[];patch=[]
for row in rows:
    rel=row['path'];target=A/rel
    pre=(R/row['preimage']).read_bytes();post=(R/row['postimage']).read_bytes()
    current=target.read_bytes()
    assert current==pre,'Concurrent change in integration target: '+rel
    before=E/'actual-preimages'/rel;after=E/'actual-source'/rel
    before.parent.mkdir(parents=True,exist_ok=True);after.parent.mkdir(parents=True,exist_ok=True)
    before.write_bytes(current);after.write_bytes(post)
    patch.extend(difflib.unified_diff(current.decode().splitlines(True),post.decode().splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
    integration.append({'path':rel,'before':str(before),'after':str(after),'frozenBefore':row['preimage'],'frozenAfter':row['postimage'],'beforeMatchesFrozen':True,'afterMatchesFrozen':True})
course=A/'src/components/CourseExportDialog.tsx'
course_candidate=R/'evidence/v08/kanso-evolution-165/source-postimages/src/components/CourseExportDialog.tsx'
assert course.read_bytes()==course_candidate.read_bytes()
concurrent=['src/components/AgentPanel.tsx','src/components/MarkdownEditor.tsx','src/components/NoteExportMenu.tsx','src/lib/agentMarkdown.ts']
concurrent_bytes={}
for rel in concurrent:
    current=(A/rel).read_bytes();concurrent_bytes[rel]=current
    dest=E/'preserved-concurrent-source'/rel;dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(current)
(D/'actual-source.patch').write_text(''.join(patch))
for row in integration:assert (A/row['path']).read_bytes()==Path(row['before']).read_bytes()
for row in integration:shutil.copy2(row['after'],A/row['path'])
save('actual-source-integration',{'at':datetime.now(timezone.utc).isoformat(),'sourcePaths':sorted(allowed),'files':integration,'preservedConcurrentPaths':concurrent,'courseExportCorrection':'already present; untouched','actualSourceStaged':False,'actualSourceCommitted':False,'backendModified':False,'configurationModified':False})
print('KANSO165_FIVE_FILES_INTEGRATED',flush=True)
inputs={}
for item in manifest['source_files_and_dependency_links']:
    rel=item['path'];p=A/rel
    if 'symlink' not in item and p.is_file():inputs[rel]=p.read_bytes()
checks=[]
def run(label,argv,logname):
    started=time.monotonic()
    with (E/logname).open('w') as log:r=subprocess.run(argv,cwd=A,stdout=log,stderr=subprocess.STDOUT)
    checks.append({'label':label,'exitCode':r.returncode,'durationSeconds':round(time.monotonic()-started,3)})
    save('actual-checks',{'checks':checks,'passed':False})
    print(label,r.returncode,flush=True)
    assert r.returncode==0,label
run('TypeScript',['node','node_modules/typescript/bin/tsc','--noEmit'],'actual-typecheck.log')
build=W/'dist-integrated-actual';assert not build.exists();build.mkdir()
shared=0
for source in (A/'public').rglob('*'):
    if not source.is_file():continue
    rel=source.relative_to(A/'public')
    if str(rel)=='sw.js':continue
    target=build/rel;target.parent.mkdir(parents=True,exist_ok=True);os.link(source,target);shared+=1
code="import {build} from 'vite';await build({configFile:'vite.config.ts',build:{outDir:"+json.dumps(str(build))+",emptyOutDir:false,copyPublicDir:false}})"
run('Vite production build',['node','--input-type=module','-e',code],'actual-build.log')
changed=[rel for rel,raw in inputs.items() if (A/rel).read_bytes()!=raw]
save('source-during-build',{'comparedInputs':len(inputs),'changedDuringBuild':changed,'preservedConcurrentPaths':concurrent,'allConcurrentSourceRetained':all((A/rel).read_bytes()==raw for rel,raw in concurrent_bytes.items())})
assert not changed,changed
assert all((A/rel).read_bytes()==raw for rel,raw in concurrent_bytes.items())
result={'at':datetime.now(timezone.utc).isoformat(),'checks':checks,'passed':True,'build':str(build),'sharedPublicFiles':shared,'sourcePaths':sorted(allowed),'preservedConcurrentPaths':concurrent,'sourceInputsStableDuringBuild':len(inputs),'courseExportCorrection':'already present; untouched','actualSourceStaged':False,'actualSourceCommitted':False}
save('actual-checks',result);print(json.dumps(result,ensure_ascii=False),flush=True)
