import sys,json,time,traceback
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
BASE=Path('/home/nvidia/ping/productive-ui/evidence/v08/daily-cold-22-followup')
product,step,code=sys.argv[1:4]
PORT={'atlas':6451,'kanso':6452}[product]
OUT=BASE/product;OUT.mkdir(exist_ok=True)
(OUT/(step+'-actions.py.txt')).write_text(code)
class Tee:
 def __init__(self,stream,file):self.stream=stream;self.file=file
 def write(self,text):self.stream.write(text);self.file.write(text);self.file.flush()
 def flush(self):self.stream.flush();self.file.flush()
logfile=(OUT/(step+'-raw.log')).open('w')
sys.stdout=Tee(sys.stdout,logfile);sys.stderr=Tee(sys.stderr,logfile)
def scrub(text):
 secret=json.loads((BASE/'private/atlas-account/setup.json').read_text())['secret']
 return text.replace(secret,'[private fixture credential]')
def emit(x):
 print(scrub(json.dumps(x,ensure_ascii=False,default=str)),flush=True)
def save(label):
 page.screenshot(path=str(OUT/(label+'.png')))
 (OUT/(label+'.aria.txt')).write_text(scrub(page.locator('body').aria_snapshot()))
 data=page.evaluate("""()=>({url:location.href,viewport:{width:innerWidth,height:innerHeight},document:{scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,scrollHeight:document.documentElement.scrollHeight},controls:[...document.querySelectorAll('input,textarea,[contenteditable=true],button')].filter(e=>e.getClientRects().length).map(e=>({tag:e.tagName,role:e.getAttribute('role'),label:e.getAttribute('aria-label'),placeholder:e.getAttribute('placeholder'),text:e.innerText?.slice(0,180),value:e.value,rect:JSON.parse(JSON.stringify(e.getBoundingClientRect()))})),events:window.__reviewEvents||[]})""")
 (OUT/(label+'.json')).write_text(scrub(json.dumps(data,ensure_ascii=False,indent=2)))
 emit({'saved':label,'url':page.url})
def enter(loc,text):
 loc.click();loc.press('ControlOrMeta+A');page.keyboard.insert_text(text)
 emit({'input_before_blur':loc.input_value() if loc.evaluate("e=>'value' in e") else loc.inner_text(),'focused':loc.evaluate('e=>document.activeElement===e||e.contains(document.activeElement)')})
 loc.press('Tab');page.wait_for_timeout(350)
 emit({'input_after_blur':loc.input_value() if loc.evaluate("e=>'value' in e") else loc.inner_text()})
with sync_playwright() as pw:
 browser=pw.chromium.connect_over_cdp('http://127.0.0.1:6454')
 context=browser.contexts[0]
 page=next((p for p in context.pages if f':{PORT}' in p.url),None)
 if page is None:
  page=context.new_page();page.set_viewport_size({'width':1440,'height':900})
  page.goto(f'http://127.0.0.1:{PORT}/');page.wait_for_timeout(1600)
 page.bring_to_front()
 page.set_default_timeout(12000)
 page.evaluate("""()=>{if(window.__reviewEvents)return;window.__reviewEvents=[];for(const type of ['focusin','focusout','input','change','click','keydown','pointerup'])document.addEventListener(type,e=>{const t=e.target;if(t instanceof HTMLElement)window.__reviewEvents.push({at:performance.now(),type,tag:t.tagName,label:t.getAttribute('aria-label'),placeholder:t.getAttribute('placeholder'),text:(t.innerText||'').slice(0,100),value:t.type==='password'?'[private]':t.value,key:e.key});if(window.__reviewEvents.length>4000)window.__reviewEvents.shift()},true)}""")
 try:
  exec(code)
 except Exception as e:
  emit({'error':repr(e)});traceback.print_exc()
  try: save(step+'-raw-error')
  except Exception: pass
  raise
 finally:
  try:(OUT/(step+'-events.json')).write_text(json.dumps(page.evaluate('window.__reviewEvents||[]'),ensure_ascii=False,indent=2))
  except Exception:pass
