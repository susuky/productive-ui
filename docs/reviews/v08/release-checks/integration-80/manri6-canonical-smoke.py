from pathlib import Path
import json, shutil, datetime
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui')
E=R/'evidence/v08/release-checks/integration-80/manri6'
W=R/'.artifacts/release-integration-80/manri6'
E.mkdir(parents=True,exist_ok=True); W.mkdir(parents=True,exist_ok=True)
URL='http://127.0.0.1:19544/studies/plain-brief-photography/'
source=R/'evidence/v08/manri-evolution-76/source-final-native.json'
original=json.loads(source.read_text())
fields=['service','people','month','date','timing','location','purpose','notes','name','contact']
substantive=fields+['schema','references']
profile=W/'canonical-profile'
results=[]
def save(name,value): (E/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
with sync_playwright() as pw:
 def launch(offline=False):
  return pw.chromium.launch_persistent_context(str(profile),headless=True,executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args=['--no-sandbox'],viewport={'width':390,'height':844},offline=offline,accept_downloads=True)
 ctx=launch()
 try:
  p=ctx.pages[0];p.goto(URL+'#inquiry');p.locator('#draft-menu > summary').click()
  with p.expect_file_chooser() as fc:p.locator('#import-button').click()
  fc.value.set_files(str(source));p.get_by_role('button',name='復原匯入',exact=True).wait_for()
  actual={k:p.locator('#'+k).input_value() for k in fields}
  assert actual=={k:original[k] for k in fields}
  with p.expect_download() as dl:p.locator('#download-draft').click()
  dl.value.save_as(str(E/'canonical-import-export.json'))
  restored=json.loads((E/'canonical-import-export.json').read_text())
  differences=[k for k in substantive if restored[k]!=original[k]]
  assert not differences,differences
  results.append({'action':'canonical import and complete export','fields':len(restored),'substantiveDifferences':differences,'metadataDifferences':[k for k in ['updatedAt','savedAt'] if restored[k]!=original[k]]})
  p.locator('#draft-menu > summary').click()
  expected_notes=original['notes']+'\n\n正式入口確認：保留完整詢問、三張參考照片與法文姓名。'
  p.locator('#notes').fill(expected_notes);p.locator('#save-draft').click()
  p.evaluate('navigator.serviceWorker.ready');p.wait_for_function('navigator.serviceWorker.controller !== null')
  p.screenshot(path=str(E/'canonical-inquiry-phone.png'),full_page=False)
  results.append({'action':'canonical save','notes':p.locator('#notes').input_value(),'serviceWorker':p.evaluate('!!navigator.serviceWorker.controller')})
 finally:ctx.close()
 ctx=launch(True)
 try:
  initial=[p.url for p in ctx.pages];assert all(u=='about:blank' for u in initial),initial
  p=ctx.pages[0];p.goto(URL+'#inquiry');actual={k:p.locator('#'+k).input_value() for k in fields}
  expected={k:original[k] for k in fields};expected['notes']=expected_notes
  assert actual==expected,actual
  p.locator('#draft-menu > summary').click()
  with p.expect_download() as dl:p.locator('#download-draft').click()
  dl.value.save_as(str(E/'canonical-cold-offline-export.json'))
  final=json.loads((E/'canonical-cold-offline-export.json').read_text());exp={**original,'notes':expected_notes}
  diff=[k for k in substantive if final[k]!=exp[k]];assert not diff,diff
  results.append({'action':'whole browser closed and offline before first navigation','initialPages':initial,'fields':len(final),'substantiveDifferences':diff,'overflow':p.evaluate('document.documentElement.scrollWidth>innerWidth'),'serviceWorker':p.evaluate('!!navigator.serviceWorker.controller')})
  p.screenshot(path=str(E/'canonical-cold-offline-phone.png'),full_page=False)
 finally:ctx.close()
save('canonical-smoke.json',{'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'url':URL,'results':results,'passed':True,'profileRemoved':True})
shutil.rmtree(profile)
print(json.dumps({'passed':True,'checks':len(results),'evidence':str(E)},ensure_ascii=False))
