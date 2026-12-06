#!/usr/bin/env python3
from pathlib import Path
worker=Path('/home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-experience-51/atlas-worker-ready.py').read_text()
exec(worker[:worker.index("print(json.dumps({'ready'")],globals())
checks={'stage':'source-refinement','audits':[]}
page_errors=[]
audit_js=(ROOT/'skills/productive-ui/scripts/audit-interface.mjs').read_text().replace('export ','')
axe_js=(ROOT/'node_modules/axe-core/axe.min.js').read_text()
def audit(name):
 if not page.evaluate("typeof axe !== 'undefined'"):page.add_script_tag(content=axe_js)
 rendered=page.evaluate('()=>{'+audit_js+';return auditInterface()}')
 independent=page.evaluate("async()=>await axe.run(document)")
 save_json(name+'-rendered.json',rendered);save_json(name+'-axe.json',independent)
 summary={'state':name,'findings':rendered.get('findings',[]),'manual':rendered.get('manual',[]),'axe':[{'id':v['id'],'impact':v.get('impact'),'nodes':len(v['nodes'])} for v in independent['violations']],'axeIncomplete':[{'id':v['id'],'nodes':len(v['nodes'])} for v in independent['incomplete']]}
 checks['audits'].append(summary)
 return summary
def sizes():
 return page.evaluate("""()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,date:[...document.querySelector('.nutrition-date-navigation').children].map(e=>({tag:e.tagName,label:e.getAttribute('aria-label'),rect:e.getBoundingClientRect().toJSON()})),macros:[...document.querySelectorAll('.nutrition-stat')].map(e=>({text:e.innerText,rect:e.getBoundingClientRect().toJSON()}))})""")
try:
 old="""@container nutrition (inline-size < 21rem) {
  .nutrition-page .nutrition-stat-grid, .meal-record-macros { grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px 16px; }
  .nutrition-page .nutrition-stat strong { flex-wrap:nowrap; }
}
"""
 new="""@container nutrition (inline-size < 21rem) {
  .nutrition-page .nutrition-stat-grid { grid-template-columns:repeat(auto-fit,minmax(min(100%,7em),1fr)); gap:12px 16px; }
  .meal-record-macros { grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px 16px; }
  .nutrition-page .nutrition-stat strong { flex-wrap:wrap; }
}
.nutrition-page .nutrition-date-navigation > .btn.icon,
.nutrition-page .nutrition-period-options > summary { inline-size:44px; min-inline-size:44px; block-size:44px; min-block-size:44px; padding:8px; }
/* Enlarged date text gets its own full-width field; the three navigation controls stay together. */
@container nutrition (inline-size < 12em) {
  .nutrition-page .nutrition-date-navigation { display:grid; grid-template-columns:44px minmax(0,1fr) 44px; gap:4px; }
  .nutrition-page .nutrition-date-navigation > input[type=date],
  .nutrition-page .nutrition-date-navigation > time { grid-column:1 / -1; grid-row:1; inline-size:100%; min-block-size:44px; }
  .nutrition-page .nutrition-date-navigation > .btn:first-child { grid-column:1; grid-row:2; }
  .nutrition-page .nutrition-date-navigation > .btn:nth-child(3) { grid-column:2; grid-row:2; justify-self:start; }
  .nutrition-page .nutrition-date-navigation > .nutrition-period-options { grid-column:3; grid-row:2; }
}
"""
 change_file('apps/web/src/pages/Nutrition.css',old,new)
 p=SRC/'apps/web/src/pages/Nutrition.tsx';s=p.read_text();a=s.index('function mealDiaryIdentity(');b=s.index('const PORTION_FIELDS',a);part=s[a:b]
 part=part.replace("    const ingredients = items.slice(0, 2)","    const ingredientItems = items.filter(item => !isMealTotalItem(item));\n    const ingredients = ingredientItems.slice(0, 2)")
 part=part.replace("items.length > 2","ingredientItems.length > 2").replace("items.length - 2","ingredientItems.length - 2")
 assert 'const ingredientItems' in part
 p.write_text(s[:a]+part+s[b:])
 checks['build']=run('build-04',['npm','run','build'])
 checks['typecheck']=run('typecheck-04',['npm','run','typecheck'])
 assert checks['build']['exit']==0 and checks['typecheck']['exit']==0
 shutil.copytree(SRC/'apps/web/dist',OUT/'runtime-matched/frontend',dirs_exist_ok=True)
 checks['runtime']=atlas_runtime('runtime-matched',21952)
 launch('profile-matched',21952)
 page.on('pageerror',lambda error:page_errors.append(str(error)))
 page.evaluate("async()=>{for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister();for(const k of await caches.keys())await caches.delete(k)}")
 page.reload(wait_until='networkidle');checks['candidateOnlyWorkerCacheRefreshed']=True
 page.goto('http://127.0.0.1:21952/#/nutrition?date=2026-12-06',wait_until='networkidle')
 page.get_by_role('heading',name='營養與飲食',exact=True).wait_for()
 checks['stage']='matched-nutrition';checks['layout']=[]
 for label,w,h in [('desktop',1440,1000),('phone',390,844),('narrow',320,640),('short',390,480)]:
  page.set_viewport_size({'width':w,'height':h});page.evaluate('scrollTo(0,0)');page.wait_for_timeout(150);snap('final-after-'+label+'-nutrition')
  checks['layout'].append({'view':label,'overflow':page.evaluate('document.documentElement.scrollWidth>innerWidth'),'firstMeal':page.locator('.nutrition-diary-row').first.bounding_box(),'date':page.locator('.nutrition-date-navigation').bounding_box()})
  if label in ['desktop','narrow']:audit('audit-final-'+label+'-nutrition')
 assert not any(x['overflow'] for x in checks['layout'])
 page.set_viewport_size({'width':320,'height':640});page.evaluate('scrollTo(0,0)')
 save_json('final-narrow-list-text2x-complete.json',page.evaluate(enlarge_js));snap('final-after-narrow-list-text2x')
 checks['narrow2x']=sizes();assert checks['narrow2x']['scroll']==320
 page.locator('.nutrition-date-navigation').scroll_into_view_if_needed();snap('final-after-narrow-date-text2x')
 page.locator('.nutrition-stat-grid').scroll_into_view_if_needed();snap('final-after-narrow-summary-text2x')
 page.get_by_label('日期與選項',exact=True).click()
 save_json('final-date-options-text2x-initial.json',page.evaluate(observe_js))
 save_json('final-date-options-text2x-reapplied.json',page.evaluate(enlarge_js));snap('final-after-date-options-text2x')
 checks['dateOptions']=page.locator('.nutrition-period-options > summary').bounding_box()
 page.get_by_label('日期與選項',exact=True).click()
 page.locator('.nutrition-diary-row > button').filter(has_text=author['meals'][0]['name']).click()
 save_json('final-new-meal-modal-text2x-initial.json',page.evaluate(observe_js))
 save_json('final-new-meal-modal-text2x-reapplied.json',page.evaluate(enlarge_js));snap('final-after-narrow-detail-text2x')
 checks['title2xCollapsed']=page.locator('.modal:has(.meal-detail-title) > header').bounding_box()
 checks['titleFull']=page.locator('.meal-detail-title-text').text_content()
 page.get_by_role('button',name='展開完整餐點名稱',exact=True).click();snap('final-after-narrow-detail-title-expanded-text2x')
 checks['title2xExpanded']=page.locator('.modal:has(.meal-detail-title) > header').bounding_box()
 page.get_by_role('button',name='收合餐點名稱',exact=True).click()
 page.evaluate(restore_js)
 checks['renderedNote']=page.locator('.meal-record-note').text_content()
 expected=author['meals'][0]['notes']+json.loads((AUTHOR_ROOT/'atlas-offline-author-addition-complete.json').read_text())['addition']
 assert checks['renderedNote']==expected
 for label,w,h in [('desktop',1440,1000),('phone',390,844),('narrow',320,640),('short',390,480)]:
  page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(150);snap('final-after-'+label+'-meal-detail')
  if label=='phone':audit('audit-final-phone-meal-detail')
 page.get_by_role('button',name='修改餐點',exact=True).click()
 note=page.get_by_label('備註',exact=True);note.click();note.press('Control+Home')
 page.wait_for_timeout(100);snap('final-after-short-meal-note-start')
 checks['noteEditor']=note.evaluate('(e)=>({value:e.value,client:e.clientHeight,scroll:e.scrollHeight,rect:e.getBoundingClientRect().toJSON()})')
 assert checks['noteEditor']['value']==expected and checks['noteEditor']['scroll']<=checks['noteEditor']['client']+1
 audit('audit-final-short-meal-editor')
 save_json('final-short-editor-text2x-complete.json',page.evaluate(enlarge_js));note.press('Control+Home');snap('final-after-short-editor-text2x')
 checks['save2x']=page.get_by_role('button',name='保存餐點',exact=True).bounding_box()
 assert checks['save2x']['y']>=0 and checks['save2x']['y']+checks['save2x']['height']<=480
 page.evaluate(restore_js);page.get_by_role('button',name='關閉',exact=True).click()
 checks['stage']='matched-training'
 page.goto('http://127.0.0.1:21952/#/training',wait_until='networkidle')
 page.locator('.session-item').filter(has_text=author['training']['name']).click()
 for label,w,h in [('desktop',1440,1000),('phone',390,844),('narrow',320,640),('short',390,480)]:
  page.set_viewport_size({'width':w,'height':h});page.evaluate('scrollTo(0,0)');page.wait_for_timeout(150);snap('final-after-'+label+'-training')
  if label=='phone':audit('audit-final-phone-training')
 page.set_viewport_size({'width':390,'height':844});save_json('final-phone-training-text2x-complete.json',page.evaluate(enlarge_js));snap('final-after-phone-training-text2x');page.evaluate(restore_js)
 page.set_viewport_size({'width':1440,'height':1000});save_json('final-desktop-training-text2x-complete.json',page.evaluate(enlarge_js));snap('final-after-desktop-training-text2x')
 page.get_by_role('button',name='當日筆記與訓練設定',exact=True).click()
 save_json('final-new-training-note-text2x-initial.json',page.evaluate(observe_js))
 save_json('final-new-training-note-text2x-reapplied.json',page.evaluate(enlarge_js));snap('final-after-training-note-text2x')
 checks['trainingNote']=page.locator('textarea').input_value()
 assert checks['trainingNote']==author['training']['notes'].replace(author['training']['selectedOriginal'],author['training']['selectedReplacement'])
 page.evaluate(restore_js);page.get_by_role('button',name='關閉',exact=True).click()
 checks['requiredGate']=run('productive-ui-required-check-02',['python3','scripts/check.py'],ROOT)
 checks['pageErrors']=page_errors
 checks['passed']=checks['requiredGate']['exit']==0 and not page_errors
except Exception as e:
 checks['passed']=False;checks['error']=str(e);checks['traceback']=traceback.format_exc()
 if page:
  try:checks['failureView']=snap('phase6-final-capture-failure')
  except Exception:pass
finally:
 save_json('phase6-final-capture-results.json',checks)
 if ctx is not None:ctx.close()
 for proc,log in owned_runtime:
  proc.terminate();proc.wait(timeout=30);log.close()
 pw.stop()
 print(json.dumps({'passed':checks.get('passed'),'stage':checks['stage'],'error':checks.get('error'),'pageErrors':checks.get('pageErrors'),'audits':[{k:v for k,v in a.items() if k!='manual'} for a in checks['audits']]},ensure_ascii=False),flush=True)
