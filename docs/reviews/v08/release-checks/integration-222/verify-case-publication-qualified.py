#!/usr/bin/env python3
"""Operate the four newly published matched views and retain their historical metadata."""
from pathlib import Path
from datetime import datetime,timezone
import json,traceback
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/release-checks/integration-222/case-browser-qualified';E.mkdir(exist_ok=False)
P=R/'evidence/v08/publication-evolution-217'
def cases(path):
 s=path.read_text();return json.JSONDecoder().raw_decode(s,s.index('['))[0]
old=cases(P/'before/docs/cases/product-data.js');new=cases(R/'docs/cases/product-data.js')
retained=[]
for a,b in zip(old,new):
 assert a['id']==b['id']
 if a['id']in ['atlas','kanso']:
  assert b['views'][2:]==a['views']
  assert {k:v for k,v in b.items()if k not in ['views','currentPublication']}=={k:v for k,v in a.items()if k!='views'}
 else:assert a==b
 retained.append({'product':a['id'],'originalViewsRetained':len(a['views'])})
plan=json.loads((P/'applied.json').read_text())
for row in plan['imageCopies']:assert(R/row['source']).read_bytes()==(R/row['destination']).read_bytes()
record={'at':datetime.now(timezone.utc).isoformat(),'complete':False,'historicalMetadata':retained,'currentViews':sum(len(x['views'])for x in new),'originalImageCopiesEqual':len(plan['imageCopies']),'views':[],'pageErrors':[]}
try:
 with sync_playwright()as pw:
  browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
  try:
   page=browser.new_page();page.on('pageerror',lambda e:record['pageErrors'].append(str(e)))
   for width,height in [(1440,1000),(390,844)]:
    page.set_viewport_size({'width':width,'height':height})
    response=page.goto('http://127.0.0.1:24576/cases/?case=atlas&mode=after',wait_until='networkidle')
    assert response.status==200
    for product,release in [('atlas',213),('kanso',222)]:
     page.locator('#product-select').select_option(product)
     expected=product+'-integration'+str(release)+('-desktop'if width>700 else '-phone')
     assert page.locator('#view-select').input_value()==expected
     page.wait_for_function("['before-image','after-image'].every(id=>document.getElementById(id).naturalWidth>0)")
     if not page.locator('details.product-method').evaluate('(e)=>e.open'):page.locator('details.product-method>summary').click()
     review=page.locator('#review-verdict').inner_text()
     assert 'Independent UI score: not yet assigned' in review
     assert ('iteration-'+str(release))in page.locator('#report-link').get_attribute('href')
     page.locator('details.product-method>summary').click()
     for mode in ['before','compare','after']:
      page.locator('button[data-mode="'+mode+'"]').click()
      assert page.locator('#product-shots').get_attribute('data-mode')==mode
      if mode=='compare':
       slider=page.locator('#reveal-position');slider.focus();slider.press('Home');slider.press('ArrowRight')
       assert slider.input_value()=='1'
       assert slider.get_attribute('aria-valuetext')=='1 percent before, 99 percent after'
     view={'product':product,'width':width,'height':height,'view':expected,'review':review,'documentWidth':page.evaluate('document.documentElement.scrollWidth'),'images':page.locator('#before-image,#after-image').evaluate_all('(es)=>es.map(e=>({src:new URL(e.src).pathname,width:e.naturalWidth,height:e.naturalHeight}))'),'modes':['before','compare','after'],'comparisonSliderKeyboard':True}
     assert view['documentWidth']<=width
     page.screenshot(path=str(E/(expected+'.png')),full_page=True)
     record['views'].append(view)
   page.goto('http://127.0.0.1:24576/work/',wait_until='networkidle')
   posters=page.locator('article[data-search^="training atlas"] img,article[data-search^="kanso writing"] img')
   for i in range(posters.count()):posters.nth(i).scroll_into_view_if_needed()
   page.wait_for_function("['training atlas','kanso writing'].every(prefix=>document.querySelector('article[data-search^=\"'+prefix+'\"] img')?.naturalWidth>0)")
   record['galleryPosters']=posters.evaluate_all('(es)=>es.map(e=>({src:new URL(e.src).pathname,width:e.naturalWidth,height:e.naturalHeight}))')
   assert len(record['galleryPosters'])==2 and not record['pageErrors']
   record['complete']=True
  finally:browser.close()
except BaseException:
 record['failure']=traceback.format_exc();raise
finally:
 (E/'verification.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
 print(json.dumps(record,ensure_ascii=False))
