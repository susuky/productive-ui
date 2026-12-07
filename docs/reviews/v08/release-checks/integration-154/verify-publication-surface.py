from pathlib import Path
from datetime import datetime, timezone
import json, urllib.request
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/release-checks/integration-154'
E.mkdir(parents=True,exist_ok=True)
observations=[]
routes=[('/compare/','Latest operated product reviews.'),('/evidence/','Read the latest sealed judgments.')]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
    for route,heading in routes:
        raw=urllib.request.urlopen('http://127.0.0.1:19544'+route).read().decode()
        assert 'atlas-cold-149/phase1-sealed-report.md' in raw and 'kanso-cold-150/phase1-report.md' in raw
        assert '8.08/10' in raw and '86/100' in raw and 'ordinary-cold-151/phase1-report.md' in raw
        for width,height in [(1440,960),(390,844)]:
            context=browser.new_context(viewport={'width':width,'height':height})
            page=context.new_page();errors=[]
            page.on('pageerror',lambda error:errors.append(str(error)))
            response=page.goto('http://127.0.0.1:19544'+route,wait_until='networkidle')
            section=page.locator('section').filter(has=page.get_by_role('heading',name=heading,exact=True))
            assert section.count()==1
            section.scroll_into_view_if_needed()
            rows=section.locator('tbody tr').all_text_contents()
            assert len(rows)==5 and all(score in row for row,score in zip(rows,['8.08/10','86/100','84/100','90/100','90/100'])),rows
            result=page.evaluate('''()=>({title:document.title,canonical:document.querySelector('link[rel=canonical]').href,description:document.querySelector('meta[name=description]').content,overflow:document.documentElement.scrollWidth>innerWidth,schema:[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>JSON.parse(s.textContent))})''')
            assert response.status==200 and not errors and not result['overflow']
            if route=='/evidence/':
                assert any('kanso-cold-150/phase1-report.md' in url for url in result['schema'][0]['citation'])
            result.update(route=route,status=response.status,viewport={'width':width,'height':height},rows=rows,pageErrors=errors,initialHTMLHasCurrentSources=True)
            page.screenshot(path=str(E/(route.strip('/')+'-'+str(width)+'.jpg')),type='jpeg',quality=88)
            observations.append(result);context.close()
    browser.close()
llms=urllib.request.urlopen('http://127.0.0.1:19544/llms.txt').read().decode()
assert llms==(R/'docs/llms.txt').read_text()
for term in ['atlas-cold-149','kanso-cold-150','ordinary-cold-151','skill-evolution-152']: assert term in llms
(E/'publication-browser.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'passed':True,'observations':observations,'llmsExactServedBytes':True,'googleObservationChanged':False},ensure_ascii=False,indent=2)+'\n')
print('PUBLICATION154_BROWSER_PASS',len(observations),flush=True)
