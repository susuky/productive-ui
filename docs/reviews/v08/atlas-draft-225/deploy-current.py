"""Apply the verified Atlas225 frontend and static build without restarting its service."""
from pathlib import Path
from datetime import datetime, timezone
import difflib, json, os, re, shutil, subprocess, urllib.request, urllib.error
from playwright.sync_api import sync_playwright

ROOT=Path('/home/nvidia/ping/productive-ui')
ACTUAL=Path('/home/nvidia/ping/training-atlas')
DOC=ROOT/'docs/reviews/v08/atlas-draft-225'
EV=ROOT/'evidence/v08/atlas-draft-225'
ART=ROOT/'.artifacts/atlas-draft-225'
BEFORE=ART/'before-source'
SOURCE=ART/'candidate-source'
DIST=ART/'candidate-dist'
REL='apps/web/src/components/BackupBundles.tsx'
OUT=EV/'deployment'
OUT.mkdir(exist_ok=False)
def save(name,value):
    (OUT/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
assert shutil.disk_usage('/').used/shutil.disk_usage('/').total<.8
normal=json.loads((EV/'candidate-normal-2/report.json').read_text())
causal=json.loads((EV/'candidate-causal-2/report.json').read_text())
baseline=json.loads((EV/'before-causal-2/report.json').read_text())
build=json.loads((EV/'build/results.json').read_text())
typed=json.loads((EV/'build/qualified-results.json').read_text())
assert normal['complete'] and normal['passed']
assert causal['complete'] and causal['causalResult'] and causal['passed']
assert baseline['complete'] and baseline['causalResult'] and baseline['passed']
assert typed['completed'] and typed['exitCode']==0
assert all(step['exitCode']==0 for step in build['steps'] if step['step'].startswith('build-'))
preserved={}
paths=[]
for file in BEFORE.rglob('*'):
    if not file.is_file() or file.is_symlink() or 'node_modules' in file.parts:continue
    relative=file.relative_to(BEFORE).as_posix()
    paths.append(relative)
    assert (ACTUAL/relative).is_file() and (ACTUAL/relative).read_bytes()==file.read_bytes(),'Concurrent source change: '+relative
    if relative!=REL:
        assert (SOURCE/relative).read_bytes()==file.read_bytes(),'Unexpected candidate change: '+relative
        preserved[relative]=file.read_bytes()
current=subprocess.check_output(['rg','--files','apps/web/src','packages','scripts'],cwd=ACTUAL,text=True).splitlines()
assert not set(current)-set(paths),'New frontend/build inputs require a current rebuild'
before=(BEFORE/REL).read_bytes()
after=(SOURCE/REL).read_bytes()
assert after==(EV/'build/candidate-postimage'/REL).read_bytes()
assert before.count(b'setRestoreState(state);')==3
assert after.count(b"setRestoreState(state.status === 'completed' ? { ...state, status: 'running' } : state);")==3
dest=ACTUAL/'apps/web/dist'
observed={name:(dest/name).read_bytes() for name in ['index.html','sw.js']}
assert observed['index.html']==(ART/'before-dist/index.html').read_bytes(),'Current served build changed'
for name in ['icon.svg','manifest.webmanifest','reminders-sw.js']:
    assert (dest/name).read_bytes()==(DIST/name).read_bytes(),'Current static input changed: '+name
for name in ['exercise-media','third-party-notices']:
    assert os.path.samefile(DIST/name,dest/name)
new=(DIST/'index.html').read_text()
def entries(value):
    return re.findall(r'(?:src|href)="(/assets/[^"]+)"',value)
assert '/assets/index-BLCx6WUc.js' in entries(new)
service_env={**os.environ,'XDG_RUNTIME_DIR':'/run/user/'+str(os.getuid()),'DBUS_SESSION_BUS_ADDRESS':'unix:path=/run/user/'+str(os.getuid())+'/bus'}
def service():
    output=subprocess.check_output(['systemctl','--user','show','training-atlas-api-main.service','--property=MainPID,ActiveState,SubState,ExecMainStartTimestamp,FragmentPath'],env=service_env,text=True)
    return dict(line.split('=',1) for line in output.splitlines() if '=' in line)
def get(path):
    try:
        with urllib.request.urlopen('http://127.0.0.1:3001'+path,timeout=30) as response:
            return response.status,response.read()
    except urllib.error.HTTPError as error:
        return error.code,error.read()
backend=service()
assert backend['ActiveState']=='active'
status,body=get('/v1/config')
assert status==200 and json.loads(body)['devAuth'] is False
assert get('/v1/sync/pull')[0]==401
assert (ACTUAL/REL).read_bytes()==before
assert all((dest/name).read_bytes()==raw for name,raw in observed.items())
for name,raw in observed.items():(OUT/('before-'+name)).write_bytes(raw)
for directory,raw in [('source-before',before),('source-after',after)]:
    path=OUT/directory/REL
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_bytes(raw)
(ACTUAL/REL).write_bytes(after)
(DOC/'actual-source.patch').write_text(''.join(difflib.unified_diff(before.decode().splitlines(True),after.decode().splitlines(True),fromfile='a/'+REL,tofile='b/'+REL)))
copied=[]
for source in DIST.rglob('*'):
    if not source.is_file() or source.is_symlink():continue
    relative=source.relative_to(DIST)
    if str(relative) in ['index.html','sw.js']:continue
    target=dest/relative
    target.parent.mkdir(parents=True,exist_ok=True)
    if not(target.exists() and os.path.samefile(source,target)):shutil.copy2(source,target)
    assert target.read_bytes()==source.read_bytes()
    copied.append(str(relative))
for name in ['index.html','sw.js']:
    temporary=dest/(name+'.productive-ui225-next')
    shutil.copy2(DIST/name,temporary)
    os.replace(temporary,dest/name)
assert all((ACTUAL/relative).read_bytes()==raw for relative,raw in preserved.items())
assert (ACTUAL/REL).read_bytes()==after and service()==backend
http=[]
for path in ['/',*entries(new)]:
    status,body=get(path)
    expected=(DIST/('index.html' if path=='/' else path.lstrip('/'))).read_bytes()
    row={'path':path,'status':status,'bytes':len(body),'completeBuiltBytesEqual':body==expected}
    http.append(row)
    assert status==200 and row['completeBuiltBytesEqual']
receipt={'at':datetime.now(timezone.utc).isoformat(),'module':'index-BLCx6WUc.js','changedSourceFiles':[REL],'unchangedCapturedFiles':len(preserved),'oldEntries':entries(observed['index.html'].decode()),'newEntries':entries(new),'copiedAssets':copied,'previousAssetsRetained':True,'sameBackendServiceAndProcess':True,'backendRestarted':False,'backendConfigurationWrites':False,'databaseWrites':False,'actualGitOperations':False,'http':http,'normalProof':'../candidate-normal-2/report.json','causalBefore':'../before-causal-2/report.json','causalCandidate':'../candidate-causal-2/report.json'}
save('deployment.json',receipt)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
    try:
        page=browser.new_page(viewport={'width':390,'height':844})
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        response=page.goto('https://app.training-atlas.workers.dev/',wait_until='networkidle',timeout=45000)
        loaded=page.locator('script[src],link[rel=stylesheet]').evaluate_all('(nodes)=>nodes.map(node=>new URL(node.src||node.href).pathname)')
        result={'url':page.url,'status':response.status,'loadedEntries':loaded,'expectedEntries':entries(new),'pageErrors':errors,'exactEntriesLoaded':all(path in loaded for path in entries(new))}
        page.screenshot(path=str(OUT/'public-current-phone.png'))
        save('public-browser.json',result)
        assert response.status==200 and result['exactEntriesLoaded'] and not errors
    finally:
        browser.close()
print('ATLAS225_DELIVERED '+json.dumps({'module':receipt['module'],'changedSourceFiles':[REL],'unchangedCapturedFiles':len(preserved),'sameBackend':True}))
