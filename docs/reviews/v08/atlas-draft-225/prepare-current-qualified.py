#!/usr/bin/env python3
"""Read current Atlas, build separate before/candidate snapshots; never deploy."""
from pathlib import Path
from datetime import datetime, timezone
import difflib, json, os, re, shutil, subprocess

ROOT=Path('/home/nvidia/ping/productive-ui')
ACTUAL=Path('/home/nvidia/ping/training-atlas')
DOC=ROOT/'docs/reviews/v08/atlas-draft-225'
ART=ROOT/'.artifacts/atlas-draft-225'
EV=ROOT/'evidence/v08/atlas-draft-225/build'
NODE=Path('/home/nvidia/.nvm/versions/node/v24.15.0/bin/node')
REL='apps/web/src/components/BackupBundles.tsx'
OLD='setRestoreState(state);'
NEW="setRestoreState(state.status === 'completed' ? { ...state, status: 'running' } : state);"
SNAP={name:ART/(name+'-source') for name in ('before','candidate')}
DIST={name:ART/(name+'-dist') for name in SNAP}
assert all(not path.exists() for path in [*SNAP.values(),*DIST.values()]), '225 snapshots already exist; inspect the existing run instead of overwriting it'
assert NODE.is_file() and (ACTUAL/'node_modules/vite').is_dir()
disk=shutil.disk_usage(ROOT)
assert disk.used/disk.total<0.80, 'Less than20% workspace space remains'
EV.mkdir(parents=True,exist_ok=True)
env=os.environ.copy()
env['PATH']=str(NODE.parent)+':'+env.get('PATH','')
def dump(name,data):
    (EV/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def run(command,cwd,label):
    with (EV/(label+'.log')).open('w') as log:
        result=subprocess.run(command,cwd=cwd,env=env,stdout=log,stderr=subprocess.STDOUT,timeout=300)
    print(json.dumps({'step':label,'exitCode':result.returncode}),flush=True)
    return result.returncode
configs=['package.json','package-lock.json','tsconfig.json','apps/web/index.html','apps/web/vite.config.ts']
paths=subprocess.check_output(['rg','--files','apps/web/src','packages','scripts'],cwd=ACTUAL,text=True).splitlines()+configs
# Include source imports reached by the unchanged root tsconfig.
# These are private copies, not backend runtimes or production configuration.
extra_roots=[name for name in ('apps','connectors','workers','tests') if (ACTUAL/name).is_dir()]
paths += [p for p in subprocess.check_output(['rg','--files',*extra_roots],cwd=ACTUAL,text=True).splitlines()
          if Path(p).suffix in {'.ts','.tsx','.js','.mjs','.json'} and 'android' not in Path(p).parts and 'node_modules' not in Path(p).parts]
inputs=[]
for rel in sorted(set(paths)):
    path=ACTUAL/rel
    if not path.is_file() or path.is_symlink():continue
    data=path.read_bytes()
    for base in SNAP.values():
        dest=base/rel
        dest.parent.mkdir(parents=True,exist_ok=True)
        dest.write_bytes(data)
    inputs.append({'path':rel,'bytes':len(data)})
for base in SNAP.values():
    (base/'node_modules').symlink_to(ACTUAL/'node_modules',target_is_directory=True)
before=(SNAP['before']/REL).read_text()
assert before.count(OLD)==3, 'Current restore publication changed; compose a new three-line candidate from current source'
assert NEW not in before, 'Current source already contains this candidate'
after=before.replace(OLD,NEW)
(SNAP['candidate']/REL).write_text(after)
for folder,text in [('current-preimage',before),('candidate-postimage',after)]:
    dest=EV/folder/REL
    dest.parent.mkdir(parents=True,exist_ok=True)
    dest.write_text(text)
(EV/'candidate.patch').write_text(''.join(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+REL,tofile='b/'+REL,n=4)))
preserved=[x['path'] for x in inputs if x['path']!=REL]
assert all((SNAP['before']/rel).read_bytes()==(SNAP['candidate']/rel).read_bytes() for rel in preserved)
dump('source-inputs',{'at':datetime.now(timezone.utc).isoformat(),'actual':str(ACTUAL),'snapshots':{k:str(v) for k,v in SNAP.items()},'dist':{k:str(v) for k,v in DIST.items()},'files':inputs,'changedFiles':[REL],'changedPublications':3,'beforeBytes':len(before.encode()),'candidateBytes':len(after.encode()),'actualWrites':False,'actualGitOperations':False})
steps=[]
for version in ('before','candidate'):
    code=run([str(NODE),'--experimental-transform-types',str(DOC/'build-atlas.mjs'),str(SNAP[version]),str(DIST[version])],SNAP[version],'build-'+version)
    steps.append({'step':'build-'+version,'exitCode':code})
    dump('results',{'complete':False,'steps':steps})
    assert code==0, version+' build failed; see owned build log'
code=run([str(NODE),str(ACTUAL/'node_modules/typescript/bin/tsc'),'--noEmit'],SNAP['candidate'],'typecheck-candidate')
steps.append({'step':'typecheck-candidate','exitCode':code})
changed_during_build=[x['path'] for x in inputs if not (ACTUAL/x['path']).is_file() or (ACTUAL/x['path']).read_bytes()!=(SNAP['before']/x['path']).read_bytes()]
entries={version:re.findall(r'(?:src|href)="(/assets/[^"]+)"',(output/'index.html').read_text()) for version,output in DIST.items()}
dump('results',{'complete':code==0,'at':datetime.now(timezone.utc).isoformat(),'steps':steps,'entries':entries,'sourceChangedDuringBuild':changed_during_build,'allUnscopedSnapshotBytesPreserved':True,'actualSourceMutated':False})
assert code==0, 'Candidate typecheck failed; see owned build log'
print(json.dumps({'complete':True,'sourceChangedDuringBuild':changed_during_build,'entries':entries}),flush=True)
