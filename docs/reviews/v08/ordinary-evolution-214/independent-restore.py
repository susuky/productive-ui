pages=pages_after
p=pages_after['bookshop'];reset_view(p,ctx_after);close_overlays(p);p.locator('#navBooks').click();p.locator('[data-action="edit-book"][data-id]').last.click()
title=p.locator('#editBookTitle').input_value();p.locator('#editBookTitle').click();p.keyboard.press('Control+a');p.keyboard.type('   ');p.locator('#bookSave').click()
event('book-validation-before-fix',feedbackIds=p.locator('#dialogFeedback').count(),modalMessage=p.locator('#modal #dialogFeedback').inner_text(),outsideMessage=p.locator('#main #dialogFeedback').inner_text())
shot(p,'bookshop-validation-before-focus-fix')
p.locator('#editBookTitle').click();p.keyboard.press('Control+a');p.keyboard.insert_text(title);p.keyboard.press('Escape')
base_download=download
def cold_download(p,locator,name):return base_download(p,locator,'cold-'+name)
download=cold_download
try:
 for k in paths:run_originals(k)
finally:download=base_download
(EV/'native/original-download-results-with-cold.json').write_text(json.dumps(original_results,ensure_ascii=False,indent=2))
pages=pages_after
for k in paths:export_native(k,'restore-input')
photo_owner_export(pages_after['photography'],'restore-input')
event('cold-originals-complete',offline=all(not p.evaluate('navigator.onLine')for p in pages_after.values()),servers=list(servers))
f=ART/'after'/paths['bookshop']/'app.js';s=f.read_text()
s=s.replace('const el=$("#dialogFeedback");if(el)', 'const el=modal.open?$("#dialogFeedback",modal):$("#management-feedback");if(el)')
s=s.replace('<p id="dialogFeedback" class="feedback" role="status"></p></section>', '<p id="management-feedback" class="feedback" role="status"></p></section>')
old='requestAnimationFrame(()=>document.querySelector(\'[data-action="edit-book"][data-id="\'+savedId+\'"]\')?.focus());'
new='returnFocus=[...document.querySelectorAll(\'[data-action="edit-book"][data-id]\')].find(button=>button.dataset.id===savedId);'
assert old in s;s=s.replace(old,new)
old='data-id="\'+esc(b.id)+\'">\'+(bookDraft?.editingId===b.id?\'接續草稿\':\'編輯\')'
new='data-id="\'+esc(b.id)+\'" aria-label="\'+(bookDraft?.editingId===b.id?\'接續草稿\':\'編輯\')+\'《\'+esc(b.title)+\'》">\'+(bookDraft?.editingId===b.id?\'接續草稿\':\'編輯\')'
assert old in s;s=s.replace(old,new);f.write_text(s)
f=ART/'after'/paths['bookshop']/'index.html';f.write_text(f.read_text().replace('src="app.js"','src="app.js?v=214"'))
f=ART/'after'/paths['bookshop']/'sw.js';f.write_text(f.read_text().replace('ordinary-214-v3','ordinary-214-v4').replace("'./app.js'","'./app.js?v=214'"))
start_server('after',24571,ART/'after')
assert not (ART/'profile-restore-empty').exists()
ctx_restore=browser('restore-empty',extension=ART/'zoom-tool');pages_restore=open_products(ctx_restore,24571,'restore-empty');pages=pages_restore
for k in paths:
 export_native(k,'restore-empty-initial')
 import_native(k,EV/'native'/(k+'-restore-input.json'));export_native(k,'restore-roundtrip')
 d=compare_files(k,'restore-input','restore-roundtrip','independent-full-restore')
 assert all(x['path']=='$.exportedAt'for x in d),(k,d)
p=pages_restore['photography'];p.goto(p.url.split('#')[0]+'#studio')
empty_owner=photo_owner_export(p,'restore-empty-initial');assert len(json.loads(empty_owner.read_text())['inquiries'])==0
p.locator('#studio-transfer>summary').click();choose(p,p.locator('#studio-import'),EV/'native/photography-owner-restore-input.json');p.locator('#studio-confirm-import').click()
restored=photo_owner_export(p,'restore-roundtrip')
d=differences(json.loads((EV/'native/photography-owner-restore-input.json').read_text()),json.loads(restored.read_text()))
(EV/'native/photography-owner-independent-restore-full-differences.json').write_text(json.dumps(d,ensure_ascii=False,indent=2));assert not d
event('independent-full-restore-complete',profilesInitiallyEmpty=True,products=list(paths),ownerInquiries=4,ownerExact=True)
p=pages_restore['bookshop'];close_overlays(p);p.locator('#navBooks').click();p.locator('#navShelf').click();p.go_back();p.wait_for_timeout(200);assert p.url.endswith('#books');assert p.locator('.catalog-management').is_visible();p.go_forward();p.wait_for_timeout(200);assert p.url.endswith('#shelf')
event('book-native-back-forward',back='books',forward='shelf',restored=True)
print('INDEPENDENT_FULL_RESTORE_ALL_PASS')
