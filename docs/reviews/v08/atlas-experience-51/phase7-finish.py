#!/usr/bin/env python3
from pathlib import Path
worker=Path('/home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-experience-51/atlas-worker-ready.py').read_text()
exec(worker[:worker.index("print(json.dumps({'ready'")],globals())
import difflib
checks={'stage':'heading-before'}
phase3=(DOC/'phase3-transfer.py').read_text()
exec(phase3[phase3.index('def deep_diff('):phase3.index('def field(')],globals())
source2=json.loads((EVIDENCE/'phase2-resume-results.json').read_text())
source3=json.loads((EVIDENCE/'phase3-transfer-results.json').read_text())
direct=json.loads((EVIDENCE/'direct-meal-author.json').read_text())
audit_js=(ROOT/'skills/productive-ui/scripts/audit-interface.mjs').read_text().replace('export ','')
axe_js=(ROOT/'node_modules/axe-core/axe.min.js').read_text()
def refresh_candidate():
 page.evaluate("async()=>{for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister();for(const k of await caches.keys())await caches.delete(k)}")
 page.reload(wait_until='networkidle')
def heading():
 return page.locator('.session-title > :first-child').evaluate("""e=>{const s=getComputedStyle(e);return {tag:e.tagName,text:e.textContent,rect:e.getBoundingClientRect().toJSON(),styles:Object.fromEntries(['fontSize','fontFamily','fontWeight','lineHeight','letterSpacing','marginTop','marginBottom','marginLeft','marginRight'].map(k=>[k,s[k]])),top:e.closest('.compact-session-top').getBoundingClientRect().toJSON()}}""")
def capture_heading(prefix):
 out=[]
 for label,w,h in [('desktop',1440,1000),('phone',390,844),('narrow',320,640),('short',390,480)]:
  page.set_viewport_size({'width':w,'height':h});page.evaluate('scrollTo(0,0)');page.wait_for_timeout(120)
  out.append({'view':label,**heading()});snap(prefix+'-'+label+'-training')
 return out
try:
 checks['matchedRuntime']=atlas_runtime('runtime-matched',21952)
 launch('profile-matched',21952)
 page.goto('http://127.0.0.1:21952/#/training',wait_until='networkidle')
 page.locator('.session-item').filter(has_text=author['training']['name']).click()
 checks['beforeHeading']=capture_heading('pre-h1')
 change_file('apps/web/src/pages/Training.tsx','<h2 ref={heading} id={titleId} title={title}>{title}</h2>','<h1 ref={heading} id={titleId} title={title}>{title}</h1>')
 p=SRC/'apps/web/src/pages/Training.css';s=p.read_text()
 s=s.replace('.compact-session-top h2','.compact-session-top h1').replace('.session-title h2','.session-title h1').replace('.session-title[data-expanded="true"] h2','.session-title[data-expanded="true"] h1')
 s=s.replace('.session-title h1 { flex:1;','.session-title h1 { margin:0; flex:1;')
 p.write_text(s)
 checks['build']=run('build-05',['npm','run','build']);assert checks['build']['exit']==0
 shutil.copytree(SRC/'apps/web/dist',OUT/'runtime-matched/frontend',dirs_exist_ok=True)
 launch('profile-matched',21952);refresh_candidate()
 page.goto('http://127.0.0.1:21952/#/training',wait_until='networkidle')
 page.locator('.session-item').filter(has_text=author['training']['name']).click()
 checks['stage']='heading-after';checks['afterHeading']=capture_heading('final-h1')
 checks['headingVisualDifferences']=deep_diff([{k:v for k,v in x.items() if k!='tag'} for x in checks['beforeHeading']],[{k:v for k,v in x.items() if k!='tag'} for x in checks['afterHeading']])
 assert not checks['headingVisualDifferences'],checks['headingVisualDifferences']
 assert all(x['tag']=='H1' for x in checks['afterHeading'])
 page.set_viewport_size({'width':390,'height':844});page.evaluate('scrollTo(0,0)');page.add_script_tag(content=axe_js)
 checks['trainingRendered']=page.evaluate('()=>{'+audit_js+';return auditInterface()}')
 training_axe=page.evaluate('async()=>await axe.run(document)')
 save_json('audit-final-h1-training-rendered.json',checks['trainingRendered']);save_json('audit-final-h1-training-axe.json',training_axe)
 checks['trainingAxeViolations']=[{'id':x['id'],'nodes':len(x['nodes'])} for x in training_axe['violations']]
 assert not checks['trainingRendered']['findings'] and not training_axe['violations']
 for label,w,h in [('phone',390,844),('desktop',1440,1000)]:
  page.set_viewport_size({'width':w,'height':h});save_json('final-h1-'+label+'-training-text2x-complete.json',page.evaluate(enlarge_js));snap('final-h1-'+label+'-training-text2x');page.evaluate(restore_js)
 checks['stage']='readable-captures'
 page.goto('http://127.0.0.1:21952/#/nutrition?date=2026-12-06',wait_until='networkidle')
 page.set_viewport_size({'width':320,'height':640});save_json('final2-narrow-list-text2x-complete.json',page.evaluate(enlarge_js))
 page.locator('.nutrition-date-navigation').evaluate("e=>e.scrollIntoView({block:'center'})");snap('final2-after-narrow-date-text2x')
 page.get_by_label('日期與選項',exact=True).click()
 save_json('final2-date-options-text2x-initial.json',page.evaluate(observe_js))
 save_json('final2-date-options-text2x-reapplied.json',page.evaluate(enlarge_js))
 page.locator('.nutrition-period-options').evaluate("e=>e.scrollIntoView({block:'center'})");snap('final2-after-date-options-text2x')
 page.get_by_label('日期與選項',exact=True).click();page.evaluate(restore_js)
 page.set_viewport_size({'width':390,'height':480})
 page.locator('.nutrition-diary-row > button').filter(has_text=author['meals'][0]['name']).click()
 page.get_by_role('button',name='修改餐點',exact=True).click()
 note=page.get_by_label('備註',exact=True);expected=author['meals'][0]['notes']+json.loads((AUTHOR_ROOT/'atlas-offline-author-addition-complete.json').read_text())['addition']
 note.click();note.press('Control+A');note.press('Control+C');checks['completeLunchCopy']=page.evaluate('navigator.clipboard.readText()');assert checks['completeLunchCopy']==expected
 note.press('ArrowLeft')
 note.evaluate("e=>{const m=e.closest('.modal');m.scrollTop+=e.getBoundingClientRect().top-40}")
 snap('final2-after-short-meal-note')
 save_json('final2-short-editor-text2x-complete.json',page.evaluate(enlarge_js))
 note.evaluate("e=>{const m=e.closest('.modal');m.scrollTop+=e.getBoundingClientRect().top-40}")
 snap('final2-after-short-editor-text2x')
 checks['finalNote2x']=note.evaluate('(e)=>({value:e.value,client:e.clientHeight,scroll:e.scrollHeight,rect:e.getBoundingClientRect().toJSON()})')
 checks['finalSave2x']=page.get_by_role('button',name='保存餐點',exact=True).bounding_box()
 assert checks['finalNote2x']['value']==expected and checks['finalNote2x']['scroll']<=checks['finalNote2x']['client']+1
 page.evaluate(restore_js);page.get_by_role('button',name='關閉',exact=True).click()
 checks['stage']='direct-meal-final'
 shutil.copytree(SRC/'apps/web/dist',OUT/'runtime-entry/frontend',dirs_exist_ok=True)
 checks['entryRuntime']=atlas_runtime('runtime-entry',21953)
 launch('profile-entry',21953);refresh_candidate()
 page.goto('http://127.0.0.1:21953/#/nutrition?date=2026-12-06',wait_until='networkidle')
 page.set_viewport_size({'width':390,'height':844})
 direct_row=page.locator('.nutrition-diary-row').filter(has_text=direct['name'])
 direct_row.evaluate("e=>e.scrollIntoView({block:'center'})");snap('final-direct-meal-row')
 checks['directRow']=direct_row.inner_text();assert checks['directRow'].count(direct['name'])==1
 direct_row.locator('button').first.click();snap('final-direct-meal-detail')
 expected_direct=direct['notes'].replace(direct['selectedOriginal'],direct['selectedReplacement'])
 assert page.locator('.meal-record-note').text_content()==expected_direct
 page.get_by_role('button',name='修改餐點',exact=True).click()
 checks['directMacros']={key:page.get_by_label(re.compile('^'+label)).input_value() for label,key in [('熱量','calories'),('蛋白質','protein'),('碳水化合物','carbs'),('脂肪','fat')]}
 assert checks['directMacros']=={key:str(direct[key]) for key in ['calories','protein','carbs','fat']}
 page.get_by_role('button',name='依食材計算',exact=True).click()
 page.get_by_role('button',name='本餐營養',exact=True).click()
 checks['directMacrosAfterModeReturn']={key:page.get_by_label(re.compile('^'+label)).input_value() for label,key in [('熱量','calories'),('蛋白質','protein'),('碳水化合物','carbs'),('脂肪','fat')]}
 assert checks['directMacrosAfterModeReturn']==checks['directMacros']
 assert page.get_by_label('備註',exact=True).input_value()==expected_direct
 snap('final-direct-meal-editor');page.get_by_role('button',name='關閉',exact=True).click()
 page.wait_for_function('navigator.serviceWorker.controller!==null');ctx.set_offline(True);page.reload(wait_until='domcontentloaded');page.get_by_role('button',name='新增餐點',exact=True).wait_for()
 checks['finalOfflineMealCount']=page.locator('.nutrition-diary-row').count();assert checks['finalOfflineMealCount']==4;snap('final-offline-four-meals')
 ctx.set_offline(False)
 launch('profile-entry',21953)
 checks['finalNative']=native_export(21953,'final-native-source')
 finaldiff=deep_diff({r['id']:r for r in source2['native']['records']},{r['id']:r for r in checks['finalNative']['records']})
 save_json('final-native-all-record-field-differences.json',finaldiff)
 checks['finalNativeDifferences']=finaldiff;assert not finaldiff,finaldiff
 checks['stage']='source-handoff'
 paths=[
  'apps/web/src/lib/exercises.ts','apps/web/src/pages/Training.tsx','apps/web/src/pages/Training.css',
  'apps/web/src/components/SetLogger.css','apps/web/src/lib/meal-totals.ts','apps/web/src/pages/Nutrition.tsx',
  'apps/web/src/lib/context.ts','apps/web/src/components/NutritionFields.tsx','apps/web/src/pages/Nutrition.css',
  'tests/meal-totals.test.ts','tests/exercise-query.test.ts'
 ]
 manifest=[];patch=[]
 for rel in paths:
  before=OUT/'source-before'/rel;after=SRC/rel;actual=Path('/home/nvidia/ping/training-atlas')/rel
  b=before.read_bytes() if before.exists() else None;a=after.read_bytes()
  assert b!=a,rel
  target=DOC/'source-after'/rel;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(a)
  if b is not None:
   target=DOC/'source-before'/rel;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(b)
  manifest.append({'path':rel,'change':'added' if b is None else 'modified','beforeBytes':len(b) if b is not None else None,'afterBytes':len(a),'actualMatchesBefore':actual.exists() and actual.read_bytes()==b if b is not None else not actual.exists()})
  patch.extend(difflib.unified_diff((b or b'').decode().splitlines(keepends=True),a.decode().splitlines(keepends=True),fromfile='a/'+rel if b is not None else '/dev/null',tofile='b/'+rel))
 (DOC/'candidate.patch').write_text(''.join(patch))
 (DOC/'source-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
 checks['sourceManifest']=manifest;assert all(x['actualMatchesBefore'] for x in manifest),manifest
 save_json('author-to-native-all-123-fields.json',source3['authorFields'])
 phase6=json.loads((EVIDENCE/'phase6-final-capture-results.json').read_text())
 incomplete={}
 for name in ['audit-final-phone-meal-detail','audit-final-short-meal-editor']:
  value=json.loads((EVIDENCE/(name+'-axe.json')).read_text())
  incomplete[name]=[{'id':x['id'],'nodes':x['nodes']} for x in value['incomplete']]
 save_json('contrast-incomplete-complete.json',incomplete)
 text_reports=[]
 for p in sorted(EVIDENCE.glob('*text2x*.json')):
  value=json.loads(p.read_text())
  if 'complete' in value:text_reports.append({'file':p.name,**{k:value.get(k) for k in ['complete','elementCount','connectedCount','addedCount','disconnectedCount','fontMismatchCount','numericLineHeightMismatchCount','appearanceMismatchCount','originalSettled','settled']}})
 save_json('text-enlargement-report-index.json',text_reports)
 checks['summary']={'originalScore':88,'rescored':False,'entryReplayPassed':source2['passed'],'transferPassed':source3['passed'],'authorFields':len(source3['authorFields']),'authorFieldsEqual':all(x['equal'] for x in source3['authorFields']),'nativeRecords':len(checks['finalNative']['records']),'nativeIdsExact':source3['idsExact'],'nativeDataExact':source3['dataExact'],'nativeRecordDifferences':source3['recordDifferences'],'matchedOriginalRecords':len(source3['matchedOriginal']['originalRecords']),'matchedOriginalDataExact':source3['matchedOriginal']['dataExact'],'fourSizeLayout':phase6['layout'],'narrow2xWidth':phase6['narrow2x']['scroll'],'title2xCollapsed':phase6['title2xCollapsed'],'title2xExpanded':phase6['title2xExpanded'],'shortNoteClient':phase6['noteEditor']['client'],'shortNoteScroll':phase6['noteEditor']['scroll'],'sourceFiles':len(manifest)}
 save_json('validation-summary.json',checks['summary'])
 checks['passed']=True
except Exception as e:
 checks['passed']=False;checks['error']=str(e);checks['traceback']=traceback.format_exc()
 if page:
  try:checks['failureView']=snap('phase7-finish-failure')
  except Exception:pass
finally:
 save_json('phase7-finish-results.json',checks)
 if ctx is not None:ctx.close()
 for proc,log in owned_runtime:
  proc.terminate();proc.wait(timeout=30);log.close()
 pw.stop()
 print(json.dumps({'passed':checks.get('passed'),'stage':checks['stage'],'error':checks.get('error'),'headingVisualDifferences':checks.get('headingVisualDifferences'),'trainingAxe':checks.get('trainingAxeViolations'),'files':len(checks.get('sourceManifest',[]))},ensure_ascii=False),flush=True)
