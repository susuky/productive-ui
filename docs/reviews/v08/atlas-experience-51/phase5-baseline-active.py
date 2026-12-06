#!/usr/bin/env python3
from pathlib import Path
worker=Path('/home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-experience-51/atlas-worker-ready.py').read_text()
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
 page.goto('http://127.0.0.1:21951/#/settings/data',wait_until='networkidle')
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
 checks['runtime']=atlas_runtime('runtime-baseline-entry',21951,ROOT/'.artifacts/atlas-refinement-44/dist-integrated-actual')
 time.sleep(1);launch('profile-baseline-entry',21951);login('runtime-baseline-entry','atlas51-baseline-entry@example.test')
 snap('baseline-entry-empty-home');checks['stage']='training'
 checks['requiredGate']=run('productive-ui-required-check',['python3','scripts/check.py'],ROOT)
 page.get_by_role('button',name='開始訓練',exact=True).click()
 page.get_by_label('訓練名稱（選填）',exact=True).fill(author['training']['name'])
 page.get_by_label('訓練總時間（分鐘，可留空）',exact=True).fill(str(author['training']['durationMinutes']))
 page.locator('input[type=date]').fill(author['training']['date'])
 page.get_by_role('button',name='建立',exact=True).click()
 page.get_by_role('button',name='當日筆記與訓練設定',exact=True).click()
 note=page.locator('textarea').filter(visible=True).first
 note.click();page.evaluate('(text)=>navigator.clipboard.writeText(text)',author['training']['notes']);note.press('Control+V')
 assert note.input_value()==author['training']['notes']
 checks['trainingEdit']=replace_and_copy(note,author['training']['notes'],author['training']['selectedOriginal'],author['training']['selectedReplacement'],'baseline-entry-training-note')
 page.get_by_role('button',name='新增時間',exact=True).click();page.locator('input[type=time]').fill(author['training']['startTime'])
 page.get_by_role('button',name='儲存',exact=True).click()
 for exidx,zh in enumerate(['槓鈴深蹲','槓鈴臥推','單手啞鈴划船']):
  ex=author['training']['exercises'][exidx]
  page.get_by_role('button',name='新增動作',exact=True).click()
  page.get_by_role('searchbox',name='搜尋動作、別名或器材',exact=True).fill(ex['name'])
  if exidx==2:
   checks['originalOneArmResults']=page.get_by_role('dialog').get_by_text(zh,exact=True).count();snap('before-one-arm-search-no-result')
   assert checks['originalOneArmResults']==0
   page.get_by_role('searchbox',name='搜尋動作、別名或器材',exact=True).fill('Dumbbell Row')
  page.get_by_role('dialog').get_by_text(zh,exact=True).first.wait_for()
  snap('baseline-entry-search-'+str(exidx))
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
     page.set_viewport_size({'width':w,'height':h});page.evaluate('window.scrollTo(0,0)');page.wait_for_timeout(120);snap('before-active-'+label)
    page.set_viewport_size({'width':1440,'height':1000})
   block.get_by_role('button',name=f'記錄第 {i} 組',exact=True).click()
  edit=block.get_by_role('button',name='編輯第 3 組',exact=True)
  if not edit.is_visible():block.locator('.set-completed-toggle').click()
  edit.click();block.get_by_label('第 3 組筆記',exact=True).fill(ex['notes']);edit.click()
 snap('before-nine-sets-complete-primary')
 checks['completionAction']=page.locator('.training-save-bar').inner_text()
 page.locator('.training-save-bar').get_by_role('button',name='儲存進度',exact=True).click()
 page.get_by_role('heading',name='訓練紀錄',exact=True).wait_for()

 checks['passed']=checks['requiredGate']['exit']==0
except Exception as e:
 checks['passed']=False;checks['error']=str(e);checks['traceback']=traceback.format_exc()
 if page:
  try:checks['failureView']=snap('phase5-baseline-failure')
  except Exception:pass
finally:
 save_json('phase5-baseline-active-results.json',checks)
 if ctx is not None:ctx.close()
 for proc,log in owned_runtime:
  proc.terminate();proc.wait(timeout=30);log.close()
 pw.stop()
 print(json.dumps({'passed':checks.get('passed'),'stage':checks['stage'],'error':checks.get('error'),'primary':checks.get('completionAction'),'requiredGate':checks.get('requiredGate')},ensure_ascii=False),flush=True)
