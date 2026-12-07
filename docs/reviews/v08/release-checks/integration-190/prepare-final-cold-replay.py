from pathlib import Path
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/integration-190'
src=D/'verify-final-native-qualified.py';dst=D/'verify-final-native-cold.py'
assert not dst.exists()
s=src.read_text().replace("STATE=W/'native-runtime-final-qualified';N=E/'native-final-qualified'","STATE=W/'native-runtime-final-cold';PROFILE=W/'profile-final-cold';N=E/'native-final-cold'")
s=s.replace("b=pw.chromium.launch(executable_path=","b=pw.chromium.launch_persistent_context(str(PROFILE),viewport={'width':1440,'height':960},accept_downloads=True,locale='en-US',executable_path=")
s=s.replace("c=b.new_context(viewport={'width':1440,'height':960},accept_downloads=True,locale='en-US');p=c.new_page();","c=b;p=c.pages[0];")
needle="  finally:b.close();result['ownedBrowserClosed']=True"
assert s.count(needle)==1
cold=r"""  finally:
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
"""
s=s.replace(needle,cold)
needle="assert not port_open()"
helper=r"""def owned_chrome():
 rows=[line.strip().split(None,2)for line in subprocess.check_output(['ps','-eo','pid,ppid,args'],text=True).splitlines()[1:]]
 roots={int(r[0])for r in rows if len(r)==3 and '--user-data-dir='+str(PROFILE)in r[2]and Path('/proc/'+r[0]+'/exe').exists()and 'chrome'in str(Path('/proc/'+r[0]+'/exe').resolve())}
 owned=set(roots)
 while True:
  added={int(r[0])for r in rows if len(r)==3 and int(r[1])in owned}-owned
  if not added:break
  owned|=added
 return sorted(owned)
"""
s=s.replace(needle,helper+needle,1)
compile(s,str(dst),'exec');dst.write_text(s)
print('FINAL190_COLD_SCRIPT_READY',str(dst),flush=True)
