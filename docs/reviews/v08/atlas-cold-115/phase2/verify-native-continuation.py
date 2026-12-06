expected=json.loads((E/'keyboard-native-middle-edit.json').read_text())['expected']
beforeStorage=await page.evaluate('localStorage.getItem("repair-bench-notebook-v1")')
await page.evaluate("() => {window.originalStorageSetItem=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('Controlled quota fault','QuotaExceededError')};}")
await page.locator('#notes').focus();await page.keyboard.press('Control+End');await page.keyboard.insert_text('\nTemporary storage-fault check.')
await page.get_by_role('button',name='Save',exact=True).click()
await page.wait_for_function("document.querySelector('#save-status').textContent==='Could not save'")
failure={'fault':'Owned browser Storage.setItem deliberately throws QuotaExceededError','savedLabel':await page.locator('#save-status').inner_text(),'notice':await page.locator('#notice').inner_text(),'fullCurrentNotes':await page.locator('#notes').input_value(),'persistedStorageUnchanged':await page.evaluate('localStorage.getItem("repair-bench-notebook-v1")')==beforeStorage}
await page.screenshot(path=str(E/'native-save-error.png'))
await page.evaluate('() => {Storage.prototype.setItem=window.originalStorageSetItem;}')
await page.locator('#notes').focus();await page.keyboard.press('Control+z')
failure['undoRestoredFullNotes']=await page.locator('#notes').input_value()==expected
await page.get_by_role('button',name='Save',exact=True).click()
await page.wait_for_function("document.querySelector('#save-status').textContent==='Saved'")
failure['retryState']=await page.locator('#save-status').inner_text()
await page.reload();await page.get_by_role('button',name='Work',exact=True).wait_for(state='visible')
failure['reloadFullNotesExact']=await page.locator('#notes').input_value()==expected
(E/'native-save-error-recovery.json').write_text(json.dumps(failure,ensure_ascii=False,indent=2))
print('SAVE_RECOVERY',json.dumps({k:v for k,v in failure.items() if k!='fullCurrentNotes'}))
await page.set_viewport_size({'width':390,'height':480})
for state in ['notes','work']:
 if state=='work':await page.get_by_role('button',name='Work',exact=True).click()
 result=await asyncio.to_thread(subprocess.run,['node',str(D/'audit-live.mjs'),str(E/('final-'+state+'-live-audit.json'))],cwd=BASE,capture_output=True,text=True)
 (E/('final-'+state+'-live-audit-process.json')).write_text(json.dumps({'returncode':result.returncode,'stdout':result.stdout,'stderr':result.stderr},indent=2))
 print('FINAL_AUDIT',state,result.returncode,result.stdout,result.stderr)
await page.get_by_role('button',name='Notes',exact=True).click()
await page.set_viewport_size({'width':1440,'height':960})
result=await asyncio.to_thread(subprocess.run,['node',str(D/'capture-live.mjs')],cwd=BASE,capture_output=True,text=True)
(E/'capture-process.json').write_text(json.dumps({'returncode':result.returncode,'stdout':result.stdout,'stderr':result.stderr},indent=2));print('CAPTURE',result.returncode,result.stdout,result.stderr)
await page.get_by_role('button',name='Back to bench',exact=True).click()
await page.get_by_role('button',name='All',exact=True).click()
await page.locator('#search').fill('masking tape')
searchRows=await page.locator('.repair-row').all_text_contents()
await page.locator('#search').fill('')
(E/'native-history-search.json').write_text(json.dumps({'query':'masking tape','visibleRows':searchRows,'onlyNoah':len(searchRows)==1 and fixture['repairs'][1]['bike'] in searchRows[0]},ensure_ascii=False,indent=2))
await page.locator('#backup-menu summary').click()
async with page.expect_download() as info:await page.get_by_role('button',name='Export backup',exact=True).click()
await (await info.value).save_as(str(E/'final-native-export.json'))
source=json.loads((E/'final-native-export.json').read_text())
def differences(a,b,path=''):
 out=[]
 if type(a)!=type(b):return [{'path':path,'before':a,'after':b}]
 if isinstance(a,dict):
  for key in sorted(set(a)|set(b)):
   if key not in a or key not in b:out.append({'path':path+'/'+key,'before':a.get(key),'after':b.get(key)})
   else:out.extend(differences(a[key],b[key],path+'/'+key))
 elif isinstance(a,list):
  if len(a)!=len(b):out.append({'path':path+'/length','before':len(a),'after':len(b)})
  for i,(left,right) in enumerate(zip(a,b)):out.extend(differences(left,right,path+'/'+str(i)))
 elif a!=b:out.append({'path':path,'before':a,'after':b})
 return out
initial=json.loads((E/'first-native-export.json').read_text())
(E/'first-to-final-native-differences.json').write_text(json.dumps(differences(initial,source),ensure_ascii=False,indent=2))
globals()['sourceExport']=source
globals()['differences']=differences
print('FIRST_FINAL_DIFF',json.dumps(differences(initial,source),ensure_ascii=False))
print('NATIVE_VERIFICATION_COMPLETE')
