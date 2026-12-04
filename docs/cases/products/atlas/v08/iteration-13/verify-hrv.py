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
def persist(): (OUT/'hrv-check.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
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
  page.goto(SETUP['baseUrl']+'/#/body/night?date=2026-12-03&days=custom&from=2026-11-20&to=2026-12-03&metric=hrv')
  expect(page.locator('.health-heading h1')).to_have_text('夜間 HRV')
  expect(page.locator('.daily-detail-reading strong')).to_contain_text('71.3',timeout=30000)
  value=page.locator('.daily-detail-reading strong').inner_text()
  assert page.locator('.health-period-custom').count()==0 or page.locator('.health-period-custom').is_hidden()
  page.screenshot(path=str(folder/'retained-hrv-390.png'))
  record('prior applied HRV comparison remains intact',{'route':page.url,'reading':value})
 finally:
  results['finished_at']=datetime.datetime.now(datetime.timezone.utc).isoformat();persist();context.close();browser.close()
assert not results['errors'],results['errors']
