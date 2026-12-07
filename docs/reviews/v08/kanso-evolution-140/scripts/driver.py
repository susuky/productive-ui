import sys,json,traceback,time,os,pathlib,subprocess
from playwright.sync_api import sync_playwright
BASE=pathlib.Path.cwd()
ART=BASE/'.artifacts/kanso-evolution-140'
EV=BASE/'evidence/v08/kanso-evolution-140'
DOC=BASE/'docs/reviews/v08/kanso-evolution-140'
SOURCE=BASE/'evidence/v08/kanso-cold-135'
workload=json.loads((SOURCE/'original-workload.json').read_text())
ids=json.loads((SOURCE/'native-note-ids.json').read_text())
def emit(x): print(json.dumps(x,ensure_ascii=False,default=str),flush=True)
def snap(name):
 p=EV/(name+'.png'); page.screenshot(path=str(p),full_page=True); emit({'screenshot':str(p)})
def ui():
 emit({'url':page.url,'body':page.locator('body').inner_text(),'controls':page.locator('button,input,textarea,[contenteditable="true"],select,summary').evaluate_all('(els)=>els.map(e=>({tag:e.tagName,type:e.type,text:e.innerText,aria:e.getAttribute("aria-label"),title:e.title,placeholder:e.getAttribute("placeholder"),role:e.getAttribute("role")}))')})
pw=sync_playwright().start()
contexts={}
context=None
page=None
def browser(name='profile-baseline',offline=False,viewport={'width':1440,'height':960}):
 global context,page
 context=pw.chromium.launch_persistent_context(str(ART/name),headless=True,executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',viewport=viewport,accept_downloads=True,args=['--no-sandbox'])
 context.set_offline(offline); page=context.pages[0] if context.pages else context.new_page(); contexts[name]=context
 page.on('pageerror',lambda err:log({'pageerror':str(err),'url':page.url}))
 emit({'browser_started':name,'offline_before_navigation':offline,'initial_url':page.url})
def log(obj):
 with (EV/'driver-operations.jsonl').open('a') as f:f.write(json.dumps(obj,ensure_ascii=False,default=str)+'\n')
emit({'driver_ready':True,'pid':os.getpid()})
for raw in sys.stdin:
 try:
  item=json.loads(raw); code=item['code'];log({'at':time.time(),'id':item.get('id'),'command':code})
  exec(compile(code,'<native-ui-140>','exec'),globals())
  emit({'done':item.get('id')})
 except BaseException as e:
  out={'error':str(e),'type':type(e).__name__,'traceback':traceback.format_exc()};log(out);emit(out)
  if isinstance(e,SystemExit):break
for ctx in contexts.values():
 try:ctx.close()
 except:pass
pw.stop()
emit({'driver_stopped':True})
