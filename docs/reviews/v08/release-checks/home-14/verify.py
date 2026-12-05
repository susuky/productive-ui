from pathlib import Path
from playwright.sync_api import sync_playwright
import json,datetime
r=Path('/home/nvidia/ping/productive-ui')
out=r/'docs/reviews/v08/release-checks/home-14'
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True)
 results=[]
 for width,height in [(1440,900),(390,640),(320,568),(390,400)]:
  for scale in [1,2]:
   c=b.new_context(viewport={'width':width,'height':height},permissions=['clipboard-read','clipboard-write'])
   p=c.new_page();errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.goto('http://127.0.0.1:5840/',wait_until='networkidle')
   if scale==2:p.evaluate("""()=>{const all=[...document.querySelectorAll('*')].map(e=>[e,getComputedStyle(e).fontSize]);for(const[e,s]of all)e.style.fontSize=parseFloat(s)*2+'px'}""")
   name=f'after-{width}x{height}-text{scale*100}'
   p.screenshot(path=str(out/(name+'.png')))
   d=p.evaluate("""()=>({width:innerWidth,documentWidth:document.documentElement.scrollWidth,headingFont:getComputedStyle(document.querySelector('h1')).fontSize,descriptionVisible:getComputedStyle(document.querySelector('.hero-description')).display!=='none',description:document.querySelector('.hero-description').innerText,overflow:[...document.querySelectorAll('body *')].map(e=>({tag:e.tagName,id:e.id,cls:typeof e.className==='string'?e.className:'',right:e.getBoundingClientRect().right,left:e.getBoundingClientRect().left})).filter(e=>e.right>innerWidth+1||e.left< -1).slice(0,30)})""")
   p.get_by_role('button',name='Copy installation command').click()
   d['clipboard']=p.evaluate('navigator.clipboard.readText()')
   for product in ['festival','stillwork','margin']:
    p.locator('button[data-product="'+product+'"]').click()
    assert p.locator('#work').get_attribute('data-product')==product
   d.update({'viewport':{'width':width,'height':height},'textScale':scale,'pageErrors':errors})
   results.append(d);c.close()
 b.close()
report={'observedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'runs':results}
(out/'after-results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps(report,ensure_ascii=False))
