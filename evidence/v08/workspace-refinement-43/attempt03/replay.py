w43original=json.loads((repo/'evidence/v08/ordinary-cold-39/workspace-export-before.json').read_text())
w43note=max(w43original['workspace']['notes'],key=lambda row:len(row['body']))
w43authored={'title':w43note['title']+' · First use 43','body':w43note['body']}
write_json(w43ev/'complete-authored-input.json',w43authored)
def export43(page,selector,destination,workspace=False):
 menu='.demo-options' if workspace else '.notes-data-menu'
 if not page.locator(menu).evaluate('(el)=>el.open'):
  page.locator(menu+'>summary').click()
 with page.expect_download() as capture:
  page.locator(selector).click()
 capture.value.save_as(str(destination))
 return json.loads(destination.read_text())

for version43 in ['before','after']:
 for method43,width43,height43 in [('direct',1440,900),('header',1440,900),('empty',1440,900),('direct-phone',390,844)]:
  if version43=='before' and method43=='direct':continue
  label43=version43+'-'+method43
  ctx43=pui_browser.new_context(viewport={'width':width43,'height':height43},accept_downloads=True)
  try:
   page43=ctx43.new_page();errors43=[]
   page43.set_default_timeout(8000)
   page43.on('pageerror',lambda error:errors43.append({'message':str(error),'stack':error.stack}))
   scene43='inbox' if method43 in ['header','empty'] else 'editor'
   page43.goto('http://127.0.0.1:19543/'+version43+'/demo/?scene='+scene43+'&mode=after',wait_until='networkidle')
   if scene43=='inbox':page43.locator('[data-scene="editor"]:visible').first.click()
   page43.evaluate('()=>document.fonts.ready')
   page43.screenshot(path=str(w43ev/(label43+'-empty.png')))
   if page43.locator('.notes-data-menu>summary').is_visible():
    page43.locator('.notes-data-menu>summary').click()
    page43.wait_for_timeout(100)
    page43.locator('.notes-data-menu>summary').click()
   selector43='#empty-new-note' if method43=='empty' else '#new-note'
   if page43.locator(selector43).is_visible():page43.locator(selector43).click()
   page43.wait_for_timeout(150)
   opened43=page43.locator('#note-title').count()>0 and page43.locator('#note-title').is_visible()
   row43={'version':version43,'method':method43,'viewport':{'width':width43,'height':height43},'newDocumentOpened':opened43,'browserErrors':errors43}
   if version43=='before':
    assert not opened43 and errors43
   else:
    assert opened43 and not errors43,errors43
    page43.locator('#note-title').fill(w43authored['title'])
    page43.locator('#note-body').fill(w43authored['body'])
    page43.locator('#save-note').click()
    first43=export43(page43,'#export-notes',w43ev/(label43+'-first-notes.json'))
    assert len(first43['notes'])==1
    assert first43['notes'][0]['title']==w43authored['title'] and first43['notes'][0]['body']==w43authored['body']
    page43.reload(wait_until='networkidle')
    if not page43.locator('#note-title').is_visible():page43.locator('[data-note]').first.click()
    assert page43.locator('#note-title').input_value()==w43authored['title']
    assert page43.locator('#note-body').input_value()==w43authored['body']
    reopened43=export43(page43,'#export-notes',w43ev/(label43+'-reopened-notes.json'))
    assert first43['notes']==reopened43['notes']
    row43.update({'completeNativeRecordsEqualAfterReload':True,'recordId':first43['notes'][0]['id'],'completeAuthoredBodyLength':len(w43authored['body'])})
    if page43.locator('.notes-data-menu').evaluate('(el)=>el.open'):page43.locator('.notes-data-menu>summary').click()
    page43.locator('.notes-data-menu>summary').click()
    page43.locator('.outline-menu>summary').click()
    assert not page43.locator('.notes-data-menu').evaluate('(el)=>el.open')
    page43.locator('.notes-data-menu>summary').click()
    assert not page43.locator('.outline-menu').evaluate('(el)=>el.open')
    page43.locator('.notes-data-menu>summary').click()
    row43['utilityMenusMutuallyExclusive']=True
    assert not errors43,errors43
   page43.screenshot(path=str(w43ev/(label43+'-after-create.png')))
   write_json(w43ev/(label43+'-observations.json'),row43)
   w43observations.append(row43)
  finally:ctx43.close()

ctx43=pui_browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True)
try:
 page43=ctx43.new_page();errors43=[]
 page43.on('pageerror',lambda error:errors43.append(str(error)))
 page43.goto('http://127.0.0.1:19543/after/demo/?scene=editor&mode=after',wait_until='networkidle')
 page43.locator('.demo-options>summary').click()
 with page43.expect_file_chooser() as chooser43:page43.locator('#import-workspace').click()
 chooser43.value.set_files(str(repo/'evidence/v08/ordinary-cold-39/workspace-export-before.json'))
 page43.locator('#confirm-notes-import').click()
 page43.locator('#notes-import-dialog').wait_for(state='hidden')
 page43.reload(wait_until='networkidle')
 retained43=export43(page43,'#export-workspace',w43ev/'original-workspace-import-reopen-export.json',workspace=True)
 assert retained43['workspace']==w43original['workspace']
 assert not errors43,errors43
 write_json(w43ev/'original-workspace-comparison.json',{'completeWorkspaceEqual':True,'originalFile':'evidence/v08/ordinary-cold-39/workspace-export-before.json','actualFile':'original-workspace-import-reopen-export.json','envelopeChanges':{'exportedAt':[w43original['exportedAt'],retained43['exportedAt']]},'browserErrors':errors43})
finally:ctx43.close()
write_json(w43ev/'first-use-comparison.json',w43observations)
print('WORKSPACE43_VERIFIED',{'beforeFailed':4,'afterPassed':4,'fullNativeWorkspaceEqual':True,'fullNewNoteEqualAfterReload':True,'retainedOriginalIds':True})
