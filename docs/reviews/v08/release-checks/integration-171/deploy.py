#!/usr/bin/env python3
"""Publish the reviewed Atlas 171 frontend assets through the existing service."""
from pathlib import Path
import json,subprocess,urllib.request,urllib.error,re,os,shutil,datetime
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');A=Path('/home/nvidia/ping/training-atlas')
E=R/'evidence/v08/release-checks/integration-171/deployment';E.mkdir(parents=True,exist_ok=True)
BUILD=R/'.artifacts/release-integration-171/dist-frozen-layout'
def save(name,value):(E/(name+'.json')).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
def entries(html):return re.findall(r'(?:src|href)="(/assets/[^"]+)"',html)
def get(url):
    with urllib.request.urlopen(url,timeout=30) as response:return response.status,response.read()
env={**os.environ,'XDG_RUNTIME_DIR':'/run/user/'+str(os.getuid()),'DBUS_SESSION_BUS_ADDRESS':'unix:path=/run/user/'+str(os.getuid())+'/bus'}
def service():
    result=subprocess.run(['systemctl','--user','show','training-atlas-api-main.service','--property=MainPID,ActiveState,SubState,ExecMainStartTimestamp,FragmentPath'],env=env,capture_output=True,text=True,check=True)
    return dict(line.split('=',1) for line in result.stdout.splitlines() if '=' in line)
def process_env(pid):return dict(piece.decode().split('=',1) for piece in Path('/proc/'+str(pid)+'/environ').read_bytes().split(b'\0') if b'=' in piece)
build_proof=json.loads((R/'evidence/v08/release-checks/integration-171/frozen-layout-build.json').read_text())
assert build_proof['passed']
verification=json.loads((R/'evidence/v08/release-checks/integration-171/final-layout-native/native-verification.json').read_text())
assert verification['passed'] and verification['nativeRecordCount']==98 and len(verification['media'])==2 and all(x['bytesEqual'] for x in verification['media'])
SNAPSHOT=R/'.artifacts/release-integration-171/frozen-layout-source'
assert (A/'apps/web/dist/index.html').read_bytes()==(R/'.artifacts/release-integration-157/dist-integrated-actual/index.html').read_bytes(), 'Concurrent static deployment: inspect before publishing'
concurrent_source_changes=[str(p.relative_to(SNAPSHOT)) for p in SNAPSHOT.rglob('*') if p.is_file() and (A/p.relative_to(SNAPSHOT)).is_file() and p.read_bytes()!=(A/p.relative_to(SNAPSHOT)).read_bytes()]
state_before=service();env_before=process_env(state_before['MainPID'])
assert env_before.get('LOCAL_DEV_AUTH_ENABLED')=='false' and not env_before.get('DEV_AUTH_SECRET')
config=Path('/home/nvidia/.config/training-atlas/api-main.env');config_before=config.read_bytes()
dest=A/'apps/web/dist';old=(dest/'index.html').read_text();new=(BUILD/'index.html').read_text()
save('deployment-start',{'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'build':str(BUILD),'oldEntries':entries(old),'newEntries':entries(new),'backendPid':state_before['MainPID']})
copied=0
for source in BUILD.rglob('*'):
    if not source.is_file():continue
    rel=source.relative_to(BUILD)
    if str(rel) in ['index.html','sw.js']:continue
    target=dest/rel;target.parent.mkdir(parents=True,exist_ok=True)
    if not (target.exists() and os.path.samefile(source,target)):shutil.copy2(source,target);copied+=1
for name in ['index.html','sw.js']:
    if (BUILD/name).exists():
        temporary=dest/(name+'.pui-integration171-next');shutil.copy2(BUILD/name,temporary);os.replace(temporary,dest/name)
http=[]
for endpoint in ['/',*entries(new),'/v1/config','/v1/sync/pull']:
    try:
        status,body=get('http://127.0.0.1:3001'+endpoint);item={'path':endpoint,'status':status,'bytes':len(body)}
        if endpoint=='/v1/config':item['devAuth']=json.loads(body)['devAuth'];assert item['devAuth'] is False
        if endpoint=='/' or endpoint.startswith('/assets/'):
            item['matchesBuiltBytes']=body==(BUILD/('index.html' if endpoint=='/' else endpoint.lstrip('/'))).read_bytes();assert item['matchesBuiltBytes']
    except urllib.error.HTTPError as error:item={'path':endpoint,'status':error.code}
    http.append(item)
assert all(x['status']==200 for x in http if x['path']!='/v1/sync/pull')
assert next(x for x in http if x['path']=='/v1/sync/pull')['status']==401
assert service()==state_before and process_env(state_before['MainPID'])==env_before and config.read_bytes()==config_before
record={'publishedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'publicUrl':'https://app.training-atlas.workers.dev/','sourceSnapshot':str(SNAPSHOT.relative_to(R)),'sourceInputCount':build_proof['inputs'],'concurrentSourceChangesPreserved':concurrent_source_changes,'build':str(BUILD.relative_to(R)),'oldEntries':entries(old),'newEntries':entries(new),'copiedFiles':copied,'previousAssetsRetained':True,'sameBackendProcess':True,'serviceUnchanged':True,'environmentUnchanged':True,'configurationUnchanged':True,'backendRestarted':False,'databaseWrites':False,'actualSourceStaged':False,'actualSourceCommitted':False,'http':http}
save('deployment',record);print('ATLAS171_DEPLOYED',record['newEntries'],flush=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
    try:
        page=browser.new_page(viewport={'width':390,'height':844});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        response=page.goto(record['publicUrl'],wait_until='networkidle',timeout=45000)
        scripts=page.locator('script[src]').evaluate_all('(els)=>els.map(e=>new URL(e.src).pathname)')
        css=page.locator('link[rel=stylesheet]').evaluate_all('(els)=>els.map(e=>new URL(e.href).pathname)')
        result={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'url':page.url,'status':response.status,'title':page.title(),'pageErrors':errors,'scripts':scripts,'stylesheets':css,'entriesLoaded':all(p in scripts+css for p in entries(new)),'devAuth':page.request.get(record['publicUrl']+'v1/config').json()['devAuth']}
        page.screenshot(path=str(E/'public-current-phone.png'),full_page=True);save('public-browser',result)
        assert response.status==200 and not errors and result['entriesLoaded'] and result['devAuth'] is False,result
        print('PUBLIC_ATLAS171',json.dumps(result,ensure_ascii=False),flush=True)
    finally:browser.close()
