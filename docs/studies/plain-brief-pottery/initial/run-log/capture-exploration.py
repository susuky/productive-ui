from pathlib import Path
from playwright.sync_api import sync_playwright
import json,datetime
base=Path('/home/nvidia/ping/productive-ui/docs/studies/plain-brief-pottery/initial')
with sync_playwright() as p:
 browser=p.chromium.launch()
 page=browser.new_page(viewport={'width':1440,'height':900},device_scale_factor=1)
 for variant in ['a','b']:
  page.goto('http://127.0.0.1:5840/studies/plain-brief-pottery/initial/run-log/composition-'+variant+'.html')
  page.screenshot(path=str(base/'evidence'/('composition-'+variant+'.png')))
  page.get_by_role('button',name='＋ 新增報名',exact=True).click()
  assert page.locator('.modal.open').count()==1
  page.screenshot(path=str(base/'evidence'/('composition-'+variant+'-active.png')))
  page.get_by_role('button',name='關閉預覽').click()
  page.locator('[data-course]').nth(1).click()
  assert page.locator('.selected-title').inner_text()=='拉坯初體驗'
 browser.close()
print(json.dumps({'exploration':'a and b','viewports':'1440x900','primary_action':'Both open registration form through visible button','selection':'Both update selected class through visible course control','at':datetime.datetime.now(datetime.timezone.utc).isoformat()}))
