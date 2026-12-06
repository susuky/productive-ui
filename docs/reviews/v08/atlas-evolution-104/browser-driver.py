import sys,json,pathlib,traceback,subprocess,time,socket,os
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path('/home/nvidia/ping/productive-ui')
OUT=ROOT/'evidence/v08/atlas-evolution-104'
WORK=ROOT/'.artifacts/atlas-evolution-104'
OUT.mkdir(parents=True,exist_ok=True)
pw=sync_playwright().start()
ctx=None
page=None
server=None
label=None
def emit(x):
 print(json.dumps(x,ensure_ascii=False,allow_nan=False),flush=True)
def open_runtime(name,port,dist):
 global ctx,page,server,label
 if ctx:ctx.close()
 if server:
  server.terminate()
  try:server.wait(timeout=10)
  except subprocess.TimeoutExpired:server.kill();server.wait()
 label=name
 runtime=WORK/('runtime-'+name)
 cmd=['python3',str(ROOT/'docs/reviews/v08/atlas-evolution-78/start-thin-runtime.py'),'--workspace',str(runtime),'--port',str(port),'--dist',str(dist),'--source','/home/nvidia/ping/training-atlas']
 server=subprocess.Popen(cmd,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
 for i in range(100):
  sock=socket.socket();ready=sock.connect_ex(('127.0.0.1',port))==0;sock.close()
  if ready:break
  if server.poll() is not None:raise RuntimeError('Owned runtime exited '+str(server.returncode))
  time.sleep(.1)
 ctx=pw.chromium.launch_persistent_context(str(WORK/('profile-'+name)),headless=True,executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',viewport={'width':1440,'height':960},accept_downloads=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=ctx.pages[0]
 page.set_default_timeout(12000)
 page.goto('http://127.0.0.1:'+str(port))
 emit({'runtime':name,'port':port,'pid':server.pid,'browser_ready':True})
def snap():
 emit({'url':page.url,'text':page.locator('body').inner_text(),'controls':page.locator('input,textarea,button,select,a').evaluate_all('(els)=>els.map(e=>({tag:e.tagName,type:e.type,label:e.getAttribute("aria-label"),placeholder:e.getAttribute("placeholder"),text:(e.innerText||e.textContent||"").slice(0,140),value:e.type==="password"?undefined:e.value,visible:!!(e.getBoundingClientRect().width&&e.getBoundingClientRect().height)}))')})
def shot(name):
 page.screenshot(path=str(OUT/name),full_page=False);emit({'screenshot':name})
def close_owned():
 global ctx,server
 if ctx:ctx.close();ctx=None
 if server:
  server.terminate()
  try:server.wait(timeout=10)
  except subprocess.TimeoutExpired:server.kill();server.wait()
  server=None
 pw.stop()
emit({'ready':True})
for line in sys.stdin:
 try:
  code=json.loads(line)['code']
  exec(compile(code,'<ui-command>','exec'),globals())
 except Exception as exc:emit({'error':str(exc),'trace':traceback.format_exc()})
 emit({'command_complete':True})
