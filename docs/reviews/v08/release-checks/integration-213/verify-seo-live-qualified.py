from pathlib import Path
from datetime import datetime,timezone
from concurrent.futures import ThreadPoolExecutor
from xml.etree import ElementTree as ET
import json,subprocess,urllib.request,urllib.parse
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');REV='19b43c5831fc40f641de760b7a85590944c31e90'
E=R/'evidence/v08/release-checks/integration-213/seo-live-qualified';E.mkdir(exist_ok=False)
SITE='https://susuky.github.io/productive-ui/'
result={'at':datetime.now(timezone.utc).isoformat(),'sourceCommit':REV,'complete':False,'routes':[],'installedFiles':[],'views':[],'googleObservationChanged':False}
def committed(path):return subprocess.check_output(['git','show',REV+':'+path],cwd=R)
def fetch(url):
 with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'ProductiveUI-PublicationVerifier/0.8'}),timeout=45)as response:return response.status,response.read(),dict(response.headers),response.url
def save():(E/'verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
status,sitemap,_,_=fetch(SITE+'sitemap.xml');assert status==200 and sitemap==committed('docs/sitemap.xml');(E/'sitemap.xml').write_bytes(sitemap)
urls=[x.text for x in ET.fromstring(sitemap).iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')];assert len(urls)==23
def observe(url):
 status,body,headers,final=fetch(url);soup=BeautifulSoup(body,'html.parser')
 canonical=[x.get('href','')for x in soup.select('link[rel=canonical]')];descriptions=[x.get('content','')for x in soup.select('meta[name=description]')]
 robots=[x.get('content','')for x in soup.select('meta[name=robots],meta[name=googlebot],meta[name=bingbot]')]
 directives=robots+[v for k,v in headers.items()if k.lower()=='x-robots-tag']
 data={'url':url,'finalUrl':final,'status':status,'canonical':canonical,'description':descriptions,'robots':robots,'indexable':not any('noindex'in x.lower()for x in directives),'structuredDataBlocks':len(soup.select('script[type="application/ld+json"]'))}
 if url in [SITE+'studies/frame-studio/',SITE+'studies/morrow-press/',SITE+'work/']:
  rel='docs/'+urllib.parse.urlsplit(url).path.removeprefix('/productive-ui/')+'index.html'
  data['exactCommittedHtml']=body==committed(rel);assert data['exactCommittedHtml']
  (E/(urllib.parse.urlsplit(url).path.strip('/').split('/')[-1]+'.html')).write_bytes(body)
 assert status==200 and final==url and canonical==[url]and len(descriptions)==1 and descriptions[0]and data['indexable'],data
 return data
with ThreadPoolExecutor(max_workers=4)as executor:result['routes']=list(executor.map(observe,urls))
for rel in ['SKILL.md','references/interaction.md','references/brand-production.md','references/frontend-engineering.md','references/layout.md','scripts/design-catalog.py','data/HALLMARK-MIT-LICENSE.txt']:
 url='https://raw.githubusercontent.com/susuky/productive-ui/skill/skills/productive-ui/'+rel
 status,body,_,_=fetch(url);equal=body==committed('skills/productive-ui/'+rel)
 result['installedFiles'].append({'path':rel,'url':url,'status':status,'bytes':len(body),'exactCommittedSource':equal});assert status==200 and equal
save()
with sync_playwright()as pw:
 browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
 try:
  for product,ready in [('frame-studio','#width'),('morrow-press','#quantity')]:
   for width,height in [(1440,900),(390,844)]:
    ctx=browser.new_context(viewport={'width':width,'height':height})
    try:
     page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
     response=page.goto(SITE+'studies/'+product+'/',wait_until='networkidle',timeout=45000);
     if product=='frame-studio':page.locator('#new-job').click()
     page.locator(ready).wait_for()
     assert response.status==200 and not errors and page.evaluate('document.documentElement.scrollWidth<=innerWidth')
     page.screenshot(path=str(E/(product+'-'+str(width)+'.png')))
     result['views'].append({'product':product,'width':width,'height':height,'status':response.status,'primaryControlVisible':page.locator(ready).is_visible(),'pageErrors':errors})
    finally:ctx.close()
 finally:browser.close()
result['complete']=True;result['finishedAt']=datetime.now(timezone.utc).isoformat();save()
print(json.dumps({'complete':True,'maintainedRoutes':len(result['routes']),'installedFiles':len(result['installedFiles']),'browserViews':len(result['views']),'sourceCommit':REV}))
