"""Apply the verified Kanso231 frontend while preserving current concurrent source."""
from pathlib import Path
from datetime import datetime,timezone
import difflib,json,os,re,shutil,subprocess,urllib.request,urllib.error
ROOT=Path('/home/nvidia/ping/productive-ui')
ACTUAL=Path('/home/nvidia/ping/kanso')
DOC=ROOT/'docs/reviews/v08/release-checks/integration-231'
EV=ROOT/'evidence/v08/release-checks/integration-231'
SOURCE=ROOT/'.artifacts/release-integration-231/kanso-source'
DIST=ROOT/'.artifacts/release-integration-231/kanso-dist'
BEFORE_DIST=ROOT/'.artifacts/release-integration-231/kanso-before-dist'
OUT=EV/'kanso-deployment'
RELATIVE=['src/lib/blockIdentity.ts','src/components/CommandPalette.tsx','src/components/knowledge-desk.css','src/lib/offlineLibrary.ts','public/sw.js']
assert not OUT.exists()
assert shutil.disk_usage('/').used/shutil.disk_usage('/').total<.8
native=json.loads((EV/'kanso-final-native/candidate-final-2/report.json').read_text())
layout=json.loads((ROOT/'evidence/v08/kanso-search-layout-229/runs/candidate-2/result.json').read_text())
alias=json.loads((EV/'kanso-alias-primary-4/result.json').read_text())
build=json.loads((EV/'kanso-search/build-results.json').read_text())
assert native['complete'] and native['passed'] and len(native['checks'])==34
assert layout['completed'] and layout['run_passed'] and len(layout['checks'])==20 and all(layout['checks'].values())
assert alias['completed'] and alias['primaryResultsPreserved'] and alias['noResultErrorVisible'] and alias['ownedRuntimeClosed']
assert build['exitCode']==0
candidate={p.relative_to(SOURCE).as_posix():p for p in SOURCE.rglob('*') if p.is_file() and not p.is_symlink() and 'node_modules' not in p.parts}
changed={rel for rel,p in candidate.items() if not (ACTUAL/rel).is_file() or (ACTUAL/rel).read_bytes()!=p.read_bytes()}
assert changed==set(RELATIVE),sorted(changed)
preserved={rel:p.read_bytes() for rel,p in candidate.items() if rel not in changed}
for rel,raw in preserved.items():assert (ACTUAL/rel).read_bytes()==raw,rel
changes=[]
for rel in RELATIVE:
 pre=ROOT/('evidence/v08/'+('kanso-offline-226' if rel=='src/lib/blockIdentity.ts' else 'kanso-search-layout-229')+'/preimage/'+rel)
 before=pre.read_bytes();after=candidate[rel].read_bytes()
 assert (ACTUAL/rel).read_bytes()==before,'Concurrent source change: '+rel
 changes.append((rel,before,after))
for folder in ['src','public','shared','scripts']:
 current=set(subprocess.check_output(['rg','--files',folder],cwd=ACTUAL,text=True).splitlines())
 assert current=={rel for rel in candidate if rel.startswith(folder+'/')},('Source inventory changed',folder)
dest=ACTUAL/'dist'
observed={name:(dest/name).read_bytes() for name in ['index.html','sw.js']}
for name,raw in observed.items():assert raw==(BEFORE_DIST/name).read_bytes(),'Current served build changed: '+name
def entries(html):return re.findall(r'(?:src|href)="(/assets/[^"]+)"',html)
new=(DIST/'index.html').read_text()
assert native['entry'] in entries(new)
assert entries(new)!=entries(observed['index.html'].decode())
env={**os.environ,'XDG_RUNTIME_DIR':'/run/user/'+str(os.getuid()),'DBUS_SESSION_BUS_ADDRESS':'unix:path=/run/user/'+str(os.getuid())+'/bus'}
def service():
 result=subprocess.check_output(['systemctl','--user','show','kanso.service','--property=MainPID,ActiveState,SubState,ExecMainStartTimestamp,FragmentPath'],env=env,text=True)
 return dict(line.split('=',1) for line in result.splitlines() if '=' in line)
def get(route):
 try:
  with urllib.request.urlopen('http://127.0.0.1:4310'+route,timeout=30) as response:return response.status,response.read()
 except urllib.error.HTTPError as error:return error.code,error.read()
backend=service()
assert backend['ActiveState']=='active'
status,body=get('/')
assert status==200 and body==observed['index.html']
for rel,before,after in changes:assert (ACTUAL/rel).read_bytes()==before
assert all((dest/name).read_bytes()==raw for name,raw in observed.items())
OUT.mkdir()
def save(name,value):(OUT/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
patch=[]
for rel,before,after in changes:
 for side,raw in [('source-before',before),('source-after',after)]:
  file=OUT/side/rel;file.parent.mkdir(parents=True,exist_ok=True);file.write_bytes(raw)
 (ACTUAL/rel).write_bytes(after)
 patch.extend(difflib.unified_diff(before.decode().splitlines(True),after.decode().splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
(DOC/'kanso-actual-source.patch').write_text(''.join(patch))
for name,raw in observed.items():(OUT/('before-'+name)).write_bytes(raw)
copied=[]
for source in DIST.rglob('*'):
 if not source.is_file() or source.is_symlink():continue
 rel=source.relative_to(DIST)
 if str(rel) in ['index.html','sw.js']:continue
 target=dest/rel;target.parent.mkdir(parents=True,exist_ok=True)
 if not(target.exists() and os.path.samefile(source,target)):shutil.copy2(source,target)
 assert target.read_bytes()==source.read_bytes();copied.append(str(rel))
for name in ['index.html','sw.js']:
 temp=dest/(name+'.productive-ui231-next');shutil.copy2(DIST/name,temp);os.replace(temp,dest/name)
 assert (dest/name).read_bytes()==(DIST/name).read_bytes()
assert service()==backend
assert all((ACTUAL/rel).read_bytes()==raw for rel,raw in preserved.items())
assert all((ACTUAL/rel).read_bytes()==after for rel,_,after in changes)
http=[]
for route in ['/',*entries(new),'/sw.js']:
 status,body=get(route)
 expected=(DIST/('index.html' if route=='/' else route.lstrip('/'))).read_bytes()
 row={'path':route,'status':status,'bytes':len(body),'completeBuiltBytesEqual':body==expected}
 http.append(row);assert status==200 and row['completeBuiltBytesEqual']
receipt={'at':datetime.now(timezone.utc).isoformat(),'complete':True,'entry':native['entry'],'changedSourceFiles':RELATIVE,'unchangedCapturedFiles':len(preserved),'concurrentWorkspaceNotesPreserved':(ACTUAL/'src/lib/workspaceNotes.ts').read_bytes()==(SOURCE/'src/lib/workspaceNotes.ts').read_bytes(),'oldEntries':entries(observed['index.html'].decode()),'newEntries':entries(new),'copiedAssets':copied,'previousAssetsRetained':True,'sameBackendServiceAndProcess':True,'backendRestarted':False,'backendConfigurationWrites':False,'deploymentDatabaseCommands':False,'actualGitOperations':False,'http':http,'nativeProof':'../kanso-final-native/candidate-final-2/report.json','layoutProof':'../../../kanso-search-layout-229/runs/candidate-2/result.json','secondaryServiceProof':'../kanso-alias-primary-4/result.json'}
save('deployment.json',receipt)
print('KANSO231_DELIVERED '+json.dumps({'complete':True,'entry':receipt['entry'],'changedSourceFiles':RELATIVE,'unchangedCapturedFiles':len(preserved),'sameBackend':True}))
