#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime, timezone
import json, subprocess, urllib.request, urllib.error, re, os, shutil, difflib
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui'); A=Path('/home/nvidia/ping/training-atlas')
D=R/'docs/reviews/v08/release-checks/integration-202'; E=R/'evidence/v08/release-checks/integration-202'
Q=E/'atlas/qualified'; W=R/'.artifacts/release-integration-202'
S=W/'atlas-source-current'; B=W/'atlas-dist-current'; N=E/'atlas-native-current'
I=json.loads((Q/'current-source-inputs.json').read_text())
F=json.loads((Q/'build-results.json').read_text())
PROOF=json.loads((N/'10-complete-native-proof.json').read_text())
assert F['complete'] and all(s['exitCode']==0 for s in F['steps'])
assert F['module']=='index-fZbC-Kf9.js'
assert PROOF['integration202Complete'], 'Complete native proof must pass first'
for step in range(1,6):
 text=(E/('atlas-native-stage%02d-root.log'%step)).read_text()
 records=[json.loads(line) for line in text.splitlines() if line.startswith('{"ok":')]
 assert records and records[-1]['ok'], (step,text)
out=E/'atlas-deployment'; out.mkdir(exist_ok=False)
def save(name,value):(out/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
disk=subprocess.check_output(['df','-P','/'],text=True)
assert int(disk.splitlines()[1].split()[4].strip('%'))<80
scoped={x['path'] for x in I['changes']}
assert len(scoped)==4
preserved={}
for item in I['files']:
 rel=item['path']
 if rel in scoped:continue
 assert (A/rel).is_file() and (A/rel).read_bytes()==(S/rel).read_bytes(), 'Concurrent source change: '+rel
 preserved[rel]=(A/rel).read_bytes()
captured={x['path'] for x in I['files']}
for folder in ['apps/web/src','packages']:
 current=subprocess.check_output(['rg','--files',folder],cwd=A,text=True).splitlines()
 added=[rel for rel in current if (A/rel).is_file() and Path(rel).suffix in {'.ts','.tsx','.js','.jsx','.css','.json','.html'} and rel not in captured]
 assert not added, ('New source files need a fresh build',added)
changes=[]
for rel in sorted(scoped):
 before=(Q/'current-preimages'/rel).read_bytes(); after=(Q/'merged-postimages'/rel).read_bytes()
 assert (A/rel).read_bytes()==before, 'Concurrent scoped change: '+rel
 assert (S/rel).read_bytes()==after
 changes.append((rel,before,after))
dest=A/'apps/web/dist'
for name in ['index.html','sw.js']:
 assert (dest/name).read_bytes()==(Q/('observed-'+name)).read_bytes(), 'Concurrent frontend deployment: '+name
env={**os.environ,'XDG_RUNTIME_DIR':'/run/user/'+str(os.getuid()),'DBUS_SESSION_BUS_ADDRESS':'unix:path=/run/user/'+str(os.getuid())+'/bus'}
def service():
 p=subprocess.run(['systemctl','--user','show','training-atlas-api-main.service','--property=MainPID,ActiveState,SubState,ExecMainStartTimestamp,FragmentPath'],env=env,text=True,capture_output=True,check=True)
 return dict(line.split('=',1)for line in p.stdout.splitlines()if '='in line)
def get(endpoint):
 try:
  with urllib.request.urlopen('http://127.0.0.1:3001'+endpoint,timeout=30)as response:return response.status,response.read()
 except urllib.error.HTTPError as e:return e.code,e.read()
backend=service(); assert backend['ActiveState']=='active'
status,config=get('/v1/config'); assert status==200 and json.loads(config)['devAuth']is False
assert get('/v1/sync/pull')[0]==401
# Exact current preimages were captured after concurrent user edits and tested in this merged build.
for rel,before,after in changes:assert (A/rel).read_bytes()==before
patch=[]
for rel,before,after in changes:
 pre=out/'source-before'/rel;post=out/'source-after'/rel
 pre.parent.mkdir(parents=True,exist_ok=True);post.parent.mkdir(parents=True,exist_ok=True)
 pre.write_bytes(before);post.write_bytes(after);(A/rel).write_bytes(after)
 patch.extend(difflib.unified_diff(before.decode().splitlines(True),after.decode().splitlines(True),fromfile='a/'+rel,tofile='b/'+rel))
(D/'atlas-actual-source.patch').write_text(''.join(patch))
assert all((A/rel).read_bytes()==raw for rel,raw in preserved.items())
def entries(text):return re.findall(r'(?:src|href)="(/assets/[^"]+)"',text)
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
 temporary=dest/(name+'.pui-integration202-next')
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
record={'at':datetime.now(timezone.utc).isoformat(),'publicUrl':'https://app.training-atlas.workers.dev/','module':F['module'],'source':str(S),'dist':str(B),'nativeProof':str(N/'10-complete-native-proof.json'),'changedSourceFiles':sorted(scoped),'otherCapturedFilesUnchanged':len(preserved),'concurrentChangesPreserved':I['concurrentChangesFrom196Input'],'oldEntries':entries(old),'newEntries':entries(new),'copiedAssets':copied,'previousAssetsRetained':True,'sameBackendServiceAndProcess':True,'backendRestarted':False,'backendConfigurationWrites':False,'databaseWrites':False,'actualGitOperations':False,'http':http}
save('deployment.json',record)
print('ATLAS202_DEPLOYED',json.dumps({'module':record['module'],'changedSourceFiles':record['changedSourceFiles']}),flush=True)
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
  print('PUBLIC_ATLAS202',json.dumps(result,ensure_ascii=False),flush=True)
 finally:browser.close()
