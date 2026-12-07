#!/usr/bin/env python3
"""Integrate frozen Atlas153 frontend, retaining explicitly configured exercise units."""
from pathlib import Path
from datetime import datetime,timezone
import difflib,json,os,shutil,subprocess,time
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/training-atlas')
D=R/'docs/reviews/v08/release-checks/integration-157'
E=R/'evidence/v08/release-checks/integration-157'
W=R/'.artifacts/release-integration-157'
S=R/'docs/reviews/v08/atlas-evolution-153';F=R/'evidence/v08/atlas-evolution-153'
for p in [D,E,W]:p.mkdir(parents=True,exist_ok=True)
def save(name,value):(E/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
assert int(subprocess.check_output(['df','-P','/'],text=True).splitlines()[-1].split()[4].rstrip('%'))<80
manifest=json.loads((S/'source-manifest.json').read_text())
expected=['components/PlanSchedule.css','components/PlanSchedule.tsx','components/SetLogger.css','components/SetLogger.tsx','components/TodayOverview.tsx','components/TrainingComposition.css','components/TrainingDate.tsx','components/TrainingPrescription.tsx','components/TrainingProgram.css','components/TrainingProgram.tsx','components/WorkoutForm.css','components/WorkoutForm.tsx','lib/training.ts','main.tsx','pages/Training.css','pages/Training.tsx','styles/shell.css']
assert {r['path'] for r in manifest}=={'apps/web/src/'+p for p in expected}
native=[]
for name in ['online-native-roundtrip.json','cold-native-roundtrip.json']:
    observed=json.loads((F/name).read_text())
    assert observed['recordsA']==observed['recordsB']==33
    assert observed['idsAndOrderEqual'] and observed['recordsAfterOwnerBindingEqual'] and not observed['recordDifferences']
    assert observed['mediaCountA']==observed['mediaCountB']==2
    assert all(x['sameId'] and x['bytesEqual'] for x in observed['media'])
    native.append({'path':str(F/name),'result':observed})
cold=json.loads((F/'cold-export-assertions.json').read_text())
assert cold['records']==33 and cold['noteLength']==3036 and cold['noteEqual']
assert cold['mediaBytesEqualOriginal149'] and cold['mediaLengths']==[11259,20448]
assert not cold['navigatorOnline'] and not cold['serverPortOpen']
sequence=json.loads((F/'cold-process-sequence.json').read_text())
assert not sequence['navigatorOnlineBeforeNavigation']
assert sequence['closedAt']<sequence['newBrowserAt']<sequence['offlineSetAt']<sequence['firstNavigationAt']
assert sequence['initialTabs']==['about:blank']
assert all(not sequence['closedPorts'][str(port)] for port in [24304,24305,24306,24307])
before=E/'actual-preimages';after=E/'actual-source';build=W/'dist-integrated-actual'
assert not before.exists() and not after.exists() and not build.exists()
for row in manifest:
    target=A/row['path'];post=Path(row['sourceAfter'])
    assert post.stat().st_size==row['afterBytes']
    if row['beforeExisted']:assert target.read_bytes()==Path(row['sourceBefore']).read_bytes(),'Concurrent change: '+row['path']
    else:assert not target.exists(),'Concurrent new file: '+row['path']
records=[];patch=[]
for row in manifest:
    rel=row['path'];current=(A/rel).read_bytes() if row['beforeExisted'] else b''
    frozen=Path(row['sourceAfter']).read_bytes();integrated=frozen
    if rel=='apps/web/src/components/SetLogger.tsx':
        old="    const [displayUnits, setDisplayUnits] = React.useState<Partial<ExerciseUnits>>(() => exercise?.data.trackingMode === 'distance_time' ? { distanceUnit: 'km', timeUnit: 'min' } : {});\n    const units = { ...exerciseUnits(exercise, fallbackUnit), ...displayUnits }, unitsRef = React.useRef(units); unitsRef.current = units;"
        new="""    const [displayUnits, setDisplayUnits] = React.useState<Partial<ExerciseUnits>>({});
    const configuredUnits = exerciseUnits(exercise, fallbackUnit);
    const units = { ...configuredUnits,
        ...(exercise?.data.trackingMode === 'distance_time' && !exercise.data.distanceUnit ? { distanceUnit: 'km' as const } : {}),
        ...(exercise?.data.trackingMode === 'distance_time' && !exercise.data.timeUnit ? { timeUnit: 'min' as const } : {}),
        ...displayUnits }, unitsRef = React.useRef(units); unitsRef.current = units;"""
        text=frozen.decode();assert text.count(old)==1
        integrated=text.replace(old,new).encode()
        (D/'configured-unit-correction.patch').write_text(''.join(difflib.unified_diff(text.splitlines(True),integrated.decode().splitlines(True),fromfile='frozen/'+rel,tofile='integrated/'+rel)))
    b=before/rel;a=after/rel
    b.parent.mkdir(parents=True,exist_ok=True);a.parent.mkdir(parents=True,exist_ok=True)
    b.write_bytes(current);a.write_bytes(integrated)
    changes=difflib.unified_diff(current.decode().splitlines(True),integrated.decode().splitlines(True),fromfile='a/'+rel if row['beforeExisted'] else '/dev/null',tofile='b/'+rel)
    for line in changes:
        patch.append(line if line.endswith('\n') else line+'\n\\ No newline at end of file\n')
    records.append({'path':rel,'change':'modified' if row['beforeExisted'] else 'added','before':str(b),'after':str(a),'frozenBefore':row['sourceBefore'],'frozenAfter':row['sourceAfter'],'beforeMatchesFrozen':True,'afterMatchesFrozen':integrated==frozen})
(D/'actual-source.patch').write_text(''.join(patch))
for row in records:
    target=A/row['path'];target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(row['after'],target)
save('actual-source-integration',{'at':datetime.now(timezone.utc).isoformat(),'files':records,'sourcePaths':[r['path'] for r in records],'candidateSource':str(S/'source-after'),'candidateBuild':'.artifacts/atlas-evolution-153/dist-frozen','rootCorrection':'Initial distance/time display honors each explicitly configured exercise unit; km/min defaults apply only to unconfigured dimensions. Existing local unit controls remain authoritative after a deliberate switch.','nativeEvidence':native,'coldFullNoteCharacters':3036,'actualGitIndexTouched':False,'backendSourceChanged':False,'databaseChanged':False,'configurationChanged':False})
print('ATLAS153_INTEGRATED',len(records),flush=True)
checks=[]
def run(label,argv,logname,env=None):
    start=time.monotonic()
    with (E/logname).open('w') as log:result=subprocess.run(argv,cwd=A,env=env,stdout=log,stderr=subprocess.STDOUT)
    checks.append({'label':label,'exitCode':result.returncode,'durationSeconds':round(time.monotonic()-start,3)})
    save('actual-checks',{'checks':checks,'passed':False})
    assert result.returncode==0,label
run('TypeScript',['node','node_modules/typescript/bin/tsc','--noEmit'],'actual-typecheck.log')
build.mkdir();sharedMedia=0;sharedPublic=0
for source in (A/'apps/web/public').iterdir():
    target=build/source.name
    if source.name=='exercise-media':target.symlink_to(source,target_is_directory=True);sharedMedia+=1
    elif source.is_dir():
        for p in source.rglob('*'):
            if not p.is_file():continue
            dest=target/p.relative_to(source);dest.parent.mkdir(parents=True,exist_ok=True);os.link(p,dest);sharedPublic+=1
    else:os.link(source,target);sharedPublic+=1
code="import {build} from 'vite';await build({configFile:'apps/web/vite.config.ts',build:{outDir:"+json.dumps(str(build))+",emptyOutDir:false,copyPublicDir:false}})"
env=os.environ.copy();env.pop('ATLAS_ANDROID_MEDIA_REMOTE',None)
run('Vite production build',['node','--input-type=module','-e',code],'actual-build.log',env)
for row in records:assert (A/row['path']).read_bytes()==Path(row['after']).read_bytes()
result={'at':datetime.now(timezone.utc).isoformat(),'passed':True,'checks':checks,'build':str(build),'sourcePaths':[r['path'] for r in records],'sharedMediaDirectories':sharedMedia,'sharedPublicFiles':sharedPublic,'nativeRecordCount':33,'nativeMediaBytes':[11259,20448],'rootCorrection':'Configured exercise units retain priority; affected-unit replay required before deployment.'}
save('actual-checks',result);print(json.dumps(result,ensure_ascii=False),flush=True)
