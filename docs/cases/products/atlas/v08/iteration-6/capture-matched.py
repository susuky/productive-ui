from pathlib import Path
import json
from playwright.sync_api import sync_playwright,expect
p=Path('/home/nvidia/ping/productive-ui/docs/cases/products/atlas/v08/iteration-6')
s=json.loads(Path('/home/nvidia/ping/training-atlas/.artifacts/v08/acceptance-probe/atlas-login.json').read_text())
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True)
 c=b.new_context(storage_state=s['state'],viewport={'width':320,'height':568},locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block')
 t=c.new_page();t.clock.set_fixed_time(s['at']);t.goto(s['baseUrl']+'/#/body/sleep');expect(t.locator('.health-period-trigger')).to_be_visible(timeout=45000);t.evaluate('document.fonts.ready');t.wait_for_timeout(600)
 assert t.locator('.health-period-trigger').inner_text()=='7天'
 t.screenshot(path=str(p/'after-sleep-320-7day.png'),animations='disabled')
 (p/'matched-after.json').write_text(json.dumps({'route':t.url,'period':t.locator('.health-period-trigger').inner_text(),'title':t.locator('.health-heading h1').bounding_box(),'viewport':[320,568],'clock':s['at']},ensure_ascii=False,indent=2)+'\n')
 c.close();b.close()
print('matched 7-day view captured')
