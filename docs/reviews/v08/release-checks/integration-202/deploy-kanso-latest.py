#!/usr/bin/env python3
"""Deploy the verified current Kanso frontend without restarting its backend."""
from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,urllib.request,urllib.error,re,os,shutil,difflib
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/kanso')
D=R/'docs/reviews/v08/release-checks/integration-202';E=R/'evidence/v08/release-checks/integration-202'
W=R/'.artifacts/release-integration-202';S=W/'kanso-source-latest-stable';B=W/'kanso-dist-latest-stable'
I=json.loads((E/'kanso/latest-stable-source-build/verification.json').read_text())
N=json.loads((E/'kanso-latest-native-completion/verification.json').read_text())
assert I['complete'] and all(x['exit']==0 for x in I['commands'])
assert N['complete'] and N['exactCandidateEntry']=='/assets/index-Cxi0QbWP.js'
F=json.loads((E/'kanso-latest-fresh-restore/verification.json').read_text())
assert F['complete'] and F['exactCandidateEntry']==N['exactCandidateEntry']
assert F['nextEdit']['saveReloadExact'] and all(F['ownedPortsClosed'].values())
assert all(N['ownedPortsClosed'].values()) and not N.get('chromeCleanupError')
assert N['originalSourceAudit']['allSevenOriginalNotesAndCompleteContentsPresent']
assert N['originalSourceAudit']['originalPendingCommittedWithExactMetadataAndBytes']
assert N['mergedWholeCold']['offlineBeforeFirstAppNavigation'] and N['mergedReconnect']['nativeImportAndPatchObserved']
out=E/'kanso-deployment';assert not out.exists();out.mkdir()
def save(name,value):(out/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
disk=subprocess.check_output(['df','-P','/'],text=True);assert int(disk.splitlines()[1].split()[4].strip('%'))<80
scoped={x['path'] for x in I['changedFiles']};assert len(scoped)==8
preserved={}
for item in I['capturedFiles']:
 rel=item['path'];before=(R/item['preimage']).read_bytes()
 assert (A/rel).is_file()and(A/rel).read_bytes()==before,'Concurrent source change: '+rel
 if rel not in scoped:
  assert (S/rel).read_bytes()==before
  preserved[rel]=before
captured={x['path']for x in I['capturedFiles']}
for folder in ['src','public','shared']:
 current={str(p.relative_to(A))for p in(A/folder).rglob('*')if p.is_file()}
 assert current=={rel for rel in captured if rel.startswith(folder+'/')},('Current source inventory changed',folder)
changes=[]
for item in I['changedFiles']:
 rel=item['path'];before=(R/item['preimage']).read_bytes()if item['preimage']else None
 if before is None:assert not(A/rel).exists(),'Concurrent new source file: '+rel
 else:assert(A/rel).read_bytes()==before
 after=(R/item['postimage']).read_bytes();assert(S/rel).read_bytes()==after
 changes.append((rel,before,after))
dest=A/'dist';observed=E/'kanso-latest-observed'
for name in ['index.html','sw.js']:assert(dest/name).read_bytes()==(observed/name).read_bytes(),'Concurrent frontend deployment: '+name
env={**os.environ,'XDG_RUNTIME_DIR':'/run/user/'+str(os.getuid()),'DBUS_SESSION_BUS_ADDRESS':'unix:path=/run/user/'+str(os.getuid())+'/bus'}
def service():
 p=subprocess.run(['systemctl','--user','show','kanso.service','--property=MainPID,ActiveState,SubState,ExecMainStartTimestamp,FragmentPath'],env=env,text=True,capture_output=True,check=True)
 return dict(line.split('=',1)for line in p.stdout.splitlines()if '='in line)
def get(route):
 try:
  with urllib.request.urlopen('http://127.0.0.1:4310'+route,timeout=30)as response:return response.status,response.read()
 except urllib.error.HTTPError as error:return error.code,error.read()
backend=service();assert backend['ActiveState']=='active'
status,before_html=get('/');assert status==200 and before_html==(dest/'index.html').read_bytes()
patch=[]
for rel,before,after in changes:
 if before is None:assert not(A/rel).exists()
 else:assert(A/rel).read_bytes()==before
for rel,before,after in changes:
 pre=out/'source-before'/rel;post=out/'source-after'/rel
 pre.parent.mkdir(parents=True,exist_ok=True);post.parent.mkdir(parents=True,exist_ok=True)
 if before is not None:pre.write_bytes(before)
 post.write_bytes(after);target=A/rel;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(after)
 patch.extend(difflib.unified_diff((before or b'').decode().splitlines(True),after.decode().splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
(D/'kanso-actual-source.patch').write_text(''.join(patch))
assert all((A/rel).read_bytes()==raw for rel,raw in preserved.items())
def entries(html):return re.findall(r'(?:src|href)="(/assets/[^"]+)"',html)
old=(dest/'index.html').read_text();new=(B/'index.html').read_text()
for name in ['index.html','sw.js']:shutil.copy2(dest/name,out/('before-'+name))
copied=[]
for source in B.rglob('*'):
 if not source.is_file():continue
 rel=source.relative_to(B)
 if str(rel)in ['index.html','sw.js']:continue
 target=dest/rel;target.parent.mkdir(parents=True,exist_ok=True)
 if not(target.exists()and os.path.samefile(source,target)):shutil.copy2(source,target)
 assert target.read_bytes()==source.read_bytes();copied.append(str(rel))
for name in ['index.html','sw.js']:
 temporary=dest/(name+'.pui-integration202-next');shutil.copy2(B/name,temporary);os.replace(temporary,dest/name)
 assert(dest/name).read_bytes()==(B/name).read_bytes()
http=[]
for endpoint in ['/',*entries(new),'/sw.js']:
 status,body=get(endpoint);expected=B/('index.html'if endpoint=='/'else endpoint.lstrip('/'))
 item={'path':endpoint,'status':status,'bytes':len(body),'completeBuiltBytesEqual':body==expected.read_bytes()}
 assert status==200 and item['completeBuiltBytesEqual'],item
 http.append(item)
assert service()==backend
assert all((A/rel).read_bytes()==raw for rel,raw in preserved.items())
record={'at':datetime.now(timezone.utc).isoformat(),'url':'http://127.0.0.1:4310/','entry':N['exactCandidateEntry'],'source':str(S),'dist':str(B),'nativeProof':'evidence/v08/release-checks/integration-202/kanso-latest-native-completion/verification.json','freshRestoreProof':'evidence/v08/release-checks/integration-202/kanso-latest-fresh-restore/verification.json','changedSourceFiles':sorted(scoped),'otherCapturedFilesUnchanged':len(preserved),'oldEntries':entries(old),'newEntries':entries(new),'copiedFiles':copied,'previousAssetsRetained':True,'sameBackendServiceAndProcess':True,'backendRestarted':False,'backendConfigurationWrites':False,'databaseWrites':False,'actualGitOperations':False,'http':http}
save('deployment.json',record);print('KANSO202_DEPLOYED',json.dumps({'entry':record['entry'],'changedSourceFiles':record['changedSourceFiles']}),flush=True)
with sync_playwright()as pw:
 browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
 try:
  context=browser.new_context(viewport={'width':390,'height':844});page=context.new_page();errors=[]
  page.on('pageerror',lambda error:errors.append(str(error)))
  response=page.goto(record['url'],wait_until='domcontentloaded',timeout=45000)
  page.wait_for_timeout(1500)
  scripts=page.locator('script[src]').evaluate_all('(es)=>es.map(e=>new URL(e.src).pathname)')
  styles=page.locator('link[rel=stylesheet],link[rel=modulepreload]').evaluate_all('(es)=>es.map(e=>new URL(e.href).pathname)')
  result={'at':datetime.now(timezone.utc).isoformat(),'url':page.url,'status':response.status,'title':page.title(),'pageErrors':errors,'scripts':scripts,'stylesheetsAndPreloads':styles,'exactEntriesLoaded':all(p in scripts+styles for p in entries(new)),'applicationDataMutations':False}
  page.screenshot(path=str(out/'current-phone.png'));save('browser.json',result)
  assert response.status==200 and not errors and result['exactEntriesLoaded'],result
  print('KANSO202_BROWSER',json.dumps(result,ensure_ascii=False),flush=True)
 finally:browser.close()
