from pathlib import Path
from datetime import datetime,timezone
import json,shutil,subprocess,re,difflib,os
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/training-atlas')
D=R/'docs/reviews/v08/release-checks/integration-213';E=R/'evidence/v08/release-checks/integration-213/atlas/qualified';W=R/'.artifacts/release-integration-213'
C=R/'.artifacts/atlas-evolution-208/source';P=R/'evidence/v08/atlas-evolution-208/preimages'
S=W/'atlas-source-qualified';S0=W/'atlas-source-before-qualified';B=W/'atlas-dist-qualified';B0=W/'atlas-dist-before-qualified'
M=json.loads((R/'evidence/v08/atlas-evolution-208/changed-frontend-files.json').read_text())
assert not S.exists() and not S0.exists() and not B.exists() and not B0.exists()
E.mkdir(parents=True,exist_ok=True)
def dump(name,data):(E/(name+'.json')).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
disk=subprocess.check_output(['df','-P','/'],text=True);assert int(disk.splitlines()[1].split()[4][:-1])<80
configs=['package.json','package-lock.json','tsconfig.json','apps/web/index.html','apps/web/vite.config.ts']
paths=subprocess.check_output(['rg','--files','apps/web/src','packages','scripts'],cwd=A,text=True).splitlines()+configs
paths += [p for p in subprocess.check_output(['rg','--files','tests'],cwd=A,text=True).splitlines() if Path(p).suffix in {'.ts','.tsx','.js','.mjs','.json'}]
inputs=[];concurrent=[]
for rel in sorted(set(paths)):
 p=A/rel
 if not p.is_file() or p.is_symlink():continue
 raw=p.read_bytes()
 for root in [S,S0]:
  q=root/rel;q.parent.mkdir(parents=True,exist_ok=True);q.write_bytes(raw)
 inputs.append({'path':rel,'bytes':len(raw)})
 base=P/rel if (P/rel).exists() else C/rel
 if base.exists() and base.read_bytes()!=raw:concurrent.append(rel)
for root in [S,S0]:(root/'node_modules').symlink_to(A/'node_modules',target_is_directory=True)
scoped={x['path'] for x in M};changes=[]
for item in M:
 rel=item['path'];current=A/rel;before=current.read_bytes() if current.exists() else None
 base=(P/rel).read_bytes() if item['change']!='added' else None
 after=(C/rel).read_bytes()
 for folder,data in [('current-preimages',before),('baseline208',base),('candidate208',after)]:
  if data is not None:
   q=E/folder/rel;q.parent.mkdir(parents=True,exist_ok=True);q.write_bytes(data)
 if before==base:merged=after;method='Exact current preimage'
 elif before==after:merged=after;method='Already applied in current source'
 elif rel=='apps/web/src/components/TodayOverview.tsx':
  text=before.decode()
  adjustments=[
   ("import './TodayPerformance.css';","import './TodayPerformance.css';\nimport './TodayWorkspace.css';"),
   ("{workout&&<span className=\"today-workout-scope\">{workoutPreview.length} {c('個動作','exercises','種目')}</span>}",""),
   ("<summary><span>{workoutPreview.length} {c('個動作','exercises','種目')} · <strong>{loggedSets}</strong> / {workoutSets.length} {c('組','sets','セット')}</span></summary>","<summary><span>{workoutPreview.length} {c('個動作',workoutPreview.length===1?'exercise':'exercises','種目')}</span></summary>"),
   ('const healthHero=<div className="today-health-hero">',"const healthHero=<div className={'today-health-hero' + (sleepScore==null&&recoveryScore==null&&strain==null&&monitorCount===0&&!latestStress ? ' is-empty' : '')}>")
  ]
  for old,new in adjustments:
   assert text.count(old)==1,('Concurrent Overview manual edit',old)
   text=text.replace(old,new,1)
  assert 'rhrRow?.data.value' in text and 'recoveryEstimated=' in text and 'recoveryBand=' in text and 'hero={healthHero} dayLogFirst>' in text
  merged=text.encode();method='Manual composition preserves current RHR source, estimated recovery props and daily-log ordering; applies only208 visual changes'
 else:
  assert base is not None and before is not None,('Concurrent addition',rel)
  result=subprocess.run(['git','merge-file','-p',str(E/'current-preimages'/rel),str(E/'baseline208'/rel),str(E/'candidate208'/rel)],cwd=R,capture_output=True)
  q=E/'merge-results'/rel;q.parent.mkdir(parents=True,exist_ok=True);q.write_bytes(result.stdout);q.with_suffix(q.suffix+'.stderr').write_bytes(result.stderr)
  assert result.returncode==0,('Manual merge required',rel,result.returncode)
  merged=result.stdout;method='Three-way merge preserves concurrent edits'
 q=S/rel;q.parent.mkdir(parents=True,exist_ok=True);q.write_bytes(merged)
 changes.append({'path':rel,'method':method,'beforeBytes':len(before) if before is not None else None,'afterBytes':len(merged)})
# Empty health shortcuts already have a persistent Health navigation entry.
# Use the component's existing conditional-module behavior; preferences remain untouched.
p=S/'apps/web/src/components/TodayOverview.tsx';text=p.read_text()
replacements=[
("selected.includes('hrv')?","selected.includes('hrv')&&(summary.passiveHrv?.data.value??summary.hrvReading.value)!=null?"),
("selected.includes('rhr')?","selected.includes('rhr')&&rhrValue!=null?"),
("const healthHero=<div className={'today-health-hero' + (sleepScore==null&&recoveryScore==null&&strain==null&&monitorCount===0&&!latestStress ? ' is-empty' : '')}>","const hasHealthReadings=sleepScore!=null||recoveryScore!=null||strain!=null||monitorCount>0||Boolean(latestStress);\n    const healthHero=hasHealthReadings&&<div className=\"today-health-hero\">")
]
for before,after in replacements:
 assert text.count(before)==1,(str(p),before)
 text=text.replace(before,after,1)
p.write_text(text)
p=S/'apps/web/src/components/TodayWorkspace.css'
text=p.read_text()
text='\n'.join(line for line in text.split('\n') if '.today-health-hero.is-empty' not in line)
text=text.replace('A compact daily desk: the current task leads, empty readings stay available.','A compact daily desk: the current task leads; populated health modules retain their controls.')
p.write_text(text)
patch=[]
for item in changes:
 rel=item['path'];before=(E/'current-preimages'/rel).read_bytes() if item['beforeBytes'] is not None else b''
 after=(S/rel).read_bytes();item['afterBytes']=len(after)
 q=E/'merged-postimages'/rel;q.parent.mkdir(parents=True,exist_ok=True);q.write_bytes(after)
 patch.extend(difflib.unified_diff(before.decode().splitlines(True),after.decode().splitlines(True),fromfile='a/'+rel if item['beforeBytes'] is not None else '/dev/null',tofile='b/'+rel,n=4))
(D/'atlas-current-qualified-merge.patch').write_text(''.join(patch))
preserved=[x['path'] for x in inputs if x['path'] not in scoped]
assert all((S/rel).read_bytes()==(A/rel).read_bytes() for rel in preserved)
for name in ['index.html','sw.js']:shutil.copy2(A/'apps/web/dist'/name,E/('observed-'+name))
dump('current-source-inputs',{'at':datetime.now(timezone.utc).isoformat(),'source':str(S),'beforeSource':str(S0),'dist':str(B),'beforeDist':str(B0),'files':inputs,'preservedFiles':preserved,'concurrentChangesFrom208Input':concurrent,'changes':changes,'actualSourceMutated':False,'actualGitOperations':False,'disk':disk})
original=(R/'docs/reviews/v08/atlas-evolution-208/build.mjs').read_text()
results=[]
for name,source,output in [('before',S0,B0),('current',S,B)]:
 build=original.replace(str(C),str(source)).replace('/home/nvidia/ping/productive-ui/.artifacts/release-integration-202/atlas-dist-qualified',str(A/'apps/web/dist')).replace('/home/nvidia/ping/productive-ui/.artifacts/atlas-evolution-208/',str(W)+'/').replace("'atlas208-'","'atlas213-"+name+"-'")
 script=D/('build-atlas-qualified-'+name+'.mjs');assert not script.exists();script.write_text(build)
 with(E/('build-'+name+'.log')).open('w') as log:run=subprocess.run(['node','--experimental-transform-types',str(script),str(output)],cwd=source,stdout=log,stderr=subprocess.STDOUT,timeout=300)
 results.append({'name':'build-'+name,'exitCode':run.returncode});dump('build-results',{'complete':False,'steps':results});print(json.dumps(results[-1]),flush=True);assert run.returncode==0
with(E/'typecheck.log').open('w') as log:run=subprocess.run(['node',str(A/'node_modules/typescript/bin/tsc'),'--noEmit'],cwd=S,stdout=log,stderr=subprocess.STDOUT,timeout=300)
results.append({'name':'typecheck','exitCode':run.returncode});assert run.returncode==0
entries=re.findall(r'(?:src|href)="(/assets/[^"]+)"',(B/'index.html').read_text())
dump('build-results',{'at':datetime.now(timezone.utc).isoformat(),'complete':True,'steps':results,'entries':entries,'module':next(Path(x).name for x in entries if x.endswith('.js')),'allUnscopedSourceStillCurrent':all((S/rel).read_bytes()==(A/rel).read_bytes() for rel in preserved)})
print(json.dumps({'complete':True,'entries':entries,'inputFiles':len(inputs),'changedFiles':len(changes),'concurrentPathsPreserved':concurrent}),flush=True)
