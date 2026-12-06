#!/usr/bin/env python3
from pathlib import Path
worker=Path('/home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-experience-51/atlas-worker-ready.py').read_text()
exec(worker[:worker.index("print(json.dumps({'ready'")],globals())
import difflib,struct
helper=(DOC/'phase3-transfer.py').read_text();exec(helper[helper.index('def deep_diff('):helper.index('def field(')],globals())
checks={'stage':'before-diary','before':[],'after':[]}
audit_js=(ROOT/'skills/productive-ui/scripts/audit-interface.mjs').read_text().replace('export ','')
axe_js=(ROOT/'node_modules/axe-core/axe.min.js').read_text()
def refresh_candidate():
 page.evaluate("async()=>{for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister();for(const k of await caches.keys())await caches.delete(k)}")
 page.reload(wait_until='networkidle')
def diary_state():
 return page.locator('.nutrition-diary-row').evaluate_all("""els=>els.map(e=>({text:e.innerText,title:e.querySelector('strong').textContent,firstChild:e.querySelector('button').firstElementChild.tagName,rect:e.getBoundingClientRect().toJSON(),titleRect:e.querySelector('strong').getBoundingClientRect().toJSON()}))""")
def captures(which):
 rows=[]
 for label,w,h in [('desktop',1440,1000),('phone',390,844),('narrow',320,640),('short',390,480)]:
  page.set_viewport_size({'width':w,'height':h});page.evaluate('scrollTo(0,0)');page.wait_for_timeout(160);snap('phase9-'+which+'-'+label+'-nutrition')
  rows.append({'view':label,'overflow':page.evaluate('document.documentElement.scrollWidth>innerWidth'),'meals':diary_state()})
 return rows
try:
 checks['runtime']=atlas_runtime('runtime-matched',21952)
 launch('profile-matched',21952)
 page.goto('http://127.0.0.1:21952/#/nutrition?date=2026-12-06',wait_until='networkidle')
 checks['before']=captures('before')
 p=SRC/'apps/web/src/pages/Nutrition.tsx';s=p.read_text();a=s.index('function mealDiaryIdentity(');b=s.index('const PORTION_FIELDS',a)
 replacement="""function mealDiaryIdentity(data: NutritionRecord) {
    const { items, portion } = data.calculation.input;
    const scale = portion ? Number(portion.numerator) / Number(portion.denominator) : 1;
    const ingredientItems = items.filter(item => !isMealTotalItem(item));
    const quantityLabel = (item: MealIngredientInput) => {
        const quantity = number(Number(item.quantity.value) * scale);
        const unit = item.quantity.unit === 'portion' ? item.food.portions?.find(portion => portion.id === item.quantity.portionId)?.name || t('份')
            : item.quantity.unit === 'serving' ? t('份') : item.quantity.unit === 'item' ? c('個', 'items', '個') : item.quantity.unit;
        return quantity + ' ' + unit;
    };
    const ingredients = ingredientItems.slice(0, 2).map(item => foodDisplayName(item.food) + ' ' + quantityLabel(item)).join(' · ') + (ingredientItems.length > 2 ? ' +' + (ingredientItems.length - 2) : '');
    const name = data.name.trim();
    const title = name && !['餐點', 'Meal', '食事', '照片餐點', 'Meal from photo', '写真からの食事'].includes(name) ? name : ingredients || t('餐點');
    const namedIngredient = ingredientItems.length === 1 && foodDisplayName(ingredientItems[0].food) === title;
    return { title, ingredients: title === ingredients || namedIngredient ? '' : ingredients, portion: namedIngredient ? quantityLabel(ingredientItems[0]) : '' };
}
"""
 s=s[:a]+replacement+s[b:]
 old='return <article className="nutrition-diary-row" key={row.id}>'
 assert s.count(old)==1
 a=s.index(old);b=s.index('\n',a);line=s[a:b]
 end=line[line.index('</button>'):]
 newline="""const metadata = [from !== date || row.data.date !== date ? row.data.date : '', t(mealSlotLabel(row.data.mealSlot)), identity.portion, nutrientNumber(row.data.calculation.totals.energy?.amount) + ' kcal', t(statusLabel(row.data.status))].filter(Boolean).join(' · ');
                return <article className="nutrition-diary-row" key={row.id}><button onClick={() => ctx.modal(<MealDetailTitle title={identity.title}/>, <NutritionRecordDetail ctx={ctx} row={row}/>)}><strong>{identity.title}</strong>{identity.ingredients && <small>{identity.ingredients}</small>}<span className="nutrition-date">{metadata}</span>"""+end
 s=s[:a]+newline+s[b:];p.write_text(s)
 checks['build']=run('build-07',['npm','run','build']);checks['typecheck']=run('typecheck-05',['npm','run','typecheck'])
 assert checks['build']['exit']==0 and checks['typecheck']['exit']==0
 shutil.copytree(SRC/'apps/web/dist',OUT/'runtime-matched/frontend',dirs_exist_ok=True)
 launch('profile-matched',21952);refresh_candidate()
 page.goto('http://127.0.0.1:21952/#/nutrition?date=2026-12-06',wait_until='networkidle')
 checks['stage']='after-diary';checks['after']=captures('after')
 for state in checks['after']:
  assert not state['overflow']
  for meal in state['meals']:
   assert meal['text'].count(meal['title'])==1
   assert '2026-12-06' not in meal['text'] and '1 份' in meal['text']
   assert meal['firstChild']=='STRONG'
 page.set_viewport_size({'width':390,'height':844});page.add_script_tag(content=axe_js)
 rendered=page.evaluate('()=>{'+audit_js+';return auditInterface()}');axe=page.evaluate('async()=>await axe.run(document)')
 save_json('phase9-diary-rendered-audit.json',rendered);save_json('phase9-diary-axe.json',axe)
 checks['audit']={'findings':rendered['findings'],'violations':[x['id'] for x in axe['violations']],'incomplete':[x['id'] for x in axe['incomplete']]}
 assert not rendered['findings'] and not axe['violations']
 page.set_viewport_size({'width':320,'height':640});save_json('phase9-diary-text2x-complete.json',page.evaluate(enlarge_js))
 page.locator('.nutrition-diary-row').first.evaluate("e=>e.scrollIntoView({block:'center'})");snap('phase9-after-narrow-diary-text2x')
 checks['text2xOverflow']=page.evaluate('document.documentElement.scrollWidth>innerWidth');assert not checks['text2xOverflow'];page.evaluate(restore_js)
 page.set_viewport_size({'width':390,'height':844})
 page.get_by_label('日期與選項',exact=True).click();page.get_by_label('開始日期',exact=True).fill('2026-12-05')
 page.get_by_label('日期與選項',exact=True).click()
 checks['rangeRows']=diary_state();assert all('2026-12-06' in r['text'] for r in checks['rangeRows'])
 page.evaluate('scrollTo(0,0)');snap('phase9-date-range-retains-dates')
 page.get_by_label('日期與選項',exact=True).click();page.get_by_label('開始日期',exact=True).fill('2026-12-06');page.get_by_label('日期與選項',exact=True).click()
 checks['stage']='distinct-ingredient-fixtures'
 shutil.copytree(SRC/'apps/web/dist',OUT/'runtime-transfer/frontend',dirs_exist_ok=True)
 checks['fixtureRuntime']=atlas_runtime('runtime-transfer',21954)
 launch('profile-transfer',21954);refresh_candidate()
 page.goto('http://127.0.0.1:21954/#/nutrition?date=2026-12-06',wait_until='networkidle')
 assert page.locator('.nutrition-diary-row').count()==4
 cases=[
  {'name':'雙拼午餐｜Salmon, quinoa and yogurt oats','slot':'lunch','time':'13:40','notes':'把鮭魚藜麥碗與莓果優格燕麥各取半份，分別保留兩個食材名稱與份量。\n\nThe diary should show both distinct foods and each half serving. The meal title is intentionally different from either saved food.','foods':[{'name':author['meals'][0]['name'],'quantity':'0.5'},{'name':author['meals'][1]['name'],'quantity':'0.5'}]},
  {'name':'下午補給｜Morning oats revisited','slot':'snack','time':'16:10','notes':'餐點名稱描述用餐情境；食材名稱仍須保留，讓我知道這次吃的是半份原有早餐。\n\nKeep the distinct food name visible beneath this new meal title.','foods':[{'name':author['meals'][1]['name'],'quantity':'0.5'}]}
 ]
 save_json('phase9-distinct-food-authored-fixtures.json',cases);checks['fixtureRows']=[]
 for idx,case in enumerate(cases):
  page.get_by_role('button',name='新增餐點',exact=True).click();page.get_by_label('餐點名稱',exact=True).fill(case['name']);page.get_by_label('餐次',exact=True).select_option(case['slot'])
  page.get_by_role('button',name='依食材計算',exact=True).click();page.get_by_label('備註',exact=True).fill(case['notes'])
  page.locator('details[data-meal-settings] > summary').click();page.get_by_label('攝取時間',exact=True).fill(case['time'])
  for itemidx,food in enumerate(case['foods']):
   page.get_by_role('button',name='新增食材',exact=True).click();page.get_by_role('searchbox',name='搜尋食品或條碼',exact=True).fill(food['name'])
   page.locator('.nutrition-food-result').filter(has_text=food['name']).first.click()
   item=page.locator('.meal-editor .nutrition-item').nth(itemidx)
   item.get_by_label('攝取數量',exact=True).fill(food['quantity']);item.get_by_label('單位',exact=True).select_option('serving')
  page.get_by_role('button',name='保存餐點',exact=True).click();page.get_by_role('button',name='保存餐點',exact=True).wait_for(state='hidden')
  row=page.locator('.nutrition-diary-row').filter(has_text=case['name']);page.set_viewport_size({'width':390,'height':844});row.evaluate("e=>e.scrollIntoView({block:'center'})");snap('phase9-distinct-food-'+str(idx))
  actual=row.inner_text();ingredients=row.locator('small').inner_text()
  assert all(food['name'] in ingredients for food in case['foods']);assert ingredients.count('0.5 份')==len(case['foods'])
  checks['fixtureRows'].append({'author':case,'actual':actual,'ingredients':ingredients})
  row.locator('button').first.click();assert page.locator('.meal-record-note').text_content()==case['notes'];page.get_by_role('button',name='關閉',exact=True).click()
 checks['fixtureNative']=native_export(21954,'phase9-distinct-food-native')
 prior=json.loads((EVIDENCE/'phase3-transfer-results.json').read_text())['restored']['records']
 actual_by_id={r['id']:r for r in checks['fixtureNative']['records']}
 checks['fixtureBaseDifferences']=deep_diff({r['id']:r for r in prior},{r['id']:actual_by_id[r['id']] for r in prior})
 assert not checks['fixtureBaseDifferences']
 created=[r for r in checks['fixtureNative']['records'] if r['id'] not in {r['id'] for r in prior}]
 assert len(created)==2 and all(r['kind']=='nutrition_records' for r in created)
 checks['fixtureCreatedRecords']=created
 for case in cases:
  record=next(r for r in created if r['data']['name']==case['name'])
  assert record['data']['note']==case['notes']
  items=record['data']['calculation']['input']['items'];assert len(items)==len(case['foods'])
  for wanted,actual in zip(case['foods'],items):
   assert actual['food']['name']==wanted['name'] and actual['quantity']=={'value':wanted['quantity'],'unit':'serving'}
 checks['stage']='final-handoff'
 paths=[x['path'] for x in json.loads((DOC/'phase8-handoff/source-manifest.json').read_text())]
 manifest=[];patch=[]
 for rel in paths:
  before=OUT/'source-before'/rel;after=SRC/rel;actual=Path('/home/nvidia/ping/training-atlas')/rel
  b=before.read_bytes() if before.exists() else None;a=after.read_bytes();target=DOC/'source-after'/rel;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(a)
  old_candidate=(DOC/'phase8-handoff/source-after'/rel).read_bytes()
  manifest.append({'path':rel,'change':'added' if b is None else 'modified','beforeBytes':len(b) if b is not None else None,'afterBytes':len(a),'actualMatchesBefore':actual.exists() and actual.read_bytes()==b if b is not None else not actual.exists(),'actualMatchesPhase8':actual.exists() and actual.read_bytes()==old_candidate})
  patch.extend(difflib.unified_diff((b or b'').decode().splitlines(keepends=True),a.decode().splitlines(keepends=True),fromfile='a/'+rel if b is not None else '/dev/null',tofile='b/'+rel))
 (DOC/'candidate.patch').write_text(''.join(patch));(DOC/'source-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
 rel='apps/web/src/pages/Nutrition.tsx';before=(DOC/'phase8-handoff/source-after'/rel).read_text();after=(SRC/rel).read_text()
 (DOC/'phase9-display.patch').write_text(''.join(difflib.unified_diff(before.splitlines(keepends=True),after.splitlines(keepends=True),fromfile='a/'+rel,tofile='b/'+rel)))
 checks['sourceManifest']=manifest;assert all(x['actualMatchesBefore'] or x['actualMatchesPhase8'] for x in manifest)
 shutil.copytree(SRC/'apps/web/dist',OUT/'dist-final-09',dirs_exist_ok=True)
 checks['finalDist']=str(OUT/'dist-final-09');checks['passed']=True
except Exception as e:
 checks['passed']=False;checks['error']=str(e);checks['traceback']=traceback.format_exc()
 if page:
  try:checks['failureView']=snap('phase9-diary-failure')
  except Exception:pass
finally:
 save_json('phase9-diary-results.json',checks)
 save_json('phase9-diary-summary.json',{k:v for k,v in checks.items() if k not in ['fixtureNative','fixtureCreatedRecords','traceback','failureView']})
 if ctx is not None:ctx.close()
 for proc,log in owned_runtime:
  proc.terminate();proc.wait(timeout=30);log.close()
 pw.stop()
 print(json.dumps({'passed':checks.get('passed'),'stage':checks['stage'],'error':checks.get('error'),'audit':checks.get('audit'),'files':len(checks.get('sourceManifest',[])),'dist':checks.get('finalDist')},ensure_ascii=False),flush=True)
