
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys
mode=sys.argv[1]
out=Path('/home/nvidia/ping/productive-ui/docs/reviews/v08/release-checks/home-16')
result=[]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,args=['--no-sandbox'])
 for w,h,doubled in [(1440,900,False),(390,640,False),(320,568,False),(320,568,True)]:
  page=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=1)
  errors=[];page.on('pageerror',lambda error: errors.append(str(error)))
  page.goto('http://127.0.0.1:5840/',wait_until='networkidle')
  page.evaluate('document.fonts.ready')
  if doubled:
   page.evaluate("""() => {const nodes=[...document.querySelectorAll('*')].map(e=>[e,parseFloat(getComputedStyle(e).fontSize)]);for(const [e,size] of nodes) if(Number.isFinite(size)) e.style.setProperty('font-size',(size*2)+'px','important');}""")
  page.wait_for_timeout(150)
  name=f'{mode}-{w}x{h}'+('-2x' if doubled else '')
  page.screenshot(path=str(out/f'{name}.png'))
  row={'mode':mode,'width':w,'height':h,'doubled':doubled,'overflow':page.evaluate('document.documentElement.scrollWidth-innerWidth'),'installFoot':page.locator('.install-foot').bounding_box(),'errors':errors}
  if mode=='after':
   link=page.get_by_role('link',name='From an ordinary request',exact=True)
   row['href']=link.get_attribute('href')
   row['linkBox']=link.bounding_box()
   link.click()
   row['destination']=page.url
   row['destinationTitle']=page.title()
   row['status']=page.locator('main').count()
  result.append(row)
  page.close()
 browser.close()
(out/f'{mode}.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,ensure_ascii=False))
