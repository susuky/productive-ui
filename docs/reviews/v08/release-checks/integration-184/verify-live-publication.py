from pathlib import Path
from datetime import datetime,timezone
import json,sys,urllib.request
from playwright.sync_api import sync_playwright
from bs4 import BeautifulSoup
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/release-checks/integration-184/live'
E.mkdir(parents=True,exist_ok=True)
SITE='https://susuky.github.io/productive-ui'
revision=sys.argv[1]
assert len(revision)==40 and all(c in '0123456789abcdef' for c in revision)
def fetch(url):
 request=urllib.request.Request(url,headers={'User-Agent':'ProductiveUI-ReleaseVerifier/0.8 (+https://github.com/susuky/productive-ui)'})
 with urllib.request.urlopen(request,timeout=45) as response:return response.status,response.read()
installed=[]
for rel in ['SKILL.md','references/interaction.md','references/brand-production.md','references/frontend-engineering.md','references/layout.md','scripts/design-catalog.py','data/HALLMARK-MIT-LICENSE.txt']:
 url='https://raw.githubusercontent.com/susuky/productive-ui/skill/skills/productive-ui/'+rel
 status,body=fetch(url);assert status==200 and body==(R/'skills/productive-ui'/rel).read_bytes(),rel
 target=E/'installed'/rel;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(body)
 installed.append({'file':rel,'url':url,'status':status,'bytes':len(body),'completeSourceEqual':True})
http=[]
for rel in ['llms.txt','cases/product-data.js','work/assets/stillwork51.jpg','work/assets/bookshop14.jpg','work/assets/manri18.jpg']:
 status,body=fetch(SITE+'/'+rel);assert status==200 and body==(R/'docs'/rel).read_bytes(),rel
 http.append({'url':SITE+'/'+rel,'status':status,'bytes':len(body),'completeSourceEqual':True})
for rel in ['atlas-cold-161/phase1-report.md','ordinary-cold-162/phase1-report.md','kanso-cold-169/phase1-sealed.md','ordinary-cold-172/report-phase1.md','ordinary-cold-180/phase1-report.md']:
 url='https://raw.githubusercontent.com/susuky/productive-ui/'+revision+'/docs/reviews/v08/'+rel
 status,body=fetch(url);assert status==200 and body==(R/'docs/reviews/v08'/rel).read_bytes(),rel
 http.append({'url':url,'status':status,'bytes':len(body),'completeSealedReportEqual':True})
wrapperStatus,wrapperBody=fetch(SITE+'/studies/plain-brief-bookshop/')
assert wrapperStatus==200
(E/'bookshop-wrapper.html').write_bytes(wrapperBody)
wrapper=BeautifulSoup(wrapperBody,'html.parser')
packageLinks=[a['href'] for a in wrapper.find_all('a',href=True) if 'bookshop-refinement-14-offline.zip' in a['href']]
assert len(packageLinks)==1 and '/'+revision+'/' in packageLinks[0],packageLinks
caseStatus,caseBody=fetch(SITE+'/cases/')
assert caseStatus==200
(E/'case-initial-html.html').write_bytes(caseBody)
caseSoup=BeautifulSoup(caseBody,'html.parser')
assert 'training-atlas/v08/iteration-171/README.md' in caseSoup.select_one('#report-link')['href']
assert 'iteration-171/after-1440x960-1x.jpg' in caseSoup.select_one('#after-image')['src']
assert 'kanso/v08/iteration-165/README.md' in str(caseSoup.find('noscript'))
assert '116.8125px' in caseSoup.get_text()
http.append({'url':SITE+'/cases/','status':caseStatus,'initialHtmlAtlas171':True,'noScriptKanso165Link':True,'bytes':len(caseBody)})
views=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',headless=True)
 try:
  context=browser.new_context(viewport={'width':390,'height':844},accept_downloads=True)
  page=context.new_page();response=page.goto(SITE+'/studies/plain-brief-bookshop/',wait_until='networkidle',timeout=45000)
  assert response.status==200
  with page.expect_download(timeout=45000) as info:page.locator('a[href="'+packageLinks[0]+'"]').click()
  download=info.value;assert download.failure() is None
  downloaded=E/'bookshop-refinement-14-offline.zip';download.save_as(downloaded)
  assert downloaded.read_bytes()==(R/'docs/studies/plain-brief-bookshop/packages/bookshop-refinement-14-offline.zip').read_bytes()
  http.append({'url':packageLinks[0],'downloadCompleted':True,'bytes':downloaded.stat().st_size,'completeSourceEqual':True,'method':'Clicked the actual published bookshop download link in Chromium.'})
  context.close()
  for route in ['/compare/','/evidence/','/work/','/cases/']:
   for width,height in [(1440,960),(390,844)]:
    context=browser.new_context(viewport={'width':width,'height':height})
    page=context.new_page();errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
    response=page.goto(SITE+route,wait_until='networkidle',timeout=45000)
    if route in ['/compare/','/evidence/']:
     section=page.locator('section').filter(has=page.get_by_role('heading',name='Latest sealed product judgments.',exact=True))
     section.locator('table').scroll_into_view_if_needed()
     rows=section.locator('tbody tr').all_text_contents()
     assert len(rows)==5 and all(score in row for row,score in zip(rows,['86/100','90/100','90/100','87/100','86/100'])),rows
     assert all('No' in row for row in rows),rows
     bounds=section.locator('table').bounding_box();assert bounds['x']>=0 and bounds['x']+bounds['width']<=width
     observed={'rows':rows,'table':bounds}
    elif route=='/work/':
     card=page.locator('article').filter(has=page.get_by_role('heading',name='Stillwork',exact=True));card.scroll_into_view_if_needed()
     image=card.locator('img');image.evaluate('(el)=>el.decode()')
     observed=image.evaluate('(el)=>({source:new URL(el.src).pathname,width:el.naturalWidth,height:el.naturalHeight})')
     assert observed['source'].endswith('/work/assets/stillwork51.jpg')
    else:
     page.locator('#after-image').evaluate('(el)=>el.decode()')
     initial=page.locator('#after-image').get_attribute('src')
     assert 'iteration-171/' in initial
     page.locator('#product-select').select_option('kanso')
     page.locator('#after-image').evaluate('(el)=>el.decode()')
     current=page.locator('#after-image').get_attribute('src')
     expected='iteration-165/after-390x480-2x.jpg' if width<700 else 'iteration-155/after-desktop.png'
     assert expected in current,(width,current)
     observed={'initialAtlas':initial,'selectedKanso':current,'selectedView':page.locator('#view-select').input_value()}
    meta=page.evaluate("""()=>({title:document.title,canonical:document.querySelector('link[rel="canonical"]').href,description:document.querySelector('meta[name="description"]').content,overflow:document.documentElement.scrollWidth>innerWidth,schema:[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>JSON.parse(s.textContent))})""")
    assert response.status==200 and not errors and not meta['overflow']
    assert meta['canonical']==SITE+route
    if route in ['/compare/','/evidence/']:
     citations=[c for s in meta['schema'] for c in s.get('citation',[])]
     assert any('ordinary-cold-180/phase1-report.md' in c for c in citations)
     assert any('kanso-cold-169/phase1-sealed.md' in c for c in citations)
    page.screenshot(path=str(E/(route.strip('/')+'-'+str(width)+'.jpg')),type='jpeg',quality=88)
    views.append({'route':route,'status':response.status,'viewport':{'width':width,'height':height},'observed':observed,'metadata':meta,'pageErrors':errors})
    context.close()
 finally:browser.close()
result={'at':datetime.now(timezone.utc).isoformat(),'mainCommit':revision,'passed':True,'installedFiles':installed,'publicFilesAndReports':http,'browserViews':views,'googleObservationChanged':False}
(E/'verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print('RELEASE184_LIVE_PASS',len(installed),'installed files',len(http),'public sources',len(views),'browser views',flush=True)
