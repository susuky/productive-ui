from pathlib import Path
import json,datetime
from playwright.sync_api import sync_playwright
from PIL import Image
base=Path('/home/nvidia/ping/productive-ui/docs/studies/plain-brief-gear/initial')
results=[]
with sync_playwright() as p:
 browser=p.chromium.launch(channel='chrome',headless=True,args=['--no-sandbox'])
 page=browser.new_page(viewport={'width':1280,'height':820},device_scale_factor=1)
 for route in ['a','b']:
  page.goto('http://127.0.0.1:5840/studies/plain-brief-gear/initial/run-log/compositions.html?route='+route)
  page.screenshot(path=str(base/'evidence'/('composition-'+route+'-desktop.png')))
  page.get_by_role('button',name='＋ 新增借出').click()
  results.append({'route':route,'first_action_opens_form':page.locator('.sheet').is_visible()})
  page.set_viewport_size({'width':390,'height':740})
  page.reload()
  page.screenshot(path=str(base/'evidence'/('composition-'+route+'-phone.png')))
  page.set_viewport_size({'width':1280,'height':820})
 try:
  page.goto('https://culturedcode.com/things/',wait_until='domcontentloaded',timeout=45000)
  page.wait_for_timeout(1500)
  page.screenshot(path=str(base/'evidence/reference-things-page.png'))
  imgs=page.locator('img').evaluate_all('(els)=>els.map(x=>({alt:x.alt,src:x.currentSrc||x.src,width:x.naturalWidth,height:x.naturalHeight})).filter(x=>x.width>300)')
  (base/'run-log/reference-observation.json').write_text(json.dumps({'url':page.url,'title':page.title(),'images':imgs,'observed_at':datetime.datetime.now(datetime.timezone.utc).isoformat()},indent=2))
  results.append({'reference':page.url,'title':page.title()})
 except Exception as e: results.append({'reference_error':str(e)})
 browser.close()
for name in ['composition-a-desktop','composition-b-desktop','reference-things-page']:
 f=base/'evidence'/(name+'.png')
 if f.exists():
  im=Image.open(f);im.thumbnail((1000,650));im.save(base/'evidence'/(name+'-view.jpg'),quality=85)
(base/'run-log/composition-check.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
print(json.dumps(results,ensure_ascii=False))
