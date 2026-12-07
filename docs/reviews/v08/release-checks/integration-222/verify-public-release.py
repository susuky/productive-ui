from pathlib import Path
from datetime import datetime,timezone
from concurrent.futures import ThreadPoolExecutor
import json,subprocess,urllib.request
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');REV='8b0ddf44f90449b02ec539069b3512b302d02ad9'
E=R/'evidence/v08/release-checks/integration-222/public-release';E.mkdir(exist_ok=False)
SITE='https://susuky.github.io/productive-ui/'
result={'at':datetime.now(timezone.utc).isoformat(),'sourceCommit':REV,'complete':False,'files':[],'installedFiles':[],'views':[],'googleObservationChanged':False}
def committed(path):return subprocess.check_output(['git','show',REV+':'+path],cwd=R)
def fetch(url):
 with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'ProductiveUI-PublicationVerifier/0.8'}),timeout=45)as response:return response.status,response.read(),dict(response.headers)
def save():(E/'verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
paths=['docs/cases/index.html','docs/cases/product-data.js','docs/cases/products.js','docs/work/index.html','docs/llms.txt']
plan=json.loads((R/'evidence/v08/publication-evolution-217/applied.json').read_text())
paths += [x['destination']for x in plan['imageCopies']]
def observe(path):
 url=SITE+path.removeprefix('docs/')
 status,body,headers=fetch(url);data={'path':path,'url':url,'status':status,'bytes':len(body),'exactCommittedSource':body==committed(path)}
 if path.endswith('index.html'):
  soup=BeautifulSoup(body,'html.parser');canonical=url.removesuffix('index.html')
  data['canonical']=[x.get('href','')for x in soup.select('link[rel=canonical]')]
  data['description']=[x.get('content','')for x in soup.select('meta[name=description]')]
  directives=[x.get('content','')for x in soup.select('meta[name=robots],meta[name=googlebot],meta[name=bingbot]')]+[v for k,v in headers.items()if k.lower()=='x-robots-tag']
  data['indexable']=not any('noindex'in x.lower()for x in directives)
  assert data['canonical']==[canonical]and data['description']and data['indexable'],data
 assert status==200 and data['exactCommittedSource'],data
 return data
try:
 with ThreadPoolExecutor(max_workers=4)as ex:result['files']=list(ex.map(observe,paths))
 for path in ['SKILL.md','references/frontend-engineering.md']:
  url='https://raw.githubusercontent.com/susuky/productive-ui/skill/skills/productive-ui/'+path
  status,body,_=fetch(url);equal=body==committed('skills/productive-ui/'+path)
  row={'path':path,'url':url,'status':status,'bytes':len(body),'exactCommittedSource':equal};result['installedFiles'].append(row)
  assert status==200 and equal,row
 with sync_playwright()as pw:
  browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
  try:
   for product,release in [('atlas',213),('kanso',222)]:
    for width,height in [(1440,1000),(390,844)]:
     ctx=browser.new_context(viewport={'width':width,'height':height});page=ctx.new_page();errors=[]
     try:
      page.on('pageerror',lambda e:errors.append(str(e)))
      response=page.goto(SITE+'cases/?case='+product+'&mode=after',wait_until='networkidle',timeout=45000)
      expected=product+'-integration'+str(release)+('-desktop'if width>700 else '-phone')
      assert page.locator('#view-select').input_value()==expected
      page.wait_for_function("['before-image','after-image'].every(id=>document.getElementById(id).naturalWidth>0)")
      page.locator('details.product-method>summary').click()
      review=page.locator('#review-verdict').inner_text();assert'Independent UI score: not yet assigned'in review
      page.locator('details.product-method>summary').click()
      row={'product':product,'width':width,'height':height,'status':response.status,'view':expected,'review':review,'pageErrors':errors,'noHorizontalOverflow':page.evaluate('document.documentElement.scrollWidth<=innerWidth')}
      assert response.status==200 and not errors and row['noHorizontalOverflow']
      page.screenshot(path=str(E/(product+'-'+str(width)+'.png')));result['views'].append(row)
     finally:ctx.close()
  finally:browser.close()
 result['complete']=True
finally:
 result['finishedAt']=datetime.now(timezone.utc).isoformat();save()
 print(json.dumps({'complete':result['complete'],'sourceCommit':REV,'files':len(result['files']),'installedFiles':len(result['installedFiles']),'views':len(result['views'])}))
