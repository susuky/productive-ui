#!/usr/bin/env python3
from pathlib import Path
worker=Path('/home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-experience-51/atlas-worker.py').read_text()
exec(worker[:worker.index("print(json.dumps({'ready'")],globals())
checks={}
try:
 checks['build']=run('build-03',['npm','run','build'])
 checks['typecheck']=run('typecheck-03',['npm','run','typecheck'])
 checks['focusedTests']=run('focused-tests',['node','--experimental-transform-types','--test','tests/meal-totals.test.ts','tests/exercise-query.test.ts'])
 if any(checks[key]['exit'] for key in checks):
  raise RuntimeError('Candidate build, typecheck, or focused test failed.')
 checks['beforeRuntime']=atlas_runtime('runtime-before',21951)
 checks['candidateRuntime']=atlas_runtime('runtime-matched',21952,SRC/'dist')
 time.sleep(1)
 launch('profile-matched',21952)
 login('runtime-matched','atlas51-matched@example.test')
 snap('after-empty-home')
 page.get_by_role('link',name='資料與設定',exact=True).click()
 page.get_by_text('從完整備份還原',exact=True).click()
 page.get_by_label('選擇完整備份',exact=True).set_input_files(str(original_native))
 page.get_by_role('button',name='確認還原或接續',exact=True).click()
 page.get_by_text('紀錄與媒體附件已完整還原。',exact=True).wait_for(timeout=20000)
 snap('after-native-import-complete')
 page.goto('http://127.0.0.1:21952/#/nutrition?date=2026-12-06',wait_until='networkidle')
 page.get_by_role('heading',name='營養與飲食',exact=True).wait_for()
 page.wait_for_timeout(200)
 checks['layout']=[]
 for label,w,h in [('desktop',1440,1000),('phone',390,844),('narrow',320,640),('short',390,480)]:
  page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(120);snap('after-'+label+'-nutrition')
  checks['layout'].append({'view':label,'overflow':page.evaluate('document.documentElement.scrollWidth>innerWidth'),'firstMeal':page.locator('.nutrition-diary-row').first.bounding_box(),'date':page.locator('.nutrition-date-navigation').bounding_box()})
 page.locator('.nutrition-diary-row > button').filter(has_text=author['meals'][0]['name']).click()
 page.wait_for_timeout(160)
 for label,w,h in [('desktop',1440,1000),('phone',390,844),('narrow',320,640),('short',390,480)]:
  page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(120);snap('after-'+label+'-meal-detail')
 checks['renderedNote']=page.locator('.meal-record-note').text_content()
 checks['whiteSpace']=page.locator('.meal-record-note').evaluate('(e)=>getComputedStyle(e).whiteSpace')
 page.get_by_role('button',name='修改餐點',exact=True).click()
 page.get_by_label('備註',exact=True).scroll_into_view_if_needed()
 snap('after-short-meal-note')
 checks['noteEditor']=page.get_by_label('備註',exact=True).evaluate('(e)=>({value:e.value,client:e.clientHeight,scroll:e.scrollHeight,rect:e.getBoundingClientRect().toJSON()})')
 save_json('after-short-editor-text2x-complete.json',page.evaluate(enlarge_js));snap('after-short-editor-text2x')
 checks['save2x']=page.get_by_role('button',name='保存餐點',exact=True).bounding_box()
 page.evaluate(restore_js)
 page.get_by_role('button',name='關閉',exact=True).click()
 page.set_viewport_size({'width':320,'height':640})
 save_json('after-narrow-list-text2x-complete.json',page.evaluate(enlarge_js));snap('after-narrow-list-text2x')
 checks['list2xOverflow']=page.evaluate('document.documentElement.scrollWidth>innerWidth')
 page.locator('.nutrition-diary-row > button').filter(has_text=author['meals'][0]['name']).click()
 save_json('after-new-modal-text2x-initial.json',page.evaluate(observe_js))
 save_json('after-new-modal-text2x-reapplied.json',page.evaluate(enlarge_js));snap('after-narrow-detail-text2x')
 checks['title2x']=page.locator('.modal > header').bounding_box()
 page.get_by_role('button',name='展開完整餐點名稱',exact=True).click();snap('after-narrow-detail-title-expanded-text2x')
 page.get_by_role('button',name='收合餐點名稱',exact=True).click()
 page.evaluate(restore_js);page.get_by_role('button',name='關閉',exact=True).click()
 page.goto('http://127.0.0.1:21952/#/training',wait_until='networkidle')
 page.locator('.session-item').filter(has_text=author['training']['name']).click();page.wait_for_timeout(200)
 for label,w,h in [('desktop',1440,1000),('phone',390,844),('narrow',320,640),('short',390,480)]:
  page.set_viewport_size({'width':w,'height':h});page.evaluate('window.scrollTo(0,0)');page.wait_for_timeout(120);snap('after-'+label+'-training')
 page.set_viewport_size({'width':390,'height':844});save_json('after-phone-training-text2x-complete.json',page.evaluate(enlarge_js));snap('after-phone-training-text2x');page.evaluate(restore_js)
 page.set_viewport_size({'width':1440,'height':1000});save_json('after-desktop-training-text2x-complete.json',page.evaluate(enlarge_js));snap('after-desktop-training-text2x')
 page.get_by_role('button',name='當日筆記與訓練設定',exact=True).click()
 save_json('after-new-training-note-text2x-initial.json',page.evaluate(observe_js))
 save_json('after-new-training-note-text2x-reapplied.json',page.evaluate(enlarge_js));snap('after-training-note-text2x')
 checks['trainingNote']=page.locator('textarea').input_value()
 page.evaluate(restore_js)
 checks['passed']=True
except Exception as e:
 checks['passed']=False;checks['error']=str(e);checks['traceback']=traceback.format_exc()
 if page:
  try:checks['failureView']=snap('phase1-failure')
  except Exception:pass
finally:
 save_json('phase1-results.json',checks)
 if ctx is not None:ctx.close()
 for proc,log in owned_runtime:
  proc.terminate();proc.wait(timeout=30);log.close()
 pw.stop()
 print(json.dumps({'passed':checks.get('passed'),'error':checks.get('error'),'build':checks.get('build'),'typecheck':checks.get('typecheck'),'tests':checks.get('focusedTests')},ensure_ascii=False),flush=True)
