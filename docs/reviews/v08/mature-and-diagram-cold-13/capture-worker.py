import sys,json,traceback,datetime,pathlib,time
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path('/home/nvidia/ping/productive-ui')
E=ROOT/'docs/reviews/v08/mature-and-diagram-cold-13'
E.mkdir(parents=True,exist_ok=True)
T=ROOT/'evidence/v08/mature-and-diagram-cold-13';T.mkdir(parents=True,exist_ok=True)
log=open(E/'events.jsonl','a',buffering=1)
pw=sync_playwright().start()
browser=pw.chromium.launch(channel='chrome',headless=True)
context=browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True)
context.tracing.start(screenshots=True,snapshots=True,sources=False)
page=context.new_page()
def stamp():return datetime.datetime.now(datetime.timezone.utc).isoformat()
def shot(name,p=None,full=False):
 p=p or page
 out=E/(name+'.jpg')
 p.screenshot(path=str(out),type='jpeg',quality=82,full_page=full)
 print('SCREENSHOT',str(out.relative_to(ROOT)),out.stat().st_size,flush=True)
def snap(p=None):
 p=p or page
 print('TITLE',p.title())
 print('TEXT',p.locator('body').inner_text()[:18000])
 print('CONTROLS',json.dumps(p.locator('button,input,select,a').evaluate_all('(es)=>es.map(e=>({tag:e.tagName,text:e.innerText,label:e.getAttribute("aria-label"),title:e.title,type:e.type,value:e.value,href:e.getAttribute("href")}))'),ensure_ascii=False))
print('READY',stamp(),flush=True)
for line in sys.stdin:
 try:
  data=json.loads(line);code=data.get('code','')
  log.write(json.dumps({'at':stamp(),'kind':'command','code':code},ensure_ascii=False)+'\n')
  if data.get('quit'):
   context.tracing.stop(path=str(T/'browser-trace.zip'));browser.close();pw.stop()
   log.write(json.dumps({'at':stamp(),'kind':'cleanup'})+'\n')
   print('CLOSED',flush=True);break
  exec(compile(code,'<review-worker>','exec'),globals())
  print('DONE',stamp(),flush=True)
 except Exception as ex:
  msg=traceback.format_exc();log.write(json.dumps({'at':stamp(),'kind':'error','error':msg})+'\n');print(msg,flush=True)
