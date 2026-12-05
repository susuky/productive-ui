from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re,time
OUT=Path(__file__).parent
COMMON="""
div:has(> [data-fit-back]) {grid-template-rows:max-content minmax(160px,1fr) minmax(0,max-content);}
[data-fit-panel]:has(> multi-panel){width:calc(100% - 24px);max-width:none;}
multi-panel {display:grid !important;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:minmax(0,1fr) 50px;gap:0;}
multi-panel > :nth-child(1){grid-area:2/1/3/2;margin:0 !important;}
multi-panel > :nth-child(3){grid-area:2/2/3/3;margin:0 !important;}
multi-panel > :nth-child(2),multi-panel > :nth-child(4){grid-area:1/1/2/3;min-height:0;max-height:100%;}
multi-panel > [aria-expanded="false"]{display:none;}
multi-panel > :nth-child(odd) > div{min-height:50px !important;box-sizing:border-box;grid-template-columns:18px [bubble] minmax(0,1fr) [download] 44px;gap:2px;padding:0;border-radius:0;border-top:2px solid var(--main-theme-color);}
multi-panel > :nth-child(odd) [class*="expand-arrow"]{margin:0 2px;}
multi-panel > :nth-child(odd) [class*="byte-value"]{font-size:18px !important;}
multi-panel > :nth-child(odd) [class*="type-label"]{display:block !important;margin:0 !important;font-size:12px;}
multi-panel > :nth-child(odd) [class*="percent-info"]{display:none;}
form:has(input[name="width"]){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));}
form:has(input[name="width"]) > * {grid-column:1/-1;}
form:has(input[name="width"]) > label:has(input[name="width"]),
form:has(input[name="width"]) > label:has(input[name="height"]){grid-column:auto;order:-1;grid-template-columns:auto minmax(0,1fr);padding:4px;gap:4px;font-size:13px;}
input[name="width"],input[name="height"]{min-height:44px;font-size:16px;}
"""
STACKED=COMMON+"""
div:has(> [data-fit-back]){grid-template-rows:max-content minmax(clamp(160px,calc(100vh - 200px),200px),1fr) minmax(0,max-content);}
"""
SIDEBY="""
div:has(> [data-fit-back]) {grid-template-columns:minmax(0,1fr) minmax(190px,54%);grid-template-rows:54px minmax(0,1fr);grid-template-areas:"header header" "preview opts";}
[data-fit-panel]:has(> multi-panel) {width:100%;max-width:none;margin:0;}
[class*="option-text-first"] {grid-template-columns:58px minmax(0,1fr);padding-inline:6px;gap:4px;}
[class*="controls-title"] {padding-inline:4px;}
[class*="results"] [class*="percent-info"]{display:none;}
"""
def fit(page):
 return page.evaluate("""()=>{const z=[...document.querySelectorAll('pinch-zoom')],r=z[0].getBoundingClientRect(),c=z[0].querySelector('canvas'),w=c.offsetWidth,h=c.offsetHeight,scale=Math.min(1,(r.width-24)/w,(r.height-24)/h);z[0].setTransform({scale,x:(w-w*scale)/2,y:(h-h*scale)/2,allowChangeEvent:true});return {stage:r.toJSON(),image:c.getBoundingClientRect().toJSON()}}""")
def measure(page):
 return page.evaluate("""()=>{const box=e=>e.getBoundingClientRect().toJSON();return {preview:box(document.querySelector('two-up')),image:box(document.querySelector('canvas[class*="pinch-target"]')),fields:[...document.querySelectorAll('multi-panel > :nth-child(4) input')].filter(e=>['width','height'].includes(e.name)).map(e=>{const r=e.getBoundingClientRect();return{name:e.name,rect:r.toJSON(),hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e}}),overflow:document.documentElement.scrollWidth-innerWidth}}""")
report=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',headless=True)
 try:
  for w,h in [(390,400),(320,360)]:
   for name,css in [('baseline',''),('side-by-side',SIDEBY),('focused-stack',STACKED)]:
    c=browser.new_context(viewport={'width':w,'height':h},service_workers='block',reduced_motion='reduce');p=c.new_page();p.set_default_timeout(15000)
    p.goto('http://127.0.0.1:5914');p.get_by_role('button',name=re.compile('^Large photo')).click()
    p.wait_for_function("[...document.querySelectorAll('a[download]')].filter(a=>a.href.startsWith('blob:')).length===2",timeout=90000)
    p.get_by_role('button',name='MozJPEG settings',exact=True).click();panel=p.locator('multi-panel > :nth-child(4)')
    panel.get_by_role('button',name=re.compile('^Edit image')).click();old=p.locator('a[download]').last.get_attribute('href')
    panel.locator('input[name="resize.enable"]').focus();panel.locator('input[name="resize.enable"]').press('Space')
    p.wait_for_function("old=>[...document.querySelectorAll('a[download]')].at(-1).href!==old",arg=old,timeout=90000)
    if css:p.add_style_tag(content=css)
    if name=='focused-stack':
     p.evaluate("""()=>{const edits=document.querySelector('#image-edits-1'),toggles=edits.firstElementChild;edits.appendChild(toggles)}""")
    if name=='baseline':
     panel.locator('input[name=height]').scroll_into_view_if_needed()
    else:panel.evaluate('e=>e.scrollTop=0')
    p.wait_for_timeout(500)
    if css:fit(p)
    p.wait_for_timeout(100);data=measure(p)
    p.screenshot(path=str(OUT/(name+'-'+str(w)+'x'+str(h)+'.jpg')),type='jpeg',quality=89)
    report.append({'variant':name,'viewport':[w,h],**data});c.close()
 finally:browser.close()
(OUT/'prototypes.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2),flush=True)
