fhp.set_viewport_size({'width':390,'height':640});fhp.reload()
fhid='cup-1796460472121-m8lmg';fhinput=json.loads((fhraw/'authored-before-notes.json').read_text())['notes']
fhp.locator('.archive-restore[data-archive="'+fhid+'"]').click()
print('RESTORED_LIST_COUNT',fhp.locator('.archive-note').count())
fhp.get_by_role('button',name='復原',exact=True).click()
fhp.get_by_role('button',name='筆記',exact=True).click()
with fhp.expect_download() as dl:
 fhp.locator('#dataMenu summary').click();fhp.locator('#exportNotes').click()
dl.value.save_as(str(fhraw/'after-undo-notes.json'))
fhundo=json.loads((fhraw/'after-undo-notes.json').read_text())['notes']
print('UNDO_EXACT_ALL_NOTES',fhundo==fhinput,len(fhundo));assert fhundo==fhinput
fhp.locator('.archive-restore[data-archive="'+fhid+'"]').click();fhp.locator('#allNotes').click()
fhp.locator('[data-open="'+fhid+'"]').click();fhp.screenshot(path=str(fhraw/'restored-authored-detail.png'),full_page=True)
print('FULL_TITLE',fhp.locator('.detail-title').inner_text())
with fhp.expect_download() as dl:
 fhp.locator('#dataMenu summary').click();fhp.locator('#exportNotes').click()
dl.value.save_as(str(fhraw/'after-restored-notes.json'))
fhoutput=json.loads((fhraw/'after-restored-notes.json').read_text())['notes'];expected=[{**n,'archived':False} if n['id']==fhid else n for n in fhinput];assert fhoutput==expected
fhfreshctx=pui_browser.new_context(viewport={'width':390,'height':640},accept_downloads=True);fhfresh=fhfreshctx.new_page();fhfresh.goto('http://127.0.0.1:5840/studies/figma-handoff/app/')
fhfresh.locator('#dataMenu summary').click()
with fhfresh.expect_file_chooser() as fc:
 fhfresh.locator('#importNotes').click()
fc.value.set_files(str(fhraw/'after-restored-notes.json'))
print('FRESH_IMPORT_UI',fhfresh.locator('body').inner_text()[-1100:])
