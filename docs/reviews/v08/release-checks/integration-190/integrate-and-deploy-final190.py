#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,urllib.request,urllib.error,re,os,shutil,difflib
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/training-atlas')
D=R/'docs/reviews/v08/release-checks/integration-190';E=R/'evidence/v08/release-checks/integration-190'
M=json.loads((R/'docs/reviews/v08/atlas-evolution-185/changed-source-manifest.json').read_text())
S=R/'.artifacts/release-integration-190/source-final';BUILD=R/'.artifacts/release-integration-190/dist-final'
INPUTS=json.loads((E/'merged-source-inputs.json').read_text())
FINAL=json.loads((E/'final-build-results.json').read_text())
NATIVE=json.loads((E/'native-final-qualified/verification.json').read_text())
assert FINAL['complete']and NATIVE['complete']and NATIVE['pendingForm']['controls']==83 and NATIVE['pendingForm']['completeFieldsEqual']
assert NATIVE['module']=='index-CEogAmdy.js'and NATIVE['ownedBrowserClosed']and NATIVE['ownedPortClosed']
COLD=json.loads((E/'native-final-cold/verification.json').read_text())
assert COLD['complete']and COLD['coldBrowserClosed']and COLD['ownedPortClosed']and not COLD['remainingOwnedChrome']and COLD['coldPendingForm']['completeFieldsEqual']
for p in [D,E,E/'deployment']:p.mkdir(parents=True,exist_ok=True)
def save(name,value):(E/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
disk=subprocess.check_output(['df','-P','/'],text=True);assert int(disk.splitlines()[1].split()[4].strip('%'))<80
assert M['module']=='index-DgaqTZDt.js'and M['build']['exitCode']==0 and M['typecheck']['exitCode']==0
cases=json.loads((R/'evidence/v08/atlas-evolution-185/native-case-results.json').read_text())
required=['final-online','final-cold-original','final-cold-candidate','final-reconnected']
for name in required:
 case=next(x for x in cases if x['case']==name)
 assert all(case[k]for k in ['recordOrderAndIDsEqual','allDataObjectsAndArrayOrderEqual','allRevisionsEqual','allRecordTimestampsEqual'])
 assert sum(case['sourceCounts'].values())==86 and len(case['media'])==2 and all(x['allBytesEqual']and x['sourceEqualsCompleteOriginal']and x['restoredEqualsCompleteOriginal']for x in case['media'])
dest=A/'apps/web/dist';assert (dest/'index.html').read_bytes()==(E/'observed-current-index.html').read_bytes(),'Concurrent deployment'
assert not(E/'source-preimages').exists()
scoped={x['path']for x in M['changedFiles']};changes=[];preserved={}
for rel in subprocess.check_output(['rg','--files','apps/web/src','packages'],cwd=A,text=True).splitlines():
 p=A/rel
 if p.is_file()and p.suffix in {'.ts','.tsx','.js','.jsx','.css','.json','.html'}and rel not in scoped:preserved[rel]=p.read_bytes()
assert all((S/rel).is_file()and (S/rel).read_bytes()==raw for rel,raw in preserved.items()),'New concurrent source change requires a new build'
concurrent=INPUTS['concurrentChangesIncluded']
for item in M['changedFiles']:
 rel=item['path'];target=A/rel;before=Path(item['preimage']).read_bytes();after=(S/rel).read_bytes()
 expected=E/'opfs-cache-after.ts'if rel=='apps/web/src/lib/offline-backup.ts'else Path(item['after'])
 assert after==expected.read_bytes(),'Frozen final differs: '+rel
 assert target.read_bytes()==before,'Concurrent source change: '+rel
 assert (S/rel).read_bytes()==after,'Frozen final source differs: '+rel
 pre=E/'source-preimages'/rel;post=E/'source-after'/rel
 pre.parent.mkdir(parents=True,exist_ok=True);post.parent.mkdir(parents=True,exist_ok=True);pre.write_bytes(before);post.write_bytes(after)
 changes.append((target,before,after))
env={**os.environ,'XDG_RUNTIME_DIR':'/run/user/'+str(os.getuid()),'DBUS_SESSION_BUS_ADDRESS':'unix:path=/run/user/'+str(os.getuid())+'/bus'}
def service():
 result=subprocess.run(['systemctl','--user','show','training-atlas-api-main.service','--property=MainPID,ActiveState,SubState,ExecMainStartTimestamp,FragmentPath'],env=env,capture_output=True,text=True,check=True)
 return dict(line.split('=',1)for line in result.stdout.splitlines()if '='in line)
def process_env(pid):return dict(piece.decode().split('=',1)for piece in Path('/proc/'+str(pid)+'/environ').read_bytes().split(b'\0')if b'='in piece)
state=service();private=process_env(state['MainPID']);assert private.get('LOCAL_DEV_AUTH_ENABLED')=='false'and not private.get('DEV_AUTH_SECRET')
config=Path('/home/nvidia/.config/training-atlas/api-main.env');config_before=config.read_bytes()
for target,before,after in changes:assert target.read_bytes()==before
patch=[]
for target,before,after in changes:
 target.write_bytes(after)
 patch.extend(difflib.unified_diff(before.decode().splitlines(True),after.decode().splitlines(True),fromfile='a/'+str(target.relative_to(A)),tofile='b/'+str(target.relative_to(A)),n=3))
assert all((A/rel).read_bytes()==raw for rel,raw in preserved.items())
(D/'actual-source.patch').write_text(''.join(patch))
save('source-integration',{'at':datetime.now(timezone.utc).isoformat(),'changedFiles':[str(p.relative_to(A))for p,_,_ in changes],'changedCount':len(changes),'allPreimagesMatched':True,'allPostimagesMatchFrozenFinal190':True,'otherSourceFilesPreserved':len(preserved),'concurrentSourceChangesPreserved':concurrent,'actualGitOperations':False,'df':disk})
def entries(html):return re.findall(r'(?:src|href)="(/assets/[^"]+)"',html)
old=(dest/'index.html').read_text();new=(BUILD/'index.html').read_text()
for name in ['index.html','sw.js']:
 shutil.copy2(dest/name,E/'deployment'/('before-'+name))
copied=[]
for source in BUILD.rglob('*'):
 if not source.is_file():continue
 rel=source.relative_to(BUILD)
 if str(rel)in ['index.html','sw.js']:continue
 target=dest/rel;target.parent.mkdir(parents=True,exist_ok=True)
 if not(target.exists()and os.path.samefile(source,target)):shutil.copy2(source,target)
 assert target.read_bytes()==source.read_bytes();copied.append(str(rel))
for name in ['index.html','sw.js']:
 temporary=dest/(name+'.pui-integration190-next');shutil.copy2(BUILD/name,temporary);os.replace(temporary,dest/name);assert(dest/name).read_bytes()==(BUILD/name).read_bytes()
http=[]
for endpoint in ['/',*entries(new),'/v1/config','/v1/sync/pull']:
 try:
  with urllib.request.urlopen('http://127.0.0.1:3001'+endpoint,timeout=30)as response:status=response.status;body=response.read()
  item={'path':endpoint,'status':status,'bytes':len(body)}
  if endpoint=='/v1/config':item['devAuth']=json.loads(body)['devAuth'];assert item['devAuth']is False
  if endpoint=='/'or endpoint.startswith('/assets/'):
   item['matchesBuiltBytes']=body==(BUILD/('index.html'if endpoint=='/'else endpoint.lstrip('/'))).read_bytes();assert item['matchesBuiltBytes']
 except urllib.error.HTTPError as error:item={'path':endpoint,'status':error.code}
 http.append(item)
assert all(x['status']==200 for x in http if x['path']!='/v1/sync/pull')
assert next(x for x in http if x['path']=='/v1/sync/pull')['status']==401
assert service()==state and process_env(state['MainPID'])==private and config.read_bytes()==config_before
assert all((A/rel).read_bytes()==raw for rel,raw in preserved.items())
record={'publishedAt':datetime.now(timezone.utc).isoformat(),'publicUrl':'https://app.training-atlas.workers.dev/','exactFrozenBuild':str(BUILD),'sourceManifest':str(R/'docs/reviews/v08/atlas-evolution-185/changed-source-manifest.json'),'nativeMergedVerification':str(E/'native-final-qualified/verification.json'),'additionalSourceFix':str(D/'opfs-cache-lifetime.patch'),'preservedConcurrentFiles':concurrent,'oldEntries':entries(old),'newEntries':entries(new),'copiedFiles':copied,'previousAssetsRetained':True,'sameBackendProcess':True,'serviceUnchanged':True,'environmentUnchanged':True,'configurationUnchanged':True,'backendRestarted':False,'databaseWrites':False,'actualGitOperations':False,'http':http}
save('deployment/deployment',record);print('ATLAS190_DEPLOYED',record['newEntries'],flush=True)
with sync_playwright()as pw:
 browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
 try:
  page=browser.new_page(viewport={'width':390,'height':844});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  response=page.goto(record['publicUrl'],wait_until='networkidle',timeout=45000)
  scripts=page.locator('script[src]').evaluate_all('(es)=>es.map(e=>new URL(e.src).pathname)')
  styles=page.locator('link[rel=stylesheet]').evaluate_all('(es)=>es.map(e=>new URL(e.href).pathname)')
  result={'at':datetime.now(timezone.utc).isoformat(),'url':page.url,'status':response.status,'title':page.title(),'pageErrors':errors,'scripts':scripts,'stylesheets':styles,'entriesLoaded':all(p in scripts+styles for p in entries(new)),'devAuth':page.request.get(record['publicUrl']+'v1/config').json()['devAuth']}
  page.screenshot(path=str(E/'deployment/public-current-phone.png'));save('deployment/public-browser',result)
  assert response.status==200 and not errors and result['entriesLoaded']and result['devAuth']is False,result
  print('PUBLIC_ATLAS190',json.dumps(result,ensure_ascii=False),flush=True)
 finally:browser.close()
