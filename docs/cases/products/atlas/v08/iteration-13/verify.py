from pathlib import Path
import json,mimetypes,traceback,datetime
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect
ROOT=Path('/home/nvidia/ping/training-atlas')
OUT=Path(__file__).parent
PRIVATE=ROOT/'.artifacts/v08/iteration-13'
SETUP=json.loads((PRIVATE/'fresh-verified/setup.json').read_text())
BUILD=PRIVATE/'after-dist'
AUDIT=(OUT/'input-skill/scripts/audit-interface.mjs').read_text().replace('export function auditInterface','function auditInterface')+'\nauditInterface'
METER=(OUT/'input-skill/scripts/measure-workspace.mjs').read_text().replace('export function measureWorkspace','function measureWorkspace')+'\nmeasureWorkspace'
results={'started_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'checks':[],'audits':[],'errors':[]}
folder=OUT/'flows';folder.mkdir(exist_ok=True)
def persist(): (OUT/'verification.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
def record(name,value): results['checks'].append({'name':name,'passed':True,'observed':value});persist();print('PASS',name,flush=True)
def audit(page,label):
 r=page.evaluate('() => {'+AUDIT.replace('\nauditInterface','\nreturn auditInterface({root:".overview-page"});')+'}')
 results['audits'].append({'state':label,'result':r})
def menu(page,block):return page.locator('[data-overview-block="'+block+'"] .overview-block-options')
def layout(page):return page.locator('[data-overview-block]').evaluate_all("els=>els.map(e=>({id:e.dataset.overviewBlock,width:e.dataset.width}))")
def overview(page):
 page.goto(SETUP['baseUrl']+'/#/overview')
 expect(page.locator('[data-overview-metric=sleep] strong')).not_to_have_text('—',timeout=45000)
 expect(page.locator('.sync-indicator')).to_contain_text('紀錄已同步',timeout=45000)
def openedit(page):page.get_by_role('button',name='編輯總覽',exact=True).click()
def openmetrics(page):
 d=page.locator('[data-overview-metrics]')
 if not d.get_attribute('open') is not None:d.locator('summary').click()
 expect(d.get_by_role('searchbox')).to_be_visible();page.wait_for_timeout(250)
 return d
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',headless=True)
 context=browser.new_context(viewport={'width':390,'height':640},storage_state=SETUP['state'],locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block')
 def serve(route):
  u=urlparse(route.request.url)
  if u.netloc==urlparse(SETUP['baseUrl']).netloc and not u.path.startswith('/v1'):
   f=BUILD/('index.html' if u.path=='/' else u.path.lstrip('/'))
   if f.is_file():route.fulfill(path=str(f),content_type=mimetypes.guess_type(str(f))[0] or 'application/octet-stream');return
  route.continue_()
 context.route('**/*',serve)
 page=context.new_page();page.set_default_timeout(10000);page.clock.set_fixed_time(SETUP['at']);page.on('pageerror',lambda e:results['errors'].append(str(e)))
 try:
  overview(page)
  openedit(page);catalog=openmetrics(page);catalog.get_by_role('searchbox').fill('握力');cleanup=catalog.get_by_label('握力',exact=True)
  if cleanup.is_checked():cleanup.click();expect(cleanup).not_to_be_checked(timeout=20000);expect(cleanup).to_be_enabled(timeout=20000)
  catalog.get_by_role('searchbox').press('Escape');catalog.get_by_role('searchbox').press('Escape');page.get_by_role('button',name='重設版面',exact=True).click();page.get_by_role('button',name='完成',exact=True).click();page.reload();expect(page.get_by_role('button',name='編輯總覽',exact=True)).to_be_visible(timeout=30000)
  original=layout(page);audit(page,'390 overview')
  openedit(page);catalog=page.locator('[data-overview-metrics]');catalog.locator('summary').focus();page.keyboard.press('Enter');expect(catalog.get_by_role('searchbox')).to_be_visible();page.keyboard.press('Tab')
  search=catalog.get_by_role('searchbox');expect(search).to_be_focused();page.keyboard.type('握力');expect(catalog.get_by_role('checkbox')).to_have_count(1)
  checkbox=catalog.get_by_label('握力',exact=True);expect(checkbox).not_to_be_checked();search.press('Tab');expect(catalog.get_by_role('button',name='清除搜尋')).to_be_focused();page.keyboard.press('Tab');expect(checkbox).to_be_focused();page.keyboard.press('Space');expect(checkbox).to_be_checked();expect(checkbox).to_be_enabled(timeout=20000)
  page.screenshot(path=str(folder/'selected-grip-390.png'));record('keyboard search and exact metric selection',{'query':search.input_value(),'checked':checkbox.is_checked(),'results':catalog.get_by_role('checkbox').count()})
  catalog.get_by_role('button',name='清除搜尋').click();expect(search).to_be_focused();total=catalog.get_by_role('checkbox').count();expect(checkbox).to_be_checked()
  selected=catalog.get_by_role('checkbox',checked=True).evaluate_all("els=>els.map(e=>e.dataset.metricCode)")
  search.fill('no-such-metric');expect(catalog.get_by_role('checkbox')).to_have_count(0);expect(catalog.get_by_role('status')).to_have_text('沒有符合的指標');page.screenshot(path=str(folder/'no-results-390.png'))
  search.press('Escape');expect(search).to_have_value('');assert catalog.get_by_role('checkbox',checked=True).evaluate_all("els=>els.map(e=>e.dataset.metricCode)")==selected
  search.press('Escape');expect(catalog).not_to_have_attribute('open','');expect(catalog.locator('summary')).to_be_focused();record('clear and empty results preserve selection and return focus',{'catalog_count':total,'selected':selected})
  page.get_by_role('button',name='完成',exact=True).click();page.reload();expect(page.get_by_role('button',name='編輯總覽',exact=True)).to_be_visible(timeout=30000);openedit(page);catalog=openmetrics(page);catalog.get_by_role('searchbox').fill('握力');expect(catalog.get_by_label('握力',exact=True)).to_be_checked();record('selected metric survives Done and immediate reload',{'grip':True})
  checkbox=catalog.get_by_label('握力',exact=True);checkbox.click();expect(checkbox).not_to_be_checked(timeout=20000);expect(checkbox).to_be_enabled(timeout=20000);catalog.get_by_role('searchbox').press('Escape');catalog.get_by_role('searchbox').press('Escape')
  sleep=menu(page,'sleep');sleep.locator('summary').focus();page.keyboard.press('Enter');expect(sleep.locator('.overview-block-menu')).to_be_visible();page.keyboard.press('Tab');expect(sleep.get_by_role('button',name='往前移動',exact=True)).to_be_focused();page.keyboard.press('Enter')
  sleep.get_by_role('combobox').select_option('6');sleep.locator('summary').click()
  vo2=menu(page,'metric:vo2max');vo2.locator('summary').click();vo2.locator('button[aria-label^="隱藏"]').click()
  chosen=layout(page);page.get_by_role('button',name='完成',exact=True).click();page.reload();expect(page.get_by_role('button',name='編輯總覽',exact=True)).to_be_visible(timeout=30000);assert layout(page)==chosen
  page.screenshot(path=str(folder/'saved-layout-390.png'));record('keyboard menu, move, width and hidden block survive immediate reload',chosen)
  openedit(page);assert layout(page)==chosen
  menu(page,'sleep').locator('summary').click();menu(page,'sleep').get_by_role('button',name='往後移動',exact=True).click();page.get_by_role('button',name='取消',exact=True).click();assert layout(page)==chosen;record('cancel preserves saved order and widths',chosen)
  openedit(page);page.get_by_role('button',name='重設版面',exact=True).click();page.get_by_role('button',name='完成',exact=True).click();page.reload();expect(page.get_by_role('button',name='編輯總覽',exact=True)).to_be_visible(timeout=30000);assert layout(page)==original
  page.set_viewport_size({'width':320,'height':568});page.evaluate('scrollTo(0,0)');assert page.locator('.today-device-action').is_hidden();assert page.locator('.today-heading').get_by_role('button').count()==2
  page.get_by_role('button',name='更多功能',exact=True).click();page.get_by_role('link',name='Galaxy Watch',exact=True).click();expect(page).to_have_url(SETUP['baseUrl']+'/#/settings/galaxy-watch');page.screenshot(path=str(folder/'device-more-320.png'))
  page.locator('.mobile-nav').get_by_role('link',name='健康',exact=True).click();page.get_by_role('button',name='裝置與同步',exact=True).click();dialog=page.get_by_role('dialog');expect(dialog).to_be_visible();expect(dialog.get_by_role('heading',name='Galaxy Watch',exact=True)).to_be_visible();dialog.get_by_role('button',name='立即同步',exact=True).click();expect(dialog.get_by_role('button',name='立即同步',exact=True)).to_be_enabled(timeout=30000);page.screenshot(path=str(folder/'device-sync-320.png'));record('narrow device and actual sync remain reachable through existing entries',{'more_destination': '#/settings/galaxy-watch','device_dialog':dialog.inner_text()})
  overview(page);openedit(page);catalog=openmetrics(page);search=catalog.get_by_role('searchbox');search.fill('握力');expect(catalog.get_by_role('checkbox')).to_have_count(1);assert not page.evaluate('document.documentElement.scrollWidth>innerWidth');audit(page,'320 filtered catalog')
  page.screenshot(path=str(folder/'search-320.png'));record('narrow search retains readable result without page overflow',{'viewport':[320,568],'search':search.bounding_box(),'result':catalog.get_by_label('握力',exact=True).locator('..').bounding_box()})
  search.focus();page.set_viewport_size({'width':390,'height':360});expect(search).to_be_focused();catalog.get_by_label('握力',exact=True).locator('..').scroll_into_view_if_needed();box=catalog.get_by_label('握力',exact=True).locator('..').bounding_box();assert box and box['y']>=0 and box['y']+box['height']<=360
  page.screenshot(path=str(folder/'search-short-390x360.png'));record('short search can reach its result',{'viewport':[390,360],'target':box})
  page.set_viewport_size({'width':390,'height':640});page.get_by_role('button',name='取消',exact=True).click();page.goto(SETUP['baseUrl']+'/#/body/night?date=2026-12-03&days=custom&from=2026-11-20&to=2026-12-03&metric=hrv');expect(page.locator('.health-heading h1')).to_have_text('夜間 HRV');expect(page.locator('.daily-detail-reading strong')).to_contain_text('71.3',timeout=30000);assert page.get_by_role('textbox',name='從').count()==0;page.screenshot(path=str(folder/'retained-hrv-390.png'));record('prior applied HRV comparison remains intact',{'route':page.url,'reading':'71.3 ms'})
 except Exception as e:
  results['failure']=str(e);results['traceback']=traceback.format_exc();page.screenshot(path=str(folder/'failure.png'));raise
 finally:
  results['finished_at']=datetime.datetime.now(datetime.timezone.utc).isoformat();persist();context.close();browser.close()
assert not results['errors'],results['errors']
