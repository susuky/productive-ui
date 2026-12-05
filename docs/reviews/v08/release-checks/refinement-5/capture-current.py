from pathlib import Path
from datetime import datetime, timezone
import json
from playwright.sync_api import sync_playwright
out=Path('docs/reviews/v08/release-checks/refinement-5/current-entries')
out.mkdir(parents=True,exist_ok=True)
rows=[]
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome')
    for folder,name in [('new-product','coffee'),('existing-product','queue'),('continuation','mend')]:
        for width,height in [(1440,900),(390,640)]:
            context=browser.new_context(viewport={'width':width,'height':height},locale='en-GB',service_workers='block')
            page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            url='http://127.0.0.1:5840/studies/current-input/'+folder+'/refinement-5/app/'
            response=page.goto(url,wait_until='networkidle')
            page.evaluate('document.fonts.ready')
            page.screenshot(path=str(out/f'{name}-{width}.png'))
            rows.append({'product':name,'url':url,'viewport':[width,height],'status':response.status,'overflow':page.evaluate('document.documentElement.scrollWidth>innerWidth'),'pageErrors':errors,'screenshot':f'{name}-{width}.png'})
            context.close()
    browser.close()
result={'observedAt':datetime.now(timezone.utc).isoformat(),'contexts':'Fresh context per product and width; en-GB locale; default examples.','entries':rows}
(out/'observations.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result))
assert all(r['status']==200 and not r['overflow'] and not r['pageErrors'] for r in rows)
