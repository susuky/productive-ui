"""Read only native exports; direct value/byte comparison. No new digests."""
import json,struct
from pathlib import Path

def unpack_native(path):
    raw=Path(path).read_bytes();sig=b'TRAINING-ATLAS-BACKUP\n';n=struct.unpack('<I',raw[len(sig):len(sig)+4])[0];manifest=json.loads(raw[len(sig)+4:len(sig)+4+n]);pos=len(sig)+4+n;chunks={}
    while pos<len(raw):
        label=raw[pos:pos+32];length=struct.unpack('<I',raw[pos+32:pos+36])[0];chunks[label]=raw[pos+36:pos+36+length];pos+=36+length
    entries={}
    for entry in manifest['entries']:
        entries[entry['id']]={'meta':entry,'bytes':b''.join(chunks[bytes.fromhex(c['sha256'])] for c in entry['chunks'])}
    records=[json.loads(line) for line in entries['records']['bytes'].decode().splitlines() if line.strip()]
    return {'manifest':manifest,'entries':entries,'records':records}

def all_differences(a,b,path='$'):
    diffs=[]
    if type(a)!=type(b):return [{'path':path,'before':a,'after':b,'kind':'type'}]
    if isinstance(a,dict):
        for k in sorted(set(a)|set(b)):
            if k not in a:diffs.append({'path':path+'.'+k,'before':'[missing]','after':b[k],'kind':'added'})
            elif k not in b:diffs.append({'path':path+'.'+k,'before':a[k],'after':'[missing]','kind':'removed'})
            else:diffs.extend(all_differences(a[k],b[k],path+'.'+k))
    elif isinstance(a,list):
        if len(a)!=len(b):diffs.append({'path':path+'.length','before':len(a),'after':len(b),'kind':'length'})
        for i in range(min(len(a),len(b))):diffs.extend(all_differences(a[i],b[i],path+'['+str(i)+']'))
        for i in range(min(len(a),len(b)),max(len(a),len(b))):diffs.append({'path':path+'['+str(i)+']','before':a[i] if i<len(a) else '[missing]','after':b[i] if i<len(b) else '[missing]','kind':'element'})
    elif a!=b:diffs.append({'path':path,'before':a,'after':b,'kind':'value'})
    return diffs


from datetime import datetime, timezone
import copy, os, socket, subprocess, time, traceback
from playwright.sync_api import sync_playwright

ROOT=Path('/home/nvidia/ping/productive-ui')
ACTUAL=Path('/home/nvidia/ping/training-atlas')
DOC=ROOT/'docs/reviews/v08/atlas-draft-225'
ART=ROOT/'.artifacts/atlas-draft-225'
EVIDENCE=ROOT/'evidence/v08/atlas-draft-225'
NODE_DIR=Path('/home/nvidia/.nvm/versions/node/v24.15.0/bin')
CHROME=Path('/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome')
STARTER=ROOT/'docs/reviews/v08/atlas-evolution-185/start-neutral-runtime.py'
FIXTURE=ROOT/'evidence/v08/atlas-cold-205/native/clean-authored-full.atlas'
PROGRAM='e6e487c6-9028-41a3-b911-83a2ace168a7'
PROGRAM_NAME='December Base — three calm mornings'
MEDIA=[
    {'id':'2c6288c9-deda-4aa2-b3f2-5975030bb573','name':'squat-setup-205.png','session':'3a14f43f-c23d-4f4e-99a7-a4d84227c4ed','scope':'workout'},
    {'id':'8ce0fd20-5292-4a68-a3c4-a97a6d178131','name':'hotel-carry-route-avery.png','session':'7ba35b29-754f-47b4-b896-ae5c5cfe32b3','scope':'set'},
    {'id':'e54f9b85-0720-440a-89ee-d2d8a288f14d','name':'bench-setup-avery.png','session':'589ea6ea-c281-4d67-ae25-bea8c5383ae5','scope':'exercise'},
]
def header(bundle):
    return next(row['value'] for row in bundle['records'] if row['type']=='header')
def draft(bundle):
    return next(item['value'] for item in header(bundle).get('planDrafts',[]) if item['value']['sourceId']=='program:'+PROGRAM+':1:new')
def owner_mapped(frames,owner):
    values=copy.deepcopy(frames)
    for frame in values:
        if frame['type']=='record':
            frame['value']['userId']=owner
        elif frame['type']=='header':
            previous=frame['value']['ownerId']
            frame['value']['ownerId']=owner
            for item in frame['value'].get('planDrafts',[]):
                item['key']=item['key'].replace('plan-form:v1:'+previous+':','plan-form:v1:'+owner+':',1)
                item['value']['ownerId']=owner
    return values
def records(bundle):
    return {frame['value']['kind']+':'+frame['value']['id']:frame['value'] for frame in bundle['records'] if frame['type']=='record'}
def port_open(port):
    with socket.socket() as sock:
        sock.settimeout(.15)
        return sock.connect_ex(('127.0.0.1',port))==0
class Run:
    def __init__(self,version,attempt,port):
        assert version in ('before','candidate') and attempt.replace('-','').replace('_','').isalnum()
        assert 24810<=port<=24829
        self.version=version
        self.label=version+'-'+attempt
        self.art=ART/self.label
        self.ev=EVIDENCE/self.label
        assert not self.art.exists() and not self.ev.exists(), 'Use a fresh attempt label; existing evidence is retained'
        self.art.mkdir(parents=True)
        self.ev.mkdir(parents=True)
        for name in ('screens','native','originals'):
            (self.ev/name).mkdir()
        self.port=port
        self.dist=ART/(version+'-dist')
        assert (self.dist/'index.html').is_file()
        self.report={'version':version,'attempt':attempt,'mode':'normal-ui','fixture':str(FIXTURE),'source':str(ART/(version+'-source')),'dist':str(self.dist),'complete':False,'checks':[],'stages':[],'pageErrors':[]}
        self.servers={}
        self.contexts={}
        self.pw=sync_playwright().start()
        self.event('start',port=port)
    def dump(self,name,value):
        path=self.ev/(name+'.json')
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
        return path
    def flush(self):
        self.dump('report',self.report)
    def event(self,event,**data):
        value={'at':datetime.now(timezone.utc).isoformat(),'event':event,**data}
        with (self.ev/'events.jsonl').open('a') as stream:
            stream.write(json.dumps(value,ensure_ascii=False)+'\n')
        print(json.dumps({'case':self.label,**value},ensure_ascii=False),flush=True)
    def check(self,name,passed,**data):
        item={'name':name,'passed':bool(passed),**data}
        self.report['checks'].append(item)
        self.flush()
        self.event('check',name=name,passed=bool(passed))
        return bool(passed)
    def attempt(self,name,fn,page=None):
        self.event('stage-start',name=name)
        try:
            value=fn()
            self.report['stages'].append({'name':name,'completed':True})
            self.flush()
            return value
        except Exception as exc:
            error={'name':name,'completed':False,'error':str(exc),'traceback':traceback.format_exc()}
            self.report['stages'].append(error)
            self.check(name+'-completed',False,error=str(exc))
            self.dump('failure-'+name,error)
            if page is not None:
                try:self.shot('failure-'+name,page)
                except Exception:pass
            self.event('stage-error',name=name,error=str(exc))
            return None
    def start_server(self,name,port):
        assert name not in self.servers and not port_open(port)
        state=self.art/('state-'+name)
        env=os.environ.copy()
        env['PATH']=str(NODE_DIR)+':'+env.get('PATH','')
        log=(self.ev/('runtime-'+name+'.log')).open('a')
        process=subprocess.Popen(['python3',str(STARTER),'--dist',str(self.dist),'--state',str(state),'--port',str(port),'--backend-root',str(ACTUAL)],cwd=ROOT,env=env,stdout=log,stderr=subprocess.STDOUT)
        self.servers[name]={'process':process,'log':log,'port':port,'state':state}
        for _ in range(200):
            if port_open(port):break
            if process.poll() is not None:raise RuntimeError('Owned runtime ended: '+name)
            time.sleep(.1)
        assert port_open(port), 'Owned runtime did not listen: '+name
        self.event('server-start',name=name,supervisorPid=process.pid,port=port,state=str(state))
        return 'http://127.0.0.1:'+str(port)
    def stop_server(self,name):
        runtime=self.servers.pop(name)
        process=runtime['process']
        if process.poll() is None:process.terminate()
        result=process.wait(timeout=20)
        runtime['log'].close()
        assert not port_open(runtime['port']), 'Owned port remains open after supervisor exit'
        self.event('server-stop',name=name,supervisorPid=process.pid,exitCode=result,portClosed=True)
        return {'name':name,'supervisorPid':process.pid,'exitCode':result,'port':runtime['port'],'portClosed':True}
    def browser(self,name,profile=None,offline=False):
        assert name not in self.contexts
        profile=profile or self.art/('profile-'+name)
        context=self.pw.chromium.launch_persistent_context(str(profile),executable_path=str(CHROME),headless=True,viewport={'width':1440,'height':1000},device_scale_factor=1,accept_downloads=True,args=['--no-sandbox'])
        context.set_default_timeout(20000)
        page=context.pages[0]
        assert page.url=='about:blank'
        if offline:context.set_offline(True)
        page.on('pageerror',lambda error:self.report['pageErrors'].append({'browser':name,'message':str(error)}))
        self.contexts[name]=context
        self.event('browser-start',name=name,profile=str(profile),offlineBeforeNavigation=offline)
        return context,page,profile
    def close_browser(self,name):
        context=self.contexts.pop(name)
        context.close()
        self.event('persistent-browser-closed',name=name)
    def shot(self,name,page):
        page.screenshot(path=str(self.ev/'screens'/(name+'.png')),full_page=True)
        data=page.evaluate("""() => ({url:location.href,online:navigator.onLine,text:document.body.innerText,controls:[...document.querySelectorAll('input,textarea,select')].map(e=>({tag:e.tagName,type:e.type,name:e.name,value:e.type==='password'?'[redacted]':e.value,aria:e.getAttribute('aria-label')}))})""")
        self.dump('screens/'+name,data)
    def sign_in(self,page,origin,state_name,account_name):
        page.goto(origin+'/',wait_until='domcontentloaded')
        page.get_by_role('combobox').select_option('en')
        secret=json.loads((self.art/('state-'+state_name)/'access-private.json').read_text())['accessCode']
        page.locator('input[name=name]').fill(account_name)
        page.locator('input[name=secret]').fill(secret)
        page.get_by_role('button',name='Sign in',exact=True).click()
        page.locator('.sidebar').wait_for()
        self.event('normal-ui-sign-in',state=state_name)
    def close(self):
        for name in list(self.contexts):
            try:self.close_browser(name)
            except Exception as error:self.report['stages'].append({'name':'close-'+name,'completed':False,'error':str(error)})
        for name in list(self.servers):
            try:self.stop_server(name)
            except Exception as error:self.report['stages'].append({'name':'stop-'+name,'completed':False,'error':str(error)})
        self.pw.stop()
        self.flush()
