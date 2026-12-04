from pathlib import Path
import json,threading,http.server,urllib.parse,mimetypes
from playwright.sync_api import sync_playwright
r=Path('/home/nvidia/ping/productive-ui');d=r/'docs';e=d/'reviews/v08/showcase/refinement-5'
class Before(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
 def translate_path(self,path):
  key=urllib.parse.unquote(urllib.parse.urlsplit(path).path).lstrip('/') or 'index.html'
  if key.endswith('/'): key+='index.html'
  saved=e/'before'/(key.replace('/','--')+'.txt')
  return str(saved if saved.exists() else d/key)
 def guess_type(self,path):
  return mimetypes.guess_type(path[:-4] if path.endswith('.txt') else path)[0] or 'application/octet-stream'
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Before);threading.Thread(target=server.serve_forever,daemon=True).start()
versions=[]
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(channel='chrome',headless=True)
  for name,url in [('matched-before',f'http://127.0.0.1:{server.server_port}/'),('after','http://127.0.0.1:5840/')]:
   dest=e/name;dest.mkdir(exist_ok=True);rows=[]
   for w,h in [(1440,900),(390,640),(320,568)]:
    context=browser.new_context(viewport={'width':w,'height':h},permissions=['clipboard-read','clipboard-write'])
    page=context.new_page();errors=[];page.on('pageerror',lambda err:errors.append(str(err)));page.goto(url,wait_until='networkidle');page.evaluate('document.fonts.ready')
    assert page.locator('.hero-install').count()==1
    for img in page.locator('img[loading=lazy]').all():
     img.scroll_into_view_if_needed()
     img.evaluate('(img)=>img.complete?Promise.resolve():new Promise(resolve=>{img.addEventListener("load",resolve,{once:true});img.addEventListener("error",resolve,{once:true})})')
    page.evaluate('window.scrollTo(0,0)')
    metrics=page.evaluate("""() => ({height:document.documentElement.scrollHeight,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,installBottom:document.querySelector('.hero-install').getBoundingClientRect().bottom,squooshHeight:document.querySelector('.mature-study').getBoundingClientRect().height,squooshImageOffset:document.querySelector('.squoosh-frame').getBoundingClientRect().top-document.querySelector('.mature-study').getBoundingClientRect().top,svgArrows:document.querySelectorAll('svg.link-arrow').length,brokenImages:[...document.images].filter(x=>x.complete&&!x.naturalWidth).map(x=>x.src)})""")
    page.screenshot(path=str(dest/f'home-{w}.jpg'),quality=80,type='jpeg',full_page=True)
    page.get_by_role('button',name='Copy installation command').click();copied=page.evaluate('navigator.clipboard.readText()')
    expected='npx skills add "susuky/productive-ui#skill" --skill productive-ui' if name=='after' else 'npx skills add susuky/productive-ui --skill productive-ui'
    assert copied==expected,(copied,expected)
    tabs=[]
    for product in ['festival','stillwork','margin']:
     page.locator(f'.product-tabs button[data-product="{product}"]').click()
     tabs.append({'product':product,'pressed':page.locator(f'.product-tabs button[data-product="{product}"]').get_attribute('aria-pressed'),'href':page.locator('#stage-link').get_attribute('href')})
    page.evaluate("window.scrollTo(0,document.querySelector('.mature-study').offsetTop)");page.screenshot(path=str(dest/f'squoosh-{w}.jpg'),quality=85,type='jpeg')
    assert metrics['scrollWidth']==w;assert not metrics['brokenImages'];assert not errors,errors
    rows.append({'viewport':[w,h],**metrics,'clipboard':copied,'heroTabs':tabs,'pageErrors':errors});context.close()
   (dest/'results.json').write_text(json.dumps(rows,indent=2)+'\n');versions.append(rows);print(name,json.dumps(rows),flush=True)
  browser.close()
finally:server.shutdown();server.server_close()
report=['# Homepage: current work, a shorter path and portable arrows','','The fifth cold review observed repeated persuasion and a long phone introduction before Squoosh. A separate actual cloud Chrome visit showed missing arrow glyphs. The homepage now links the current queue, Atlas, Kanso and MEND artifacts, retains the dedicated evidence/install pages in navigation, removes two repeated promotional blocks, and renders decorative link arrows as SVG.','','The ordinary Skills CLI command uses the lightweight skill branch. The complete project and every benchmark remain on main.','','| Viewport | Page height before | After | Squoosh image starts before | After |','| --- | ---: | ---: | ---: | ---: |']
for b,a in zip(*versions):report.append(f"| {a['viewport'][0]} × {a['viewport'][1]} | {b['height']} px | {a['height']} px | {b['squooshImageOffset']:.2f} px | {a['squooshImageOffset']:.2f} px |")
report.extend(['','Image start is measured from the top of the Squoosh section. Both source versions were served over HTTP at identical viewports, with lazy images loaded before capture. All three widths preserved exact installer clipboard values, all hero selections, loaded images, zero page errors and zero horizontal overflow. The cloud-browser glyph observation will be repeated after public deployment.','','[Before](matched-before/results.json) · [After](after/results.json) · [Source patch](source.patch) · [Failed probes](failed-probes.json) · [Replay](replay.py)'])
(e/'README.md').write_text('\n'.join(report)+'\n')
