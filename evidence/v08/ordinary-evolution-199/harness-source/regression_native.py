import base64
def whole_diff(a,b,path='$'):
 out=[]
 if type(a)!=type(b):return [{'path':path,'before':a,'after':b}]
 if isinstance(a,dict):
  for k in sorted(set(a)|set(b)):
   if k not in a:out.append({'path':path+'.'+k,'before':'<absent>','after':b[k]})
   elif k not in b:out.append({'path':path+'.'+k,'before':a[k],'after':'<absent>'})
   else:out.extend(whole_diff(a[k],b[k],path+'.'+k))
 elif isinstance(a,list):
  if len(a)!=len(b):out.append({'path':path+'.length','before':len(a),'after':len(b)})
  for i in range(min(len(a),len(b))):out.extend(whole_diff(a[i],b[i],path+f'[{i}]'))
  for i in range(min(len(a),len(b)),max(len(a),len(b))):out.append({'path':path+f'[{i}]','before':a[i] if i<len(a) else '<absent>','after':b[i] if i<len(b) else '<absent>'})
 elif a!=b:out.append({'path':path,'before':a,'after':b})
 return out
def compare_files(a,b,label):
 va=json.loads(Path(a).read_text());vb=json.loads(Path(b).read_text());diff=whole_diff(va,vb)
 (E/(label+'-complete-differences.json')).write_text(json.dumps(diff,ensure_ascii=False,indent=2))
 record(label,{'completeComparison':True,'differenceCount':len(diff),'differences':diff})
 return diff
def native_export(page,product,name):
 page.set_default_timeout(6000)
 menu=page.locator('.demo-options' if product=='stillwork' else '#draft-menu')
 if not menu.get_attribute('open'):menu.locator(':scope > summary').click()
 button='#export-workspace' if product=='stillwork' else '#download-draft'
 with page.expect_download() as info:page.locator(button).click()
 target=E/name;info.value.save_as(str(target))
 return target
def native_import(page,product,path):
 menu=page.locator('.demo-options' if product=='stillwork' else '#draft-menu')
 if not menu.get_attribute('open'):menu.locator(':scope > summary').click()
 with page.expect_file_chooser() as chooser:page.locator('#import-workspace' if product=='stillwork' else '#import-button').click()
 chooser.value.set_files(str(path))
 if product=='stillwork':page.locator('#confirm-notes-import').click()
 page.wait_for_timeout(100)
def media_compare(path,product,label):
 obj=json.loads(Path(path).read_text())
 files=obj['clientReferences'] if product=='manri' else [f for n in obj['workspace']['notes']+obj['workspace']['noteDrafts'] for f in n.get('attachments',[])]
 rows=[]
 for file in files:
  original=E/'original-inputs/original-media'/file['name']
  actual=base64.b64decode(file['dataUrl'].split(',',1)[1])
  rows.append({'name':file['name'],'declaredSize':file['size'],'bytes':len(actual),'wholeOriginalBytesEqual':actual==original.read_bytes(),'width':file['width'],'height':file['height'],'nativeMetadata':{k:v for k,v in file.items() if k!='dataUrl'}})
 record(label,rows)
 assert all(r['wholeOriginalBytesEqual'] for r in rows)
 return rows
for page,label in [(sbase,'baseline'),(sc,'candidate')]:
 page.goto(page.url);page.wait_for_timeout(100)
 order=[]
 for i in range(12):
  page.keyboard.press('Tab')
  order.append(page.evaluate("()=>({tag:document.activeElement.tagName,name:document.activeElement.name||document.activeElement.getAttribute('aria-label')||document.activeElement.textContent.trim(),top:document.activeElement.getBoundingClientRect().top})"))
 record('stillwork-'+label+'-native-tab-order',order)
 if label=='candidate':
  form=page.locator('#inbox-start-form')
  ticket=sw_original['workspace']['tickets'][0]
  for field in ['subject','body','name','email']:form.locator('[name="'+field+'"]').fill(ticket[field])
  page.screenshot(path=str(E/'stillwork-candidate-first-conversation-filled.png'))
  form.locator('button[type=submit]').click()
  page.reload()
  assert ticket['subject'] in page.locator('body').inner_text()
  first=native_export(page,'stillwork','stillwork-first-save-reloaded.json')
  saved=json.loads(first.read_text())['workspace']['tickets'][0]
  record('stillwork-first-save-reload',{'authoredFields':{k:ticket[k] for k in ['subject','body','name','email']},'savedFields':{k:saved[k] for k in ['subject','body','name','email']},'exact':all(saved[k]==ticket[k] for k in ['subject','body','name','email'])})
for page,label in [(sbase,'baseline'),(sc,'candidate')]:
 native_import(page,'stillwork',E/'original-inputs/stillwork-offline-final.json')
 page.wait_for_timeout(100)
 page.screenshot(path=str(E/('stillwork-'+label+'-complete-workspace.png')))
 path=native_export(page,'stillwork','stillwork-'+label+'-full-import-export.json')
 compare_files(E/'original-inputs/stillwork-offline-final.json',path,'stillwork-'+label+'-original-vs-export')
 media_compare(path,'stillwork','stillwork-'+label+'-complete-media')
# Independent, completely empty destination; no copied browser storage.
restore_ctx=ctx.browser.new_context(viewport={'width':1440,'height':900})
(E/'restore-context-before-navigation.json').write_text(json.dumps(restore_ctx.storage_state(),ensure_ascii=False,indent=2))
sr=restore_ctx.new_page();sr.goto('http://127.0.0.1:24421/demo/')
native_import(sr,'stillwork',E/'stillwork-candidate-full-import-export.json')
sr_path=native_export(sr,'stillwork','stillwork-empty-context-restored.json')
compare_files(E/'stillwork-candidate-full-import-export.json',sr_path,'stillwork-empty-restore')
media_compare(sr_path,'stillwork','stillwork-restored-complete-media')
print('STILLWORK_RESTORED_UI',sr.locator('body').inner_text())
print('STILLWORK_NOTE_IDENTITIES',[(n['id'],n['title'],list(n)) for n in sw_original['workspace']['notes']])
# Full MANRI draft uses the original two PNGs and every saved business field.
native_import(mc,'manri',E/'original-inputs/manri-offline-final.json')
mc.locator('#draft-menu>summary').click()
mc.locator('#save-draft').click()
mc.reload()
mfirst=native_export(mc,'manri','manri-first-save-reloaded.json')
compare_files(E/'original-inputs/manri-offline-final.json',mfirst,'manri-first-save-reload')
media_compare(mfirst,'manri','manri-first-save-complete-media')
mr=restore_ctx.new_page();mr.goto('http://127.0.0.1:24421/studies/plain-brief-photography/#inquiry')
native_import(mr,'manri',mfirst)
mrpath=native_export(mr,'manri','manri-empty-context-restored.json')
compare_files(mfirst,mrpath,'manri-empty-restore')
media_compare(mrpath,'manri','manri-restored-complete-media')
mr.locator('#draft-menu>summary').click()
print('MANRI_RESTORE_NOTE',mr.locator('#notes').input_value())
