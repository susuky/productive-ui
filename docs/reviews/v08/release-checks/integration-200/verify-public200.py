from pathlib import Path
from datetime import datetime,timezone
import json
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/release-checks/integration-200/public-browser'
E.mkdir(parents=True,exist_ok=True)
observations=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
 try:
  for route in ['compare','evidence']:
   for width in [1440,390]:
    context=browser.new_context(java_script_enabled=False,viewport={'width':width,'height':1000 if width==1440 else 844})
    try:
     page=context.new_page();response=page.goto('http://127.0.0.1:19544/'+route+'/',wait_until='networkidle')
     body=page.locator('body').inner_text();schema=json.loads(page.locator('script[type="application/ld+json"]').text_content())
     assert response.status==200
     assert all(v in body for v in ['472','91/100','95/100','94/100','87/100','62.5/100','Morrow refinement 3','Stillwork 53, Book 16 and MANRI 20','237.625'])
     for suffix in ['ordinary-cold-197/phase1-ui-sealed.md','ordinary-cold-197/phase2-skill-scope.md','morrow-evolution-195/final-report.md','ordinary-evolution-199/README.md','release-checks/integration-200/README.md']:
      assert any(suffix in v for v in schema['citation']),suffix
     page.locator('#current-products').evaluate('(el)=>window.scrollTo(0,el.getBoundingClientRect().top+window.scrollY-20)')
     geom=page.evaluate('({width:innerWidth,scroll:document.documentElement.scrollWidth,body:document.body.scrollWidth})')
     assert geom['scroll']<=width+1 and geom['body']<=width+1,geom
     shot=E/(route+'-'+str(width)+'.jpg');page.screenshot(path=str(shot),type='jpeg',quality=90)
     observations.append({'route':route,'width':width,'javascript':False,'status':response.status,'currentAndHistoricalScoresVisible':True,'sourceCitations':True,'geometry':geom,'screenshot':str(shot.relative_to(R))})
    finally:context.close()
  for width in [1440,390]:
   context=browser.new_context(viewport={'width':width,'height':1000 if width==1440 else 844})
   try:
    page=context.new_page();errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
    response=page.goto('http://127.0.0.1:19544/work/',wait_until='networkidle')
    assert response.status==200
    assert page.locator('.work-card').count()==11
    schema=json.loads(page.locator('script[type="application/ld+json"]').text_content())
    assert len(schema['mainEntity']['itemListElement'])==11
    assert [x['position'] for x in schema['mainEntity']['itemListElement']]==list(range(1,12))
    assert page.locator('img[src="assets/morrow3.jpg"]').evaluate('(el)=>el.complete&&el.naturalWidth===1440')
    geom=page.evaluate('({width:innerWidth,scroll:document.documentElement.scrollWidth})')
    assert geom['scroll']<=width+1
    shot=E/('work-'+str(width)+'.jpg');page.screenshot(path=str(shot),type='jpeg',quality=90)
    search=page.locator('#project-search');search.fill('morrow')
    page.wait_for_function("document.querySelectorAll('.work-card:not([hidden])').length===1")
    assert page.locator('.work-card:visible').count()==1
    link=page.locator('.work-card:visible a');assert 'morrow-press/refinement-3/' in link.get_attribute('href')
    link.focus();page.keyboard.press('Enter')
    page.wait_for_url('**/studies/morrow-press/refinement-3/')
    page.locator('#job-form').wait_for(state='visible')
    assert page.locator('#job-title').inner_text()=='Neighbourhood Seed Swap'
    assert not errors,errors
    observations.append({'route':'work','width':width,'status':response.status,'cards':11,'jsonLdItems':11,'searchMorrowAndKeyboardOpen':True,'nativeProductTitle':page.locator('#job-title').inner_text(),'errors':errors,'geometry':geom,'screenshot':str(shot.relative_to(R))})
   finally:context.close()
 finally:browser.close()
result={'at':datetime.now(timezone.utc).isoformat(),'complete':True,'observations':observations,'ownedBrowserClosed':True}
(E/'verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result,ensure_ascii=False),flush=True)
