from pathlib import Path
import json,os,sys,re
from playwright.sync_api import sync_playwright,expect
setup=json.loads(Path(os.environ['ATLAS_TEST_SETUP']).read_text());phase=sys.argv[1];out=Path(__file__).parent
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True);context=browser.new_context(storage_state=setup['state'],viewport={'width':1440,'height':900},locale='zh-TW',timezone_id='Asia/Taipei',service_workers='block');page=context.new_page();page.clock.set_fixed_time(setup['at']);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 route='/#/body/night?date=2026-12-03&days=7&from=2026-11-27&to=2026-12-03&metric=hrv';page.goto(setup['baseUrl']+route);expect(page.locator('.daily-detail-reading strong')).to_contain_text('71.3',timeout=45000);value=page.locator('.daily-detail-reading strong').inner_text();link=page.get_by_role('link',name='量測明細',exact=False);href=link.get_attribute('href');page.screenshot(path=str(out/(phase+'-hrv-trend.png')));link.click();expect(page).to_have_url(re.compile(r'/body/vitals\?'),timeout=45000);expect(page.locator('.body-page-vitals')).to_be_visible(timeout=45000)
 if phase=='before':expect(page.get_by_text('這段期間沒有量測紀錄',exact=True)).to_be_visible(timeout=45000)
 else:expect(page.locator('body')).to_contain_text('71.3',timeout=45000)
 page.screenshot(path=str(out/(phase+'-hrv-measurements.png')));destination=page.url;text=page.locator('body').inner_text();page.go_back();expect(page.locator('.daily-detail-reading strong')).to_contain_text('71.3',timeout=45000);result={'phase':phase,'initialValue':value,'link':href,'destination':destination,'destinationText':text,'return':page.url,'pageErrors':errors}
 if phase=='after':
  assert '71.3' in text and '這段期間沒有量測紀錄' not in text;assert 'metric=night_hrv' in destination;assert 'date=2026-12-03' in page.url
 context.close();browser.close();(out/(phase+'-hrv-journey.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:v for k,v in result.items() if k!='destinationText'},ensure_ascii=False))
