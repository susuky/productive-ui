import os,sys,json,time,socket,subprocess,pathlib,traceback,datetime,urllib.request,secrets
from playwright.sync_api import sync_playwright
import termios
if sys.stdin.isatty():
 attrs=termios.tcgetattr(sys.stdin);attrs[3] &= ~termios.ECHO;termios.tcsetattr(sys.stdin,termios.TCSANOW,attrs)
ROOT=pathlib.Path('/home/nvidia/ping/productive-ui')
OUT=ROOT/'evidence/v08/daily-cold-19'; OUT.mkdir(parents=True,exist_ok=True)
PRIVATE=pathlib.Path('/tmp/daily-cold-19-private-2'); PRIVATE.mkdir(exist_ok=True)
owned=[]; contexts=[]
def now(): return datetime.datetime.now(datetime.timezone.utc).isoformat()
def emit(v): print(json.dumps(v,ensure_ascii=False,default=str),flush=True)
def record(v):
 with (OUT/'events.jsonl').open('a') as f:f.write(json.dumps(dict(at=now(),**v),ensure_ascii=False,default=str)+'\n')
def port():
 with socket.socket() as s:s.bind(('127.0.0.1',0));return s.getsockname()[1]
ap,kp,pp=port(),port(),port()
def launch(argv,cwd,env,name):
 log=(PRIVATE/(name+'.log')).open('w')
 proc=subprocess.Popen(argv,cwd=cwd,env={**os.environ,**env},stdout=log,stderr=subprocess.STDOUT,start_new_session=True)
 owned.append((proc,log,name));return proc
def ready(url):
 end=time.monotonic()+55
 while time.monotonic()<end:
  try:
   with urllib.request.urlopen(url,timeout=2) as r:
    if r.status==200:return
  except Exception:time.sleep(.3)
 raise RuntimeError('Fixture not ready: '+url)
launch(['node','--experimental-transform-types','scripts/local-server.ts'],'/home/nvidia/ping/training-atlas',{'HOST':'127.0.0.1','PORT':str(ap),'LOCAL_DB':str(PRIVATE/'atlas.sqlite'),'LOCAL_WEB_DIR':'/tmp/atlas-v08/dist-iteration19-final','LOCAL_DEV_AUTH_ENABLED':'true','DEV_AUTH_SECRET':secrets.token_hex(24),'CODEX_ENABLED':'false'},'atlas')
launch(['node',str(ROOT/'docs/cases/products/kanso/v08/iteration-13/fixture.mjs')],str(ROOT),{'KANSO_V08_DIST':'/tmp/kanso-v08/dist-iteration18-final','KANSO_V08_DATA':str(PRIVATE/'kanso'),'KANSO_V08_PORT':str(kp),'KANSO_V08_PREVIEW':str(pp),'KANSO_V12_CANVAS':str(ROOT/'docs/cases/products/kanso/v08/iteration-15/fixture-canvas.json')},'kanso')
au,ku='http://127.0.0.1:'+str(ap),'http://127.0.0.1:'+str(kp)
ready(au);ready(ku)
seed=subprocess.run(['/home/nvidia/miniforge3/bin/python',str(ROOT/'docs/cases/products/atlas/v08/iteration-15/fresh-fixture.py'),str(PRIVATE/'atlas')],env={**os.environ,'ATLAS_TEST_URL':au},capture_output=True,text=True,timeout=120)
(PRIVATE/'seed.log').write_text(seed.stdout+'\n'+seed.stderr)
if seed.returncode: raise RuntimeError('Fixture helper failed; see private log')
setup=json.loads((PRIVATE/'atlas/setup.json').read_text())
p=sync_playwright().start(); browser=p.chromium.launch(channel='chrome',headless=True)
ac=browser.new_context(viewport={'width':1440,'height':900},storage_state=setup['state'],accept_downloads=True,service_workers='allow')
kc=browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True,service_workers='allow')
contexts += [ac,kc]
a=ac.new_page();k=kc.new_page()
a.clock.install(time=setup['at'])
for page,name in [(a,'atlas'),(k,'kanso')]:
 page.set_default_timeout(5000)
 page.on('pageerror',lambda err,n=name:record({'event':'pageerror','product':n,'message':str(err)}))
 page.on('console',lambda msg,n=name:record({'event':'console','product':n,'type':msg.type,'message':msg.text}) if msg.type=='error' else None)
def snap(page,name,full=False):
 page.screenshot(path=str(OUT/(name+'.jpg')),type='jpeg',quality=80,full_page=full)
 d=page.evaluate("""() => ({url:location.href,width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,body:document.body.innerText,controls:[...document.querySelectorAll('button,input,textarea,select,a,[contenteditable],[role="button"],[role="dialog"]')].filter(e=>e.getBoundingClientRect().width && e.getBoundingClientRect().height).map(e=>({tag:e.tagName,role:e.getAttribute('role'),name:e.getAttribute('aria-label'),title:e.getAttribute('title'),text:(e.innerText||'').slice(0,180),placeholder:e.getAttribute('placeholder'),value:e.value,type:e.getAttribute('type'),editable:e.getAttribute('contenteditable'),rect:JSON.parse(JSON.stringify(e.getBoundingClientRect()))}))})""")
 (OUT/(name+'.json')).write_text(json.dumps(d,ensure_ascii=False,indent=2))
 emit({'capture':name,**d})
 return d
def text2(page,name):
 samples=page.evaluate("""() => [...document.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return (e===document.documentElement || r.width>0&&r.height>0) && s.visibility!=='hidden' && s.display!=='none'}).map((e,i)=>{const s=getComputedStyle(e);e.dataset.cold19TextId=String(i);return {id:i,tag:e.tagName,text:(e.textContent||'').slice(0,80),fontSize:parseFloat(s.fontSize),lineHeight:s.lineHeight,numberLineHeight:parseFloat(s.lineHeight),style:e.getAttribute('style')}})""")
 (OUT/(name+'-text-before.json')).write_text(json.dumps(samples,ensure_ascii=False,indent=2))
 page.evaluate("""samples => {for(const x of samples){const e=document.querySelector('[data-cold19-text-id="'+x.id+'"]');if(!e)continue;e.style.setProperty('font-size',(x.fontSize*2)+'px','important');if(Number.isFinite(x.numberLineHeight))e.style.setProperty('line-height',(x.numberLineHeight*2)+'px','important')}}""",samples)
 post=page.evaluate("""()=>[...document.querySelectorAll('[data-cold19-text-id]')].map(e=>({id:Number(e.dataset.cold19TextId),tag:e.tagName,fontSize:getComputedStyle(e).fontSize,lineHeight:getComputedStyle(e).lineHeight}))""")
 (OUT/(name+'-text-after.json')).write_text(json.dumps(post,ensure_ascii=False,indent=2))
 snap(page,name)
a.goto(au);k.goto(ku);a.wait_for_timeout(800);k.wait_for_timeout(800)
record({'event':'ready','atlas':au,'kanso':ku,'private':str(PRIVATE),'owned':[{'pid':x[0].pid,'name':x[2]} for x in owned],'setup_keys':list(setup)})
emit({'ready':True,'atlas':au,'kanso':ku,'setup_keys':list(setup)})
try:
 for line in sys.stdin:
  try:
   cmd=json.loads(line)
   if cmd.get('close'):break
   source=cmd['code'];record({'event':'operation','label':cmd.get('label'),'code':source})
   exec(compile(source,'<review-operation>','exec'),globals())
   emit({'done':cmd.get('label'),'at':now()})
  except Exception as e:
   record({'event':'operation_failure','error':str(e),'traceback':traceback.format_exc()});emit({'error':str(e),'traceback':traceback.format_exc()})
finally:
 for context in contexts:
  try:context.close()
  except Exception:pass
 browser.close();p.stop()
 for proc,log,name in owned:
  proc.terminate()
  try:proc.wait(timeout=8)
  except subprocess.TimeoutExpired:proc.kill();proc.wait()
  log.close()
 record({'event':'cleanup','contexts_closed':len(contexts),'owned_processes_stopped':[x[2] for x in owned]})
 emit({'closed':True,'at':now()})
