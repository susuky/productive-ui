from playwright.sync_api import expect
inputs={
 'camera':{'name':'Harbor C7｜河岸影像採集相機','kind':'camera','note':'機身 C7-0042，含兩顆電池與藍色背帶。'},
 'recorder':{'name':'Field Recorder R2｜雙聲道環境錄音機','kind':'other','note':'錄音機 R2-031，含防風罩與兩條訊號線。'},
 'first':'Iris 林｜冬季河岸紀錄小組',
 'second':'Nora 陳｜週末放映工作室',
 'firstNote':'第一段記下出借時的器材狀況：相機與錄音機皆已充電，配件放在各自的袋子裡。\n\n第二段約定分批歸還。相機先交回，錄音機留到訪談結束，兩件器材的歸還日期各自記錄。\n\n最後一段保留交接細節：請先核對機身序號，再確認錄音卡已經複製。',
 'secondNote':'相機轉借給週末放映工作室，用於拍攝投影測試；仍保留先前紀錄與原始歸還日期。',
 'addition':'\n\n後補的歷史備註：相機已交由下一位夥伴使用；這次只補充第一筆交接說明，錄音機仍由 Iris 保管。原有歸還時間與下一筆借用都應保留。'}
(g8raw/'original-inputs.json').write_text(json.dumps({'authoredAt':datetime.now(timezone.utc).isoformat(),'input':inputs},ensure_ascii=False,indent=2)+'\n')
g8_contexts=[]
g8_downloads=[]
def gear_download(p,name):
  p.locator('#menu-button').click()
  with p.expect_download() as pending:p.locator('#export-button').click()
  d=pending.value;file=g8raw/name;d.save_as(str(file))
  g8_downloads.append({'file':str(file.relative_to(repo)),'suggestedFilename':d.suggested_filename,'bytes':file.stat().st_size})
  return json.loads(file.read_text()),file
def gear_import(p,file):
  p.locator('#menu-button').click()
  with p.expect_file_chooser() as chosen:p.locator('#import-button').click()
  chosen.value.set_files(str(file))
  p.locator('[data-action="confirm-import"]').click()
  p.locator('#editor').wait_for(state='hidden')
def edit_history(p,loan_id,text):
  p.locator('[data-action="detail"][data-id="'+loan_id+'"]').first.click()
  p.locator('[data-action="edit-loan"][data-id="'+loan_id+'"]').click()
  p.locator('#loan-note').fill(text)
  p.locator('#loan-form button[type="submit"]').click()
baseline_ctx=pui_browser.new_context(viewport={'width':1440,'height':900},accept_downloads=True)
g8_contexts.append(baseline_ctx);bp=baseline_ctx.new_page()
bp.goto('http://127.0.0.1:5840/studies/plain-brief-gear/refinement-7/app/',wait_until='networkidle')
bp.locator('.main-nav [data-view="gear"]').click()
for key in ['camera','recorder']:
  bp.locator('#main-action').click()
  bp.locator('#gear-name').fill(inputs[key]['name'])
  bp.locator('#gear-kind').select_option(inputs[key]['kind'])
  bp.locator('#gear-note').fill(inputs[key]['note'])
  bp.locator('#gear-form button[type="submit"]').click()
  bp.locator('#editor').wait_for(state='hidden')
bp.locator('.main-nav [data-view="loans"]').click()
bp.locator('#main-action').click()
bp.locator('#borrower').fill(inputs['first'])
for checkbox in bp.locator('input[name="loan-gear"]:not(:disabled)').all():checkbox.check()
bp.locator('#loan-note').fill(inputs['firstNote'])
bp.locator('#loan-form button[type="submit"]').click()
bp.locator('#editor').wait_for(state='hidden')
initial,_=gear_download(bp,'initial-two-items-loan.json')
camera_id=next(g['id'] for g in initial['data']['gear'] if g['name']==inputs['camera']['name'])
recorder_id=next(g['id'] for g in initial['data']['gear'] if g['name']==inputs['recorder']['name'])
first_id=next(l['id'] for l in initial['data']['loans'] if l['borrower']==inputs['first'])
bp.locator('[data-action="return"][data-id="'+first_id+'"]').first.click()
for checkbox in bp.locator('input[name="return-gear"]').all():checkbox.uncheck()
bp.locator('input[name="return-gear"][value="'+camera_id+'"]').check()
bp.locator('#confirm-return').click()
bp.locator('#editor').wait_for(state='hidden')
bp.locator('#main-action').click()
bp.locator('#borrower').fill(inputs['second'])
bp.locator('input[name="loan-gear"][value="'+camera_id+'"]').check()
bp.locator('#loan-note').fill(inputs['secondNote'])
bp.locator('#loan-form button[type="submit"]').click()
bp.locator('#editor').wait_for(state='hidden')
baseline,baseline_file=gear_download(bp,'baseline-partial-return-and-reloan.json')
first=next(l for l in baseline['data']['loans'] if l['id']==first_id)
second=next(l for l in baseline['data']['loans'] if l['borrower']==inputs['second'])
assert next(i for i in first['items'] if i['gearId']==camera_id)['returnedAt']
assert next(i for i in first['items'] if i['gearId']==recorder_id)['returnedAt'] is None
assert second['items']==[{'gearId':camera_id,'returnedAt':None}]
updated_note=inputs['firstNote']+inputs['addition']
edit_history(bp,first_id,updated_note)
expect(bp.locator('#editor')).to_be_visible()
before_error=bp.locator('.dialog-footer').inner_text()
assert '其中一件器材目前借給 '+inputs['second'] in before_error
bp.screenshot(path=str(g8raw/'before-history-edit-blocked.png'))
(g8raw/'before-history-edit.json').write_text(json.dumps({'observedAt':datetime.now(timezone.utc).isoformat(),'error':before_error,'authoredNote':bp.locator('#loan-note').input_value(),'baselineDownload':str(baseline_file.relative_to(repo))},ensure_ascii=False,indent=2)+'\n')
helper=(h25raw/'browser-helpers.py').read_text().replace('h25_double_text','g8_double_text').replace('h25_scene','g8_scene').replace('h25raw','g8raw').replace('__h25OriginalStyles','__g8OriginalStyles')
exec(compile(helper,'gear8-font-helper','exec'))
results=[]
for width,height,doubled in [(1440,900,False),(390,420,True)]:
  label=f'after-{width}x{height}-'+('2x' if doubled else 'normal')
  ctx=pui_browser.new_context(viewport={'width':width,'height':height},accept_downloads=True)
  g8_contexts.append(ctx);p=ctx.new_page()
  p.goto('http://127.0.0.1:5840/studies/plain-brief-gear/refinement-8/app/',wait_until='networkidle')
  gear_import(p,baseline_file)
  p.locator('[data-action="detail"][data-id="'+first_id+'"]').first.click()
  p.locator('[data-action="edit-loan"][data-id="'+first_id+'"]').click()
  if doubled:g8_double_text(p,label)
  p.locator('#loan-note').focus();p.locator('#loan-note').press('Control+End');p.keyboard.insert_text(inputs['addition'])
  expect(p.locator('#loan-note')).to_have_value(updated_note)
  p.screenshot(path=str(g8raw/(label+'-last-input.png')))
  p.locator('#loan-form button[type="submit"]').click()
  p.locator('#editor').wait_for(state='hidden')
  p.reload(wait_until='networkidle')
  after,file=gear_download(p,label+'-native.json')
  expected=json.loads(json.dumps(baseline['data']))
  next(l for l in expected['loans'] if l['id']==first_id)['note']=updated_note
  assert after['data']==expected
  p.locator('[data-action="detail"][data-id="'+first_id+'"]').first.click()
  expect(p.locator('.detail-note')).to_contain_text(updated_note)
  p.screenshot(path=str(g8raw/(label+'-reopened.png')))
  fresh=pui_browser.new_context(viewport={'width':width,'height':height},accept_downloads=True)
  g8_contexts.append(fresh);rp=fresh.new_page()
  rp.goto('http://127.0.0.1:5840/studies/plain-brief-gear/refinement-8/app/',wait_until='networkidle')
  gear_import(rp,file)
  again,_=gear_download(rp,label+'-fresh-native.json')
  assert again['data']==after['data']
  results.append({'viewport':{'width':width,'height':height},'doubled':doubled,'historyEditSaved':True,'reloadRetainedNote':True,'onlyOriginalLoanNoteChanged':True,'originalReturnedAtAndNextLoanExact':True,'freshNativeRoundtripExact':True})
for c in g8_contexts:c.close()
result={'completedAt':datetime.now(timezone.utc).isoformat(),'firstLoanId':first_id,'secondLoanId':second['id'],'cameraId':camera_id,'recorderId':recorder_id,'beforeError':before_error,'results':results,'downloads':g8_downloads,'browserContextsClosed':len(g8_contexts)}
(g8raw/'history-edit-results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print('GEAR8_RESULTS',json.dumps(result,ensure_ascii=False))
