from pathlib import Path
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
import json,shutil
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-checks/integration-124'
result={'recordedAt':datetime.now(timezone.utc).isoformat(),'gallery':[],'caseViews':[],'errors':[]}
expected=['assets/atlas120.png','assets/kanso113-writing.png','assets/stillwork45.jpg','assets/manri11.jpg','assets/bookshop8.jpg']
data=json.loads((R/'docs/cases/product-data.js').read_text().strip().removeprefix('export const cases =').strip().removesuffix(';'))
old=json.loads((E/'public-preimages/docs/cases/product-data.js').read_text().strip().removeprefix('export const cases =').strip().removesuffix(';'))
atlas=next(c for c in data if c['id']=='atlas')
for c in old:
    now=next(v for v in data if v['id']==c['id'])
    assert (now['views'][5:] if c['id']=='atlas' else now['views'])==c['views'],c['id']
assert sum(len(c['views']) for c in data)==447
assert len({(c['id'],v['id']) for c in data for v in c['views']})==447
result['completeHistoricalViewsPreserved']=442
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
    try:
        for width,height in [(1440,960),(390,844)]:
            page=b.new_page(viewport={'width':width,'height':height})
            page.on('pageerror',lambda e:result['errors'].append(str(e)))
            page.goto('http://127.0.0.1:19544/work/',wait_until='networkidle')
            for path in expected:
                im=page.locator('img[src="'+path+'"]');im.scroll_into_view_if_needed();im.evaluate('(e)=>e.decode()')
            page.evaluate('scrollTo(0,0)');page.evaluate('()=>document.fonts.ready')
            state=page.evaluate("()=>({overflow:document.documentElement.scrollWidth>innerWidth,images:[...document.querySelectorAll('.work-grid img')].map(x=>({src:x.getAttribute('src'),loaded:x.complete&&x.naturalWidth>0,width:x.naturalWidth,height:x.naturalHeight})),links:[...document.querySelectorAll('.work-grid a[href]')].map(x=>x.getAttribute('href'))})")
            assert not state['overflow'] and len(state['images'])==10 and all(x['loaded'] for x in state['images'])
            assert '../studies/plain-brief-bookshop/refinement-8/' in state['links']
            target=E/f'gallery-{width}x{height}.jpg'
            page.screenshot(path=str(target),type='jpeg',quality=85,full_page=True)
            result['gallery'].append(dict(width=width,height=height,**state))
            if width==1440:
                pre=E/'public-preimages/docs/work/preview.jpg';pre.parent.mkdir(parents=True,exist_ok=True)
                assert not pre.exists();shutil.copy2(R/'docs/work/preview.jpg',pre);shutil.copy2(target,R/'docs/work/preview.jpg')
            page.close()
        for width,height in [(1440,960),(390,844),(320,568)]:
            page=b.new_page(viewport={'width':width,'height':height})
            page.on('pageerror',lambda e:result['errors'].append(str(e)))
            page.goto('http://127.0.0.1:19544/cases/?case=atlas&mode=after',wait_until='networkidle')
            for view in atlas['views'][:5]:
                page.get_by_role('combobox',name='Viewport and task',exact=True).select_option(view['id'])
                page.locator('#after-image').evaluate('(e)=>e.decode()')
                page.locator('#before-image').evaluate('(e)=>e.decode()')
                page.locator('button[data-mode="compare"]').click()
                page.locator('#reveal-position').focus();page.keyboard.press('ArrowRight')
                page.locator('button[data-mode="after"]').click()
                page.reload(wait_until='networkidle')
                page.locator('#after-image').evaluate('(e)=>e.decode()')
                observed=page.evaluate("()=>({selected:document.querySelector('#view-select').value,mode:document.querySelector('button[data-mode][aria-pressed=true]').dataset.mode,images:[...document.querySelectorAll('#product-shots img')].map(x=>({src:x.getAttribute('src'),width:x.naturalWidth,height:x.naturalHeight})),overflow:document.documentElement.scrollWidth>innerWidth,note:document.querySelector('#capture-note').textContent,report:document.querySelector('#report-link').getAttribute('href')})")
                assert observed['selected']==view['id'] and observed['mode']=='after' and not observed['overflow']
                assert observed['images']==[dict(src=view[k],width=view['width'],height=view['height']) for k in ('before','after')]
                assert 'initial120 layout freeze' in observed['note']
                assert 'iteration-120/README.md' in observed['report']
                result['caseViews'].append(dict(width=width,height=height,id=view['id'],**observed))
            page.close()
    finally:b.close()
assert not result['errors']
result['passed']=True
(E/'browser124.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(dict(passed=True,gallerySizes=len(result['gallery']),matchedViewOperations=len(result['caseViews']),historicalViewsPreserved=442,pageErrors=result['errors'])),flush=True)
