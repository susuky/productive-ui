#!/usr/bin/env python3
from pathlib import Path
worker=Path('/home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-experience-51/atlas-worker.py').read_text()
exec(worker[:worker.index("print(json.dumps({'ready'")],globals())
checks={'stage':'start','entries':[]}
direct=json.loads((EVIDENCE/'direct-meal-author.json').read_text())
expected_training_note=author['training']['notes'].replace(author['training']['selectedOriginal'],author['training']['selectedReplacement'])
offline_addition=json.loads((AUTHOR_ROOT/'atlas-offline-author-addition-complete.json').read_text())['addition']
expected_lunch_note=author['meals'][0]['notes']+offline_addition
expected_direct_note=direct['notes'].replace(direct['selectedOriginal'],direct['selectedReplacement'])
def replace_and_copy(note,original,phrase,replacement,name):
 note.click();note.press('Control+Home')
 for _ in range(original.index(phrase)):note.press('ArrowRight')
 for _ in range(len(phrase)):note.press('Shift+ArrowRight')
 selected=note.evaluate('(e)=>e.value.slice(e.selectionStart,e.selectionEnd)')
 snap(name+'-selection')
 assert selected==phrase,(selected,phrase)
 page.keyboard.insert_text(replacement)
 actual=note.input_value();expected=original.replace(phrase,replacement)
 note.press('Control+A');note.press('Control+C')
 copied=page.evaluate('navigator.clipboard.readText()')
 result={'original':original,'selected':selected,'replacement':replacement,'expected':expected,'actual':actual,'copied':copied}
 save_json(name+'-complete.json',result)
 assert actual==expected and copied==expected
 page.keyboard.press('ArrowRight')
 return result
def open_meal(name):
 page.locator('.nutrition-diary-row > button').filter(has_text=name).click()
 page.get_by_role('button',name='修改餐點',exact=True).click()
 page.get_by_label('餐點名稱',exact=True).wait_for()
def native_export(prefix):
 import struct
 page.set_viewport_size({'width':1440,'height':1000})
 page.goto('http://127.0.0.1:21953/#/settings/data',wait_until='networkidle')
 page.get_by_role('button',name='建立備份',exact=True).click()
 for _ in range(30):
  page.get_by_role('button',name='更新備份清單',exact=True).click()
  if page.get_by_text('下載',exact=True).count():break
  page.wait_for_timeout(500)
 page.get_by_text('下載',exact=True).first.wait_for(timeout=20000)
 snap(prefix+'-backup-ready')
 with page.expect_download(timeout=20000) as dl_info:page.get_by_text('下載',exact=True).first.click()
 dl=dl_info.value;p=EVIDENCE/(prefix+'-'+dl.suggested_filename);dl.save_as(str(p))
 b=p.read_bytes();magic=b'TRAINING-ATLAS-BACKUP\n';n=struct.unpack('<I',b[len(magic):len(magic)+4])[0];header=json.loads(b[len(magic)+4:len(magic)+4+n])
 decoded=[json.loads(line) for line in b[-header['entries'][0]['byteLength']:].decode('utf-8').splitlines() if line.strip()]
 save_json(prefix+'-header-complete.json',header);save_json(prefix+'-export-complete.json',decoded)
 return {'path':str(p),'header':header,'records':[r['value'] for r in decoded if r['type']=='record']}
try:
 checks['runtime']=atlas_runtime('runtime-entry',21953,SRC/'dist')
 time.sleep(1);launch('profile-entry',21953);login('runtime-entry','atlas51-entry@example.test')
 snap('entry-empty-home');checks['stage']='training'
 page.get_by_role('button',name='開始訓練',exact=True).click()
 page.get_by_label('訓練名稱（選填）',exact=True).fill(author['training']['name'])
 page.get_by_label('訓練總時間（分鐘，可留空）',exact=True).fill(str(author['training']['durationMinutes']))
 page.locator('input[type=date]').fill(author['training']['date'])
 page.get_by_role('button',name='建立',exact=True).click()
 page.get_by_role('button',name='當日筆記與訓練設定',exact=True).click()
 note=page.locator('textarea').filter(visible=True).first
 note.click();page.evaluate('(text)=>navigator.clipboard.writeText(text)',author['training']['notes']);note.press('Control+V')
 assert note.input_value()==author['training']['notes']
 checks['trainingEdit']=replace_and_copy(note,author['training']['notes'],author['training']['selectedOriginal'],author['training']['selectedReplacement'],'entry-training-note')
 page.get_by_role('button',name='新增時間',exact=True).click();page.locator('input[type=time]').fill(author['training']['startTime'])
 page.get_by_role('button',name='儲存',exact=True).click()
 for exidx,zh in enumerate(['槓鈴深蹲','槓鈴臥推','單手啞鈴划船']):
  ex=author['training']['exercises'][exidx]
  page.get_by_role('button',name='新增動作',exact=True).click()
  page.get_by_role('searchbox',name='搜尋動作、別名或器材',exact=True).fill(ex['name'])
  page.get_by_role('dialog').get_by_text(zh,exact=True).first.wait_for()
  snap('entry-search-'+str(exidx))
  checks['entries'].append({'search':ex['name'],'results':page.get_by_role('dialog').inner_text()})
  page.get_by_role('dialog').get_by_text(zh,exact=True).first.click()
  block=page.locator('section.block-panel.routine-block').filter(has=page.get_by_role('button',name='分析 '+zh,exact=True))
  block.get_by_role('button',name='新增組',exact=True).wait_for()
  for i,s in enumerate(ex['sets'],1):
   block.get_by_role('button',name='新增組',exact=True).click()
   block.get_by_label(f'第 {i} 組'+('單手重量 kg' if exidx==2 else '總重量 kg'),exact=True).fill(str(s['weight']))
   block.get_by_label(f'第 {i} 組次數',exact=True).fill(str(s['reps']))
   block.get_by_label(f'第 {i} 組 RPE',exact=True).select_option(str(s['rpe']))
   if exidx==0 and i==1:
    for label,w,h in [('desktop',1440,1000),('phone',390,844)]:
     page.set_viewport_size({'width':w,'height':h});page.evaluate('window.scrollTo(0,0)');page.wait_for_timeout(120);snap('active-direction-a-'+label)
    alternative=".routine-block .routine-set-table tbody[data-next-set=true]{background:transparent;box-shadow:none;border-radius:0}.routine-block .routine-set-table tbody[data-next-set=true] .metric-cell input,.routine-block .routine-set-table tbody[data-next-set=true] .set-effort-controls select{background:transparent;border-radius:0;border:0;border-bottom:2px solid var(--accent)}"
    (DOC/'active-direction-b.css').write_text(alternative+'\n')
    style=page.add_style_tag(content=alternative)
    for label,w,h in [('desktop',1440,1000),('phone',390,844)]:
     page.set_viewport_size({'width':w,'height':h});page.evaluate('window.scrollTo(0,0)');page.wait_for_timeout(120);snap('active-direction-b-'+label)
    style.evaluate('(e)=>e.remove()');page.set_viewport_size({'width':1440,'height':1000})
   block.get_by_role('button',name=f'記錄第 {i} 組',exact=True).click()
  edit=block.get_by_role('button',name='編輯第 3 組',exact=True)
  if not edit.is_visible():block.locator('.set-completed-toggle').click()
  edit.click();block.get_by_label('第 3 組筆記',exact=True).fill(ex['notes']);edit.click()
 snap('entry-nine-sets-complete-primary')
 checks['completionAction']=page.locator('.training-save-bar').inner_text()
 page.locator('.training-save-bar').get_by_role('button',name='完成訓練',exact=True).click()
 page.get_by_role('heading',name='訓練紀錄',exact=True).wait_for()
 snap('entry-training-completed');checks['stage']='meals'
 page.goto('http://127.0.0.1:21953/#/nutrition?date=2026-12-06',wait_until='networkidle')
 for idx,slot in [(0,'lunch'),(1,'breakfast'),(2,'dinner')]:
  m=author['meals'][idx];page.get_by_role('button',name='新增餐點',exact=True).click()
  page.get_by_label('餐點名稱',exact=True).fill(m['name']);page.get_by_label('餐次',exact=True).select_option(slot)
  page.get_by_role('button',name='依食材計算',exact=True).click()
  page.get_by_label('備註',exact=True).fill(m['notes'])
  page.locator('details[data-meal-settings] > summary').click();page.get_by_label('攝取時間',exact=True).fill(m['time'])
  page.get_by_role('button',name='新增食材',exact=True).click();page.get_by_role('button',name='建立私人食材',exact=True).click()
  page.get_by_label('食品名稱',exact=True).fill(m['name']);page.get_by_label('食物類型',exact=True).select_option(label='料理');page.get_by_label('生熟狀態',exact=True).select_option(label='已製備')
  page.get_by_label('營養標示基準數量',exact=True).fill('1');page.get_by_label('標示基準單位',exact=True).select_option('serving')
  for label,key in [('熱量','calories'),('蛋白質','protein'),('碳水化合物','carbs'),('脂肪','fat')]:page.get_by_label(re.compile('^'+label)).fill(str(m[key]))
  page.get_by_label('備註',exact=True).fill(m['notes']);page.get_by_role('button',name='儲存',exact=True).click()
  meal_note=page.get_by_label('備註',exact=True);meal_note.click();meal_note.press('Control+A');meal_note.press('Control+C')
  copied=page.evaluate('navigator.clipboard.readText()');meal_note.press('Control+V')
  checks['entries'].append({'author':m,'copied':copied,'actual':meal_note.input_value()})
  assert copied==m['notes'] and meal_note.input_value()==m['notes']
  snap('entry-'+slot+'-before-save');page.get_by_role('button',name='保存餐點',exact=True).click();page.get_by_role('button',name='保存餐點',exact=True).wait_for(state='hidden')
 checks['stage']='direct-meal'
 page.get_by_role('button',name='新增餐點',exact=True).click();page.get_by_label('餐點名稱',exact=True).fill(direct['name']);page.get_by_label('餐次',exact=True).select_option('snack')
 assert page.get_by_role('button',name='本餐營養',exact=True).get_attribute('aria-pressed')=='true'
 for label,key in [('熱量','calories'),('蛋白質','protein'),('碳水化合物','carbs'),('脂肪','fat')]:page.get_by_label(re.compile('^'+label)).fill(str(direct[key]))
 page.get_by_label('備註',exact=True).fill(direct['notes']);page.locator('details[data-meal-settings] > summary').click();page.get_by_label('攝取時間',exact=True).fill(direct['time'])
 snap('entry-direct-meal-before-save')
 page.get_by_role('button',name='保存餐點',exact=True).click();page.get_by_role('button',name='保存餐點',exact=True).wait_for(state='hidden')
 snap('entry-four-meals');checks['stage']='offline'
 page.wait_for_function('navigator.serviceWorker.controller !== null')
 ctx.set_offline(True);page.reload(wait_until='domcontentloaded');page.get_by_role('button',name='新增餐點',exact=True).wait_for();snap('entry-offline-reload')
 open_meal(author['meals'][0]['name']);note=page.get_by_label('備註',exact=True);assert note.input_value()==author['meals'][0]['notes'];note.click();note.press('Control+End');page.keyboard.insert_text(offline_addition)
 page.get_by_role('button',name='保存餐點',exact=True).click();page.get_by_role('button',name='保存餐點',exact=True).wait_for(state='hidden')
 page.set_viewport_size({'width':390,'height':480});open_meal(direct['name'])
 save_json('entry-direct-editor-text2x-complete.json',page.evaluate(enlarge_js))
 checks['directEdit']=replace_and_copy(page.get_by_label('備註',exact=True),direct['notes'],direct['selectedOriginal'],direct['selectedReplacement'],'entry-direct-note')
 snap('entry-direct-note-short-text2x')
 button=page.get_by_role('button',name='保存餐點',exact=True);button.scroll_into_view_if_needed();box=button.bounding_box();cdp=ctx.new_cdp_session(page)
 cdp.send('Emulation.setTouchEmulationEnabled',{'enabled':True})
 cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':box['x']+box['width']/2,'y':box['y']+box['height']/2,'id':1,'radiusX':4,'radiusY':4,'force':1}]});cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
 button.wait_for(state='hidden');checks['touchSave']=box;page.evaluate(restore_js)
 ctx.set_offline(False);page.get_by_role('button',name='已同步',exact=True).wait_for(timeout=20000);checks['stage']='reopen'
 launch('profile-entry',21953)
 page.goto('http://127.0.0.1:21953/#/training',wait_until='networkidle');page.locator('.session-item').filter(has_text=author['training']['name']).click()
 page.get_by_role('button',name='當日筆記與訓練設定',exact=True).click();checks['reopenedTrainingNote']=page.locator('textarea').input_value();assert checks['reopenedTrainingNote']==expected_training_note
 page.get_by_role('button',name='關閉',exact=True).click()
 page.goto('http://127.0.0.1:21953/#/nutrition?date=2026-12-06',wait_until='networkidle')
 checks['reopenedMeals']=[]
 for i,m in enumerate(author['meals']+[direct]):
  open_meal(m['name']);actual=page.get_by_label('備註',exact=True).input_value();expected=expected_lunch_note if i==0 else expected_direct_note if i==3 else m['notes']
  checks['reopenedMeals'].append({'name':m['name'],'expected':expected,'actual':actual});assert actual==expected
  snap('entry-reopened-meal-'+str(i));page.get_by_role('button',name='關閉',exact=True).click()
 checks['stage']='native-export';checks['native']=native_export('entry-native-source');checks['passed']=True
except Exception as e:
 checks['passed']=False;checks['error']=str(e);checks['traceback']=traceback.format_exc()
 if page:
  try:checks['failureView']=snap('phase2-failure')
  except Exception:pass
finally:
 save_json('phase2-results.json',checks)
 if ctx is not None:ctx.close()
 for proc,log in owned_runtime:
  proc.terminate();proc.wait(timeout=30);log.close()
 pw.stop()
 print(json.dumps({'passed':checks.get('passed'),'stage':checks['stage'],'error':checks.get('error'),'records':len(checks.get('native',{}).get('records',[]))},ensure_ascii=False),flush=True)
