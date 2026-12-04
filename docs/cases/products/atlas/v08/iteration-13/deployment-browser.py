from pathlib import Path
import json
from playwright.sync_api import sync_playwright,expect
OUT=Path(__file__).parent
setup=json.loads(Path('/home/nvidia/ping/training-atlas/.artifacts/v08/iteration-13/fresh-verified/setup.json').read_text())
results={'errors':[]}
with sync_playwright() as p:
 browser=p.chromium.launch(channel='chrome',headless=True)
 try:
  main=browser.new_context(viewport={'width':390,'height':640},locale='zh-TW',service_workers='block');page=main.new_page();page.on('pageerror',lambda e:results['errors'].append(str(e)))
  response=page.goto('http://127.0.0.1:3001/');expect(page.get_by_text('Google',exact=False).first).to_be_visible(timeout=20000)
  results['main']={'status':response.status,'google_login':True,'developer_password_fields':page.locator('input[type=password]').count(),'overflow':page.evaluate('document.documentElement.scrollWidth>innerWidth'),'scripts':page.locator('script[src]').evaluate_all('els=>els.map(e=>e.getAttribute("src"))')};page.screenshot(path=str(OUT/'main-ready-390.png'));main.close()
  preview=browser.new_context(viewport={'width':320,'height':568},locale='zh-TW',timezone_id='Asia/Taipei',storage_state=setup['state'],service_workers='block');page=preview.new_page();page.clock.set_fixed_time(setup['at']);page.on('pageerror',lambda e:results['errors'].append(str(e)))
  page.goto(setup['baseUrl']+'/#/overview');expect(page.locator('[data-overview-metric=sleep] strong')).not_to_have_text('—',timeout=45000);expect(page.locator('.sync-indicator')).to_contain_text('紀錄已同步',timeout=45000)
  assert page.locator('.today-device-action').is_hidden();page.get_by_role('button',name='編輯總覽',exact=True).click();page.locator('[data-overview-metrics] summary').click();search=page.get_by_role('searchbox',name='搜尋指標',exact=True);search.fill('握力');expect(page.locator('[data-overview-metrics]').get_by_role('checkbox')).to_have_count(1);expect(page.get_by_label('握力',exact=True)).not_to_be_checked()
  results['preview']={'viewport':[320,568],'metric_results':1,'original_grip_unselected':True,'overflow':page.evaluate('document.documentElement.scrollWidth>innerWidth'),'scripts':page.locator('script[src]').evaluate_all('els=>els.map(e=>e.getAttribute("src"))')};page.screenshot(path=str(OUT/'deployed-search-320.png'));preview.close()
 finally:browser.close()
(OUT/'deployment-browser.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
assert not results['errors'] and results['main']['developer_password_fields']==0 and not results['main']['overflow'] and not results['preview']['overflow']
assert '/assets/index-DazEWXD-.js' in results['main']['scripts'] and '/assets/index-DazEWXD-.js' in results['preview']['scripts']
print('Current main login and authenticated preview verified; original metric selection preserved.')
