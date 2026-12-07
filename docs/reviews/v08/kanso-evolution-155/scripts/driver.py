import sys,json,traceback,time,os,pathlib,subprocess,socket
from playwright.sync_api import sync_playwright
BASE=pathlib.Path.cwd()
ART=BASE/'.artifacts/kanso-evolution-155'
EV=BASE/'evidence/v08/kanso-evolution-155'
DOC=BASE/'docs/reviews/v08/kanso-evolution-155'
SOURCE=BASE/'evidence/v08/kanso-cold-150'
MAIN='3d5e63dd-45b2-45f7-b556-aa7965032e59'
def emit(x): print(json.dumps(x,ensure_ascii=False,default=str),flush=True)
def log(obj):
 with (EV/'driver-operations.jsonl').open('a') as f:f.write(json.dumps(obj,ensure_ascii=False,default=str)+'\n')
def save(name,obj): (EV/(name+'.json')).write_text(json.dumps(obj,ensure_ascii=False,indent=2,default=str)+'\n')
def snap(name):
 p=EV/(name+'.png');page.screenshot(path=str(p),full_page=True);emit({'screenshot':str(p)})
def ui():
 emit({'url':page.url,'body':page.locator('body').inner_text(),'controls':page.locator('button,input,textarea,[contenteditable=true],select,summary').evaluate_all('(els)=>els.filter(e=>e.checkVisibility()).map(e=>({tag:e.tagName,type:e.type,text:e.innerText,aria:e.getAttribute("aria-label"),title:e.title,placeholder:e.getAttribute("placeholder"),role:e.getAttribute("role")}))')})
pw=sync_playwright().start()
contexts={};runtimes={};context=None;page=None
def browser(name='profile-main',offline=False,viewport={'width':1440,'height':960}):
 global context,page
 disk=subprocess.check_output(['df','-P','/'],text=True);assert int(disk.splitlines()[-1].split()[4][:-1])<80
 context=pw.chromium.launch_persistent_context(str(ART/name),headless=True,executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',viewport=viewport,accept_downloads=True,args=['--no-sandbox'])
 context.set_offline(offline);page=context.pages[0] if context.pages else context.new_page();contexts[name]=context
 page.on('pageerror',lambda err:log({'pageerror':str(err),'url':page.url}))
 emit({'browser_started':name,'offline_before_navigation':offline,'initial_url':page.url})
def runtime(name,dist,port):
 f=(EV/('runtime-'+name+'.log')).open('w');p=subprocess.Popen(['node','.artifacts/kanso-cold-135-launcher.mjs',str(dist),str(ART/('runtime-'+name)),str(port)],cwd=BASE,stdout=f,stderr=subprocess.STDOUT)
 runtimes[name]=(p,f,port)
 emit({'runtime_started':name,'pid':p.pid,'port':port,'dist':str(dist)})
def stop_runtime(name):
 p,f,port=runtimes.pop(name);p.terminate();p.wait(timeout=20);f.close();emit({'runtime_stopped':name,'pid':p.pid,'code':p.returncode,'port':port})
emit({'driver_ready':True,'pid':os.getpid()})
for raw in sys.stdin:
 try:
  item=json.loads(raw);code=item['code'];log({'at':time.time(),'id':item.get('id'),'command':code})
  exec(compile(code,'<native-ui-155>','exec'),globals());emit({'done':item.get('id')})
 except BaseException as e:
  out={'error':str(e),'type':type(e).__name__,'traceback':traceback.format_exc()};log(out);emit(out)
  if isinstance(e,SystemExit):break
for ctx in contexts.values():
 try:ctx.close()
 except:pass
for name in list(runtimes):stop_runtime(name)
pw.stop();emit({'driver_stopped':True})
