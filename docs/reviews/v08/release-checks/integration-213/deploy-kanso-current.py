#!/usr/bin/env python3
"""Apply the verified six-file Kanso frontend on the current actual tree."""
from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,urllib.request,urllib.error,re,os,shutil,difflib
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/kanso')
D=R/'docs/reviews/v08/release-checks/integration-213';E=R/'evidence/v08/release-checks/integration-213'
W=R/'.artifacts/release-integration-213';S=W/'kanso-source-current';BASE=W/'kanso-source-before-current';B=W/'kanso-dist-current';Q=E/'kanso/qualified'
I=json.loads((Q/'source-inputs.json').read_text());F=json.loads((Q/'build-results.json').read_text());N=json.loads((E/'kanso-native/complete-proof.json').read_text())
assert F['complete']and all(x['exitCode']==0 for x in F['steps'])
assert N['complete']and N['entry']=='/assets/index-Blfb4OIZ.js'
assert any(x['stage']=='08-independent-restore'and x['allAuthoredStateAndOriginalsExact']for x in N['stages'])
assert any(x['stage']=='restored-next-save'and x['completeEditorExact']and x['unfinishedDraftExact']for x in N['stages'])
assert shutil.disk_usage('/').used/shutil.disk_usage('/').total<.8
out=E/'kanso-deployment';out.mkdir(exist_ok=False)
def save(name,value):(out/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
scoped={x['path']for x in I['changes']};assert len(scoped)==6
preserved={}
for item in I['files']:
 rel=item['path'];before=(BASE/rel).read_bytes()
 assert(A/rel).is_file()and(A/rel).read_bytes()==before,'Concurrent source change: '+rel
 if rel not in scoped:
  assert(S/rel).read_bytes()==before;preserved[rel]=before
captured={x['path']for x in I['files']}
for folder in ['src','public','shared','scripts']:
 current=set(subprocess.check_output(['rg','--files',folder],cwd=A,text=True).splitlines())
 assert current=={rel for rel in captured if rel.startswith(folder+'/')},('Source inventory changed',folder)
changes=[]
for item in I['changes']:
 rel=item['path'];before=(Q/'preimages'/rel).read_bytes();after=(Q/'postimages'/rel).read_bytes()
 assert(A/rel).read_bytes()==before and(S/rel).read_bytes()==after
 changes.append((rel,before,after))
dest=A/'dist';observed={name:(dest/name).read_bytes()for name in ['index.html','sw.js']}
env={**os.environ,'XDG_RUNTIME_DIR':'/run/user/'+str(os.getuid()),'DBUS_SESSION_BUS_ADDRESS':'unix:path=/run/user/'+str(os.getuid())+'/bus'}
def service():
 p=subprocess.run(['systemctl','--user','show','kanso.service','--property=MainPID,ActiveState,SubState,ExecMainStartTimestamp,FragmentPath'],env=env,text=True,capture_output=True,check=True)
 return dict(line.split('=',1)for line in p.stdout.splitlines()if '='in line)
def get(route):
 try:
  with urllib.request.urlopen('http://127.0.0.1:4310'+route,timeout=30)as response:return response.status,response.read()
 except urllib.error.HTTPError as e:return e.code,e.read()
backend=service();assert backend['ActiveState']=='active'
status,body=get('/');assert status==200 and body==observed['index.html']
for rel,before,after in changes:assert(A/rel).read_bytes()==before
for name,raw in observed.items():assert(dest/name).read_bytes()==raw
patch=[]
for rel,before,after in changes:
 for side,raw in [('source-before',before),('source-after',after)]:
  p=out/side/rel;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(raw)
 (A/rel).write_bytes(after)
 patch.extend(difflib.unified_diff(before.decode().splitlines(True),after.decode().splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
(D/'kanso-actual-source.patch').write_text(''.join(patch))
assert all((A/rel).read_bytes()==raw for rel,raw in preserved.items())
def entries(html):return re.findall(r'(?:src|href)="(/assets/[^"]+)"',html)
new=(B/'index.html').read_text();copied=[]
for name,raw in observed.items():(out/('before-'+name)).write_bytes(raw)
for source in B.rglob('*'):
 if not source.is_file():continue
 rel=source.relative_to(B)
 if str(rel)in ['index.html','sw.js']:continue
 target=dest/rel;target.parent.mkdir(parents=True,exist_ok=True)
 if not(target.exists()and os.path.samefile(source,target)):shutil.copy2(source,target)
 assert target.read_bytes()==source.read_bytes();copied.append(str(rel))
for name in ['index.html','sw.js']:
 temp=dest/(name+'.pui-integration213-next');shutil.copy2(B/name,temp);os.replace(temp,dest/name)
 assert(dest/name).read_bytes()==(B/name).read_bytes()
http=[]
for endpoint in ['/',*entries(new),'/sw.js']:
 status,body=get(endpoint);expected=B/('index.html'if endpoint=='/'else endpoint.lstrip('/'))
 item={'path':endpoint,'status':status,'bytes':len(body),'completeBuiltBytesEqual':body==expected.read_bytes()}
 assert status==200 and item['completeBuiltBytesEqual'];http.append(item)
assert service()==backend
assert all((A/rel).read_bytes()==raw for rel,raw in preserved.items())
record={'at':datetime.now(timezone.utc).isoformat(),'complete':True,'url':'http://127.0.0.1:4310/','entry':N['entry'],'source':str(S),'dist':str(B),'nativeProof':'../kanso-native/complete-proof.json','changedSourceFiles':sorted(scoped),'otherCapturedFilesUnchanged':len(preserved),'concurrentChangesPreserved':I['concurrentChangesPreserved'],'oldEntries':entries(observed['index.html'].decode()),'newEntries':entries(new),'copiedFiles':copied,'previousAssetsRetained':True,'sameBackendServiceAndProcess':True,'backendRestarted':False,'backendConfigurationWrites':False,'databaseWrites':False,'actualGitOperations':False,'http':http}
save('deployment.json',record);print('KANSO213_DEPLOYED',json.dumps({'entry':N['entry'],'changedSourceFiles':sorted(scoped)}),flush=True)
with sync_playwright()as pw:
 browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
 try:
  page=browser.new_page(viewport={'width':390,'height':844});errors=[];writes=[]
  page.on('pageerror',lambda error:errors.append(str(error)))
  page.on('request',lambda request:writes.append({'method':request.method,'path':request.url.split('?')[0]})if request.method in ['POST','PUT','PATCH','DELETE']and'/api/'in request.url else None)
  response=page.goto(record['url'],wait_until='domcontentloaded',timeout=45000);page.wait_for_timeout(1500)
  scripts=page.locator('script[src]').evaluate_all('(es)=>es.map(e=>new URL(e.src).pathname)')
  styles=page.locator('link[rel=stylesheet],link[rel=modulepreload]').evaluate_all('(es)=>es.map(e=>new URL(e.href).pathname)')
  observation={'at':datetime.now(timezone.utc).isoformat(),'complete':response.status==200 and not errors and not writes and all(x in scripts+styles for x in entries(new)),'url':page.url,'status':response.status,'pageErrors':errors,'scripts':scripts,'stylesheetsAndPreloads':styles,'exactEntriesLoaded':all(x in scripts+styles for x in entries(new)),'observedDataWriteRequests':writes}
  save('browser.json',observation);assert observation['complete'],observation
  print('KANSO213_BROWSER',json.dumps(observation,ensure_ascii=False),flush=True)
 finally:browser.close()
