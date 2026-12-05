from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright,expect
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
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(channel='chrome',headless=True)
  try:
   for version,url in [('before','http://127.0.0.1:'+str(server.server_port)),('after','http://127.0.0.1:5914')]:
    for w,h in [(1440,900),(390,640),(320,568),(390,400),(320,360)]:
     c=browser.new_context(viewport={'width':w,'height':h},service_workers='block',reduced_motion='reduce',accept_downloads=True)
     p=c.new_page();p.set_default_timeout(12000);p.on('pageerror',lambda e:report['errors'].append(str(e)))
     load(p,url);set_webp(p);set_quality(p,60);resize(p,1280);pa=panel(p)
     for name in ['width','height']:
      f=pa.locator('input[name='+name+']');f.scroll_into_view_if_needed();f.focus()
     p.wait_for_timeout(500)
     item={'version':version,'viewport':[w,h],'resize':metrics(p),'fields':{n:hit(pa.locator('input[name='+n+']')) for n in ['width','height']}}
     shot(p,version+'-'+str(w)+'x'+str(h)+'-resize')
     if version=='after':
      assert all(f['reachable'] for f in item['fields'].values())
      assert all(x['value'] in ['1280','857'] for x in item['fields'].values())
      assert item['resize']['overflow']==0
      if h<500:
       assert item['resize']['image']['width']>=200 and item['resize']['image']['height']>=130
       assert all(f['rect']['height']>=44 for f in item['fields'].values())
       assert all(hit(p.locator('a[download]').nth(i))['reachable'] for i in [0,1])
       assert abs(item['resize']['outputs'][0]['bar']['y']-item['resize']['outputs'][1]['bar']['y'])<1
       pa.locator('input[name=width]').focus();p.keyboard.press('Tab');assert pa.locator('input[name=height]').evaluate('e=>e===document.activeElement')
       report['checks'].append(str(w)+'x'+str(h)+': useful preview, 44px paired fields, Tab and both reachable downloads')
      else:report['checks'].append(str(w)+'x'+str(h)+': fields and no overflow')
      audit(p,'resize-'+str(w)+'x'+str(h))
     pa.get_by_role('button',name=re.compile('^Edit image')).click();p.wait_for_timeout(400)
     q=pa.get_by_role('spinbutton',name=re.compile('^Quality'));q.scroll_into_view_if_needed();q.focus();p.wait_for_timeout(100)
     item['quality']=metrics(p);item['qualityInput']=hit(q)
     shot(p,version+'-'+str(w)+'x'+str(h)+'-quality')
     if version=='after':
      assert item['qualityInput']['reachable']
      if h<500:
       assert item['quality']['image']['width']>=200 and item['quality']['image']['height']>=130
       old=p.locator('a[download]').last.get_attribute('href');q.press('ArrowUp');ready(p,old);assert float(q.input_value())>60
       set_quality(p,0);shot(p,'after-'+str(w)+'x'+str(h)+'-quality0')
       set_quality(p,60);shot(p,'after-'+str(w)+'x'+str(h)+'-quality60')
       d=download(p,str(w)+'x'+str(h)+'-q60');assert d['dimensions']==[1280,857]
       report['checks'].append(str(w)+'x'+str(h)+': numeric keyboard quality, 0/60 visible comparison, actual WebP download')
      audit(p,'quality-'+str(w)+'x'+str(h))
     report['matched'].append(item);save();print(version+' '+str(w)+'x'+str(h)+' done',flush=True);c.close()
    # Real first-install notification; no injected snackbar and no service-worker bypass.
    for w,h in [(1440,900),(390,640)]:
     c=browser.new_context(viewport={'width':w,'height':h},service_workers='allow',reduced_motion='reduce')
     p=c.new_page();p.set_default_timeout(30000);p.on('pageerror',lambda e:report['errors'].append(str(e)))
     p.goto(url);notice=p.locator('snack-bar').get_by_text('Ready to work offline',exact=True);notice.wait_for(state='visible');p.wait_for_timeout(350)
     toast=p.evaluate("""()=>{const e=[...document.querySelectorAll('snack-bar > div')].find(e=>e.innerText.includes('Ready to work offline')),r=e.getBoundingClientRect(),overlap=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));return{notice:r.toJSON(),samples:[...document.querySelectorAll('button')].filter(b=>b.querySelector('img')).map(b=>{const label=b.querySelector('[class*="demo-size"]'),a=label.getBoundingClientRect();return{text:label.innerText,rect:a.toJSON(),overlap:overlap(a,r)}}),chooseOverlap:overlap(document.querySelector('button[aria-label="Choose an image"]').getBoundingClientRect(),r),controlled:!!navigator.serviceWorker.controller}}""")
     report['toast'].append({'version':version,'viewport':[w,h],**toast});shot(p,version+'-'+str(w)+'x'+str(h)+'-first-notice')
     if version=='after':
      assert toast['controlled'] and not any(x['overlap'] for x in toast['samples']) and toast['chooseOverlap']==0
      audit(p,'first-notice-'+str(w))
      report['checks'].append(str(w)+'x'+str(h)+': real first-install notice leaves sample labels and Choose image clear')
     p.get_by_role('button',name='dismiss',exact=True).click();save();c.close()
   # Exact deliberate inspection state through changing available space and controls.
   c=browser.new_context(viewport={'width':390,'height':640},service_workers='block',reduced_motion='reduce',accept_downloads=True)
   p=c.new_page();p.set_default_timeout(12000);p.on('pageerror',lambda e:report['errors'].append(str(e)));load(p,'http://127.0.0.1:5914');set_webp(p);set_quality(p,60);resize(p,1280)
   p.get_by_role('button',name=re.compile('^Zoom .*edit zoom$')).click();z=p.get_by_role('spinbutton',name='Zoom percentage');z.fill('100');z.press('Tab')
   r=p.locator('two-up').bounding_box();x=r['x']+25;y=r['y']+35;p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+30,y+20,steps=5);p.mouse.up()
   chosen=metrics(p)['transform'];record=[]
   for w,h in [(390,400),(320,360),(1440,900),(320,568),(390,640)]:
    p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(600)
    now=metrics(p);record.append({'viewport':[w,h],'transform':now['transform']});assert now['transform']==chosen
   report['manualView']={'chosen':chosen,'changes':record};report['checks'].append('100% manual zoom/pan exact through short, desktop and restored phone layouts')
   p.set_viewport_size({'width':320,'height':360});p.wait_for_timeout(500);pa=panel(p)
   # Aspect-ratio preference must survive dimension-row reordering.
   if not pa.is_visible():
    p.get_by_role('button',name='WebP settings',exact=True).click();p.wait_for_timeout(350)
   edit=pa.get_by_role('button',name=re.compile('^Edit image'))
   if edit.get_attribute('aria-expanded')!='true':edit.click()
   aspect=pa.locator('input[name=maintainAspect]');aspect.focus();assert aspect.evaluate('e=>e===document.activeElement');aspect.press('Space');expect(aspect).not_to_be_checked()
   old=p.locator('a[download]').last.get_attribute('href');f=pa.locator('input[name=width]');f.fill('960');f.press('Tab');ready(p,old)
   old=p.locator('a[download]').last.get_attribute('href');f=pa.locator('input[name=height]');f.fill('600');f.press('Tab');ready(p,old)
   for w,h in [(390,640),(320,360)]:
    p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(500);pa=panel(p)
    assert not pa.locator('input[name=maintainAspect]').is_checked()
    assert pa.locator('input[name=width]').input_value()=='960' and pa.locator('input[name=height]').input_value()=='600'
   d=download(p,'unlocked-960x600');assert d['dimensions']==[960,600]
   report['checks'].append('Unlocked aspect and entered 960x600 survive compact/normal layout; decoded output matches')
   fit=p.get_by_role('button',name='Fit image',exact=True);fit.focus();fit.press('Enter');p.wait_for_timeout(500)
   assert fit.get_attribute('aria-pressed')=='true';report['checks'].append('Keyboard Fit returns to automatic full-image view')
   pa=panel(p)
   if not pa.is_visible():
    p.get_by_role('button',name='WebP settings',exact=True).click();p.wait_for_timeout(400)
   edit=pa.get_by_role('button',name=re.compile('^Edit image'))
   if edit.get_attribute('aria-expanded')!='true':edit.click()
   enabled=pa.locator('input[name="resize.enable"]');enabled.focus();old=p.locator('a[download]').last.get_attribute('href');enabled.press('Space');ready(p,old)
   assert not pa.locator('input[name="resize.enable"]').is_checked()
   pa.locator('input[name="resize.enable"]').press('Space');p.wait_for_timeout(300);assert pa.locator('input[name=width]').evaluate('e=>e===document.activeElement')
   report['checks'].append('Compact Resize header toggle disables and re-enables, returning focus to dimensions')
   c.close()
   assert not report['errors']
   assert all(not a['findings'] for a in report['audits']),[{a['state']:a['findings']} for a in report['audits'] if a['findings']]
   report['passed']=True;report['completedAt']=time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime());save()
   print(json.dumps({'passed':True,'checks':len(report['checks']),'audits':len(report['audits']),'downloads':report['downloads']},indent=2),flush=True)
  finally:browser.close()
except Exception:
 report['failure']=traceback.format_exc();save();raise
finally:server.shutdown();server.server_close()
