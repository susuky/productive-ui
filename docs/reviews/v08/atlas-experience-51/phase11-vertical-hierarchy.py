#!/usr/bin/env python3
"""Phase11: reduce mobile chrome while keeping all 25 native records unchanged."""
from pathlib import Path
worker=Path('/home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-experience-51/atlas-worker-ready.py').read_text()
exec(worker[:worker.index("print(json.dumps({'ready'")],globals())
import difflib,sqlite3
previous=(DOC/'phase10-v2-intrinsic.py').read_text()
exec(previous[previous.index('def business_rows('):previous.index('def metrics_ok(')],globals())
comparison=(DOC/'phase3-transfer.py').read_text()
exec(comparison[comparison.index('def deep_diff('):comparison.index('def native_export(')],globals())
checks={'stage':'v2-before','before':{},'after':{},'audits':[]}
page_errors=[]
changed=['apps/web/src/pages/Nutrition.tsx','apps/web/src/pages/Nutrition.css','apps/web/src/pages/Training.css','apps/web/src/components/SetLogger.tsx','apps/web/src/components/WorkoutRecovery.tsx']
phase9=json.loads((EVIDENCE/'phase9-final-results.json').read_text())
reference=phase9['fixtureNative']['records']
session=next(row for row in reference if row['kind']=='sessions')
nutrition_url='http://127.0.0.1:21954/#/nutrition?date=2026-12-06'
training_url='http://127.0.0.1:21954/#/training?session='+session['id']
body_helper=(ROOT/'skills/productive-ui/scripts/text-enlargement.mjs').read_text().replace('export ','')
body_helper=body_helper.replace('.filter(el => el instanceof HTMLElement)', '.filter(el => el instanceof HTMLElement && (el === document.body || document.body.contains(el)))')
body_helper=body_helper.replace('.filter(el => el instanceof HTMLElement && !known.has(el))', '.filter(el => el instanceof HTMLElement && (el === document.body || document.body.contains(el)) && !known.has(el))')
body_enlarge_js='async()=>{'+body_helper+';return await enlargeText(2)}'
audit_js=(ROOT/'skills/productive-ui/scripts/audit-interface.mjs').read_text().replace('export ','')
axe_js=(ROOT/'node_modules/axe-core/axe.min.js').read_text()
geometry_js="""()=>{
 const rect=e=>e?.getBoundingClientRect().toJSON(), visible=e=>!!e?.getClientRects().length;
 const nav=document.querySelector('.mobile-nav'), topbar=document.querySelector('.topbar');
 const bottom=visible(nav)?Math.min(innerHeight,nav.getBoundingClientRect().top):innerHeight, top=visible(topbar)?topbar.getBoundingClientRect().bottom:0;
 const box=e=>{if(!e)return null;const r=rect(e),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2,hit=document.elementFromPoint(x,y);return {tag:e.tagName,text:e.innerText??e.textContent,value:e.value,rect:r,font:getComputedStyle(e).fontSize,lineHeight:getComputedStyle(e).lineHeight,disabled:!!e.disabled,fullyVisible:visible(e)&&r.top>=top-.5&&r.bottom<=bottom+.5&&r.left>=-.5&&r.right<=innerWidth+.5,hit:!!hit&&(hit===e||e.contains(hit))}};
 const firstMeal=document.querySelector('.nutrition-diary-row'), add=document.querySelector('.nutrition-add-meal')||[...document.querySelectorAll('.nutrition-actions .primary')].find(e=>e.innerText.includes('新增餐點'));
 const firstSet=[...document.querySelectorAll('.routine-set-table tbody')].find(e=>visible(e)&&e.querySelector('.metric-cell input'));
 return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollY,top,bottom,firstMeal:box(firstMeal),add:box(add),tabs:[...document.querySelectorAll('.nutrition-tabs .btn')].map(box),stats:[...document.querySelectorAll('.nutrition-stat')].map(box),title:box(document.querySelector('.session-title h1')),dateStatus:box(document.querySelector('.session-date-status')),commandbar:box(document.querySelector('.workout-command-bar')),firstExerciseHeader:box(document.querySelector('.routine-block > header')),firstSet:box(firstSet),firstSetFields:firstSet?[...firstSet.querySelectorAll('.metric-cell input,.set-effort-cell select')].filter(visible).map(box):[],headings:[...document.querySelectorAll('h1,h2')].map(e=>({tag:e.tagName,text:e.textContent,rect:rect(e)}))};
}"""
def settled():
 page.wait_for_timeout(180)
 page.evaluate('async()=>{await document.fonts.ready;await Promise.allSettled(document.getAnimations().filter(a=>a.effect?.getComputedTiming().iterations!==Infinity).map(a=>a.finished))}')
def enlarge(name):
 root_before=page.evaluate("({font:getComputedStyle(document.documentElement).fontSize,lineHeight:getComputedStyle(document.documentElement).lineHeight})")
 first=page.evaluate(body_enlarge_js);save_json(name+'-initial.json',first)
 final=first
 if not final['complete']:
  final=page.evaluate(body_enlarge_js);save_json(name+'-reapplied.json',final)
 root_after=page.evaluate("({font:getComputedStyle(document.documentElement).fontSize,lineHeight:getComputedStyle(document.documentElement).lineHeight})")
 assert final['complete'] and not final['includesHTML'], {k:v for k,v in final.items() if k not in ['measurements','added']}
 assert root_before==root_after
 return {'htmlBefore':root_before,'htmlAfter':root_after,'report':{k:v for k,v in final.items() if k not in ['measurements','added']}}
def capture_nutrition(which):
 page.goto(nutrition_url,wait_until='networkidle');page.locator('.nutrition-diary-row').first.wait_for()
 result=[]
 for label,w,h in [('desktop',1440,1000),('phone',390,844),('narrow',320,780),('short',390,480)]:
  page.evaluate(restore_js);page.set_viewport_size({'width':w,'height':h});page.evaluate('scrollTo(0,0)');settled()
  state=page.evaluate(geometry_js);snap('phase11-'+which+'-nutrition-'+label);result.append({'view':label,'normal':state})
  if label in ['phone','narrow']:
   result[-1]['enlargement']=enlarge('phase11-'+which+'-nutrition-'+label+'-body-text2x')
   page.evaluate('scrollTo(0,0)');settled();result[-1]['text2x']=page.evaluate(geometry_js)
   snap('phase11-'+which+'-nutrition-'+label+'-body-text2x')
 page.evaluate(restore_js)
 return result
def capture_training(which):
 page.goto(training_url,wait_until='networkidle')
 page.locator('.routine-block .metric-cell input').first.wait_for()
 page.wait_for_function("!!document.querySelector('.workout-recovery > summary')")
 result=[]
 for label,w,h in [('desktop',1440,1000),('short',390,480),('narrow',320,780)]:
  page.evaluate(restore_js);page.set_viewport_size({'width':w,'height':h});page.evaluate('scrollTo(0,0)');settled()
  result.append({'view':label,'normal':page.evaluate(geometry_js)})
  snap('phase11-'+which+'-training-'+label)
  if label=='narrow':
   result[-1]['enlargement']=enlarge('phase11-'+which+'-training-narrow-body-text2x')
   page.evaluate('scrollTo(0,0)');settled();result[-1]['text2x']=page.evaluate(geometry_js)
   snap('phase11-'+which+'-training-narrow-body-text2x')
 page.evaluate(restore_js)
 return result
def audit(name):
 page.add_script_tag(content=axe_js)
 custom=page.evaluate('()=>{'+audit_js+';return auditInterface()}')
 axe=page.evaluate("async()=>await axe.run(document,{resultTypes:['violations','incomplete']})")
 save_json(name+'-rendered.json',custom);save_json(name+'-axe.json',axe)
 entry={'name':name,'findings':custom['findings'],'violations':[x['id'] for x in axe['violations']],'incomplete':[x['id'] for x in axe['incomplete']]}
 checks['audits'].append(entry)
 return entry
def close_dialog():
 page.locator('dialog[open]').last.get_by_role('button',name='關閉',exact=True).click()
 page.locator('dialog[open]').wait_for(state='hidden')
def apply_changes():
 # Retain the existing Heading and action handlers; mobile layout shares their row with tabs.
 rel='apps/web/src/pages/Nutrition.tsx';s=(SRC/rel).read_text()
 old='return <div className="nutrition-page"><Heading'
 assert s.count(old)==1;s=s.replace(old,'return <div className="nutrition-page"><div className="nutrition-page-tools"><Heading')
 old='<Button kind="primary" onClick={() => openMeal()}><Icon name="plus" size={18}/>{t(\'新增餐點\')}</Button>'
 new='<Button kind="primary nutrition-add-meal" aria-label={t(\'新增餐點\')} title={t(\'新增餐點\')} onClick={() => openMeal()}><Icon name="plus" size={18}/><span>{t(\'新增餐點\')}</span></Button>'
 assert s.count(old)==1;s=s.replace(old,new)
 old='<nav className="nutrition-tabs" aria-label={t(\'營養頁面\')}>{[[\'daily\', \'飲食紀錄\'], [\'foods\', \'食品\'], [\'recipes\', \'食譜與分餐\'], [\'targets\', \'目標\']].map(([key, label]) => <Button key={key} kind={tab === key ? \'selected\' : \'\'} aria-pressed={tab === key} onClick={() => { navigate({ tab: key }); setLimit(50); }}>{t(label)}</Button>)}</nav>'
 new='<nav className="nutrition-tabs" aria-label={t(\'營養頁面\')}>{[[\'daily\', \'飲食紀錄\', \'紀錄\'], [\'foods\', \'食品\', \'食品\'], [\'recipes\', \'食譜與分餐\', \'食譜\'], [\'targets\', \'目標\', \'目標\']].map(([key, label, short]) => <Button key={key} kind={tab === key ? \'selected\' : \'\'} aria-label={t(label)} aria-pressed={tab === key} onClick={() => { navigate({ tab: key }); setLimit(50); }}><span className="nutrition-tab-full">{t(label)}</span><span className="nutrition-tab-short" aria-hidden="true">{t(short)}</span></Button>)}</nav></div>'
 assert s.count(old)==1;s=s.replace(old,new)
 a=s.index('<div className="nutrition-section-title"><h2>{t(\'餐點\')}</h2>')
 b=s.index('</div>\n            {meals.slice',a)
 expression=s[a+len('<div className="nutrition-section-title"><h2>{t(\'餐點\')}</h2>'):b]
 assert expression.startswith('{records(') and expression.endswith('</Button>}')
 s=s[:a]+'<div className="nutrition-section-title"><h2>{t(\'餐點\')}</h2>'+s[b:]
 anchor='<NutritionEnergy ctx={ctx} day={date}/></div>'
 assert s.count(anchor)==1;s=s.replace(anchor,'<NutritionEnergy ctx={ctx} day={date}/>'+expression+'</div>')
 (SRC/rel).write_text(s)
 rel='apps/web/src/pages/Nutrition.css';s=(SRC/rel).read_text().replace('.nutrition-page > .page-heading','.nutrition-page-tools > .page-heading')
 s+="""
/* The page's tabs and direct action share one mobile toolbar. */
.nutrition-page-tools { display:contents; }
.nutrition-tab-short { display:none; }
@media (max-width:760px) {
 .nutrition-page { gap:12px; }
 .nutrition-page-tools { display:flex; flex-wrap:wrap; align-items:center; gap:4px; border-block-end:1px solid var(--line); }
 .nutrition-page-tools > .page-heading { display:contents; }
 .nutrition-page-tools > .page-heading > div:first-child,
 .nutrition-page > .nutrition-section-title > h2 { position:absolute; inline-size:1px; block-size:1px; padding:0; margin:-1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; border:0; }
 .nutrition-page-tools .nutrition-tabs { order:0; display:flex; flex:1 1 auto; flex-wrap:nowrap; gap:0; border:0; min-inline-size:0; }
 .nutrition-page-tools .nutrition-tabs > .btn { flex:1 0 auto; min-inline-size:44px; padding-inline:4px; }
 .nutrition-page-tools > .page-heading > .nutrition-actions { order:1; width:auto; margin:0; gap:4px; flex:none; }
 .nutrition-page-tools .nutrition-tab-full { display:none; }
 .nutrition-page-tools .nutrition-tab-short { display:inline; }
 .nutrition-page-tools .nutrition-actions > .nutrition-add-meal { min-block-size:44px; }
 .nutrition-page > .nutrition-section-title { display:contents; }
 .nutrition-page .nutrition-stat-grid { padding-block:8px; }
}
@container nutrition (inline-size < 21rem) {
 .nutrition-page-tools .nutrition-add-meal { inline-size:44px; min-inline-size:44px; padding:8px; }
 .nutrition-page-tools .nutrition-add-meal > span { display:none; }
}
"""
 (SRC/rel).write_text(s)
 rel='apps/web/src/components/WorkoutRecovery.tsx';s=(SRC/rel).read_text()
 old='<summary><strong>{workoutAdviceTitle(advice)}</strong>{selected&&<span className="workout-recovery-current"> · {recoveryChoiceLabel(selected)}</span>}</summary>'
 new='<summary aria-label={c(\'恢復\',\'Recovery\',\'回復\')+\': \'+workoutAdviceTitle(advice)+(selected?\' · \'+recoveryChoiceLabel(selected):\'\')}><strong className="workout-recovery-title">{workoutAdviceTitle(advice)}</strong><strong className="workout-recovery-short" aria-hidden="true">{c(\'恢復\',\'Recovery\',\'回復\')}</strong>{selected&&<span className="workout-recovery-current"> · {recoveryChoiceLabel(selected)}</span>}</summary>'
 assert s.count(old)==1;(SRC/rel).write_text(s.replace(old,new))
 rel='apps/web/src/components/SetLogger.tsx';s=(SRC/rel).read_text()
 old='className="set-completed-toggle" aria-expanded={showRecorded}'
 new='className="set-completed-toggle" aria-label={recordedCount+\' / \'+rows.length+\' \'+t(\'組\')+\' \'+c(\'已記錄\',\'recorded\',\'記録済み\')} aria-expanded={showRecorded}'
 assert s.count(old)==1;s=s.replace(old,new)
 old='{recordedCount} / {rows.length} {c(\'已記錄\',\'recorded\',\'記録済み\')} <Icon name="arrow" size={12}/>'
 new='<span>{recordedCount} / {rows.length}</span><span className="set-completed-label">{c(\'已記錄\',\'recorded\',\'記録済み\')}</span><span className="set-completed-unit" aria-hidden="true">{t(\'組\')}</span><Icon name="arrow" size={12}/>'
 assert s.count(old)==1;(SRC/rel).write_text(s.replace(old,new))
 rel='apps/web/src/pages/Training.css';s=(SRC/rel).read_text().replace('.routine-block.is-recorded-block .set-block-title h3 {','.routine-block.is-recorded-block .set-block-title h2 {')
 s+="""
/* Keep the first set close to its title; the full context opens in place. */
.workout-recovery-short, .set-completed-unit { display:none; }
@media (max-width:600px) {
 .workout-editor .compact-session-top h1 { --session-title-lines:1; }
 .workout-command-bar { flex-wrap:nowrap; }
 .workout-command-bar:has(> .workout-recovery[open]), .workout-command-bar:has(> .rest-timer) { flex-wrap:wrap; }
 .workout-command-bar > .workout-recovery { flex:1 1 auto; }
 .workout-command-bar > .workout-recovery > summary { white-space:nowrap; }
 .workout-command-bar .workout-recovery-title, .workout-command-bar .workout-recovery-current { display:none; }
 .workout-command-bar .workout-recovery-short { display:inline; }
 .workout-editor .routine-block:not(.is-recorded-block) > header { display:grid; grid-template-columns:44px minmax(0,1fr) 36px 36px; align-items:center; gap:4px; }
 .workout-editor .routine-block:not(.is-recorded-block) .set-block-heading,
 .workout-editor .routine-block:not(.is-recorded-block) .set-block-title { display:contents; }
 .workout-editor .routine-block:not(.is-recorded-block) .exercise-thumbnail { grid-column:1; grid-row:1; }
 .workout-editor .routine-block:not(.is-recorded-block) .set-block-title > h2 { grid-column:2; grid-row:1; min-inline-size:0; }
 .workout-editor .routine-block:not(.is-recorded-block) > header > .training-reorder-handle { grid-column:3; grid-row:1; }
 .workout-editor .routine-block:not(.is-recorded-block) > header > .workout-exercise-actions { grid-column:4; grid-row:1; }
 .workout-editor .routine-block:not(.is-recorded-block) .block-context { display:flex; flex-wrap:wrap; align-items:center; gap:0 8px; grid-column:1 / -1; grid-row:2; margin:0; }
 .workout-editor .set-completed-toggle { min-block-size:44px; white-space:nowrap; }
 .workout-editor .set-completed-label { display:none; }
 .workout-editor .set-completed-unit { display:inline; }
}
"""
 (SRC/rel).write_text(s)
def functional_checks():
 out={}
 page.set_viewport_size({'width':390,'height':480});page.goto(nutrition_url,wait_until='networkidle')
 page.get_by_role('button',name='新增餐點',exact=True).click()
 modal=page.locator('dialog[open]').last
 out['addDialog']=modal.inner_text()
 assert '熱量' in out['addDialog'] and '蛋白質' in out['addDialog']
 close_dialog()
 page.get_by_role('button',name='拍照記錄',exact=True).click()
 modal=page.locator('dialog[open]').last;out['cameraDialog']=modal.inner_text();assert '拍照記錄餐點' in out['cameraDialog'];close_dialog()
 out['tabs']=[]
 for name in ['食品','食譜與分餐','目標','飲食紀錄']:
  page.locator('.nutrition-tabs').get_by_role('button',name=name,exact=True).click();settled()
  out['tabs'].append({'name':name,'pressed':page.locator('.nutrition-tabs').get_by_role('button',name=name,exact=True).get_attribute('aria-pressed'),'url':page.url})
 assert all(x['pressed']=='true' for x in out['tabs'])
 page.get_by_label('日期與選項',exact=True).click()
 out['dateOptions']=page.locator('.nutrition-period-options').inner_text()
 assert page.get_by_label('開始日期',exact=True).is_visible()
 page.get_by_label('日期與選項',exact=True).click()
 page.goto(training_url,wait_until='networkidle');page.locator('.routine-block .metric-cell input').first.wait_for()
 page.set_viewport_size({'width':320,'height':780});page.evaluate('scrollTo(0,0)');settled()
 out['trainingEnlargement']=enlarge('phase11-training-interactions-body-text2x')
 page.evaluate('scrollTo(0,0)');settled()
 out['collapsedTitle']=page.locator('.session-title h1').inner_text()
 out['collapsedTitleBox']=page.locator('.session-title h1').bounding_box()
 page.get_by_role('button',name='展開完整訓練名稱',exact=True).click();settled()
 out['expandedTitle']=page.locator('.session-title h1').inner_text()
 out['expandedTitleBox']=page.locator('.session-title h1').bounding_box()
 assert out['expandedTitle']==out['collapsedTitle'] and out['expandedTitleBox']['height']>out['collapsedTitleBox']['height']
 snap('phase11-after-training-title-expanded-body-text2x')
 page.get_by_role('button',name='收合訓練名稱',exact=True).click();page.evaluate(restore_js);settled()
 page.locator('.workout-recovery > summary').click()
 out['recoverySummaryAccessibleName']=page.locator('.workout-recovery > summary').get_attribute('aria-label')
 out['recoveryExpanded']=page.locator('.workout-recovery').inner_text()
 assert page.locator('.workout-recovery').get_attribute('open') is not None
 assert len(out['recoveryExpanded'])>len('恢復')
 page.locator('.workout-recovery > summary').click()
 page.get_by_role('button',name='當日筆記與訓練設定',exact=True).click()
 modal=page.locator('dialog[open]').last;note=modal.locator('textarea').first
 out['dailyNote']=note.input_value()
 assert out['dailyNote']==session['data'].get('note','')
 close_dialog()
 return out
try:
 assert json.loads((EVIDENCE/'phase10-v2-results.json').read_text())['passed']
 for rel in changed:
  target=DOC/'phase11/source-before'/rel;target.parent.mkdir(parents=True,exist_ok=True);assert not target.exists();target.write_bytes((SRC/rel).read_bytes())
 before_rows=business_rows();save_json('phase11-native-database-before-complete.json',before_rows)
 checks['nativeBeforeDifferences']=deep_diff({r['id']:r for r in reference},{r['id']:r for r in actual_native(before_rows,reference)})
 assert not checks['nativeBeforeDifferences']
 checks['runtime']=atlas_runtime('runtime-transfer',21954)
 launch('profile-transfer',21954);page.on('pageerror',lambda error:page_errors.append(str(error)))
 checks['before']['nutrition']=capture_nutrition('before')
 checks['before']['training']=capture_training('before')
 checks['stage']='candidate-change'
 apply_changes()
 checks['typecheck']=run('typecheck-07',['npm','run','typecheck']);assert checks['typecheck']['exit']==0
 checks['build']=run('build-10',['npm','run','build']);assert checks['build']['exit']==0
 shutil.copytree(SRC/'apps/web/dist',OUT/'runtime-transfer/frontend',dirs_exist_ok=True)
 launch('profile-transfer',21954);page.on('pageerror',lambda error:page_errors.append(str(error)))
 page.evaluate("async()=>{for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister();for(const k of await caches.keys())await caches.delete(k)}")
 page.reload(wait_until='networkidle')
 checks['stage']='matched-after'
 checks['after']['nutrition']=capture_nutrition('after')
 checks['after']['training']=capture_training('after')
 short=next(x for x in checks['after']['nutrition'] if x['view']=='short')['normal']
 narrow=next(x for x in checks['after']['training'] if x['view']=='narrow')['text2x']
 checks['geometryIssues']=[]
 if not (short['firstMeal']['fullyVisible'] and short['add']['fullyVisible'] and short['add']['hit']):checks['geometryIssues'].append('short-nutrition-first-meal-or-add')
 if len(narrow['firstSetFields'])<3 or not all(x['fullyVisible'] and x['hit'] and not x['disabled'] for x in narrow['firstSetFields']):checks['geometryIssues'].append('narrow-training-first-set-fields')
 for category,states in checks['after'].items():
  for state in states:
   for mode in ['normal','text2x']:
    metric=state.get(mode)
    if metric and metric['scrollWidth']>metric['width']+.5:checks['geometryIssues'].append(category+'-'+state['view']+'-'+mode+'-horizontal-overflow')
 checks['stage']='read-only-interactions'
 checks['interactions']=functional_checks()
 page.set_viewport_size({'width':320,'height':780});page.evaluate('scrollTo(0,0)');settled();audit('phase11-final-training-narrow')
 page.goto(nutrition_url,wait_until='networkidle');page.set_viewport_size({'width':390,'height':480});page.evaluate('scrollTo(0,0)');settled();audit('phase11-final-nutrition-short')
 checks['stage']='native-comparison'
 after_rows=business_rows();save_json('phase11-native-database-after-complete.json',after_rows)
 checks['nativeDatabaseDifferences']=deep_diff(before_rows,after_rows)
 checks['nativeAfterDifferences']=deep_diff({r['id']:r for r in reference},{r['id']:r for r in actual_native(after_rows,reference)})
 save_json('phase11-native-all-field-differences.json',checks['nativeAfterDifferences'])
 assert not checks['nativeDatabaseDifferences'] and not checks['nativeAfterDifferences']
 checks['pageErrors']=page_errors
 assert not page_errors
 assert not checks['geometryIssues'],checks['geometryIssues']
 assert all(not x['findings'] and not x['violations'] for x in checks['audits']),checks['audits']
 checks['stage']='source-handoff'
 all_paths=[x['path'] for x in json.loads((DOC/'source-manifest.json').read_text())]
 all_paths=list(dict.fromkeys(all_paths+changed))
 manifest=[];patch=[];delta=[];v2delta=[]
 for rel in all_paths:
  bpath=OUT/'source-before'/rel;before=bpath.read_bytes() if bpath.exists() else None;after=(SRC/rel).read_bytes()
  target=DOC/'source-after'/rel;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(after)
  if before is not None:
   btarget=DOC/'source-before'/rel;btarget.parent.mkdir(parents=True,exist_ok=True)
   if not btarget.exists():btarget.write_bytes(before)
  manifest.append({'path':rel,'change':'added' if before is None else 'modified','beforeBytes':len(before) if before is not None else None,'afterBytes':len(after)})
  patch.extend(difflib.unified_diff((before or b'').decode().splitlines(keepends=True),after.decode().splitlines(keepends=True),fromfile='a/'+rel if before is not None else '/dev/null',tofile='b/'+rel))
  if rel in changed:
   target=DOC/'phase11/source-after'/rel;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(after)
   v2before=(DOC/'phase11/source-before'/rel).read_bytes()
   v2delta.extend(difflib.unified_diff(v2before.decode().splitlines(keepends=True),after.decode().splitlines(keepends=True),fromfile='a/'+rel,tofile='b/'+rel))
   phase9path=DOC/'phase9-handoff/source-after'/rel
   phase9before=phase9path.read_bytes() if phase9path.exists() else bpath.read_bytes()
   phase9target=DOC/'phase11/phase9-before'/rel;phase9target.parent.mkdir(parents=True,exist_ok=True);phase9target.write_bytes(phase9before)
   delta.extend(difflib.unified_diff(phase9before.decode().splitlines(keepends=True),after.decode().splitlines(keepends=True),fromfile='a/'+rel,tofile='b/'+rel))
 (DOC/'phase11/from-phase9.patch').write_text(''.join(delta));(DOC/'phase11/from-v2.patch').write_text(''.join(v2delta))
 (DOC/'candidate.patch').write_text(''.join(patch));(DOC/'source-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
 shutil.copytree(SRC/'apps/web/dist',OUT/'dist-final-11')
 checks['finalDist']=str(OUT/'dist-final-11');checks['sourceManifest']=manifest;checks['deltaPaths']=changed
 checks['passed']=True
except Exception as e:
 checks['passed']=False;checks['error']=str(e);checks['traceback']=traceback.format_exc()
 if page:
  try:checks['failureView']=snap('phase11-failure')
  except Exception:pass
finally:
 save_json('phase11-results.json',checks)
 if ctx is not None:ctx.close()
 for proc,log in owned_runtime:
  proc.terminate();proc.wait(timeout=30);log.close()
 pw.stop()
 print(json.dumps({'passed':checks.get('passed'),'stage':checks['stage'],'error':checks.get('error'),'geometryIssues':checks.get('geometryIssues'),'audits':checks['audits'],'nativeDifferences':checks.get('nativeAfterDifferences'),'files':checks.get('deltaPaths'),'dist':checks.get('finalDist')},ensure_ascii=False),flush=True)
