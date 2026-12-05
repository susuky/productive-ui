from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
from PIL import Image
import json,re,time,traceback
OUT=Path(__file__).parent
BASELINE=Path('.artifacts/v08/squoosh-iteration-7-before/build').resolve()
AUDIT=Path('skills/productive-ui/scripts/audit-interface.mjs').read_text().replace('export function auditInterface','function auditInterface')
class Handler(SimpleHTTPRequestHandler):
 def end_headers(self):
  self.send_header('Cache-Control','no-cache');self.send_header('Cross-Origin-Opener-Policy','same-origin');self.send_header('Cross-Origin-Embedder-Policy','require-corp');super().end_headers()
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(BASELINE)))
Thread(target=server.serve_forever,daemon=True).start()
report={'startedAt':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),'matched':[],'checks':[],'audits':[],'downloads':[],'toast':[],'errors':[]}
def save():(OUT/'verification.json').write_text(json.dumps(report,indent=2)+'\n')
def shot(p,n):p.screenshot(path=str(OUT/(n+'.jpg')),type='jpeg',quality=90)
def hit(locator):
 return locator.evaluate("""e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return{value:e.value,rect:r.toJSON(),reachable:!!h&&(e===h||e.contains(h)),focused:e===document.activeElement}}""")
def metrics(p):
 return p.evaluate("""()=>{const box=e=>e.getBoundingClientRect().toJSON(),z=document.querySelector('pinch-zoom'),body=document.querySelector('multi-panel > :nth-child(4)')||[...document.querySelectorAll('[data-fit-panel]')].at(-1);return{preview:box(document.querySelector('two-up')),image:box(document.querySelector('canvas[class*="pinch-target"]')),settings:box(body),outputs:[...document.querySelectorAll('a[download]')].map(a=>({bar:box(a.parentElement),download:box(a),size:box(a.parentElement.querySelector('[class*="file-size"]')),text:a.parentElement.innerText})),transform:{scale:z.scale,x:z.x,y:z.y},overflow:document.documentElement.scrollWidth-innerWidth}}""")
def audit(p,state):report['audits'].append({'state':state,**p.evaluate('('+AUDIT+'\n)',{})})
def ready(p,old=None):
 p.wait_for_function("""old=>{const a=[...document.querySelectorAll('a[download]')].at(-1);return a&&a.href.startsWith('blob:')&&(!old||a.href!==old)}""",arg=old,timeout=90000)
 p.wait_for_timeout(150)
def panel(p):return p.locator('multi-panel > :nth-child(4)') if p.viewport_size['width']<600 else p.locator('[data-fit-panel]').last
def load(p,url):
 p.goto(url);p.get_by_role('button',name=re.compile('^Large photo')).click()
 p.wait_for_function("[...document.querySelectorAll('a[download]')].filter(a=>a.href.startsWith('blob:')).length===2",timeout=90000);p.wait_for_timeout(300)
 if p.viewport_size['width']<600:p.get_by_role('button',name='MozJPEG settings',exact=True).click()
 p.wait_for_timeout(350)
def set_quality(p,value):
 pa=panel(p);q=pa.get_by_role('spinbutton',name=re.compile('^Quality'))
 q.scroll_into_view_if_needed();old=p.locator('a[download]').last.get_attribute('href');q.fill(str(value));q.press('Tab');ready(p,old)
def set_webp(p):
 old=p.locator('a[download]').last.get_attribute('href');panel(p).get_by_role('combobox',name='Compression format',exact=True).select_option(label='WebP');ready(p,old)
def resize(p,width):
 pa=panel(p);pa.get_by_role('button',name=re.compile('^Edit image')).click()
 pa.locator('input[name="resize.enable"]').focus();old=p.locator('a[download]').last.get_attribute('href');pa.locator('input[name="resize.enable"]').press('Space');ready(p,old)
 f=pa.locator('input[name=width]');f.scroll_into_view_if_needed();old=p.locator('a[download]').last.get_attribute('href');f.fill(str(width));f.press('Tab');ready(p,old)
def download(p,name):
 with p.expect_download() as e:p.locator('a[download]').last.click()
 d=e.value;path=OUT/'downloads'/(name+'-'+d.suggested_filename);path.parent.mkdir(exist_ok=True);d.save_as(path)
 with Image.open(path) as im:im.load();size=list(im.size);fmt=im.format
 x={'path':str(path.relative_to(OUT)),'bytes':path.stat().st_size,'dimensions':size,'format':fmt};report['downloads'].append(x);return x
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',headless=True)
 c=browser.new_context(viewport={'width':320,'height':360},service_workers='block',reduced_motion='reduce')
 p=c.new_page();load(p,'http://127.0.0.1:5914');set_webp(p);set_quality(p,60);resize(p,1280);pa=panel(p)
 aspect=pa.locator('input[name=maintainAspect]')
 events=[]
 p.expose_function('recordEvent',lambda x:events.append(x))
 p.evaluate("document.addEventListener('change',e=>recordEvent({type:e.type,name:e.target.name,checked:e.target.checked}))")
 print('initial',aspect.is_checked(),flush=True);aspect.focus();print('focused',aspect.evaluate('e=>e===document.activeElement'),flush=True);aspect.press('Space');print('immediate',aspect.is_checked(),flush=True);p.wait_for_timeout(300);print('later',aspect.is_checked(),events,flush=True)
 shot(p,'aspect-preserved')
 for w,h in [(390,640),(320,360)]:
  p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(500);print('viewport',w,h,panel(p).locator('input[name=maintainAspect]').is_checked(),flush=True);assert not panel(p).locator('input[name=maintainAspect]').is_checked()
 c.close();browser.close()
server.shutdown();server.server_close()
