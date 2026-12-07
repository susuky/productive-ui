from pathlib import Path
from datetime import datetime,timezone
import json,sys,subprocess,urllib.request,urllib.parse
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/release-checks/integration-200/live'
E.mkdir(parents=True,exist_ok=True)
REV='ee9f5374730f96278dffafd90ce432025ec4ea5c'
SITE='https://susuky.github.io/productive-ui'
def committed(path):return subprocess.check_output(['git','show',REV+':'+path],cwd=R)
def fetch(url):
 request=urllib.request.Request(url,headers={'User-Agent':'ProductiveUI-ReleaseVerifier/0.8 (+https://github.com/susuky/productive-ui)'})
 with urllib.request.urlopen(request,timeout=45) as response:return response.status,response.read()
installed=[];http=[];views=[]
for rel in ['SKILL.md','references/interaction.md','references/brand-production.md','references/frontend-engineering.md','references/layout.md','scripts/design-catalog.py','data/HALLMARK-MIT-LICENSE.txt']:
 url='https://raw.githubusercontent.com/susuky/productive-ui/skill/skills/productive-ui/'+rel
 status,body=fetch(url);assert status==200 and body==committed('skills/productive-ui/'+rel),rel
 installed.append({'file':rel,'url':url,'status':status,'bytes':len(body),'completeCommittedSourceEqual':True})
for rel in ['studies/stillwork/refinement-53/demo/demo.js','studies/stillwork/refinement-53/demo/sw.js','studies/plain-brief-photography/refinement-20/app.js','studies/plain-brief-photography/refinement-20/sw.js','llms.txt','cases/product-data.js','work/assets/stillwork52.jpg','work/assets/bookshop16.jpg','work/assets/manri19.jpg','work/assets/morrow3.jpg','demo/demo.js','studies/plain-brief-photography/app.js','studies/morrow-press/refinement-3/app.js']:
 status,body=fetch(SITE+'/'+rel);assert status==200 and body==committed('docs/'+rel),rel
 http.append({'url':SITE+'/'+rel,'status':status,'bytes':len(body),'completeCommittedSourceEqual':True})
for rel in ['ordinary-evolution-199/README.md','release-checks/integration-200/README.md','atlas-cold-189/03-phase1-sealed-review.md','morrow-cold-194/phase1-sealed.md','ordinary-cold-197/phase1-ui-sealed.md','ordinary-cold-197/phase2-skill-scope.md','skill-cold-186/first-judgment-sealed.md','skill-cold-186/final-judgment-sealed.md']:
 url='https://raw.githubusercontent.com/susuky/productive-ui/'+REV+'/docs/reviews/v08/'+rel
 status,body=fetch(url);assert status==200 and body==committed('docs/reviews/v08/'+rel),rel
 http.append({'url':url,'status':status,'bytes':len(body),'completeSealedReportEqual':True})
status,body=fetch(SITE+'/studies/plain-brief-bookshop/');assert status==200
wrapper=BeautifulSoup(body,'html.parser')
links=[a['href'] for a in wrapper.select('a[href]') if 'bookshop-refinement-16-offline.zip' in a['href']]
assert len(links)==1,links
(E/'bookshop-wrapper.html').write_bytes(body)
local_case=BeautifulSoup(committed('docs/cases/index.html'),'html.parser')
status,body=fetch(SITE+'/cases/');assert status==200
live_case=BeautifulSoup(body,'html.parser')
for selector,attr in [('#report-link','href'),('#after-image','src'),('#before-image','src')]:
 assert live_case.select_one(selector)[attr]==local_case.select_one(selector)[attr],selector
assert 'iteration-185' in body.decode()
http.append({'url':SITE+'/cases/','status':status,'rawHtmlIncludes185':True,'exactCommittedDefaultImagesAndReport':True,'bytes':len(body)})
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
 try:
  context=browser.new_context(viewport={'width':390,'height':844},accept_downloads=True)
  try:
   page=context.new_page();page.goto(SITE+'/studies/plain-brief-bookshop/',wait_until='networkidle',timeout=45000)
   with page.expect_download(timeout=45000) as info:page.locator('a[href="'+links[0]+'"]').click()
   download=info.value;assert download.failure() is None
   target=E/'bookshop-refinement-16-offline.zip';download.save_as(target)
   assert target.read_bytes()==committed('docs/studies/plain-brief-bookshop/packages/bookshop-refinement-16-offline.zip')
   http.append({'url':urllib.parse.urljoin(SITE+'/studies/plain-brief-bookshop/',links[0]),'actualPublishedLinkClicked':True,'bytes':target.stat().st_size,'completeCommittedSourceEqual':True})
  finally:context.close()
  for route in ['/compare/','/evidence/','/work/','/cases/']:
   for width,height in [(1440,1000),(390,844)]:
    context=browser.new_context(viewport={'width':width,'height':height},java_script_enabled=route not in ['/compare/','/evidence/'])
    try:
     page=context.new_page();errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
     response=page.goto(SITE+route,wait_until='networkidle',timeout=45000);assert response.status==200
     if route in ['/compare/','/evidence/']:
      rows=page.locator('#current-reviews tbody tr').all_text_contents()
      expected=['91/100','95/100','94/100','87/100','62.5/100','86/100','90/100','90/100','87/100','86/100']
      assert len(rows)==len(expected) and all(score in row for score,row in zip(expected,rows)),rows
      page.locator('#current-reviews').evaluate('(el)=>window.scrollTo(0,el.getBoundingClientRect().top+window.scrollY-20)')
      observed={'rows':rows,'rawHtmlScoresBeforeJavascript':True}
     elif route=='/work/':
      assert page.locator('.work-card').count()==11
      image=page.locator('img[src="assets/morrow3.jpg"]');image.evaluate('(el)=>el.decode()')
      observed={'cards':11,'morrowImage':image.get_attribute('src'),'morrowNaturalWidth':image.evaluate('(el)=>el.naturalWidth')}
      assert observed['morrowNaturalWidth']==1440
     else:
      page.locator('#after-image').evaluate('(el)=>el.decode()')
      initial=page.locator('#after-image').get_attribute('src')
      page.locator('#product-select').select_option('kanso')
      page.locator('#after-image').evaluate('(el)=>el.decode()')
      observed={'defaultAtlas':initial,'selectedKanso':page.locator('#after-image').get_attribute('src'),'selectedView':page.locator('#view-select').input_value()}
     meta=page.evaluate("({title:document.title,canonical:document.querySelector('link[rel=\"canonical\"]').href,description:document.querySelector('meta[name=\"description\"]').content,overflow:document.documentElement.scrollWidth>innerWidth,schema:[...document.querySelectorAll('script[type=\"application/ld+json\"]')].map(s=>JSON.parse(s.textContent))})")
     assert not errors and not meta['overflow'] and meta['canonical']==SITE+route
     if route in ['/compare/','/evidence/']:
      citations=[c for s in meta['schema'] for c in s.get('citation',[])]
      assert any('ordinary-cold-197/phase1-ui-sealed.md' in c for c in citations)
      assert any('morrow-cold-194/phase1-sealed.md' in c for c in citations)
     page.screenshot(path=str(E/(route.strip('/')+'-'+str(width)+'.jpg')),type='jpeg',quality=88)
     views.append({'route':route,'width':width,'status':response.status,'observed':observed,'metadata':meta,'pageErrors':errors})
    finally:context.close()
 finally:browser.close()
result={'at':datetime.now(timezone.utc).isoformat(),'mainCommit':REV,'passed':True,'installedFiles':installed,'publicFilesAndReports':http,'browserViews':views,'ownedBrowserClosed':True,'googleObservationChanged':False}
(E/'verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'passed':True,'installedFiles':len(installed),'publicFilesAndReports':len(http),'browserViews':len(views),'mainCommit':REV}),flush=True)
