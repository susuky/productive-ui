"""Deploy the operated 241 frontend files and read the served static bytes."""
from pathlib import Path
from datetime import datetime,timezone
import argparse,difflib,json,os,re,shutil,subprocess,urllib.request
ROOT=Path('/home/nvidia/ping/productive-ui')
parser=argparse.ArgumentParser();parser.add_argument('product',choices=['atlas'])
args=parser.parse_args();product=args.product
WORK=ROOT/'.artifacts/atlas-refinement-241'
EV=ROOT/'evidence/v08/atlas-refinement-241'
DOC=ROOT/'docs/reviews/v08/atlas-refinement-241'
ACTUAL=Path('/home/nvidia/ping/training-atlas' if product=='atlas' else '/home/nvidia/ping/kanso')
BASE=ROOT/'.artifacts/actual-refinement-239'/(product+'-source')
BEFORE_DIST=ROOT/'.artifacts/actual-refinement-239'/(product+'-dist')
SOURCE=WORK/'candidate-source';DIST=WORK/'candidate-dist'
DEST=ACTUAL/('apps/web/dist' if product=='atlas' else 'dist')
relative=['apps/web/src/components/TodayOverview.tsx','apps/web/src/pages/Training.tsx','apps/web/src/components/SetLogger.tsx','apps/web/src/components/AtlasVisual.css']
OUT=EV/(product+'-deployment')
assert not OUT.exists()
assert shutil.disk_usage(ROOT).used/shutil.disk_usage(ROOT).total<.8
proof=json.loads((EV/'RESULTS.json').read_text())
assert proof['typecheckExit']==0 and proof['authored']['allOriginal91RecordsExact']
assert proof['freshRestore']['allFramesEqualAfterOwnerMapping'] and proof['freshRestore']['allThreeOriginalMediaBytesEqual'] and proof['freshRestore']['onlyThatSetChanged']
assert proof['patchAppliesExactly'] and proof['finalEntry']=='index-BgJ-ZmRi.js'
def files(base):
 return {p.relative_to(base).as_posix():p for p in base.rglob('*') if p.is_file() and not p.is_symlink() and 'node_modules' not in p.parts and '__pycache__' not in p.parts}
baseline=files(BASE);candidate=files(SOURCE)
assert set(candidate)<=set(baseline),sorted(set(candidate)-set(baseline))
shared_tests=set(baseline)-set(candidate)
assert all(name.startswith('tests/') or '/tests/' in name for name in shared_tests),sorted(shared_tests)
changed={name for name in candidate if baseline[name].read_bytes()!=candidate[name].read_bytes()}
assert changed==set(relative),sorted(changed)
preserved={}
for name,path in baseline.items():
 assert (ACTUAL/name).read_bytes()==path.read_bytes(),'Concurrent source changed: '+name
 if name not in changed:preserved[name]=path.read_bytes()
for name in relative:
 assert candidate[name].read_bytes()==(DOC/'source-overlay'/name).read_bytes(),name
folders=['apps/web/src','packages','scripts'] if product=='atlas' else ['src','public','shared','scripts']
current=set(subprocess.check_output(['rg','--files',*folders],cwd=ACTUAL,text=True).splitlines())
assert not current-set(baseline),'New source inputs need a current build.'
observed={name:(DEST/name).read_bytes() for name in ['index.html','sw.js']}
assert all(raw==(BEFORE_DIST/name).read_bytes() for name,raw in observed.items())
def entries(html):return re.findall(r'(?:src|href)="(/assets/[^"]+)"',html)
next_html=(DIST/'index.html').read_text()
new_entries=entries(next_html)
assert new_entries and new_entries!=entries(observed['index.html'].decode())
service_name='training-atlas-api-main.service' if product=='atlas' else 'kanso.service'
env={**os.environ,'XDG_RUNTIME_DIR':'/run/user/'+str(os.getuid()),'DBUS_SESSION_BUS_ADDRESS':'unix:path=/run/user/'+str(os.getuid())+'/bus'}
def service():
 text=subprocess.check_output(['systemctl','--user','show',service_name,'--property=MainPID,ActiveState,SubState,ExecMainStartTimestamp,FragmentPath'],env=env,text=True)
 return dict(line.split('=',1) for line in text.splitlines() if '=' in line)
backend=service();assert backend['ActiveState']=='active'
origin='http://127.0.0.1:'+('3001' if product=='atlas' else '4310')
def get(route):
 with urllib.request.urlopen(origin+route,timeout=30) as response:return response.status,response.read()
assert get('/')==(200,observed['index.html'])
OUT.mkdir()
def save(name,value):(OUT/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
patch=[]
for name in relative:
 before=baseline[name].read_bytes();after=candidate[name].read_bytes()
 assert (ACTUAL/name).read_bytes()==before
 for side,raw in [('source-before',before),('source-after',after)]:
  file=OUT/side/name;file.parent.mkdir(parents=True,exist_ok=True);file.write_bytes(raw)
 (ACTUAL/name).write_bytes(after)
 patch.extend(difflib.unified_diff(before.decode().splitlines(True),after.decode().splitlines(True),fromfile='a/'+name,tofile='b/'+name))
(DOC/(product+'-actual-source.patch')).write_text(''.join(patch))
for name,raw in observed.items():(OUT/('before-'+name)).write_bytes(raw)
copied=[]
for source in DIST.rglob('*'):
 if not source.is_file() or source.is_symlink():continue
 name=source.relative_to(DIST).as_posix()
 if name in ['index.html','sw.js']:continue
 target=DEST/name;target.parent.mkdir(parents=True,exist_ok=True)
 if not(target.exists() and os.path.samefile(source,target)):shutil.copy2(source,target)
 assert target.read_bytes()==source.read_bytes();copied.append(name)
for name in ['index.html','sw.js']:
 temp=DEST/(name+'.productive-ui241-next');shutil.copy2(DIST/name,temp);os.replace(temp,DEST/name)
assert service()==backend
assert all((ACTUAL/name).read_bytes()==raw for name,raw in preserved.items())
assert all((ACTUAL/name).read_bytes()==candidate[name].read_bytes() for name in relative)
http=[]
for route in ['/',*new_entries,'/sw.js']:
 status,body=get(route);expected=(DIST/('index.html' if route=='/' else route.lstrip('/'))).read_bytes()
 http.append({'method':'GET','path':route,'status':status,'bytes':len(body),'completeBuiltBytesEqual':body==expected})
 assert status==200 and body==expected
receipt={'complete':True,'at':datetime.now(timezone.utc).isoformat(),'product':product,'changedSourceFiles':relative,'unchangedCapturedSourceFiles':len(preserved),'oldEntries':entries(observed['index.html'].decode()),'newEntries':new_entries,'copiedAssets':copied,'previousAssetsRetained':True,'backendServiceBefore':backend,'backendServiceAfter':service(),'sameBackendServiceAndProcess':True,'backendRestarted':False,'backendConfigurationWrites':False,'databaseCommands':False,'actualGitOperations':False,'verificationRequests':'Static GET only; no browser JavaScript execution','http':http}
save('deployment.json',receipt)
print(json.dumps({key:receipt[key] for key in ['complete','product','changedSourceFiles','unchangedCapturedSourceFiles','newEntries','sameBackendServiceAndProcess']},ensure_ascii=False))
