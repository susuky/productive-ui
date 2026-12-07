#!/usr/bin/env python3
"""Publish the reviewed frontend into the existing container, retaining old assets."""
from pathlib import Path
import json,subprocess,urllib.request,re,datetime
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui')
W=R/'.artifacts/release-integration-168'; E=R/'evidence/v08/release-checks/integration-168/deployment'
E.mkdir(parents=True,exist_ok=True)
BUILD=W/'dist-integrated-actual';C='kanso-kanso-1'
def save(name,value):(E/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
def entries(html):return re.findall(r'(?:src|href)="(/assets/[^"]+)"',html)
def get(url):
 with urllib.request.urlopen(url,timeout=30) as response:return response.status,response.read()
checks=json.loads((R/'evidence/v08/release-checks/integration-168/actual-checks.json').read_text()); assert checks['passed']
integration=json.loads((R/'evidence/v08/release-checks/integration-168/actual-source-integration.json').read_text())
for item in integration['files']:
 assert (Path('/home/nvidia/ping/kanso')/item['path']).read_bytes()==Path(item['after']).read_bytes(),item['path']
 if item['path']!='src/writing-desk.css':
  assert Path(item['after']).read_bytes()==(R/item['frozenAfter']).read_bytes(),item['path']
for rel in integration['preservedConcurrentPaths']:
 assert (Path('/home/nvidia/ping/kanso')/rel).read_bytes()==(E.parent/'preserved-concurrent-source'/rel).read_bytes(),rel
assert json.loads((R/'evidence/v08/release-checks/integration-168/actual-native-verification.json').read_text())['passed']
before=json.loads(subprocess.check_output(['docker','inspect',C]))[0]
old_status,old_html=get('http://127.0.0.1:4310/')
save('deployment-start',{'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'build':str(BUILD),'oldEntries':entries(old_html.decode()),'newEntries':entries((BUILD/'index.html').read_text()),'backendPid':before['State']['Pid']})
for source in BUILD.iterdir():
 if source.name in ['index.html','sw.js']:continue
 subprocess.run(['docker','cp',str(source)+('/.' if source.is_dir() else ''),C+':/app/dist/'+source.name],check=True,capture_output=True)
for name in ['index.html','sw.js']:
 if not (BUILD/name).exists():continue
 tmp='/app/dist/'+name+'.release168-new'
 subprocess.run(['docker','cp',str(BUILD/name),C+':'+tmp],check=True,capture_output=True)
 subprocess.run(['docker','exec','--user','0',C,'mv',tmp,'/app/dist/'+name],check=True,capture_output=True)
after=json.loads(subprocess.check_output(['docker','inspect',C]))[0]
status,html=get('http://127.0.0.1:4310/')
assert html==(BUILD/'index.html').read_bytes()
observed=[]
for path in sorted('/'+str(p.relative_to(BUILD)) for p in (BUILD/'assets').rglob('*') if p.is_file()):
 asset_status,body=get('http://127.0.0.1:4310'+path)
 item={'path':path,'status':asset_status,'bytes':len(body),'matchesBuiltBytes':body==(BUILD/path.lstrip('/')).read_bytes()}
 assert asset_status==200 and item['matchesBuiltBytes'];observed.append(item)
worker_status,worker_body=get('http://127.0.0.1:4310/sw.js')
worker={'path':'/sw.js','status':worker_status,'bytes':len(worker_body),'matchesBuiltBytes':worker_body==(BUILD/'sw.js').read_bytes()}
assert worker_status==200 and worker['matchesBuiltBytes']
same={'sameContainer':before['Id']==after['Id'],'samePid':before['State']['Pid']==after['State']['Pid'],'sameStartedAt':before['State']['StartedAt']==after['State']['StartedAt'],'sameEnvironment':before['Config']['Env']==after['Config']['Env'],'sameMounts':before['Mounts']==after['Mounts']}
assert all(same.values())
record={'publishedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'publicUrl':'https://kanso.learning-shelf.workers.dev/','sourcePaths':integration['sourcePaths'],'build':str(BUILD.relative_to(R)),'status':status,'oldEntries':entries(old_html.decode()),'newEntries':entries(html.decode()),'servedEntryMatchesActualBuild':True,'actualSourceMatchesReviewedMergedSource':True,'freshReviewBuild':str(BUILD.relative_to(R)),**same,'oldAssetsRetained':True,'backendRestarted':False,'databaseWrites':False,'actualSourceStaged':False,'actualSourceCommitted':False,'assets':observed,'serviceWorker':worker,'preservedConcurrentPaths':integration['preservedConcurrentPaths'],'concurrentSourcePreserved':True}
save('deployment',record);print('KANSO165_DEPLOYED',record['newEntries'],flush=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
 try:
  page=browser.new_page(viewport={'width':390,'height':844});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  response=page.goto(record['publicUrl'],wait_until='networkidle',timeout=45000)
  result={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'url':page.url,'status':response.status,'title':page.title(),'pageErrors':errors,'surface':'Existing Google sign-in entry; authenticated operations use isolated workspaces with this exact frontend.'}
  result['scripts']=page.locator('script[src]').evaluate_all('(els)=>els.map(e=>new URL(e.src).pathname)'); result['expectedMain']=re.findall(r'<script[^>]+src=\"([^\"]+)\"',(BUILD/'index.html').read_text())[0]; result['currentEntryLoaded']=result['expectedMain'] in result['scripts']; result['applicationEntryVerification']='Upstream app and assets verified above; this public response is the existing authentication gateway'; assert result['title']=='Kanso 登入',result
  page.screenshot(path=str(E/'public-current-phone.png'),full_page=True);save('public-browser',result)
  assert response.status==200 and not errors,result
  print('PUBLIC_KANSO165',json.dumps(result,ensure_ascii=False),flush=True)
 finally:browser.close()
