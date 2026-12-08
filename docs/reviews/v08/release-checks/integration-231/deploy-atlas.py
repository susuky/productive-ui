"""Deploy the verified Atlas231 frontend and static distribution."""
from pathlib import Path
from datetime import datetime, timezone
import difflib, json, os, re, shutil, subprocess, urllib.request, urllib.error
from playwright.sync_api import sync_playwright

ROOT=Path('/home/nvidia/ping/productive-ui')
ACTUAL=Path('/home/nvidia/ping/training-atlas')
DOC=ROOT/'docs/reviews/v08/release-checks/integration-231'
EV=ROOT/'evidence/v08/release-checks/integration-231'
ART=ROOT/'.artifacts/release-integration-231'
BEFORE=ROOT/'.artifacts/atlas-draft-225/candidate-source'
BEFORE_DIST=ROOT/'.artifacts/atlas-draft-225/candidate-dist'
SOURCE=ART/'atlas-source'
DIST=ART/'atlas-dist'
RELATIVE=[
 'apps/web/src/App.tsx','apps/web/src/main.tsx',
 'apps/web/src/components/TodayOverview.tsx',
 'apps/web/src/components/OverviewBlocks.tsx',
 'apps/web/src/components/AthleteProgress.tsx',
 'apps/web/src/components/AtlasVisual.css',
 'apps/web/src/components/BackupBundles.tsx',
 'apps/web/src/lib/backup-copy.ts',
 'apps/web/src/lib/translations/runtime.ts',
]
OUT=EV/'atlas-deployment'
assert not OUT.exists()
assert shutil.disk_usage('/').used/shutil.disk_usage('/').total<.8
native=json.loads((EV/'atlas-native/candidate-final-2/report.json').read_text())
edge=json.loads((ROOT/'evidence/v08/atlas-visual-227/runs/edges-2/result.json').read_text())
build=json.loads((EV/'build-results.json').read_text())
assert native['complete'] and native['passed'] and len(native['checks'])==34
assert edge['complete'] and len(edge['cases'])==5 and all(row['passed'] for row in edge['cases'])
assert build['atlasTypecheckExitCode']==0 and build['atlasBuildExitCode']==0
def files(base):
 return {p.relative_to(base).as_posix():p for p in base.rglob('*') if p.is_file() and not p.is_symlink() and 'node_modules' not in p.parts}
baseline=files(BEFORE)
candidate=files(SOURCE)
assert not set(baseline)-set(candidate)
changed={rel for rel,p in candidate.items() if rel not in baseline or p.read_bytes()!=baseline[rel].read_bytes()}
assert changed==set(RELATIVE),sorted(changed)
preserved={}
for rel,p in baseline.items():
 assert (ACTUAL/rel).is_file() and (ACTUAL/rel).read_bytes()==p.read_bytes(),'Concurrent source change: '+rel
 if rel not in changed:preserved[rel]=p.read_bytes()
for rel in changed-set(baseline):
 assert not (ACTUAL/rel).exists(),'New path already exists: '+rel
current=set(subprocess.check_output(['rg','--files','apps/web/src','packages','scripts'],cwd=ACTUAL,text=True).splitlines())
assert not current-set(baseline),'New frontend inputs require current rebuild'
for rel in RELATIVE:
 overlay=ROOT/('evidence/v08/atlas-visual-227/alternatives/selected/changed-source/'+rel)
 if not overlay.exists():overlay=ROOT/('.artifacts/locale-copy-230/changed-source/'+rel)
 assert overlay.is_file() and overlay.read_bytes()==candidate[rel].read_bytes(),rel
dest=ACTUAL/'apps/web/dist'
observed={name:(dest/name).read_bytes() for name in ['index.html','sw.js']}
assert observed['index.html']==(BEFORE_DIST/'index.html').read_bytes()
assert observed['sw.js']==(BEFORE_DIST/'sw.js').read_bytes()
for name in ['icon.svg','manifest.webmanifest','reminders-sw.js']:
 assert (dest/name).read_bytes()==(DIST/name).read_bytes()
for name in ['exercise-media','third-party-notices']:
 assert os.path.samefile(DIST/name,dest/name)
def entries(html):return re.findall(r'(?:src|href)="(/assets/[^"]+)"',html)
new=(DIST/'index.html').read_text()
assert entries(new) and entries(new)!=entries(observed['index.html'].decode())
service_env={**os.environ,'XDG_RUNTIME_DIR':'/run/user/'+str(os.getuid()),'DBUS_SESSION_BUS_ADDRESS':'unix:path=/run/user/'+str(os.getuid())+'/bus'}
def service():
 text=subprocess.check_output(['systemctl','--user','show','training-atlas-api-main.service','--property=MainPID,ActiveState,SubState,ExecMainStartTimestamp,FragmentPath'],env=service_env,text=True)
 return dict(line.split('=',1) for line in text.splitlines() if '=' in line)
def get(route):
 try:
  with urllib.request.urlopen('http://127.0.0.1:3001'+route,timeout=30) as response:return response.status,response.read()
 except urllib.error.HTTPError as error:return error.code,error.read()
backend=service()
assert backend['ActiveState']=='active'
status,body=get('/v1/config')
assert status==200 and json.loads(body)['devAuth'] is False
assert get('/v1/sync/pull')[0]==401
assert get('/')[1]==observed['index.html']
assert all((dest/name).read_bytes()==raw for name,raw in observed.items())
assert all((ACTUAL/rel).read_bytes()==p.read_bytes() for rel,p in baseline.items())
OUT.mkdir()
def save(name,value):(OUT/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
patch=[]
for rel in RELATIVE:
 old=baseline[rel].read_bytes() if rel in baseline else b''
 new_bytes=candidate[rel].read_bytes()
 for side,raw in [('source-before',old),('source-after',new_bytes)]:
  p=OUT/side/rel;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(raw)
 target=ACTUAL/rel;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(new_bytes)
 patch.extend(difflib.unified_diff(old.decode().splitlines(True),new_bytes.decode().splitlines(True),fromfile='a/'+rel if rel in baseline else '/dev/null',tofile='b/'+rel))
(DOC/'atlas-actual-source.patch').write_text(''.join(patch))
for name,raw in observed.items():(OUT/('before-'+name)).write_bytes(raw)
copied=[]
for source in DIST.rglob('*'):
 if not source.is_file() or source.is_symlink():continue
 relative=source.relative_to(DIST)
 if str(relative) in ['index.html','sw.js']:continue
 target=dest/relative;target.parent.mkdir(parents=True,exist_ok=True)
 if not(target.exists() and os.path.samefile(source,target)):shutil.copy2(source,target)
 assert target.read_bytes()==source.read_bytes()
 copied.append(str(relative))
for name in ['index.html','sw.js']:
 temporary=dest/(name+'.productive-ui231-next')
 shutil.copy2(DIST/name,temporary);os.replace(temporary,dest/name)
assert all((ACTUAL/rel).read_bytes()==raw for rel,raw in preserved.items())
assert all((ACTUAL/rel).read_bytes()==candidate[rel].read_bytes() for rel in RELATIVE)
assert service()==backend
http=[]
for route in ['/',*entries(new),'/sw.js']:
 status,body=get(route)
 expected=(DIST/('index.html' if route=='/' else route.lstrip('/'))).read_bytes()
 row={'path':route,'status':status,'bytes':len(body),'completeBuiltBytesEqual':body==expected}
 http.append(row);assert status==200 and row['completeBuiltBytesEqual']
receipt={'at':datetime.now(timezone.utc).isoformat(),'complete':True,'changedSourceFiles':RELATIVE,'unchangedCapturedFiles':len(preserved),'oldEntries':entries(observed['index.html'].decode()),'newEntries':entries(new),'copiedAssets':copied,'previousAssetsRetained':True,'sameBackendServiceAndProcess':True,'backendRestarted':False,'backendConfigurationWrites':False,'databaseWrites':False,'actualGitOperations':False,'http':http,'nativeProof':'../atlas-native/candidate-final-2/report.json','edgeProof':'../../../atlas-visual-227/runs/edges-2/result.json'}
save('deployment.json',receipt)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
 try:
  page=browser.new_page(viewport={'width':390,'height':844});errors=[];writes=[]
  page.on('pageerror',lambda error:errors.append(str(error)))
  page.on('request',lambda request:writes.append({'method':request.method,'path':request.url.split('?')[0]}) if request.method in ['POST','PUT','PATCH','DELETE'] and '/v1/' in request.url else None)
  response=page.goto('https://app.training-atlas.workers.dev/',wait_until='networkidle',timeout=45000)
  loaded=page.locator('script[src],link[rel=stylesheet],link[rel=modulepreload]').evaluate_all('(nodes)=>nodes.map(node=>new URL(node.src||node.href).pathname)')
  result={'url':page.url,'status':response.status,'loadedEntries':loaded,'expectedEntries':entries(new),'pageErrors':errors,'observedDataWriteRequests':writes,'exactEntriesLoaded':all(path in loaded for path in entries(new))}
  page.screenshot(path=str(OUT/'public-current-phone.png'))
  save('public-browser.json',result)
  assert response.status==200 and result['exactEntriesLoaded'] and not errors and not writes
 finally:browser.close()
print('ATLAS231_DELIVERED '+json.dumps({'newEntries':receipt['newEntries'],'changedSourceFiles':RELATIVE,'unchangedCapturedFiles':len(preserved),'sameBackend':True}))
