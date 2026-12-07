import zipfile
with zipfile.ZipFile(EVID/'original-native/cold-offline-native.zip') as archive:
 original_manifest=json.loads(archive.read('workspace.json'))
 original_attachment_bytes={a['id']:archive.read('attachments/'+a['path']) for a in original_manifest['attachments']}
original_notes=original_manifest['notes']
def import_native_zip(path):
 page.get_by_role('button',name='設定',exact=True).click()
 with page.expect_file_chooser() as chosen:page.get_by_role('button',name='匯入檔案',exact=True).click()
 chosen.value.set_files(str(path))
 page.get_by_role('textbox',name='筆記標題',exact=True).wait_for()
 page.get_by_role('textbox',name='筆記內容',exact=True).wait_for()
def inspect_saved_notes(label,expected=None):
 origin=page.url.split('/?')[0].rstrip('/')
 rows=[]
 for note in original_notes:
  page.goto(origin+'/?note='+note['id'],wait_until='domcontentloaded')
  t=page.get_by_role('textbox',name='筆記標題',exact=True)
  e=page.get_by_role('textbox',name='筆記內容',exact=True)
  expect(t).to_have_value(note['title']);e.wait_for()
  if expected:
   prior=next(x for x in expected if x['id']==note['id'])
   page.wait_for_function('(text)=>document.querySelector(".bn-editor")?.innerText===text',arg=prior['text'])
  else:expect(e).not_to_have_text('')
  images=[]
  for index in range(e.locator('img').count()):
   img=e.locator('img').nth(index);img.scroll_into_view_if_needed()
   img.evaluate('(e)=>e.complete && e.naturalWidth>0 || new Promise((resolve,reject)=>{e.addEventListener("load",resolve,{once:true});e.addEventListener("error",reject,{once:true})})')
   meta=img.evaluate('(e)=>({src:e.src,alt:e.alt,complete:e.complete,naturalWidth:e.naturalWidth,naturalHeight:e.naturalHeight})')
   data=bytes(page.evaluate('async url=>Array.from(new Uint8Array(await (await fetch(url)).arrayBuffer()))',meta['src']))
   matches=[key for key,value in original_attachment_bytes.items() if data==value]
   file=EVID/(label+'-'+note['id']+'-image-'+str(index)+'.bin');file.write_bytes(data)
   images.append({**meta,'bytes':len(data),'matches_original_attachment_ids':matches,'raw_bytes_file':str(file.relative_to(ROOT))})
   assert matches
  row={'id':note['id'],'title':t.input_value(),'expected_title':note['title'],'text':e.inner_text(),'html':e.inner_html(),'images':images,'url':page.url}
  if expected:row['expected_text']=prior['text'];row['full_text_equal']=row['text']==prior['text'];assert row['full_text_equal']
  rows.append(row)
  shot(label+'-'+note['id'])
 store(label+'-complete.json',rows)
 emit({'saved_notes_inspected':label,'notes':len(rows),'images':sum(len(x['images']) for x in rows),'full_text_lengths':[len(x['text']) for x in rows]})
 return rows
def capture_state():
 f=page.get_by_role('textbox',name='快速記錄內容',exact=True)
 b=page.get_by_role('button',name=re.compile('快速記錄筆記本'))
 return {'text':f.input_value(),'destination':b.get_attribute('aria-label'),'notebookId':b.get_attribute('data-notebook-id'),'rect':b.bounding_box()}
def read_raw_capture_store():
 return page.evaluate('''async()=>{
  const db=await new Promise((resolve,reject)=>{const r=indexedDB.open("kanso-editor-drafts");r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
  const rows=await new Promise((resolve,reject)=>{const r=db.transaction("drafts").objectStore("drafts").getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
  db.close();return rows.filter(x=>x.key.startsWith("quick-capture:")).map(x=>x.files?{...x,files:x.files.map(f=>({...f,bytes:Array.from(new Uint8Array(f.bytes))}))}:x)
 }''')
runtime=launch_runtime('runtime-final-source',24348);context,page=launch_browser('profile-final-source')
page.set_default_timeout(10000);page.goto('http://127.0.0.1:24348/',wait_until='domcontentloaded')
page.get_by_role('button',name='設定',exact=True).wait_for()
import_native_zip(EVID/'original-native/cold-offline-native.zip')
native_export('final-source-before-draft.zip');close_result()
source_ui_notes=inspect_saved_notes('final-source-full-notes')
page.get_by_role('button',name='快速記錄',exact=True).click()
field=page.get_by_role('textbox',name='快速記錄內容',exact=True);field.click();field.fill(draft_full)
page.get_by_role('button',name=re.compile('快速記錄筆記本')).click();page.get_by_role('option',name=re.compile('Personal inbox')).click()
source_draft_expected=capture_state();assert source_draft_expected['text']==draft_full
page.keyboard.press('Escape');page.reload(wait_until='domcontentloaded');page.get_by_role('button',name='快速記錄',exact=True).click()
source_draft_reload=capture_state()
assert source_draft_reload['text']==draft_full and source_draft_reload['notebookId']==source_draft_expected['notebookId']
store('final-source-online-draft.json',{'expected':source_draft_expected,'after_reload':source_draft_reload,'raw_store':read_raw_capture_store()})
shot('final-source-online-draft');page.keyboard.press('Escape')
native_export('final-online-draft.zip');close_result()
source_runtime,source_context,source_page=runtime,context,page
runtime=launch_runtime('runtime-final-online-fresh',24350);context,page=launch_browser('profile-final-online-fresh')
page.set_default_timeout(10000);page.goto('http://127.0.0.1:24350/',wait_until='domcontentloaded')
page.get_by_role('button',name='設定',exact=True).wait_for()
store('final-online-fresh-empty.json',{'url':page.url,'body':page.locator('body').inner_text(),'browser_profile':'profile-final-online-fresh','runtime_data':'runtime-final-online-fresh'})
shot('final-online-fresh-empty')
import_native_zip(EVID/'final-online-draft.zip')
fresh_online_notes=inspect_saved_notes('final-online-fresh-full-notes',source_ui_notes)
page.get_by_role('button',name='快速記錄',exact=True).click()
fresh_draft=capture_state()
assert fresh_draft['text']==draft_full and fresh_draft['notebookId']==source_draft_expected['notebookId']
store('final-online-fresh-draft.json',{'expected':source_draft_expected,'actual':fresh_draft,'raw_store':read_raw_capture_store()});shot('final-online-fresh-draft')
page.keyboard.press('Escape');native_export('final-online-fresh-reexport.zip')
context.close();stop_runtime(runtime)
runtime,context,page=source_runtime,source_context,source_page
emit({'final_online_fresh_complete':True,'draft_full_equal':fresh_draft['text']==draft_full,'destination_equal':fresh_draft['notebookId']==source_draft_expected['notebookId']})
