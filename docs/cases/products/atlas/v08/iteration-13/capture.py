from pathlib import Path
import json,sys,mimetypes
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect
ROOT=Path('/home/nvidia/ping/training-atlas')
OUT=Path(__file__).parent
PRIVATE=ROOT/'.artifacts/v08/iteration-13'
SETUP=json.loads((PRIVATE/'fresh-verified/setup.json').read_text())
phase=sys.argv[1]
build=Path(sys.argv[2]) if len(sys.argv)>2 else None
folder=OUT/phase;folder.mkdir(exist_ok=True)
results={'phase':phase,'observations':[],'errors':[]}
def rects(page):
 return page.locator('[data-overview-block]').evaluate_all("els=>els.map(e=>({id:e.dataset.overviewBlock,width:e.dataset.width,r:e.getBoundingClientRect().toJSON()}))")
with sync_playwright() as p:
 browser=p.chromium.launch(channel='chrome',headless=True)
 try:
  for w,h in [(1440,900),(390,640),(320,568)]:
   context=browser.new_context(viewport={'width':w,'height':h},storage_state=SETUP['state'],locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block')
   if build:
    def serve(route):
     u=urlparse(route.request.url)
     if u.netloc==urlparse(SETUP['baseUrl']).netloc and not u.path.startswith('/v1'):
      file=build/('index.html' if u.path=='/' else u.path.lstrip('/'))
      if file.is_file():route.fulfill(path=str(file),content_type=mimetypes.guess_type(str(file))[0] or 'application/octet-stream');return
     route.continue_()
    context.route('**/*',serve)
   page=context.new_page();page.set_default_timeout(10000);page.clock.set_fixed_time(SETUP['at']);page.on('pageerror',lambda e:results['errors'].append(str(e)))
   page.goto(SETUP['baseUrl']+'/#/overview')
   expect(page.locator('[data-overview-metric=sleep] strong')).not_to_have_text('—',timeout=45000)
   expect(page.locator('.sync-indicator')).to_contain_text('紀錄已同步',timeout=45000)
   page.evaluate('document.fonts.ready');page.wait_for_timeout(250);page.evaluate('scrollTo(0,0)')
   row={'viewport':[w,h],'overview':rects(page),'header':page.locator('.today-heading').evaluate("e=>({r:e.getBoundingClientRect().toJSON(),visibleActions:[...e.querySelectorAll('button')].filter(x=>x.getBoundingClientRect().width>0).map(x=>({name:x.getAttribute('aria-label')||x.textContent,r:x.getBoundingClientRect().toJSON()}))})")}
   row['overflow']=page.evaluate('document.documentElement.scrollWidth>innerWidth')
   page.screenshot(path=str(folder/f'overview-{w}.png'))
   page.get_by_role('button',name='編輯總覽',exact=True).click();row['editing']=rects(page)
   page.screenshot(path=str(folder/f'editing-{w}.png'))
   page.locator('[data-overview-block=sleep] .overview-block-handle').click()
   row['menu']=page.locator('[data-overview-block=sleep] .overview-block-menu').inner_text();page.screenshot(path=str(folder/f'move-{w}.png'))
   page.locator('[data-overview-block=sleep] .overview-block-handle').click()
   page.locator('[data-overview-metrics] summary').click();page.evaluate('scrollTo(0,0)')
   catalog=page.locator('[data-overview-metrics]')
   expect(catalog).to_have_attribute('open','');page.wait_for_timeout(300)
   expect(catalog.get_by_role('checkbox').first).to_be_visible()
   row['catalog']={'count':catalog.get_by_role('checkbox').count(),'selected':catalog.get_by_role('checkbox',checked=True).evaluate_all("els=>els.map(e=>e.closest('label').textContent.trim())"),'target':catalog.get_by_label('握力',exact=True).locator('..').bounding_box(),'search':catalog.get_by_role('searchbox').count(),'r':catalog.bounding_box()}
   page.screenshot(path=str(folder/f'catalog-{w}.png'))
   if row['catalog']['search']:
    catalog.get_by_role('searchbox').fill('握力');row['filtered']={'count':catalog.get_by_role('checkbox').count(),'target':catalog.get_by_label('握力',exact=True).locator('..').bounding_box()};page.screenshot(path=str(folder/f'filtered-{w}.png'))
   results['observations'].append(row);context.close();(OUT/(phase+'-observations.json')).write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n');print(phase,w,'captured',flush=True)
 finally:browser.close()
assert not results['errors'],results['errors']
