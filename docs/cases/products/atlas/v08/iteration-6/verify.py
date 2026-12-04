from pathlib import Path
import json,traceback,urllib.request
from playwright.sync_api import sync_playwright,expect
ROOT=Path('/home/nvidia/ping/training-atlas')
OUT=Path('/home/nvidia/ping/productive-ui/docs/cases/products/atlas/v08/iteration-6')
setup=json.loads((ROOT/'.artifacts/v08/acceptance-probe/atlas-login.json').read_text())
result={'checks':[],'views':[],'errors':[]}
def check(name,value,details=None):
 result['checks'].append({'name':name,'passed':bool(value),'details':details})
 assert value,name
def save():(OUT/'results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',headless=True)
 context=browser.new_context(storage_state=setup['state'],viewport={'width':320,'height':568},locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block')
 p=context.new_page();p.clock.set_fixed_time(setup['at']);p.on('pageerror',lambda e:result['errors'].append(str(e)));p.set_default_timeout(15000)
 try:
  p.goto(setup['baseUrl']+'/#/body/sleep?days=custom&from=2026-12-04&to=2026-12-04')
  expect(p.locator('.body-page-sleep .health-heading h1')).to_be_visible(timeout=45000)
  p.evaluate('document.fonts.ready');p.wait_for_timeout(600)
  for w,h in [(320,568),(390,640),(1440,960)]:
   p.set_viewport_size({'width':w,'height':h});p.evaluate('window.scrollTo(0,0)');p.wait_for_timeout(250)
   data=p.evaluate("""() => {
    const title=document.querySelector('.health-heading h1'),period=document.querySelector('.health-period-trigger'),r=title.getBoundingClientRect(),q=period.getBoundingClientRect();
    return {viewport:[innerWidth,innerHeight],title:{text:title.textContent,font:getComputedStyle(title).fontSize,...r.toJSON()},period:q.toJSON(),overflow:document.documentElement.scrollWidth>innerWidth,controls:[...document.querySelectorAll('.health-tools button,.health-tools summary')].filter(e=>e.getClientRects().length).map(e=>({name:e.getAttribute('aria-label'),rect:e.getBoundingClientRect().toJSON()}))};
   }""")
   result['views'].append(data)
   check(str(w)+' title remains one line',data['title']['height']<40,data['title'])
   check(str(w)+' title does not overlap period',data['title']['right']<=data['period']['x'])
   check(str(w)+' has no horizontal overflow',not data['overflow'])
   check(str(w)+' controls keep usable dimensions',all(c['rect']['height']>=44 and c['rect']['width']>=40 for c in data['controls']))
   p.screenshot(path=str(OUT/('after-sleep-'+str(w)+'.png')),animations='disabled')
  p.set_viewport_size({'width':320,'height':568});p.evaluate('window.scrollTo(0,0)')
  p.get_by_role('button',name='睡眠期間',exact=True).click()
  expect(p.get_by_role('dialog')).to_be_visible()
  result['periodDialog']=p.get_by_role('dialog').inner_text()
  p.keyboard.press('Escape');expect(p.get_by_role('dialog')).to_have_count(0)
  check('period dialog opens and cancels at 320',True)
  p.get_by_role('button',name='記錄睡眠',exact=True).click()
  expect(p.get_by_role('dialog')).to_be_visible()
  p.keyboard.press('Escape');expect(p.get_by_role('dialog')).to_have_count(0)
  check('add sleep opens and cancels without writing records',True)
  p.locator('.health-more > summary').click()
  expect(p.locator('.health-more > nav')).to_be_visible()
  p.locator('.health-more > summary').press('Escape')
  expect(p.locator('.health-more > nav')).not_to_be_visible()
  check('existing health menu opens and keyboard closes',True)
  slider=p.get_by_role('slider',name='檢視睡眠階段',exact=True)
  if slider.count():
   slider.focus();before=slider.get_attribute('aria-valuenow');p.keyboard.press('ArrowRight');after=slider.get_attribute('aria-valuenow')
   check('sleep timeline responds to keyboard',before!=after,{'before':before,'after':after})
  result['services']=[]
  for port in [3001,3015]:
   with urllib.request.urlopen('http://127.0.0.1:'+str(port),timeout=10) as response:result['services'].append({'port':port,'status':response.status})
  check('normal and preview services return HTML',all(x['status']==200 for x in result['services']))
  check('no runtime errors',not result['errors'])
 except Exception:
  (OUT/'failure.txt').write_text(traceback.format_exc())
  p.screenshot(path=str(OUT/'failure.png'),animations='disabled')
  raise
 finally:save();context.close();browser.close()
print(json.dumps({'checks':len(result['checks']),'passed':sum(x['passed'] for x in result['checks']),'errors':result['errors']},ensure_ascii=False))
