from pathlib import Path
from datetime import datetime, timezone
import json
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/release-checks/integration-190/morrow3-gallery'
E.mkdir(parents=True,exist_ok=True)
result={'at':datetime.now(timezone.utc).isoformat(),'source':'docs/studies/morrow-press/refinement-3','views':[]}
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
 try:
  for width,height in [(1440,1000),(390,844)]:
   context=browser.new_context(viewport={'width':width,'height':height})
   errors=[]
   try:
    page=context.new_page()
    page.on('pageerror',lambda error:errors.append(str(error)))
    response=page.goto('http://127.0.0.1:19544/studies/morrow-press/refinement-3/',wait_until='networkidle')
    page.locator('#job-form').wait_for(state='visible')
    assert response.status==200
    assert not errors,errors
    geometry=page.evaluate('({viewport:document.documentElement.clientWidth,width:document.documentElement.scrollWidth,body:document.body.scrollWidth})')
    assert geometry['width']<=width+1 and geometry['body']<=width+1,geometry
    shot=E/('default-'+str(width)+'.jpg')
    page.screenshot(path=str(shot),type='jpeg',quality=91)
    result['views'].append({'width':width,'height':height,'status':response.status,'geometry':geometry,'errors':errors,'title':page.locator('#job-title').inner_text(),'screenshot':str(shot.relative_to(R))})
   finally:context.close()
 finally:browser.close()
result['ownedBrowserClosed']=True
(E/'capture.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result,ensure_ascii=False),flush=True)
