pages=pages_restore
for p in pages_restore.values():p.evaluate('async()=>{await navigator.serviceWorker.ready}')
ctx_restore.set_offline(True)
restored_values={}
for k,p in pages_restore.items():
 reset_view(p,ctx_restore);close_overlays(p)
 if k=='stillwork':
  p.locator('button[data-scene="editor"]:visible').click();p.locator('[data-note="1"]').click()
  if p.locator('#preview-note').inner_text().strip()=='Edit':p.locator('#preview-note').click()
  field=p.locator('#note-body');save=p.locator('#save-note')
 elif k=='bookshop':
  p.locator('#navBooks').click();b=p.locator('[data-action="edit-book"][data-id]').last;bid=b.get_attribute('data-id');b.click()
  title=p.locator('#editBookTitle').input_value();p.locator('#editBookTitle').click();p.keyboard.press('Control+a');p.keyboard.type('   ');p.locator('#bookSave').click()
  message=p.locator('#modal #dialogFeedback').inner_text();assert message=='請填寫書名、作者與分類。';assert p.locator('#dialogFeedback').count()==1
  event('book-validation-fixed',visible=p.locator('#modal #dialogFeedback').is_visible(),message=message,feedbackIdCount=1);shot(p,'bookshop-validation-fixed')
  p.locator('#editBookTitle').click();p.keyboard.press('Control+a');p.keyboard.insert_text(title)
  field=p.locator('#editBookDescription');save=p.locator('#bookSave')
 elif k=='photography':
  p.goto(p.url.split('#')[0]+'#studio');p.locator('#studio-filter').select_option('all');p.locator('[data-studio-entry="4c3dff12-ae86-4a85-8361-d87f2f4f0c8d"]').click()
  field=p.locator('#followup-notes');save=p.locator('#save-followup')
 elif k=='morrow':
  p.locator('[data-job="MP-1043"]').click();field=p.locator('#notes');save=p.locator('#save')
 else:
  p.get_by_role('button',name=re.compile('新店外婆的肖像')).click()
  if not p.locator('#notes').is_visible():p.locator('summary').filter(has_text='客戶備註').click()
  field=p.locator('#notes');save=p.locator('#save-job')
 before=field.input_value();field.click();p.keyboard.press('Control+End');p.keyboard.type(' / resumed214',delay=40);expected=field.input_value()
 p.keyboard.press('Control+z');assert require_equal(k,'restored-native-undo',field.input_value(),before)
 p.keyboard.press('Control+Shift+z');assert require_equal(k,'restored-native-redo',field.input_value(),expected)
 save.click();p.wait_for_timeout(350)
 if k=='bookshop':
  focus=p.evaluate('({tag:document.activeElement.tagName,action:document.activeElement.dataset.action,id:document.activeElement.dataset.id,name:document.activeElement.getAttribute("aria-label")})')
  event('book-save-focus-fixed',active=focus,expectedBook=bid);assert focus['action']=='edit-book' and focus['id']==bid,focus
 p.reload(wait_until='networkidle')
 if k=='stillwork':
  if p.locator('#preview-note').inner_text().strip()=='Edit':p.locator('#preview-note').click()
  actual=p.locator('#note-body').input_value()
 elif k=='bookshop':
  p.locator('#navBooks').click();p.locator('[data-action="edit-book"][data-id="'+bid+'"]').click();actual=p.locator('#editBookDescription').input_value();p.keyboard.press('Escape')
 elif k=='photography':actual=p.locator('#followup-notes').input_value();photo_owner_export(p,'post-restore-saved')
 elif k=='frame':
  if not p.locator('#notes').is_visible():p.locator('summary').filter(has_text='客戶備註').click()
  actual=p.locator('#notes').input_value()
 else:actual=p.locator('#notes').input_value()
 assert require_equal(k,'restored-next-save-reload',actual,expected)
 restored_values[k]={'before':before,'saved':expected,'reloaded':actual,'offline':not p.evaluate('navigator.onLine')}
 export_native(k,'post-restore-saved');compare_files(k,'restore-input','post-restore-saved','native-next-save-changes')
 shot(p,'restored-next-save-'+k)
(EV/'native/independent-next-save-values.json').write_text(json.dumps(restored_values,ensure_ascii=False,indent=2))
event('independent-next-save-complete',products=list(paths),offline=True)
print('INDEPENDENT_NEXT_SAVE_ALL_PASS')
