from pathlib import Path
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
import json,shutil
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-checks/integration-119'
result={'at':datetime.now(timezone.utc).isoformat(),'views':[],'errors':[]}
expected=['assets/atlas112.png','assets/kanso113-writing.png','assets/stillwork45.jpg','assets/manri11.jpg','assets/bookshop8.jpg']
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
    try:
        for width,height in [(1440,960),(390,844)]:
            page=b.new_page(viewport={'width':width,'height':height});page.on('pageerror',lambda e:result['errors'].append(str(e)))
            page.goto('http://127.0.0.1:19544/work/',wait_until='networkidle')
            for path in expected:
                im=page.locator('img[src="'+path+'"]');im.scroll_into_view_if_needed();im.evaluate('(e)=>e.decode()')
            page.evaluate('scrollTo(0,0)');page.evaluate('()=>document.fonts.ready')
            state=page.evaluate("()=>({overflow:document.documentElement.scrollWidth>innerWidth,images:[...document.querySelectorAll('.work-grid img')].map(x=>({src:x.getAttribute('src'),loaded:x.complete&&x.naturalWidth>0,width:x.naturalWidth,height:x.naturalHeight})),links:[...document.querySelectorAll('.work-grid a[href]')].map(x=>x.getAttribute('href'))})")
            assert not state['overflow'];assert all(x['loaded'] for x in state['images']);assert '../studies/plain-brief-bookshop/refinement-8/' in state['links']
            target=E/f'gallery-{width}x{height}.jpg';page.screenshot(path=str(target),type='jpeg',quality=85,full_page=True)
            result['views'].append(dict(width=width,height=height,**state))
            if width==1440:
                old=E/'public-preimages/docs/work/preview.jpg';old.parent.mkdir(parents=True,exist_ok=True)
                assert not old.exists();shutil.copy2(R/'docs/work/preview.jpg',old);shutil.copy2(target,R/'docs/work/preview.jpg')
            page.close()
    finally:b.close()
assert not result['errors']
result['passed']=True
(E/'gallery119.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(result,ensure_ascii=False),flush=True)
