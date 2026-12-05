from pathlib import Path
from datetime import datetime, timezone
import json
from playwright.sync_api import sync_playwright

ROOT=Path('/home/nvidia/ping/productive-ui')
OUT=ROOT/'docs/reviews/v08/release-checks/refinement-2/integration'
OUT.mkdir(parents=True,exist_ok=True)
report={'started_at':datetime.now(timezone.utc).isoformat(),'checks':[],'page_errors':[]}
def check(name,ok,detail=None):
    report['checks'].append({'name':name,'passed':bool(ok),'detail':detail})
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True)
    context=browser.new_context(viewport={'width':1440,'height':900},device_scale_factor=1)
    page=context.new_page()
    page.on('pageerror',lambda e:report['page_errors'].append(str(e)))
    for route in ['','studies/current-input/','cases/?case=atlas&mode=after']:
        for width,height in [(1440,900),(390,664)]:
            page.set_viewport_size({'width':width,'height':height})
            response=page.goto('http://127.0.0.1:5840/'+route,wait_until='networkidle')
            check('HTTP '+route+' '+str(width),response.status==200,response.status)
            for el in page.locator('main img:visible').all():
                el.scroll_into_view_if_needed()
                el.evaluate('(el)=>el.complete&&el.naturalWidth>0 || new Promise(resolve=>{el.onload=()=>resolve(true);el.onerror=()=>resolve(false);setTimeout(()=>resolve(false),4000)})')
            images=page.locator('main img:visible').evaluate_all('(els)=>els.map(e=>({src:e.getAttribute("src"),loaded:e.complete&&e.naturalWidth>0}))')
            check('Images '+route+' '+str(width),all(i['loaded'] for i in images),images)
            geometry=page.evaluate('({width:innerWidth,scroll:document.documentElement.scrollWidth})')
            check('Width '+route+' '+str(width),geometry['scroll']<=geometry['width'],geometry)
            page.evaluate('scrollTo(0,0)')
            name=('home' if not route else 'ordinary' if route.startswith('studies') else 'cases')
            page.screenshot(path=str(OUT/(name+'-'+str(width)+'.png')))
            if route.startswith('studies'):
                hrefs=page.locator('.ref-actions a.primary').evaluate_all('(els)=>els.map(e=>e.getAttribute("href"))')
                check('Current runtime links '+str(width),len(hrefs)==3 and all('refinement-2/app/' in s for s in hrefs),hrefs)
                meta=page.locator('meta[property="og:image"]').get_attribute('content')
                check('Current ordinary social image',meta=='https://susuky.github.io/productive-ui/reviews/v08/ordinary-refinement-2/coffee-r2-1440-entry.png',meta)
    page.set_viewport_size({'width':390,'height':664})
    for origin,label in [('https://susuky.github.io/productive-ui','public-before'),('http://127.0.0.1:5840','local-after')]:
        page.goto(origin+'/cases/?case=atlas&mode=after',wait_until='networkidle')
        page.locator('#product-select').select_option('kanso')
        page.wait_for_function('document.querySelector("#after-image").complete && document.querySelector("#after-image").naturalWidth>0')
        detail=page.evaluate('({view:document.querySelector("#view-select").value,width:document.querySelector("#after-image").width,labels:[...document.querySelector("#view-select").options].map(o=>o.textContent)})')
        detail['label_count']=len(detail['labels']);detail['unique_label_count']=len(set(detail['labels']))
        report[label]=detail
        if label=='local-after':
            check('Switch product selects its phone view',detail['view']=='short-canvas-read-13' and detail['width']==390,{'view':detail['view'],'width':detail['width']})
            check('Viewport/task names remain distinguishable',detail['unique_label_count']==detail['label_count'],{'unique':detail['unique_label_count'],'total':detail['label_count']})
        page.screenshot(path=str(OUT/(label+'-product-switch.png')))
    browser.close()
report['finished_at']=datetime.now(timezone.utc).isoformat()
report['failures']=[c for c in report['checks'] if not c['passed']]
(OUT/'observations.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'checks':len(report['checks']),'failures':report['failures'],'page_errors':report['page_errors'],'public_before':{k:v for k,v in report['public-before'].items() if k!='labels'},'local_after':{k:v for k,v in report['local-after'].items() if k!='labels'}},ensure_ascii=False))
