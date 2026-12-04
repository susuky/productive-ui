from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
from PIL import Image
import json, re, time, traceback
OUT=Path(__file__).parent
BUILD=Path('.artifacts/v08/squoosh-iteration-5-before/build').resolve()
class Handler(SimpleHTTPRequestHandler):
 def end_headers(self):
  self.send_header('Cache-Control','no-cache')
  self.send_header('Cross-Origin-Opener-Policy','same-origin')
  self.send_header('Cross-Origin-Embedder-Policy','require-corp')
  super().end_headers()
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(BUILD)))
Thread(target=server.serve_forever,daemon=True).start()
report={'startedAt':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),'cases':[]}
def save(): (OUT/'verification.json').write_text(json.dumps(report,indent=2)+'\n')
def layout(page):
 return page.evaluate("""()=>{const box=e=>e.getBoundingClientRect().toJSON(),z=document.querySelector('pinch-zoom');return {preview:box(document.querySelector('two-up')),panel:box(document.querySelector('multi-panel > :nth-child(4)')||[...document.querySelectorAll('[data-fit-panel]')].at(-1)),transform:{scale:z.scale,x:z.x,y:z.y},overflow:document.documentElement.scrollWidth-innerWidth}}""")
def field_state(field):
 return field.evaluate("""e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {name:e.name,value:e.value,rect:r.toJSON(),reachable:!!h&&(h===e||e.contains(h)),focused:document.activeElement===e}}""")
def shot(page,version,label):
 page.screenshot(path=str(OUT/(version+'-'+label+'.jpg')),type='jpeg',quality=89)
def ready(page,old=None):
 page.wait_for_function("""old=>{const a=[...document.querySelectorAll('a[download]')].at(-1);return a&&a.href.startsWith('blob:')&&(!old||a.href!==old)}""",arg=old,timeout=90000)
def transform(page): return layout(page)['transform']
def download(page,label):
 with page.expect_download() as event:page.locator('a[download]').last.click()
 d=event.value;p=OUT/'downloads'/(label+'-'+d.suggested_filename);p.parent.mkdir(exist_ok=True);d.save_as(p)
 with Image.open(p) as im:size=list(im.size);im.load()
 return {'path':str(p.relative_to(OUT)),'bytes':p.stat().st_size,'dimensions':size}
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(channel='chrome',headless=True)
  try:
   for version,url in [('before','http://127.0.0.1:'+str(server.server_port)),('after','http://127.0.0.1:5914')]:
    ctx=browser.new_context(viewport={'width':390,'height':640},service_workers='block',reduced_motion='reduce',accept_downloads=True)
    page=ctx.new_page();page.set_default_timeout(10000)
    item={'version':version,'errors':[],'states':[],'checks':[]};report['cases'].append(item)
    page.on('pageerror',lambda error,item=item:item['errors'].append(str(error)))
    page.goto(url);page.get_by_role('button',name=re.compile('^Large photo')).click()
    page.wait_for_function("[...document.querySelectorAll('a[download]')].filter(e=>e.href.startsWith('blob:')).length===2",timeout=90000)
    snack=page.locator('snack-bar button').first
    if snack.is_visible():snack.click()
    page.wait_for_timeout(500)
    item['normalInitial']=layout(page);shot(page,version,'390x640-initial')
    page.get_by_role('button',name='MozJPEG settings',exact=True).click()
    panel=page.locator('multi-panel > :nth-child(4)')
    edit=panel.get_by_role('button',name=re.compile('^Edit image'))
    edit.click();resize=panel.locator('input[name="resize.enable"]');resize.focus();resize.press('Space')
    page.wait_for_timeout(650)
    for w,h in [(390,640),(320,568),(390,400),(320,360)]:
     page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(500)
     state={'viewport':[w,h],'layout':layout(page),'fields':[],'keyboard':[]};item['states'].append(state)
     for name in ['width','height']:
      f=panel.locator('input[name='+name+']');f.scroll_into_view_if_needed();f.focus();page.wait_for_timeout(100)
      state['fields'].append(field_state(f))
     shot(page,version,str(w)+'x'+str(h)+'-fields')
     if version=='after':
      assert all(f['reachable'] for f in state['fields']),str(state)
      assert state['layout']['overflow']==0
      item['checks'].append(str(w)+'x'+str(h)+': width and height reachable above output')
     if h<500:
      resize.focus()
      for i in range(14):
       page.keyboard.press('Tab')
       name=page.evaluate('document.activeElement.name')
       if name in ['width','height']:
        field=panel.locator('input[name='+name+']');state['keyboard'].append(field_state(field))
       if len(state['keyboard'])==2:break
      if version=='after':
       assert {f['name'] for f in state['keyboard']}=={'width','height'}
       assert all(f['reachable'] for f in state['keyboard'])
       item['checks'].append(str(w)+'x'+str(h)+': real Tab focuses unobscured width and height')
       width=1280 if w==390 else 960
       f=panel.locator('input[name=width]');f.scroll_into_view_if_needed();f.click()
       old=page.locator('a[download]').last.get_attribute('href');f.fill(str(width));f.press('Tab');ready(page,old)
       state['download']=download(page,str(w)+'x'+str(h))
       assert state['download']['dimensions']==[width,round(width*2592/3872)]
       item['checks'].append(str(w)+'x'+str(h)+': changed width and decoded actual resized JPEG')
       edit.click();page.wait_for_timeout(400);assert edit.get_attribute('aria-expanded')=='false'
       edit.click();page.wait_for_timeout(400);assert edit.get_attribute('aria-expanded')=='true'
       item['checks'].append(str(w)+'x'+str(h)+': close and reopen Edit by pointer')
       shot(page,version,str(w)+'x'+str(h)+'-reopened')
     save()
    if version=='after':
     page.set_viewport_size({'width':390,'height':640});page.wait_for_timeout(500)
     zoom=page.get_by_role('button',name=re.compile('^Zoom .*edit zoom$'));zoom.click()
     percent=page.get_by_role('spinbutton',name='Zoom percentage');percent.fill('100');percent.press('Enter');page.wait_for_timeout(200)
     stage=page.locator('two-up').bounding_box();x=stage['x']+30;y=stage['y']+35
     page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+25,y+20,steps=5);page.mouse.up()
     chosen=transform(page)
     for w,h in [(390,400),(320,360),(390,640)]:
      page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(500)
      assert transform(page)==chosen,{'chosen':chosen,'actual':transform(page)}
     item['manualTransform']=chosen;item['checks'].append('Deliberate 100% zoom and pan preserved across short and restored viewports')
     page.get_by_role('button',name='Fit image',exact=True).click();page.wait_for_timeout(500)
     assert page.get_by_role('button',name='Fit image',exact=True).get_attribute('aria-pressed')=='true'
     item['checks'].append('Explicit Fit returns to automatic framing')
     page.set_viewport_size({'width':1440,'height':900});page.wait_for_timeout(500)
     item['desktopRestored']=layout(page);shot(page,version,'1440x900-restored')
     assert item['desktopRestored']['overflow']==0
     item['checks'].append('Restored desktop has no horizontal overflow')
    assert not item['errors'];ctx.close();save()
   b,a=report['cases']
   assert b['normalInitial']['preview']==a['normalInitial']['preview']
   for idx in [0,1]:
    assert b['states'][idx]['layout']['preview']==a['states'][idx]['layout']['preview']
   a['checks'].append('390x640 initial/Edit and 320x568 Edit preserve exact baseline preview geometry')
   report['completedAt']=time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime())
   report['passed']=True;save()
   print(json.dumps({'passed':True,'checks':len(a['checks']),'downloads':[x['download'] for x in a['states'] if 'download' in x]},indent=2),flush=True)
  finally:browser.close()
except Exception:
 report['failure']=traceback.format_exc();save();raise
finally:server.shutdown();server.server_close()
