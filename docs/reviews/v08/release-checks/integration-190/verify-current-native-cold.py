#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime,timezone
import json,subprocess,os,signal,socket,time,runpy,re
from playwright.sync_api import sync_playwright
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/integration-190';E=R/'evidence/v08/release-checks/integration-190';W=R/'.artifacts/release-integration-190'
BASE='http://127.0.0.1:24397';STATE=W/'native-runtime-current-cold';PROFILE=W/'profile-current-cold';N=E/'native-current-cold';N.mkdir(exist_ok=True)
S=R/'evidence/v08/atlas-evolution-185';source=next((S/'exports').glob('final-019-reconnected-full-*.atlas'))
source_fields=json.loads((S/'raw/final-020-reconnected-full-draft-all-draft-fields.json').read_text())
helper=runpy.run_path(str(R/'docs/reviews/v08/atlas-evolution-185/compare-native.py'))
def port_open():
 with socket.socket()as s:return s.connect_ex(('127.0.0.1',24397))==0
def owned_chrome():
 rows=[line.strip().split(None,2)for line in subprocess.check_output(['ps','-eo','pid,ppid,args'],text=True).splitlines()[1:]]
 roots={int(r[0])for r in rows if len(r)==3 and '--user-data-dir='+str(PROFILE)in r[2]and Path('/proc/'+r[0]+'/exe').exists()and 'chrome'in str(Path('/proc/'+r[0]+'/exe').resolve())}
 owned=set(roots)
 while True:
  added={int(r[0])for r in rows if len(r)==3 and int(r[1])in owned}-owned
  if not added:break
  owned|=added
 return sorted(owned)
assert not port_open()
runlog=(N/'runtime.log').open('w')
runtime=subprocess.Popen(['/home/nvidia/ping/markword/.venv/bin/python','-u',str(R/'docs/reviews/v08/atlas-evolution-185/start-neutral-runtime.py'),'--dist',str(W/'dist-current'),'--state',str(STATE),'--port','24397'],cwd=R,stdout=runlog,stderr=subprocess.STDOUT,start_new_session=True)
result={'at':datetime.now(timezone.utc).isoformat(),'module':'index-KTQI4bNM.js','complete':False,'sourceNative':str(source),'runtimePID':runtime.pid}
try:
 for _ in range(100):
  if port_open():break
  assert runtime.poll()is None
  time.sleep(.1)
 assert port_open()
 auth=json.loads((STATE/'access-private.json').read_text())
 with sync_playwright()as pw:
  b=pw.chromium.launch_persistent_context(str(PROFILE),viewport={'width':1440,'height':960},accept_downloads=True,locale='en-US',executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,args=['--no-sandbox'])
  try:
   c=b;p=c.pages[0];p.set_default_timeout(20000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.goto(BASE,wait_until='networkidle');p.locator('input[name=name]').fill('Integration190');p.locator('input[name=secret]').fill(auth['accessCode']);p.locator('form').filter(has=p.locator('input[name=secret]')).locator('button[type=submit]').click();p.locator('input[name=secret]').wait_for(state='hidden')
   p.goto(BASE+'/#/settings/data',wait_until='networkidle')
   print('NATIVE190_DATA_ENTRY',p.locator('body').inner_text()[:4000],flush=True)
   if not p.get_by_role('button',name=re.compile(r'^(Create backup|建立備份)$')).is_visible():p.get_by_role('button',name=re.compile(r'^(Import and backup|匯入與備份)$')).click()
   picker=p.locator('input[type=file][accept=".atlas,application/octet-stream"]')
   if not picker.is_visible():p.get_by_text(re.compile(r'^(Restore from complete backup|從完整備份還原)$')).click()
   picker.set_input_files(str(source));p.get_by_role('button',name=re.compile(r'^(Confirm or resume restore|確認還原或接續)$')).click()
   p.get_by_text(re.compile(r'(Restored 86 records and 2 attachments|已還原 86 筆紀錄與 2 個附件)')).wait_for(timeout=60000)
   p.screenshot(path=str(N/'native-restored-desktop.png'))
   p.reload(wait_until='networkidle')
   if not p.get_by_role('button',name=re.compile(r'^(Create backup|建立備份)$')).is_visible():p.get_by_role('button',name=re.compile(r'^(Import and backup|匯入與備份)$')).click()
   with p.expect_download(timeout=60000)as info:p.get_by_role('button',name=re.compile(r'^(Create backup|建立備份)$')).click()
   download=info.value;out=N/('reexport-'+download.suggested_filename);download.save_as(out)
   compared=helper['compare_native'](source,out,'merged190',N/'comparisons',S/'inputs/original-media')
   for k in ['recordOrderAndIDsEqual','allDataObjectsAndArrayOrderEqual','allRevisionsEqual','allRecordTimestampsEqual']:assert compared[k],k
   assert sum(compared['sourceCounts'].values())==86 and len(compared['media'])==2
   assert all(x['allBytesEqual']and x['sourceEqualsCompleteOriginal']and x['restoredEqualsCompleteOriginal']for x in compared['media'])
   result['native']={k:compared[k]for k in ['sourceCounts','restoredCounts','recordOrderAndIDsEqual','allDataObjectsAndArrayOrderEqual','allRevisionsEqual','allRecordTimestampsEqual','media']}
   if not p.get_by_role('link',name='Plans',exact=True).is_visible():p.get_by_text('Plan & review',exact=True).click()
   p.get_by_role('link',name='Plans',exact=True).click();p.get_by_role('button',name='Open program',exact=True).click();p.get_by_role('button',name='Add session',exact=True).click()
   p.get_by_role('textbox',name='Plan name',exact=True).wait_for()
   if not p.get_by_role('textbox',name='Plan notes',exact=True).is_visible():p.get_by_text('Rest and notes',exact=True).click()
   fields=p.get_by_role('dialog').locator('input,select,textarea').evaluate_all("es=>es.map(e=>({tag:e.tagName,type:e.type,name:e.name,aria:e.getAttribute('aria-label'),placeholder:e.getAttribute('placeholder'),value:e.value}))")
   (N/'restored-all-draft-fields.json').write_text(json.dumps(fields,ensure_ascii=False,indent=2)+'\n')
   diff=helper['differences'](source_fields,fields)
   (N/'draft-field-differences.json').write_text(json.dumps(diff,ensure_ascii=False,indent=2)+'\n')
   assert len(fields)==83 and not diff
   result['pendingForm']={'controls':len(fields),'completeFieldsEqual':True}
   p.screenshot(path=str(N/'restored-pending-plan.png'))
   p.get_by_role('dialog').get_by_role('button',name='Close',exact=True).last.click()
   p.goto(BASE+'/#/settings/preferences',wait_until='networkidle')
   result['preferenceText']=p.locator('body').inner_text()
   result['timezone']=p.locator('input,select').evaluate_all("es=>es.map(e=>e.value)")
   assert 'Europe/London'in result['timezone'],result['timezone']
   p.screenshot(path=str(N/'restored-preferences.png'))
   result['pageErrors']=errors;assert not errors;result['complete']=True
  except BaseException:
   if 'p'in locals():
    p.screenshot(path=str(N/'failure.png'));(N/'failure-body.txt').write_text(p.locator('body').inner_text())
   raise
  finally:
   warm_chrome=owned_chrome()
   b.close();result['ownedBrowserClosed']=True
  assert warm_chrome and not owned_chrome()
  if runtime.poll()is None:os.killpg(runtime.pid,signal.SIGTERM);runtime.wait(timeout=20)
  assert not port_open()
  result['complete']=False
  result['wholeClose']={'closedChromePIDs':warm_chrome,'remainingOwnedChrome':owned_chrome(),'runtimeExit':runtime.returncode,'portClosed':not port_open()}
  cold=pw.chromium.launch_persistent_context(str(PROFILE),executable_path='/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',headless=True,viewport={'width':1440,'height':960},accept_downloads=True,locale='en-US',args=['--no-sandbox'])
  try:
   cp=cold.pages[0];cold.set_offline(True)
   result['beforeColdNavigation']={'url':cp.url,'online':cp.evaluate('navigator.onLine'),'chromePIDs':owned_chrome()}
   assert cp.url=='about:blank'and result['beforeColdNavigation']['online']is False and not port_open()
   response=cp.goto(BASE+'/#/settings/data',wait_until='networkidle')
   assert response.status==200 and response.from_service_worker
   result['coldResponse']={'status':response.status,'fromServiceWorker':response.from_service_worker}
   cp.get_by_role('button',name=re.compile(r'^(Create backup|建立備份)$')).wait_for()
   with cp.expect_download(timeout=60000)as info:cp.get_by_role('button',name=re.compile(r'^(Create backup|建立備份)$')).click()
   download=info.value;coldout=N/('cold-'+download.suggested_filename);download.save_as(coldout)
   compared=helper['compare_native'](out,coldout,'whole-cold-final190',N/'comparisons',S/'inputs/original-media')
   assert not compared['recordDifferences']
   for k in ['recordOrderAndIDsEqual','allDataObjectsAndArrayOrderEqual','allRevisionsEqual','allRecordTimestampsEqual']:assert compared[k],k
   assert len(compared['media'])==2 and all(x['allBytesEqual']and x['sourceEqualsCompleteOriginal']and x['restoredEqualsCompleteOriginal']for x in compared['media'])
   result['coldNative']={k:compared[k]for k in ['recordOrderAndIDsEqual','allDataObjectsAndArrayOrderEqual','allRevisionsEqual','allRecordTimestampsEqual','media']}
   if not cp.get_by_role('link',name='Plans',exact=True).is_visible():cp.get_by_text('Plan & review',exact=True).click()
   cp.get_by_role('link',name='Plans',exact=True).click();cp.get_by_role('button',name='Open program',exact=True).click();cp.get_by_role('button',name='Add session',exact=True).click()
   cp.get_by_role('textbox',name='Plan name',exact=True).wait_for()
   if not cp.get_by_role('textbox',name='Plan notes',exact=True).is_visible():cp.get_by_text('Rest and notes',exact=True).click()
   fields=cp.get_by_role('dialog').locator('input,select,textarea').evaluate_all("es=>es.map(e=>({tag:e.tagName,type:e.type,name:e.name,aria:e.getAttribute('aria-label'),placeholder:e.getAttribute('placeholder'),value:e.value}))")
   (N/'cold-complete-draft-fields.json').write_text(json.dumps(fields,ensure_ascii=False,indent=2)+'\n')
   diff=helper['differences'](source_fields,fields)
   (N/'cold-draft-field-differences.json').write_text(json.dumps(diff,ensure_ascii=False,indent=2)+'\n')
   assert len(fields)==83 and not diff
   result['coldPendingForm']={'controls':len(fields),'completeFieldsEqual':True}
   cp.screenshot(path=str(N/'cold-complete-plan.png'))
   result['complete']=True
  except BaseException:
   cp.screenshot(path=str(N/'cold-failure.png'));(N/'cold-failure-body.txt').write_text(cp.locator('body').inner_text());raise
  finally:cold.close();result['coldBrowserClosed']=True;result['remainingOwnedChrome']=owned_chrome()

finally:
 if runtime.poll()is None:os.killpg(runtime.pid,signal.SIGTERM);runtime.wait(timeout=20)
 runlog.close();result['runtimeExit']=runtime.returncode;result['ownedPortClosed']=not port_open()
 (N/'verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print('MERGED190_NATIVE_PASS',json.dumps(result,ensure_ascii=False),flush=True)
