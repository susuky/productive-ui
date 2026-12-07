from collections import Counter
original_path=repo/'evidence/v08/atlas-cold-161/native-exports/offline-complete.atlas'
a=native_codec['decode'](initial171Archive);b=native_codec['decode'](after171Archive);c=native_codec['decode'](fresh171Archive)
original_diff=native_codec['compare'](original_path,initial171Archive)
edit_diff=native_codec['compare'](initial171Archive,after171Archive)
restore_diff=native_codec['compare'](after171Archive,fresh171Archive)
baseline_diff=native_codec['compare'](before157Archive,initial171Archive)
for label,data in [('original-import',original_diff),('native-edit',edit_diff),('fresh-restore',restore_diff),('matched-baseline',baseline_diff)]:write_json(EF2/'raw'/(label+'-complete-comparison.json'),data)
records=lambda data:[r['value'] for r in data['records'] if r['type']=='record']
counts=dict(Counter(r['kind'] for r in records(b)))
owner_only=lambda items:all(x['path'].endswith('.value.userId') or x['path'].endswith('.value.ownerId') for x in items)
assert owner_only(original_diff['records']) and owner_only(restore_diff['records']) and owner_only(baseline_diff['records'])
assert len(records(a))==len(records(b))==len(records(c))==98
assert [r['id'] for r in records(a)]==[r['id'] for r in records(b)]==[r['id'] for r in records(c)]
expected={'$[55].value.revision','$[55].value.updatedAt','$[55].value.data.weight','$[55].value.data.reps'}
assert {d['path'] for d in edit_diff['records']}==expected
assert b['records'][55]['value']['data']['weight']==77.5 and b['records'][55]['value']['data']['reps']==12
for data in [original_diff,edit_diff,restore_diff,baseline_diff]:
 assert len(data['media'])==2 and all(m['bytesEqual'] and not m['metadataDifferences'] and m['aId']==m['bId'] for m in data['media'])
assert all(len(data['entries'])==3 for data in [a,b,c])
qFresh.goto('http://127.0.0.1:24370/#/train?session=ae818f33-af9b-4e96-88b0-0ea4d3e9d1be');qFresh.locator('input[name=weight]').first.wait_for()
visible={'weight':qFresh.locator('input[name=weight]').first.input_value(),'reps':qFresh.locator('input[name=reps]').first.input_value()};assert visible=={'weight':'77.5','reps':'12'}
qFresh.screenshot(path=str(EF2/'screenshots/fresh-restored-session.jpg'),type='jpeg',quality=88)
proof={'passed':True,'at':datetime.now(timezone.utc).isoformat(),'nativeRecordCount':98,'recordKinds':counts,'recordIdsAndOrderPreserved':True,'originalImportOwnerRemaps':len(original_diff['records']),'freshRestoreOwnerRemaps':len(restore_diff['records']),'intendedEditFields':edit_diff['records'],'unchangedOtherRecords':97,'media':restore_diff['media'],'nativeInput':{'weight':{k:metricWeight[k] for k in ['original','typed','undo','redo','saveClicks','reloaded','passed']},'reps':{k:metricReps[k] for k in ['original','typed','undo','redo','saveClicks','reloaded','passed']}},'freshVisibleFields':visible,'archives':[str(p.relative_to(repo)) for p in [original_path,before157Archive,initial171Archive,after171Archive,fresh171Archive]],'build':str((W171/'dist-frozen-layout').relative_to(repo))}
write_json(EF2/'native-verification.json',proof);print('COMPLETE_NATIVE_VERIFICATION',json.dumps(proof,ensure_ascii=False),flush=True)
