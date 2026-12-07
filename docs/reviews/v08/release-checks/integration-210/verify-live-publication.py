from pathlib import Path
from datetime import datetime,timezone
import json,sys,subprocess,urllib.request,urllib.parse,traceback
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui')
REV=sys.argv[1]
E=R/'evidence/v08/release-checks/integration-210'/sys.argv[2]
E.mkdir(parents=True,exist_ok=True)
assert not (E/'verification.json').exists()
SITE='https://susuky.github.io/productive-ui'
result={'at':datetime.now(timezone.utc).isoformat(),'sourceCommit':REV,'complete':False,'installedFiles':[],'publicFiles':[],'browserViews':[],'googleObservationChanged':False}
def committed(path):return subprocess.check_output(['git','show',REV+':'+path],cwd=R)
def fetch(url):
 request=urllib.request.Request(url,headers={'User-Agent':'ProductiveUI-ReleaseVerifier/0.8 (+https://github.com/susuky/productive-ui)'})
 with urllib.request.urlopen(request,timeout=45) as response:return response.status,response.read()
def persist():(E/'verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
def exact(url,path,kind):
 status,body=fetch(url)
 observation={'url':url,'source':path,'status':status,'bytes':len(body),'exactCommittedSource':body==committed(path)}
 result[kind].append(observation);persist()
 assert status==200 and observation['exactCommittedSource'],observation
 return body
try:
 for rel in ['SKILL.md','references/interaction.md','references/brand-production.md','references/frontend-engineering.md','references/layout.md','scripts/design-catalog.py','data/HALLMARK-MIT-LICENSE.txt']:
  exact('https://raw.githubusercontent.com/susuky/productive-ui/skill/skills/productive-ui/'+rel,'skills/productive-ui/'+rel,'installedFiles')
 for rel in ['demo/evolution.css','demo/sw.js','studies/plain-brief-photography/app.js','studies/plain-brief-photography/evolution.css','studies/plain-brief-photography/sw.js','studies/plain-brief-bookshop/refinement-17/app.js','studies/plain-brief-bookshop/refinement-17/evolution.css','studies/morrow-press/refinement-4/app.js','studies/morrow-press/refinement-4/styles.css','studies/frame-studio/app.js','studies/frame-studio/style.css','studies/frame-studio/sw.js','llms.txt','work/preview.jpg','work/assets/stillwork54.jpg','work/assets/manri21.jpg','work/assets/bookshop17.jpg','work/assets/morrow4.jpg','work/assets/frame207.png']:
  exact(SITE+'/'+rel,'docs/'+rel,'publicFiles')
 for rel in ['README.md','README.zh-TW.md','docs/reviews/v08/ordinary-evolution-206/index.md','docs/reviews/v08/frame-evolution-207/report.md','docs/reviews/v08/release-checks/integration-202/README.md','docs/reviews/v08/release-checks/integration-210/README.md','docs/reviews/v08/ordinary-cold-203/phase1-sealed.md','docs/reviews/v08/atlas-cold-205/02-phase1-sealed.md']:
  exact('https://raw.githubusercontent.com/susuky/productive-ui/'+REV+'/'+rel,rel,'publicFiles')
 status,body=fetch(SITE+'/studies/plain-brief-bookshop/')
 assert status==200
 wrapper=BeautifulSoup(body,'html.parser')
 assert wrapper.select_one('.bookshop-actions a.primary')['href']=='refinement-17/'
 link=wrapper.select_one('a[href="packages/bookshop-refinement-17-offline.zip"]')
 assert link is not None
 (E/'bookshop-wrapper.html').write_bytes(body)
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
  try:
   context=browser.new_context(viewport={'width':390,'height':844},accept_downloads=True)
   try:
    page=context.new_page();page.goto(SITE+'/studies/plain-brief-bookshop/',wait_until='networkidle',timeout=45000)
    with page.expect_download(timeout=45000) as info:page.locator('a[href="packages/bookshop-refinement-17-offline.zip"]').click()
    download=info.value;assert download.failure() is None
    target=E/'bookshop-refinement-17-offline.zip';download.save_as(target)
    assert target.read_bytes()==committed('docs/studies/plain-brief-bookshop/packages/bookshop-refinement-17-offline.zip')
    result['publicFiles'].append({'url':urllib.parse.urljoin(SITE+'/studies/plain-brief-bookshop/',link['href']),'actualPublishedLinkClicked':True,'bytes':target.stat().st_size,'exactCommittedSource':True});persist()
   finally:context.close()
   for route in ['/work/','/compare/','/evidence/']:
    local=BeautifulSoup(committed('docs'+route+'index.html'),'html.parser')
    expectedRows=[[' '.join(td.get_text(' ',strip=True).split()) for td in row.select('td')] for row in local.select('#current-reviews tbody tr')]
    for width,height in [(1440,1000),(390,844)]:
     context=browser.new_context(viewport={'width':width,'height':height},java_script_enabled=route=='/work/')
     try:
      page=context.new_page();errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
      response=page.goto(SITE+route,wait_until='networkidle',timeout=45000);assert response.status==200
      if route=='/work/':
       assert page.locator('.work-card').count()==12
       frame=page.locator('img[src="assets/frame207.png"]');frame.evaluate('(el)=>el.decode()')
       observed={'cards':12,'frameImage':frame.get_attribute('src'),'frameImageWidth':frame.evaluate('(el)=>el.naturalWidth')}
      else:
       rows=[[' '.join(x.split()) for x in row.locator('td').all_text_contents()] for row in page.locator('#current-reviews tbody tr').all()]
       assert rows==expectedRows,(rows,expectedRows)
       page.locator('#current-reviews').evaluate('(el)=>el.scrollIntoView()')
       observed={'rows':rows,'exactCommittedRowsBeforeJavascript':True}
      meta=page.evaluate('({title:document.title,canonical:document.querySelector(\'link[rel=canonical]\').href,description:document.querySelector(\'meta[name=description]\').content,overflow:document.documentElement.scrollWidth>innerWidth,schema:[...document.querySelectorAll(\'script[type="application/ld+json"]\')].map(s=>JSON.parse(s.textContent))})')
      assert not errors and not meta['overflow'] and meta['canonical']==SITE+route
      page.screenshot(path=str(E/(route.strip('/')+'-'+str(width)+'.jpg')),type='jpeg',quality=88)
      result['browserViews'].append({'route':route,'width':width,'status':response.status,'observed':observed,'metadata':meta,'pageErrors':errors});persist()
     finally:context.close()
  finally:browser.close();result['ownedBrowserClosed']=True
 result['complete']=True;result['finishedAt']=datetime.now(timezone.utc).isoformat();persist()
 print(json.dumps({'complete':True,'installedFiles':len(result['installedFiles']),'publicFiles':len(result['publicFiles']),'browserViews':len(result['browserViews']),'sourceCommit':REV}),flush=True)
except BaseException as exc:
 result['error']=str(exc);result['traceback']=traceback.format_exc();persist();raise
