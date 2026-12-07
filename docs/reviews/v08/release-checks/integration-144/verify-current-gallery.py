#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime,timezone
import json,urllib.request
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-checks/integration-144/current-public-surface'
E.mkdir(parents=True,exist_ok=True)
routes=[('work','/work/',None),('atlas','/cases/?case=atlas&mode=after','iteration-139/'),('kanso','/cases/?case=kanso&mode=after','iteration-140/'),('bookshop','/studies/plain-brief-bookshop/',None)]
results=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
 try:
  for width,height in [(1440,960),(390,844)]:
   for label,route,expected in routes:
    context=browser.new_context(viewport={'width':width,'height':height},reduced_motion='reduce')
    try:
     page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
     response=page.goto('http://127.0.0.1:19544'+route,wait_until='networkidle')
     page.evaluate('async()=>{await document.fonts.ready;await new Promise(requestAnimationFrame)}')
     if label=='work':
      for name in ['atlas127.jpg','kanso140-writing.jpg','bookshop11.jpg']:
       img=page.locator('img[src$="'+name+'"]');assert img.count()==1
       img.scroll_into_view_if_needed();img.evaluate('(e)=>e.decode()')
      page.evaluate('scrollTo(0,0)')
     else:page.locator('img').evaluate_all('(es)=>Promise.all(es.map(e=>e.decode()))')
     images=page.locator('img').evaluate_all('(es)=>es.map(e=>({src:e.getAttribute("src"),currentSrc:e.currentSrc,naturalWidth:e.naturalWidth,naturalHeight:e.naturalHeight}))')
     if expected:assert any(expected in image['currentSrc'] and image['naturalWidth']>0 for image in images),(label,images)
     if label=='bookshop':
      assert page.locator('a[href="refinement-11/"]').count()==2
      assert page.locator('a[href$="bookshop-refinement-11-offline.zip"]').count()==1
     overflow=page.evaluate('document.documentElement.scrollWidth>innerWidth')
     row={'route':route,'url':page.url,'status':response.status,'viewport':{'width':width,'height':height},'pageErrors':errors,'horizontalOverflow':overflow,'images':images,'title':page.title(),'visibleText':page.locator('body').inner_text()}
     page.screenshot(path=str(E/(label+'-'+str(width)+'.jpg')),type='jpeg',quality=88)
     results.append(row)
     assert response.status==200 and not errors and not overflow,row
    finally:context.close()
 finally:browser.close()
zip_path=R/'docs/studies/plain-brief-bookshop/packages/bookshop-refinement-11-offline.zip'
with urllib.request.urlopen('http://127.0.0.1:19544/studies/plain-brief-bookshop/packages/bookshop-refinement-11-offline.zip',timeout=30) as response:
 body=response.read();zip_result={'status':response.status,'bytes':len(body),'matchesReleasedBytes':body==zip_path.read_bytes()}
assert zip_result['status']==200 and zip_result['matchesReleasedBytes']
(E/'verification.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'pass':True,'observations':results,'bookshopPackage':zip_result},ensure_ascii=False,indent=2)+'\n')
print('CURRENT_PUBLIC_SURFACE_PASS',len(results),zip_result,flush=True)
