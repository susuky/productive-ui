from pathlib import Path
import json
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-integration-70/manri69';E.mkdir(parents=True,exist_ok=True)
fixture=R/'evidence/v08/manri-evolution-69/photography-native-import-continued.json';original=json.loads(fixture.read_text());profile=R/'.artifacts/root70-manri-canonical-profile'
url='http://127.0.0.1:19544/studies/plain-brief-photography/#inquiry';result={'fixture':str(fixture.relative_to(R)),'phases':[],'pageErrors':[]};fields=['service','people','month','date','timing','location','purpose','notes','name','contact']
def save(): (E/'canonical-verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
with sync_playwright() as pw:
 for offline in [False,True]:
  phase='offline' if offline else 'online';c=pw.chromium.launch_persistent_context(str(profile),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'],viewport={'width':390,'height':480},accept_downloads=True);c.set_default_timeout(15000);c.set_offline(offline);p=c.pages[0];p.on('pageerror',lambda e:result['pageErrors'].append(str(e)))
  try:
   response=p.goto(url,wait_until='networkidle',timeout=30000)
   if not offline:
    p.locator('#draft-menu>summary').click()
    with p.expect_file_chooser() as chosen:p.locator('#import-button').click()
    chosen.value.set_files(str(fixture));p.wait_for_function('() => document.querySelector("[name=notes]").value.length>1200')
   values={key:p.locator('[name='+key+']').input_value() for key in fields}
   for key,value in values.items():assert value==str(original[key]),(key,value,original[key])
   if not p.locator('#download-draft').is_visible():p.locator('#draft-menu>summary').click()
   with p.expect_download() as downloading:p.locator('#download-draft').click()
   output=E/(phase+'-native.json');downloading.value.save_as(str(output));actual=json.loads(output.read_text());delta=[{'path':k,'expected':original.get(k),'actual':actual.get(k)} for k in set(original)|set(actual) if original.get(k)!=actual.get(k)];unexpected=[d for d in delta if d['path'] not in ['savedAt','updatedAt']]
   item={'phase':phase,'http':response.status,'fromServiceWorker':response.from_service_worker,'uiValues':values,'expectedNative':original,'actualNative':actual,'allDifferences':delta,'unexpectedDifferences':unexpected};result['phases'].append(item);save();assert not unexpected,unexpected
   p.screenshot(path=str(E/(phase+'-phone.png')))
   if not offline:
    p.evaluate('async()=>{await navigator.serviceWorker.ready}');p.reload(wait_until='networkidle');c.new_cdp_session(p).send('Network.clearBrowserCache')
  finally:
   browser=c.browser;c.close();assert not browser.is_connected();result.setdefault('wholeBrowserClosures',[]).append(phase);save()
assert not result['pageErrors'];result['passed']=True;save();print('MANRI_CANONICAL_NATIVE_OFFLINE_PASSED',flush=True)
