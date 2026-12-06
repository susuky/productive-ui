import sys,json,pathlib,traceback
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path('/home/nvidia/ping/productive-ui')
OUT=ROOT/'evidence/v08/atlas-cold-100'
WORK=ROOT/'.artifacts/atlas-cold-100'
OUT.mkdir(parents=True,exist_ok=True)
pw=sync_playwright().start()
ctx=pw.chromium.launch_persistent_context(str(WORK/'profile1'),headless=True,executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',viewport={'width':1440,'height':960},accept_downloads=True,args=['--no-sandbox','--disable-dev-shm-usage'])
page=ctx.pages[0]
page.set_default_timeout(12000)
def emit(x):
 print(json.dumps(x,ensure_ascii=False),flush=True)
def snap():
 emit({'url':page.url,'text':page.locator('body').inner_text(),'controls':page.locator('input,textarea,button,[contenteditable=true],select,a').evaluate_all('(els)=>els.map(e=>({tag:e.tagName,type:e.type,role:e.getAttribute("role"),label:e.getAttribute("aria-label"),placeholder:e.getAttribute("placeholder"),text:(e.innerText||e.textContent||"").slice(0,180),value:e.value,visible:!!(e.getBoundingClientRect().width&&e.getBoundingClientRect().height)}))')})
def shot(name):
 page.screenshot(path=str(OUT/name),full_page=False)
 emit({'screenshot':name})
emit({'ready':True})
for line in sys.stdin:
 try:
  code=json.loads(line)['code']
  exec(compile(code,'<ui-command>','exec'),globals())
 except Exception as exc:
  emit({'error':str(exc),'trace':traceback.format_exc()})
 emit({'command_complete':True})
