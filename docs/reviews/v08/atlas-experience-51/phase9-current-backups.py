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
 previous=json.loads((EVIDENCE/'phase9-resume-results.json').read_text());checks.update(previous)
 for key in ['error','traceback','failureView']:checks.pop(key,None)
 checks['firstAttempt']='phase9-resume-results.json';checks['stage']='existing-latest-backups'
 cases=json.loads((EVIDENCE/'phase9-distinct-food-authored-fixtures.json').read_text())
 def latest_existing_backup(port,profile,prefix,expected_count):
  launch(profile,port)
  page.goto('http://127.0.0.1:'+str(port)+'/#/settings/data',wait_until='networkidle')
  for attempt in range(60):
   page.get_by_role('button',name='更新備份清單',exact=True).click()
   latest=page.locator('.backup-bundles-list > article').first
   if latest.get_by_role('button',name='下載',exact=True).count():break
   if latest.locator('.error-box').count():raise RuntimeError(latest.inner_text())
   page.wait_for_timeout(500)
  latest=page.locator('.backup-bundles-list > article').first
  latest.get_by_role('button',name='下載',exact=True).wait_for(timeout=20000)
  latest_text=latest.inner_text()
  assert re.search(r'\b'+str(expected_count)+r'\s*筆紀錄',latest_text),latest_text
  snap(prefix+'-latest-backup-ready')
  with page.expect_download(timeout=20000) as dl_info:latest.get_by_role('button',name='下載',exact=True).click()
  dl=dl_info.value;p=EVIDENCE/(prefix+'-'+dl.suggested_filename);dl.save_as(str(p))
  raw=p.read_bytes();magic=b'TRAINING-ATLAS-BACKUP\n';assert raw.startswith(magic)
  n=struct.unpack('<I',raw[len(magic):len(magic)+4])[0];header=json.loads(raw[len(magic)+4:len(magic)+4+n])
  decoded=[json.loads(line) for line in raw[-header['entries'][0]['byteLength']:].decode('utf-8').splitlines() if line.strip()]
  save_json(prefix+'-header-complete.json',header);save_json(prefix+'-export-complete.json',decoded)
  assert header['recordCount']==expected_count
  records=[r['value'] for r in decoded if r['type']=='record'];assert len(records)==expected_count
  return {'path':str(p),'header':header,'records':records,'latestJobText':latest_text},decoded
 checks['sourceRuntime']=atlas_runtime('runtime-entry',21953)
 source,source_decoded=latest_existing_backup(21953,'profile-entry','phase9-current-source',23)
 prior_source=json.loads((EVIDENCE/'phase2-resume-results.json').read_text())['native']['records']
 checks['sourceCurrentDifferences']=deep_diff({r['id']:r for r in prior_source},{r['id']:r for r in source['records']})
 assert not checks['sourceCurrentDifferences']
 checks['sourceNativeCurrent']=source
 for name in ['header','export']:
  old=EVIDENCE/('final-native-source-'+name+'-complete.json')
  preserved=EVIDENCE/('final-native-source-stale-'+name+'-complete.json')
  if not preserved.exists():shutil.copy2(old,preserved)
 save_json('final-native-source-header-complete.json',source['header']);save_json('final-native-source-export-complete.json',source_decoded)
 checks['fixtureRuntime']=atlas_runtime('runtime-transfer',21954)
 checks['fixtureNative'],_=latest_existing_backup(21954,'profile-transfer','phase9-distinct-food-current',25)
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
 checks['sourceManifest']=manifest;checks['actualSourceComparisonTiming']='During root-owned actual integration; original before snapshots remain unchanged.'
 shutil.copytree(SRC/'apps/web/dist',OUT/'dist-final-09',dirs_exist_ok=True)
 checks['finalDist']=str(OUT/'dist-final-09');checks['passed']=True
except Exception as e:
 checks['passed']=False;checks['error']=str(e);checks['traceback']=traceback.format_exc()
 if page:
  try:checks['failureView']=snap('phase9-final-failure')
  except Exception:pass
finally:
 save_json('phase9-final-results.json',checks)
 save_json('phase9-final-summary.json',{k:v for k,v in checks.items() if k not in ['fixtureNative','fixtureCreatedRecords','sourceNativeCurrent','traceback','failureView']})
 if ctx is not None:ctx.close()
 for proc,log in owned_runtime:
  proc.terminate();proc.wait(timeout=30);log.close()
 pw.stop()
 print(json.dumps({'passed':checks.get('passed'),'stage':checks['stage'],'error':checks.get('error'),'audit':checks.get('audit'),'files':len(checks.get('sourceManifest',[])),'dist':checks.get('finalDist')},ensure_ascii=False),flush=True)
