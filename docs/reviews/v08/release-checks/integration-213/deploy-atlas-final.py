#!/usr/bin/env python3
"""Deploy the verified Atlas 213 frontend onto the current source tree."""
from pathlib import Path
from datetime import datetime, timezone
import json, subprocess, urllib.request, urllib.error, re, os, shutil, difflib
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui'); A=Path('/home/nvidia/ping/training-atlas')
D=R/'docs/reviews/v08/release-checks/integration-213'; E=R/'evidence/v08/release-checks/integration-213'
Q=E/'atlas/qualified'; W=R/'.artifacts/release-integration-213'
S=W/'atlas-source-qualified'; BASE=W/'atlas-source-before-qualified'; B=W/'atlas-dist-final'
I=json.loads((Q/'final-source-inputs.json').read_text()); F=json.loads((Q/'final-build-results.json').read_text())
PROOF=json.loads((E/'atlas-native-final/complete-native-proof.json').read_text())
HEALTH=json.loads((E/'atlas-native/populated-health-proof.json').read_text())
assert F['complete'] and all(x['exitCode']==0 for x in F['steps'])
assert F['module']=='index-D3Ba9NyV.js' and PROOF['complete'] and PROOF['entry']==F['module']
assert HEALTH['complete']
assert shutil.disk_usage('/').used/shutil.disk_usage('/').total<0.8
out=E/'atlas-deployment'; out.mkdir(exist_ok=False)
def save(name,value):(out/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
scoped={x['path'] for x in I['changes']}; assert len(scoped)==13
preserved={}; late=[]
for item in I['files']:
 rel=item['path']
 if rel in scoped:continue
 actual=A/rel
 assert actual.is_file(), 'Missing current source: '+rel
 raw=actual.read_bytes(); captured=(BASE/rel).read_bytes()
 if raw!=captured:
  assert rel in ['tests/coach-recovery.test.ts','tests/history-properties-health-semantics.test.ts'], 'New build input: '+rel
  late.append(rel)
 preserved[rel]=raw
captured={x['path'] for x in I['files']}
for folder in ['apps/web/src','apps/web/public','packages']:
 if not (A/folder).exists():continue
 current=subprocess.check_output(['rg','--files',folder],cwd=A,text=True).splitlines()
 added=[rel for rel in current if (A/rel).is_file() and Path(rel).suffix in {'.ts','.tsx','.js','.jsx','.css','.json','.html','.svg'} and rel not in captured]
 if folder=='apps/web/public':
  for rel in added:
   target=B/Path(rel).relative_to('apps/web/public')
   assert target.is_file() and target.read_bytes()==(A/rel).read_bytes(), 'Public asset differs from tested build: '+rel
   preserved[rel]=(A/rel).read_bytes()
 else:
  assert not added, ('New build input requires compilation',added)
changes=[]
for item in I['changes']:
 rel=item['path']; pre=Q/'current-preimages'/rel
 before=pre.read_bytes() if item['beforeBytes'] is not None else None
 actual=(A/rel).read_bytes() if (A/rel).exists() else None
 after=(Q/'final-postimages'/rel).read_bytes()
 assert actual==before, 'Concurrent scoped source edit: '+rel
 assert (S/rel).read_bytes()==after
 changes.append((rel,before,after))
dest=A/'apps/web/dist'
# A concurrent build changed the static entry at 18:59 UTC; all frontend/build
# inputs still equal the tested capture. Preserve its exact current entries.
observed={name:(dest/name).read_bytes() for name in ['index.html','sw.js']}
for name,raw in observed.items():(out/('before-'+name)).write_bytes(raw)
env={**os.environ,'XDG_RUNTIME_DIR':'/run/user/'+str(os.getuid()),'DBUS_SESSION_BUS_ADDRESS':'unix:path=/run/user/'+str(os.getuid())+'/bus'}
def service():
 p=subprocess.run(['systemctl','--user','show','training-atlas-api-main.service','--property=MainPID,ActiveState,SubState,ExecMainStartTimestamp,FragmentPath'],env=env,text=True,capture_output=True,check=True)
 return dict(line.split('=',1)for line in p.stdout.splitlines()if '='in line)
def get(endpoint):
 try:
  with urllib.request.urlopen('http://127.0.0.1:3001'+endpoint,timeout=30)as response:return response.status,response.read()
 except urllib.error.HTTPError as e:return e.code,e.read()
backend=service();assert backend['ActiveState']=='active'
status,config=get('/v1/config');assert status==200 and json.loads(config)['devAuth']is False
assert get('/v1/sync/pull')[0]==401
for rel,before,after in changes:
 assert ((A/rel).read_bytes()if(A/rel).exists()else None)==before
for name,raw in observed.items():assert(dest/name).read_bytes()==raw
patch=[]
for rel,before,after in changes:
 if before is not None:
  pre=out/'source-before'/rel;pre.parent.mkdir(parents=True,exist_ok=True);pre.write_bytes(before)
 post=out/'source-after'/rel;post.parent.mkdir(parents=True,exist_ok=True);post.write_bytes(after)
 (A/rel).parent.mkdir(parents=True,exist_ok=True);(A/rel).write_bytes(after)
 patch.extend(difflib.unified_diff((before or b'').decode().splitlines(True),after.decode().splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
(D/'atlas-actual-source.patch').write_text(''.join(patch))
assert all((A/rel).read_bytes()==raw for rel,raw in preserved.items())
def entries(text):return re.findall(r'(?:src|href)="(/assets/[^"]+)"',text)
new=(B/'index.html').read_text();copied=[]
for source in B.rglob('*'):
 if not source.is_file():continue
 rel=source.relative_to(B)
 if str(rel)in ['index.html','sw.js']:continue
 target=dest/rel;target.parent.mkdir(parents=True,exist_ok=True)
 if not(target.exists()and os.path.samefile(source,target)):shutil.copy2(source,target)
 assert target.read_bytes()==source.read_bytes();copied.append(str(rel))
for name in ['index.html','sw.js']:
 temporary=dest/(name+'.pui-integration213-next')
 shutil.copy2(B/name,temporary);os.replace(temporary,dest/name)
 assert(dest/name).read_bytes()==(B/name).read_bytes()
http=[]
for endpoint in ['/',*entries(new),'/v1/config','/v1/sync/pull']:
 status,body=get(endpoint);item={'path':endpoint,'status':status,'bytes':len(body)}
 if endpoint=='/v1/config':item['devAuth']=json.loads(body)['devAuth'];assert item['devAuth']is False
 if endpoint=='/'or endpoint.startswith('/assets/'):
  item['completeBuiltBytesEqual']=body==(B/('index.html'if endpoint=='/'else endpoint.lstrip('/'))).read_bytes()
  assert status==200 and item['completeBuiltBytesEqual']
 if endpoint=='/v1/sync/pull':assert status==401
 http.append(item)
assert service()==backend
assert all((A/rel).read_bytes()==raw for rel,raw in preserved.items())
record={'at':datetime.now(timezone.utc).isoformat(),'publicUrl':'https://app.training-atlas.workers.dev/','module':F['module'],'source':str(S),'dist':str(B),'nativeProof':'../atlas-native-final/complete-native-proof.json','changedSourceFiles':sorted(scoped),'otherCapturedFilesUnchanged':len(preserved),'concurrentChangesPreserved':I['concurrentChangesFrom208Input'],'lateTestEditsPreserved':late,'oldEntries':entries(observed['index.html'].decode()),'newEntries':entries(new),'copiedAssets':copied,'previousAssetsRetained':True,'sameBackendServiceAndProcess':True,'backendRestarted':False,'backendConfigurationWrites':False,'databaseWrites':False,'actualGitOperations':False,'http':http}
save('deployment.json',record)
print('ATLAS213_DEPLOYED',json.dumps({'module':record['module'],'changedFiles':len(scoped),'lateTestEditsPreserved':late}),flush=True)
with sync_playwright()as pw:
 browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
 try:
  page=browser.new_page(viewport={'width':390,'height':844});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  response=page.goto(record['publicUrl'],wait_until='networkidle',timeout=45000)
  scripts=page.locator('script[src]').evaluate_all('(es)=>es.map(e=>new URL(e.src).pathname)')
  styles=page.locator('link[rel=stylesheet]').evaluate_all('(es)=>es.map(e=>new URL(e.href).pathname)')
  result={'at':datetime.now(timezone.utc).isoformat(),'url':page.url,'status':response.status,'title':page.title(),'pageErrors':errors,'scripts':scripts,'stylesheets':styles,'exactEntriesLoaded':all(p in scripts+styles for p in entries(new)),'devAuth':page.request.get(record['publicUrl']+'v1/config').json()['devAuth']}
  page.screenshot(path=str(out/'public-current-phone.png'));save('public-browser.json',result)
  assert response.status==200 and not errors and result['exactEntriesLoaded']and result['devAuth']is False,result
  print('PUBLIC_ATLAS213',json.dumps(result,ensure_ascii=False),flush=True)
 finally:browser.close()
