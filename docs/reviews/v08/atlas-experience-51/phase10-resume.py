#!/usr/bin/env python3
"""Phase10: display precision and summary geometry; existing 25 native records only."""
from pathlib import Path
worker=Path('/home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-experience-51/atlas-worker-ready.py').read_text()
exec(worker[:worker.index("print(json.dumps({'ready'")],globals())
import difflib,sqlite3
helper=(DOC/'phase3-transfer.py').read_text();exec(helper[helper.index('def deep_diff('):helper.index('def native_export(')],globals())
checks={'stage':'phase9-freeze','before':[],'after':[],'audits':[]}
page_errors=[]
audit_js=(ROOT/'skills/productive-ui/scripts/audit-interface.mjs').read_text().replace('export ','')
axe_js=(ROOT/'node_modules/axe-core/axe.min.js').read_text()
phase9=json.loads((EVIDENCE/'phase9-final-results.json').read_text())
paths=[x['path'] for x in json.loads((DOC/'source-manifest.json').read_text())]
changed=['apps/web/src/pages/Nutrition.tsx','apps/web/src/pages/Nutrition.css']
geometry_js="""()=>{const rect=e=>e.getBoundingClientRect().toJSON();return {width:innerWidth,scrollWidth:document.documentElement.scrollWidth,grid:rect(document.querySelector('.nutrition-stat-grid')),stats:[...document.querySelectorAll('.nutrition-stat')].map(e=>{const strong=e.querySelector('strong'),value=e.querySelector('.nutrition-stat-value')||strong.firstChild,range=document.createRange();range.selectNodeContents(value);const label=e.firstElementChild,unit=strong.querySelector('small');return {text:e.innerText,value:value.textContent.trim(),valueRect:range.getBoundingClientRect().toJSON(),valueLines:[...range.getClientRects()].map(r=>r.toJSON()),cell:rect(e),label:rect(label),unit:rect(unit),strong:rect(strong),font:getComputedStyle(strong).fontSize,lineHeight:getComputedStyle(strong).lineHeight,valueFont:value.nodeType===1?getComputedStyle(value).fontSize:getComputedStyle(strong).fontSize}})}}"""
def business_rows():
 with sqlite3.connect('file:'+str(OUT/'runtime-transfer/atlas.sqlite')+'?mode=ro',uri=True) as db:
  db.row_factory=sqlite3.Row
  tables=[r[0] for r in db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name GLOB 'data_*' ORDER BY name")]
  return {table:[dict(r) for r in db.execute('SELECT * FROM "'+table+'" ORDER BY user_id,id')] for table in tables}
def actual_native(rows,reference):
 by_id={(table[5:],row['id']):row for table,items in rows.items() for row in items}
 out=[]
 names={'id':'id','userId':'user_id','revision':'revision','createdAt':'created_at','updatedAt':'updated_at','deletedAt':'deleted_at'}
 for r in reference:
  row=by_id[(r['kind'],r['id'])]
  converted={}
  for key in r:
   if key=='kind':converted[key]=r['kind']
   elif key=='data':converted[key]=json.loads(row['data'])
   else:converted[key]=row[names[key]]
  out.append(converted)
 assert len(by_id)==len(reference),(len(by_id),len(reference))
 return out
def metrics_ok(state):
 issues=[]
 if state['scrollWidth']>state['width']+.5:issues.append('document-overflow')
 for i,s in enumerate(state['stats']):
  r=s['valueRect'];c=s['cell']
  if r['left']<c['left']-.5 or r['right']>c['right']+.5:issues.append('value-outside-cell-'+str(i))
  lines=[x for x in s['valueLines'] if x['width']>.1 and x['height']>.1]
  if len(lines)!=1:issues.append('number-lines-'+str(i))
  for j,t in enumerate(state['stats']):
   if i>=j:continue
   q=t['valueRect']
   if min(r['right'],q['right'])>max(r['left'],q['left'])+.5 and min(r['bottom'],q['bottom'])>max(r['top'],q['top'])+.5:issues.append('number-overlap-'+str(i)+'-'+str(j))
 return issues
def capture(which):
 states=[]
 for label,w,h in [('desktop',1440,1000),('phone',390,844),('narrow',320,640),('short',390,480)]:
  page.evaluate(restore_js);page.set_viewport_size({'width':w,'height':h});page.evaluate('scrollTo(0,0)');page.wait_for_timeout(180)
  page.evaluate('async()=>{await document.fonts.ready;await Promise.allSettled(document.getAnimations().filter(a=>a.effect?.getComputedTiming().iterations!==Infinity).map(a=>a.finished))}')
  normal=page.evaluate(geometry_js);normal['issues']=metrics_ok(normal);snap('phase10-'+which+'-'+label+'-nutrition')
  first=page.evaluate(enlarge_js);save_json('phase10-'+which+'-'+label+'-text2x-initial.json',first)
  enlarged=first
  if not first['complete']:
   enlarged=page.evaluate(enlarge_js);save_json('phase10-'+which+'-'+label+'-text2x-reapplied.json',enlarged)
  assert enlarged['complete'],{k:v for k,v in enlarged.items() if k not in ['measurements','added']}
  page.locator('.nutrition-stat-grid').evaluate('e=>window.scrollTo(0,Math.max(0,scrollY+e.getBoundingClientRect().top-80))')
  doubled=page.evaluate(geometry_js);doubled['issues']=metrics_ok(doubled);snap('phase10-'+which+'-'+label+'-summary-text2x')
  page.locator('.nutrition-stat-grid').screenshot(path=str(EVIDENCE/('phase10-'+which+'-'+label+'-summary-text2x-element.png')))
  states.append({'view':label,'normal':normal,'text2x':doubled,'enlargement':{k:v for k,v in enlarged.items() if k not in ['measurements','added']}})
  page.evaluate(restore_js)
 return states
def audit(name):
 page.set_viewport_size({'width':390,'height':844});page.evaluate('scrollTo(0,0)')
 page.add_script_tag(content=axe_js)
 custom=page.evaluate('()=>{'+audit_js+';return auditInterface()}')
 axe=page.evaluate("async()=>await axe.run(document,{resultTypes:['violations','incomplete']})")
 save_json(name+'-rendered.json',custom);save_json(name+'-axe.json',axe)
 result={'findings':custom['findings'],'violations':[x['id'] for x in axe['violations']],'incomplete':[x['id'] for x in axe['incomplete']]}
 checks['audits'].append(result)
 assert not result['findings'] and not result['violations']
try:
 previous=json.loads((EVIDENCE/'phase10-results.json').read_text());checks.update(previous)
 for key in ['error','traceback','failureView']:checks.pop(key,None)
 checks['originalAttempt']='phase10-results.json'
 checks['geometryCorrection']='Horizontal overflow requires scrollWidth > innerWidth + 0.5; a smaller scrollWidth is valid when a scrollbar occupies layout width. Original observations and original issues are preserved.'
 for phase in ['before','after']:
  for state in checks[phase]:
   for size in ['normal','text2x']:
    state[size]['correctedIssues']=metrics_ok(state[size])
    if phase=='after':assert not state[size]['correctedIssues'],state
 for state in checks['after']:
  assert [s['value'] for s in state['normal']['stats']]==['2,954','183.8','355.8','91.8']
  assert [s['value'] for s in state['text2x']['stats']]==['2,954','183.8','355.8','91.8']
 phone=next(x for x in checks['after'] if x['view']=='phone')['normal']['stats']
 narrow=next(x for x in checks['after'] if x['view']=='narrow')['normal']['stats']
 assert len({x['cell']['top'] for x in phone})==1
 assert len({x['cell']['top'] for x in narrow})==2
 before_rows=json.loads((EVIDENCE/'phase10-native-database-before-complete.json').read_text())
 reference=phase9['fixtureNative']['records']
 checks['stage']='affected-summary-audit'
 checks['runtime']=atlas_runtime('runtime-transfer',21954)
 launch('profile-transfer',21954);page.on('pageerror',lambda error:page_errors.append(str(error)))
 page.goto('http://127.0.0.1:21954/#/nutrition?date=2026-12-06',wait_until='networkidle')
 audit('phase10-final-phone-summary')
 after_rows=business_rows();save_json('phase10-native-database-after-complete.json',after_rows)
 checks['nativeDatabaseDifferences']=deep_diff(before_rows,after_rows)
 checks['nativeAfterDifferences']=deep_diff({r['id']:r for r in reference},{r['id']:r for r in actual_native(after_rows,reference)})
 assert not checks['nativeDatabaseDifferences'] and not checks['nativeAfterDifferences']
 save_json('phase10-native-all-field-differences.json',checks['nativeAfterDifferences'])
 checks['stage']='source-handoff'
 delta=[]
 for rel in changed:
  before=(DOC/'phase10/source-before'/rel).read_bytes();after=(SRC/rel).read_bytes()
  target=DOC/'phase10/source-after'/rel;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(after)
  delta.extend(difflib.unified_diff(before.decode().splitlines(keepends=True),after.decode().splitlines(keepends=True),fromfile='a/'+rel,tofile='b/'+rel))
 (DOC/'phase10/display.patch').write_text(''.join(delta))
 manifest=[];patch=[]
 for rel in paths:
  bpath=OUT/'source-before'/rel;before=bpath.read_bytes() if bpath.exists() else None;after=(SRC/rel).read_bytes()
  target=DOC/'source-after'/rel;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(after)
  actual=Path('/home/nvidia/ping/training-atlas')/rel
  manifest.append({'path':rel,'change':'added' if before is None else 'modified','beforeBytes':len(before) if before is not None else None,'afterBytes':len(after),'actualMatchesCandidate':actual.exists() and actual.read_bytes()==after,'actualComparisonTiming':'Root-owned integration is concurrent; no actual source was modified by this script.'})
  patch.extend(difflib.unified_diff((before or b'').decode().splitlines(keepends=True),after.decode().splitlines(keepends=True),fromfile='a/'+rel if before is not None else '/dev/null',tofile='b/'+rel))
 (DOC/'candidate.patch').write_text(''.join(patch));(DOC/'source-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
 shutil.copytree(SRC/'apps/web/dist',OUT/'dist-final-10')
 checks['finalDist']=str(OUT/'dist-final-10');checks['sourceManifest']=manifest;checks['deltaPaths']=changed;checks['pageErrors']=page_errors
 assert not page_errors
 checks['passed']=True
except Exception as e:
 checks['passed']=False;checks['error']=str(e);checks['traceback']=traceback.format_exc()
 if page:
  try:checks['failureView']=snap('phase10-resume-failure')
  except Exception:pass
finally:
 save_json('phase10-resume-results.json',checks)
 save_json('phase10-final-summary.json',{k:v for k,v in checks.items() if k not in ['traceback','failureView']})
 if ctx is not None:ctx.close()
 for proc,log in owned_runtime:
  proc.terminate();proc.wait(timeout=30);log.close()
 pw.stop()
 print(json.dumps({'passed':checks.get('passed'),'stage':checks['stage'],'error':checks.get('error'),'beforeIssues':[{x['view']:[x['normal']['issues'],x['text2x']['issues']]} for x in checks['before']],'afterIssues':[{x['view']:[x['normal']['issues'],x['text2x']['issues']]} for x in checks['after']],'nativeDifferences':checks.get('nativeAfterDifferences'),'files':checks.get('deltaPaths'),'dist':checks.get('finalDist')},ensure_ascii=False),flush=True)
