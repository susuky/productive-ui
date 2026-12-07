proof_results={}
def require_equal(product,stage,actual,expected):
 ok=actual==expected
 event('native-keyboard',product=product,stage=stage,pass_result=ok,actual=actual,expected=expected)
 print('KEY',product,stage,'PASS' if ok else 'FAIL')
 return ok
def prove_keys(k,p,f):
 before=f.input_value();checks=[]
 f.click();p.keyboard.press('Control+End');p.keyboard.press('ArrowLeft');p.keyboard.press('ArrowRight')
 p.keyboard.type(' / Review214 confirmed.',delay=40);typed=f.input_value()
 p.keyboard.press('Control+z');checks.append(require_equal(k,'phrase-undo',f.input_value(),before))
 p.keyboard.press('Control+Shift+z');checks.append(require_equal(k,'phrase-redo',f.input_value(),typed))
 p.keyboard.press('Control+End');p.keyboard.insert_text('\nFollow-up: keep the full original.\nReady for the next conversation.');multi=f.input_value()
 p.keyboard.press('Control+z');checks.append(require_equal(k,'multiline-undo',f.input_value(),typed))
 p.keyboard.press('Control+Shift+z');checks.append(require_equal(k,'multiline-redo',f.input_value(),multi))
 p.keyboard.press('Control+Home')
 for _ in range(5):p.keyboard.press('Shift+ArrowRight')
 selection=f.evaluate('(e)=>({start:e.selectionStart,end:e.selectionEnd,text:e.value.slice(e.selectionStart,e.selectionEnd)})')
 p.keyboard.type('Route',delay=40);replaced=f.input_value()
 event('native-range-replacement',product=k,selection=selection,before=multi,after=replaced)
 p.keyboard.press('Control+z');checks.append(require_equal(k,'range-undo',f.input_value(),multi))
 p.keyboard.press('Control+Shift+z');checks.append(require_equal(k,'range-redo',f.input_value(),replaced))
 p.keyboard.press('Control+z');p.keyboard.press('Control+End');p.keyboard.type(' / next step',delay=40);branch=f.input_value()
 p.keyboard.press('Control+Shift+z');checks.append(require_equal(k,'new-edit-discards-redo',f.input_value(),branch))
 proof_results[k]={'checks':checks,'before':before,'final':f.input_value()}
 return f.input_value()
def photo_owner_export(p,label):
 p.goto(p.url.split('#')[0]+'#studio')
 if not p.locator('#studio-export').is_visible():p.locator('#studio-transfer>summary').click()
 return download(p,p.locator('#studio-export'),'photography-owner-'+label+'.json')
def run_keyboard(k):
 p=pages_after[k];reset_view(p,ctx_after);close_overlays(p)
 if k=='stillwork':
  p.locator('button[data-scene="editor"]:visible').click();p.locator('[data-note="1"]').click()
  if p.locator('#preview-note').inner_text().strip()=='Edit':p.locator('#preview-note').click()
  p.locator('#save-note').click();f=p.locator('#note-body');final=prove_keys(k,p,f);p.locator('#save-note').click();p.reload()
  if p.locator('#preview-note').inner_text().strip()=='Edit':p.locator('#preview-note').click()
  require_equal(k,'save-reload',p.locator('#note-body').input_value(),final)
 elif k=='bookshop':
  p.locator('#navBooks').click()
  b=p.locator('[data-action="edit-book"][data-id]').last;bid=b.get_attribute('data-id');b.click();f=p.locator('#editBookDescription')
  final=prove_keys(k,p,f);p.locator('#bookSave').click();p.wait_for_timeout(400)
  event('book-save-focus',active=p.evaluate('({id:document.activeElement.id,action:document.activeElement.dataset.action,book:document.activeElement.dataset.id})'))
  p.reload();p.locator('#navBooks').click();p.locator('[data-action="edit-book"][data-id="'+bid+'"]').click();require_equal(k,'save-reload',p.locator('#editBookDescription').input_value(),final);p.keyboard.press('Escape')
 elif k=='photography':
  p.goto(p.url.split('#')[0]+'#studio');p.locator('#studio-filter').select_option('all');p.locator('[data-studio-entry="4c3dff12-ae86-4a85-8361-d87f2f4f0c8d"]').click()
  final=prove_keys(k,p,p.locator('#followup-notes'));p.locator('#save-followup').click();p.reload()
  p.locator('#studio-filter').select_option('all');p.locator('[data-studio-entry="4c3dff12-ae86-4a85-8361-d87f2f4f0c8d"]').click()
  require_equal(k,'save-reload',p.locator('#followup-notes').input_value(),final);photo_owner_export(p,'keyboard-saved')
 elif k=='morrow':
  p.locator('#save').click();final=prove_keys(k,p,p.locator('#notes'));p.locator('#save').click();p.reload();require_equal(k,'save-reload',p.locator('#notes').input_value(),final)
 elif k=='frame':
  p.locator('#save-job').click();final=prove_keys(k,p,p.locator('#notes'));p.locator('#save-job').click();p.reload();require_equal(k,'save-reload',p.locator('#notes').input_value(),final)
 pages.update(pages_after)
 export_native(k,'keyboard-saved')
 shot(p,k+'-keyboard-save-reload')
for k in paths:
 try:run_keyboard(k)
 except Exception:event('native-keyboard-failure',product=k,error=traceback.format_exc());print('KEYBOARD_ERROR',k,traceback.format_exc())
(EV/'native/keyboard-results.json').write_text(json.dumps(proof_results,ensure_ascii=False,indent=2))
