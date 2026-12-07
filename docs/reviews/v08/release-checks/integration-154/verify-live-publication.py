from pathlib import Path
from datetime import datetime, timezone
import json, urllib.request, subprocess
from playwright.sync_api import sync_playwright
from bs4 import BeautifulSoup
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/release-checks/integration-154/live'
E.mkdir(parents=True,exist_ok=True)
SITE='https://susuky.github.io/productive-ui'
def fetch(url):
    request=urllib.request.Request(url,headers={'User-Agent':'ProductiveUI-ReleaseVerifier/0.8 (+https://github.com/susuky/productive-ui)'})
    with urllib.request.urlopen(request,timeout=45) as response:return response.status,response.read()
installed=[]
for rel in ['SKILL.md','references/brand-production.md','references/frontend-engineering.md','references/layout.md','scripts/design-catalog.py','data/HALLMARK-MIT-LICENSE.txt']:
    url='https://raw.githubusercontent.com/susuky/productive-ui/skill/skills/productive-ui/'+rel
    status,body=fetch(url);assert status==200 and body==(R/'skills/productive-ui'/rel).read_bytes(),rel
    target=E/'installed'/rel;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(body)
    installed.append({'file':rel,'url':url,'status':status,'bytes':len(body),'completeSourceEqual':True})
http=[]
for rel in ['llms.txt','reference.css','work/assets/stillwork48.png']:
    status,body=fetch(SITE+'/'+rel);assert status==200 and body==(R/'docs'/rel).read_bytes(),rel
    http.append({'url':SITE+'/'+rel,'status':status,'bytes':len(body),'completeSourceEqual':True})
for rel in ['atlas-cold-149/phase1-sealed-report.md','kanso-cold-150/phase1-report.md','ordinary-cold-151/phase1-report.md']:
    url='https://raw.githubusercontent.com/susuky/productive-ui/980aba8df3800d9c2811f9074e0fc4dd78a7f2be/docs/reviews/v08/'+rel
    status,body=fetch(url);assert status==200 and body==(R/'docs/reviews/v08'/rel).read_bytes(),rel
    http.append({'url':url,'status':status,'bytes':len(body),'completeSealedReportEqual':True})
wrapperStatus,wrapperBody=fetch(SITE+'/studies/plain-brief-bookshop/')
assert wrapperStatus==200
(E/'bookshop-wrapper.html').write_bytes(wrapperBody)
wrapper=BeautifulSoup(wrapperBody,'html.parser')
packageLinks=[a['href'] for a in wrapper.find_all('a',href=True) if 'bookshop-refinement-11-offline.zip' in a['href']]
assert len(packageLinks)==1 and '/980aba8df3800d9c2811f9074e0fc4dd78a7f2be/' in packageLinks[0]
views=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
    try:
        packageContext=browser.new_context(viewport={'width':390,'height':844},accept_downloads=True)
        packagePage=packageContext.new_page()
        packageResponse=packagePage.goto(SITE+'/studies/plain-brief-bookshop/',wait_until='networkidle',timeout=45000)
        assert packageResponse.status==200
        with packagePage.expect_download(timeout=45000) as downloadInfo:
            packagePage.locator('a[href="'+packageLinks[0]+'"]').click()
        download=downloadInfo.value
        assert download.failure() is None
        downloaded=E/'bookshop-refinement-11-offline.zip'
        download.save_as(downloaded)
        assert downloaded.read_bytes()==(R/'docs/studies/plain-brief-bookshop/packages/bookshop-refinement-11-offline.zip').read_bytes()
        http.append({'url':packageLinks[0],'downloadCompleted':True,'bytes':downloaded.stat().st_size,'completeSourceEqual':True,'method':'Clicked the actual published bookshop download link in Chromium. The Pages build keeps ZIP archives in the Git repository.'})
        packageContext.close()
        for route,heading in [('/compare/','Latest operated product reviews.'),('/evidence/','Read the latest sealed judgments.'),('/work/',None)]:
            for width,height in [(1440,960),(390,844)]:
                context=browser.new_context(viewport={'width':width,'height':height})
                page=context.new_page();errors=[]
                page.on('pageerror',lambda error:errors.append(str(error)))
                response=page.goto(SITE+route,wait_until='networkidle',timeout=45000)
                if heading:
                    section=page.locator('section').filter(has=page.get_by_role('heading',name=heading,exact=True))
                    section.locator('table').scroll_into_view_if_needed()
                    rows=section.locator('tbody tr').all_text_contents()
                    assert len(rows)==5 and all(score in row for row,score in zip(rows,['8.08/10','86/100','84/100','90/100','90/100'])),rows
                    assert all('World-class: No' in row for row in rows),rows
                    table=section.locator('table').bounding_box()
                    assert table['x']>=0 and table['x']+table['width']<=width
                    observed={'rows':rows,'table':table}
                else:
                    card=page.locator('article').filter(has=page.get_by_role('heading',name='Stillwork',exact=True))
                    card.scroll_into_view_if_needed();img=card.locator('img')
                    img.evaluate('(el)=>el.decode()')
                    observed=img.evaluate('(el)=>({source:new URL(el.src).pathname,width:el.naturalWidth,height:el.naturalHeight})')
                    assert observed['source'].endswith('/work/assets/stillwork48.png') and observed['width']==1440 and observed['height']==960
                meta=page.evaluate('''()=>({title:document.title,canonical:document.querySelector('link[rel="canonical"]').href,description:document.querySelector('meta[name="description"]').content,overflow:document.documentElement.scrollWidth>innerWidth,schema:[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>JSON.parse(s.textContent))})''')
                assert response.status==200 and not errors and not meta['overflow']
                assert meta['canonical']==SITE+route
                if route=='/evidence/':assert any('ordinary-cold-151/phase1-report.md' in x for x in meta['schema'][0]['citation'])
                page.screenshot(path=str(E/(route.strip('/')+'-'+str(width)+'.jpg')),type='jpeg',quality=88)
                views.append({'route':route,'status':response.status,'viewport':{'width':width,'height':height},'observed':observed,'metadata':meta,'pageErrors':errors})
                context.close()
    finally:browser.close()
result={'at':datetime.now(timezone.utc).isoformat(),'mainCommit':'980aba8df3800d9c2811f9074e0fc4dd78a7f2be','passed':True,'installedFiles':installed,'publicFilesAndReports':http,'browserViews':views,'googleObservationChanged':False}
(E/'verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print('RELEASE154_LIVE_PASS',len(installed),'installed files',len(http),'public sources',len(views),'browser views',flush=True)
