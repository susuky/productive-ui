from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
from PIL import Image
import json,re,time,traceback
OUT=Path(__file__).parent
BUILD=Path('.artifacts/v08/squoosh-iteration-6-before/build').resolve()
AUDIT=Path('skills/productive-ui/scripts/audit-interface.mjs').read_text().replace('export function auditInterface','function auditInterface')
class Handler(SimpleHTTPRequestHandler):
 def end_headers(self):
  self.send_header('Cache-Control','no-cache');self.send_header('Cross-Origin-Opener-Policy','same-origin');self.send_header('Cross-Origin-Embedder-Policy','require-corp');super().end_headers()
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(BUILD)))
Thread(target=server.serve_forever,daemon=True).start()
report={'startedAt':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),'matched':[],'checks':[],'downloads':[],'audits':[],'errors':[]}
def save(): (OUT/'verification.json').write_text(json.dumps(report,indent=2)+'\n')
def rects(page):
 return page.evaluate("""()=>{const box=e=>e.getBoundingClientRect().toJSON(),z=document.querySelector('pinch-zoom'),toolbar=document.querySelector('[aria-label="Zoom"]').parentElement;return {toolbar:box(toolbar),preview:box(document.querySelector('two-up')),canvas:box(document.querySelector('canvas[class*="pinch-target"]')),results:[...document.querySelectorAll('a[download]')].map(a=>({bar:box(a.parentElement),download:box(a),text:a.parentElement.innerText,byteSize:getComputedStyle(a.parentElement.querySelector('[class*="byte-value"]')).fontSize,percentSize:a.parentElement.querySelector('[class*="size-value"]')?getComputedStyle(a.parentElement.querySelector('[class*="size-value"]')).fontSize:null,animated:a.getAnimations({subtree:true}).length})),transform:{scale:z.scale,x:z.x,y:z.y},overflow:document.documentElement.scrollWidth-innerWidth}}""")
def field_state(field):
 return field.evaluate("""e=>{const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {name:e.name,value:e.value,rect:r.toJSON(),reachable:!!hit&&(hit===e||e.contains(hit)),focused:document.activeElement===e}}""")
def shot(page,name):page.screenshot(path=str(OUT/(name+'.jpg')),type='jpeg',quality=89)
def audit(page,name):
 result=page.evaluate('('+AUDIT+'\n)',{})
 report['audits'].append({'state':name,**result})
def ready(page,old=None):
 page.wait_for_function("""old=>{const a=[...document.querySelectorAll('a[download]')].at(-1);return a&&a.href.startsWith('blob:')&&(!old||a.href!==old)}""",arg=old,timeout=90000)
def load(page,url):
 page.goto(url);page.get_by_role('button',name=re.compile('^Large photo')).click()
 page.wait_for_function("[...document.querySelectorAll('a[download]')].filter(e=>e.href.startsWith('blob:')).length===2",timeout=90000)
 snack=page.locator('snack-bar button').first
 if snack.is_visible():snack.click()
 page.wait_for_timeout(500)
def panel(page):
 return page.locator('multi-panel > :nth-child(4)') if page.viewport_size['width']<600 else page.locator('[data-fit-panel]').last
def edit_resize(page):
 if page.viewport_size['width']<600:page.get_by_role('button',name='MozJPEG settings',exact=True).click()
 p=panel(page);p.get_by_role('button',name=re.compile('^Edit image')).click()
 old=page.locator('a[download]').last.get_attribute('href')
 resize=p.locator('input[name="resize.enable"]');resize.focus();resize.press('Space');ready(page,old)
 page.wait_for_timeout(650)
 return p
def download(page,name):
 with page.expect_download() as event:page.locator('a[download]').last.click()
 d=event.value;path=OUT/'downloads'/(name+'-'+d.suggested_filename);path.parent.mkdir(exist_ok=True);d.save_as(path)
 with Image.open(path) as im:size=list(im.size);fmt=im.format;im.load()
 result={'path':str(path.relative_to(OUT)),'bytes':path.stat().st_size,'dimensions':size,'format':fmt}
 report['downloads'].append(result);return result
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(channel='chrome',headless=True)
  try:
   for version,url in [('before','http://127.0.0.1:'+str(server.server_port)),('after','http://127.0.0.1:5914')]:
    for w,h in [(1440,900),(390,640),(390,400),(320,360)]:
     ctx=browser.new_context(viewport={'width':w,'height':h},service_workers='block',reduced_motion='reduce',accept_downloads=True)
     page=ctx.new_page();page.set_default_timeout(10000)
     page.on('pageerror',lambda error:report['errors'].append(str(error)))
     page.goto(url);page.wait_for_timeout(300)
     state={'version':version,'viewport':[w,h]}
     state['samples']=page.locator('button').filter(has=page.locator('img')).evaluate_all("(els)=>els.map(e=>({name:e.getAttribute('aria-label')||e.innerText,text:e.innerText,rect:e.getBoundingClientRect().toJSON()}))")
     if (w,h) in [(1440,900),(390,640)]:shot(page,version+'-'+str(w)+'x'+str(h)+'-start')
     if version=='after' and (w,h)==(390,640):
      audit(page,'start-390')
      assert all(x['rect']['bottom']<=h for x in state['samples']),state['samples']
      report['checks'].append('All four named samples visible in the first 390x640 frame')
     load(page,url)
     state['initial']=rects(page);shot(page,version+'-'+str(w)+'x'+str(h)+'-initial')
     if version=='after':
      assert state['initial']['overflow']==0
      assert state['initial']['toolbar']['right']<=w and state['initial']['preview']['right']<=w
      image=state['initial']['canvas'];preview=state['initial']['preview']
      assert image['left']>=preview['left'] and image['right']<=preview['right'] and image['top']>=preview['top'] and image['bottom']<=preview['bottom']
      assert len(state['samples'])==4 and all(x in s['text'] for x,s in zip(['Large photo','Artwork','Device screen','SVG icon'],state['samples']))
      if w<600:assert state['initial']['toolbar']['height']<=56
      assert float(state['initial']['results'][1]['byteSize'].replace('px',''))>float(state['initial']['results'][1]['percentSize'].replace('px',''))
      assert all(x['animated']==0 for x in state['initial']['results'])
      report['checks'].append(str(w)+'x'+str(h)+': named samples, byte hierarchy, stable Download, no overflow')
      if w in [1440,390] and h!=400:audit(page,'loaded-'+str(w))
     p=edit_resize(page);fields=[]
     for name in ['width','height']:
      f=p.locator('input[name='+name+']');f.scroll_into_view_if_needed();f.focus();page.wait_for_timeout(100);fields.append(field_state(f))
     state['editing']=rects(page);state['fields']=fields;shot(page,version+'-'+str(w)+'x'+str(h)+'-fields')
     if version=='after':
      assert all(f['reachable'] for f in fields)
      assert state['editing']['overflow']==0
      if w<600:assert state['editing']['results'][0]['bar']['height']<=48
      report['checks'].append(str(w)+'x'+str(h)+': both Resize fields reachable with inactive result compact')
      if h<500:
       keyboard=[];p.locator('input[name="resize.enable"]').focus()
       for i in range(16):
        page.keyboard.press('Tab')
        name=page.evaluate('document.activeElement.name')
        if name in ['width','height']:keyboard.append(field_state(p.locator('input[name='+name+']')))
        if len(keyboard)==2:break
       state['keyboard']=keyboard
       assert {f['name'] for f in keyboard}=={'width','height'} and all(f['reachable'] for f in keyboard)
       width=1280 if w==390 else 960
       old=page.locator('a[download]').last.get_attribute('href');f=p.locator('input[name=width]');f.fill(str(width));f.press('Tab');ready(page,old)
       d=download(page,str(w)+'x'+str(h)+'-jpeg')
       assert d['dimensions']==[width,round(width*2592/3872)]
       edit=p.get_by_role('button',name=re.compile('^Edit image'));edit.click();edit.click();assert edit.get_attribute('aria-expanded')=='true'
       report['checks'].append(str(w)+'x'+str(h)+': real Tab, resized JPEG decode, close/reopen Edit')
       audit(page,'short-edit-'+str(w))
     report['matched'].append(state);save();ctx.close()
   ctx=browser.new_context(viewport={'width':390,'height':640},service_workers='block',reduced_motion='reduce',accept_downloads=True)
   page=ctx.new_page();page.set_default_timeout(10000);page.on('pageerror',lambda error:report['errors'].append(str(error)));load(page,'http://127.0.0.1:5914')
   more=page.get_by_role('button',name='View options',exact=True)
   more.focus();more.press('Enter');assert more.get_attribute('aria-expanded')=='true'
   page.keyboard.press('Tab');assert page.get_by_role('button',name='Rotate image clockwise').evaluate('e=>e===document.activeElement')
   page.keyboard.press('Tab');pixel=page.get_by_role('button',name='Pixelated preview',exact=True);assert pixel.evaluate('e=>e===document.activeElement');pixel.press('Space');assert pixel.get_attribute('aria-pressed')=='true'
   page.keyboard.press('Tab');light=page.get_by_role('button',name='Light background',exact=True);assert light.evaluate('e=>e===document.activeElement');light.press('Space');assert light.get_attribute('aria-pressed')=='true'
   shot(page,'after-390x640-view-options');audit(page,'view-options-390')
   page.keyboard.press('Escape');assert more.get_attribute('aria-expanded')=='false' and more.evaluate('e=>e===document.activeElement')
   more.click();page.locator('two-up').click(position={'x':25,'y':25});assert more.get_attribute('aria-expanded')=='false'
   report['checks'].append('View options: Enter, Tab through three named actions, Space toggles, Escape focus return, outside click')
   # Restore visual toggles through the same UI.
   more.click();pixel.click();light.click();page.keyboard.press('Escape')
   page.get_by_role('button',name=re.compile('^Zoom .*edit zoom$')).click()
   zoom=page.get_by_role('spinbutton',name='Zoom percentage');zoom.fill('100');zoom.press('Enter')
   stage=page.locator('two-up').bounding_box();x=stage['x']+25;y=stage['y']+30
   page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+25,y+20,steps=5);page.mouse.up()
   chosen=rects(page)['transform'];transitions=[]
   for w,h in [(390,400),(320,360),(800,700),(1440,900),(390,640)]:
    page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(500)
    current=rects(page);transitions.append({'viewport':[w,h],'transform':current['transform'],'overflow':current['overflow']})
    assert current['transform']==chosen and current['overflow']==0
   report['manualView']={'chosen':chosen,'transitions':transitions};report['checks'].append('Manual 100% zoom and pan preserved through 390, 320, 800 and 1440 px viewports')
   page.get_by_role('button',name='Fit image',exact=True).click();page.wait_for_timeout(500)
   assert page.get_by_role('button',name='Fit image',exact=True).get_attribute('aria-pressed')=='true'
   page.get_by_role('button',name='MozJPEG settings',exact=True).click();p=panel(page)
   old=page.locator('a[download]').last.get_attribute('href')
   p.get_by_role('combobox',name='Compression format',exact=True).select_option(label='WebP');ready(page,old)
   webp=download(page,'webp-full');assert webp['dimensions']==[3872,2592]
   page.get_by_role('button',name='Fit image',exact=True).click();page.wait_for_timeout(350)
   more.click();page.get_by_role('button',name='Rotate image clockwise',exact=True).click();page.keyboard.press('Escape')
   page.wait_for_function("document.querySelector('canvas[class*=pinch-target]').width===2592",timeout=90000);ready(page)
   report['checks'].append('Explicit Fit, format WebP and actual full-image download, rotation from View options')
   report['rotation']=rects(page);shot(page,'after-390x640-rotated')
   # Compare matched fit geometry, including normal and compact forms.
   for i in range(4):
    b=report['matched'][i];a=report['matched'][i+4]
    assert b['viewport']==a['viewport']
    if a['viewport'][0]<600:assert a['initial']['toolbar']['height']<b['initial']['toolbar']['height']
   assert not report['errors']
   assert all(not a['findings'] for a in report['audits'])
   report['passed']=True;report['completedAt']=time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime());save()
   print(json.dumps({'passed':True,'checks':len(report['checks']),'audits':[(x['state'],len(x['findings'])) for x in report['audits']],'downloads':report['downloads']},indent=2),flush=True)
   ctx.close()
  finally:browser.close()
except Exception:
 report['failure']=traceback.format_exc();save();raise
finally:server.shutdown();server.server_close()
