"""Deliver the operated 248 frontend overlay and read its served static entries."""
from pathlib import Path
from datetime import datetime,timezone
import argparse,difflib,json,os,re,shutil,subprocess,urllib.request
ROOT=Path('/home/nvidia/ping/productive-ui')
parser=argparse.ArgumentParser();parser.add_argument('product',choices=['atlas','kanso'])
args=parser.parse_args();product=args.product
WORK=ROOT/'.artifacts/actual-refinement-248'
EV=ROOT/'evidence/v08/actual-refinement-248'
DOC=ROOT/'docs/reviews/v08/actual-refinement-248'
spec=json.loads((EV/'source-deliverables.json').read_text())[product]
ACTUAL=Path('/home/nvidia/ping/training-atlas' if product=='atlas' else '/home/nvidia/ping/kanso')
BASE=Path(spec['baseline']);SOURCE=Path(spec['source']);OVERLAY=Path(spec['overlay'])
FULL_BASE=ROOT/'.artifacts/actual-refinement-239'/(product+'-source')
DIST=WORK/(product+'-dist')
BEFORE_DIST=ROOT/('.artifacts/atlas-refinement-241/candidate-dist' if product=='atlas' else '.artifacts/actual-refinement-239/kanso-dist')
DEST=ACTUAL/('apps/web/dist' if product=='atlas' else 'dist')
relative=spec['changedFiles']
OUT=EV/(product+'-deployment')
assert not OUT.exists()
assert shutil.disk_usage(ROOT).used/shutil.disk_usage(ROOT).total<.8
report=json.loads((EV/('atlas-candidate-2/report.json' if product=='atlas' else 'kanso-candidate-1/result.json')).read_text())
assert report['pageErrors']==[]
assert len(report['checks'])==(40 if product=='atlas' else 27)
assert all(check['passed'] for check in report['checks'])
if product=='atlas':
 assert report['complete']
 proof=json.loads((EV/'atlas-final-native-preservation-qualified.json').read_text())
 for key in ['allOriginalRecordsPresent','onlyAuthoredNoteAndFinishChanges','allPlanDraftHeaderFieldsExact','allOriginalMediaBytesExact']:assert proof[key],key
else:
 proof=report['importComparison']
 for key in ['completeNoteFieldsEqual','allOriginalMemberNamesRetained','allOriginalBytesEqual','captureDraftsEqual']:assert proof[key],key
def files(base):
 result={}
 # Include the candidate's existing shared input directories without copying them.
 for directory,dirs,names in os.walk(base,followlinks=True):
  dirs[:]=[name for name in dirs if name not in ['node_modules','__pycache__','.git']]
  for name in names:
   p=Path(directory)/name
   if p.is_file() and not p.is_symlink():result[p.relative_to(base).as_posix()]=p
 return result
baseline=files(FULL_BASE);baseline.update(files(BASE));candidate=files(SOURCE)
assert set(candidate)<=set(baseline),sorted(set(candidate)-set(baseline))
missing=set(baseline)-set(candidate)
assert all(name=='AGENTS.md' or name.startswith('tests/') or '/tests/' in name for name in missing),sorted(missing)
changed={name for name in candidate if baseline[name].read_bytes()!=candidate[name].read_bytes()}
assert changed==set(relative),sorted(changed)
def delivery_source(side,name):
 integrated=EV/'source-integration-1'/side/product/name
 return integrated if integrated.is_file() else (baseline[name] if side=='source-before' else candidate[name])
preserved={};concurrent=[]
for name,path in baseline.items():
 actual_bytes=(ACTUAL/name).read_bytes()
 if name in changed:assert actual_bytes==delivery_source('source-before',name).read_bytes(),'Concurrent overlay source changed: '+name
 else:preserved[name]=actual_bytes
 if actual_bytes!=path.read_bytes():concurrent.append(name)
for name in relative:
 assert candidate[name].read_bytes()==(OVERLAY/name).read_bytes(),name
 assert baseline[name].read_bytes()==(Path(spec['preimages'])/name).read_bytes(),name
folders=['apps/web/src','packages','scripts'] if product=='atlas' else ['src','public','shared','scripts']
current=set(subprocess.check_output(['rg','--files',*folders],cwd=ACTUAL,text=True).splitlines())
for name in current-set(baseline):preserved[name]=(ACTUAL/name).read_bytes()
# The operated dist is built from the previously served source baseline.
# Concurrent working-tree edits outside this explicit UI overlay remain unbuilt and untouched.
assert not [p for p in DIST.rglob('*') if p.is_symlink()]
observed={name:(DEST/name).read_bytes() for name in ['index.html','sw.js']}
assert all(raw==(BEFORE_DIST/name).read_bytes() for name,raw in observed.items())
def entries(html):return re.findall(r'(?:src|href)="(/assets/[^"]+)"',html)
new_entries=entries((DIST/'index.html').read_text())
assert new_entries and new_entries!=entries(observed['index.html'].decode())
expected_entry='/assets/index-DLy0f7or.js' if product=='atlas' else '/assets/index-B-fd3-jF.js'
assert expected_entry in new_entries
service_name='training-atlas-api-main.service' if product=='atlas' else 'kanso.service'
env={**os.environ,'XDG_RUNTIME_DIR':'/run/user/'+str(os.getuid()),'DBUS_SESSION_BUS_ADDRESS':'unix:path=/run/user/'+str(os.getuid())+'/bus'}
def service():
 value=subprocess.check_output(['systemctl','--user','show',service_name,'--property=MainPID,ActiveState,SubState,ExecMainStartTimestamp,FragmentPath'],env=env,text=True)
 return dict(line.split('=',1) for line in value.splitlines() if '=' in line)
backend=service();assert backend['ActiveState']=='active'
origin='http://127.0.0.1:'+('3001' if product=='atlas' else '4310')
def get(route):
 with urllib.request.urlopen(origin+route,timeout=30) as response:return response.status,response.read()
assert get('/')==(200,observed['index.html'])
OUT.mkdir()
patch=[]
for name in relative:
 before=delivery_source('source-before',name).read_bytes();after=delivery_source('source-after',name).read_bytes()
 assert (ACTUAL/name).read_bytes()==before
 for side,raw in [('source-before',before),('source-after',after)]:
  target=OUT/side/name;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(raw)
 (ACTUAL/name).write_bytes(after)
 patch.extend(difflib.unified_diff(before.decode().splitlines(True),after.decode().splitlines(True),fromfile='a/'+name,tofile='b/'+name))
(DOC/(product+'-actual-source.patch')).write_text(''.join(patch))
for name,raw in observed.items():(OUT/('before-'+name)).write_bytes(raw)
copied=[]
for source in DIST.rglob('*'):
 if not source.is_file():continue
 name=source.relative_to(DIST).as_posix()
 if name in ['index.html','sw.js']:continue
 target=DEST/name;target.parent.mkdir(parents=True,exist_ok=True)
 if not(target.exists() and os.path.samefile(source,target)):shutil.copy2(source,target)
 assert target.read_bytes()==source.read_bytes();copied.append(name)
for name in ['index.html','sw.js']:
 temp=DEST/(name+'.productive-ui248-next');shutil.copy2(DIST/name,temp);os.replace(temp,DEST/name)
assert service()==backend
assert all((ACTUAL/name).read_bytes()==raw for name,raw in preserved.items())
assert all((ACTUAL/name).read_bytes()==delivery_source('source-after',name).read_bytes() for name in relative)
http=[]
additional=['/assets/Training-CTXS5KH-.js','/assets/ExerciseAnalysis-BGGf-VDN.js'] if product=='atlas' else []
for route in ['/',*new_entries,'/sw.js','/manifest.webmanifest',*additional]:
 status,body=get(route);expected=(DIST/('index.html' if route=='/' else route.lstrip('/'))).read_bytes()
 http.append({'method':'GET','path':route,'status':status,'bytes':len(body),'completeBuiltBytesEqual':body==expected})
 assert status==200 and body==expected
receipt={'complete':True,'at':datetime.now(timezone.utc).isoformat(),'product':product,'changedSourceFiles':relative,'unchangedCapturedSourceFiles':len(preserved),'concurrentSourcePreserved':concurrent,'newSourceFilesPreserved':sorted(current-set(baseline)),'buildBasis':'Frozen prior deployed frontend plus the reviewed248 UI overlay; concurrent worktree edits are not included in this dist','oldEntries':entries(observed['index.html'].decode()),'newEntries':new_entries,'copiedAssets':copied,'previousAssetsRetained':True,'backendServiceBefore':backend,'backendServiceAfter':service(),'sameBackendServiceAndProcess':True,'backendRestarted':False,'backendConfigurationWrites':False,'databaseCommands':False,'actualGitOperations':False,'verificationRequests':'Static GET only; no browser JavaScript execution','http':http}
(OUT/'deployment.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({key:receipt[key] for key in ['complete','product','changedSourceFiles','unchangedCapturedSourceFiles','newEntries','sameBackendServiceAndProcess']},ensure_ascii=False))
