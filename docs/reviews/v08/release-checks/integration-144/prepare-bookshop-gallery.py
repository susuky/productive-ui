from pathlib import Path
import json
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui'); E=R/'evidence/v08/release-checks/integration-144/gallery'
E.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
 try:
  observations=[]
  for width,height in [(1440,960),(390,844)]:
   c=b.new_context(viewport={'width':width,'height':height},reduced_motion='reduce');p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   response=p.goto('http://127.0.0.1:19544/studies/plain-brief-bookshop/refinement-11/',wait_until='networkidle')
   p.evaluate('async()=>{await document.fonts.ready;await new Promise(requestAnimationFrame)}')
   p.screenshot(path=str(E/('bookshop11-first-'+str(width)+'.jpg')),type='jpeg',quality=90)
   observations.append({'url':p.url,'status':response.status,'viewport':{'width':width,'height':height},'pageErrors':errors,'body':p.locator('body').inner_text(),'pageWidth':p.evaluate('document.documentElement.scrollWidth'),'firstNativeLoad':True,'fixtureInjected':False})
   assert response.status==200 and not errors
   c.close()
  (E/'first-view.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'observations':observations},ensure_ascii=False,indent=2)+'\n')
 finally:b.close()
print('BOOK11_FIRST_VIEWS_CAPTURED',flush=True)
