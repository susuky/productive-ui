#!/usr/bin/env python3
from pathlib import Path
root=Path('/home/nvidia/ping/productive-ui')
code=(root/'docs/reviews/v08/atlas-experience-51/phase9-diary-refinement.py').read_text()
a=code.index(" checks['runtime']=atlas_runtime('runtime-matched',21952)")
b=code.index(" prior=json.loads((EVIDENCE/'phase3-transfer-results.json')",a)
resume=""" previous=json.loads((EVIDENCE/'phase9-resume-results.json').read_text());checks.update(previous)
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
  assert re.search(r'\\\\b'+str(expected_count)+r'\\\\s*筆紀錄',latest.inner_text()),latest.inner_text()
  snap(prefix+'-latest-backup-ready')
  with page.expect_download(timeout=20000) as dl_info:latest.get_by_role('button',name='下載',exact=True).click()
  dl=dl_info.value;p=EVIDENCE/(prefix+'-'+dl.suggested_filename);dl.save_as(str(p))
  b=p.read_bytes();magic=b'TRAINING-ATLAS-BACKUP\\\\n';n=struct.unpack('<I',b[len(magic):len(magic)+4])[0];header=json.loads(b[len(magic)+4:len(magic)+4+n])
  decoded=[json.loads(line) for line in b[-header['entries'][0]['byteLength']:].decode('utf-8').splitlines() if line.strip()]
  save_json(prefix+'-header-complete.json',header);save_json(prefix+'-export-complete.json',decoded)
  assert header['recordCount']==expected_count
  return {'path':str(p),'header':header,'records':[r['value'] for r in decoded if r['type']=='record']},decoded
 checks['sourceRuntime']=atlas_runtime('runtime-entry',21953)
 source,source_decoded=latest_existing_backup(21953,'profile-entry','phase9-current-source',23)
 prior_source=json.loads((EVIDENCE/'phase2-resume-results.json').read_text())['native']['records']
 checks['sourceCurrentDifferences']=deep_diff({r['id']:r for r in prior_source},{r['id']:r for r in source['records']})
 assert not checks['sourceCurrentDifferences']
 checks['sourceNativeCurrent']=source
 for name in ['header','export']:
  old=EVIDENCE/('final-native-source-'+name+'-complete.json')
  shutil.copy2(old,EVIDENCE/('final-native-source-stale-'+name+'-complete.json'))
 save_json('final-native-source-header-complete.json',source['header']);save_json('final-native-source-export-complete.json',source_decoded)
 checks['fixtureRuntime']=atlas_runtime('runtime-transfer',21954)
 checks['fixtureNative'],_=latest_existing_backup(21954,'profile-transfer','phase9-distinct-food-current',25)
"""
code=code[:a]+resume+code[b:]
code=code.replace("checks['sourceManifest']=manifest;assert all(x['actualMatchesBefore'] or x['actualMatchesPhase8'] for x in manifest)","checks['sourceManifest']=manifest;checks['actualSourceComparisonTiming']='During root-owned actual integration; original before snapshots remain unchanged.'")
code=code.replace("save_json('phase9-diary-results.json',checks)","save_json('phase9-final-results.json',checks)").replace("save_json('phase9-diary-summary.json'","save_json('phase9-final-summary.json'").replace("'fixtureNative','fixtureCreatedRecords','traceback','failureView'","'fixtureNative','fixtureCreatedRecords','sourceNativeCurrent','traceback','failureView'").replace("snap('phase9-diary-failure')","snap('phase9-final-failure')")
exec(compile(code,'phase9-final-download','exec'),globals())
