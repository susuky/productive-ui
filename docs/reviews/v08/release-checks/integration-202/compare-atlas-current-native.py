from pathlib import Path
import json,struct,datetime
P=Path('/home/nvidia/ping/productive-ui');E=P/'evidence/v08/release-checks/integration-202/atlas-native-current';O=E/'raw/native';O.mkdir(parents=True,exist_ok=True)
paths={
 'input185':P/'evidence/v08/atlas-evolution-185/exports/final-019-reconnected-full-training-atlas-ea9bb5dc-ab0a-4eb3-86c5-2acff226e3aa.atlas',
 'finalOnline':E/'exports/final-003-online-full.atlas',
 'pendingOnlineFlag':E/'exports/after-006-server-off-pending.atlas',
 'pendingOffline':E/'exports/after-007-cold-offline-pending-full.atlas',
 'freshReexport':E/'exports/after-009-fresh-offline-reexport.atlas',
 'targetReconnected':E/'exports/after-013-reconnected-restored-full.atlas',
 'sourceReconnected':E/'exports/after-014-source-reconnected-full.atlas',
}
def read_native(label,path):
 raw=path.read_bytes();magic=b'TRAINING-ATLAS-BACKUP\n';assert raw.startswith(magic)
 pos=len(magic);n=struct.unpack_from('<I',raw,pos)[0];pos+=4
 manifest=json.loads(raw[pos:pos+n]);pos+=n
 keys=[]
 for entry in manifest['entries']:
  for chunk in entry['chunks']:
   if chunk['sha256'] not in keys:keys.append(chunk['sha256'])
 chunks={}
 for key in keys:
  size=struct.unpack_from('<I',raw,pos+32)[0];pos+=36
  chunks[key]=raw[pos:pos+size];pos+=size
 entries=[(entry,b''.join(chunks[chunk['sha256']] for chunk in entry['chunks'])) for entry in manifest['entries']]
 record_bytes=next(data for entry,data in entries if entry['type']=='records')
 frames=[json.loads(line) for line in record_bytes.decode().splitlines() if line]
 rows=[x['value'] for x in frames if x['type']=='record'];header=next(x['value'] for x in frames if x['type']=='header')
 (O/(label+'-records.ndjson')).write_bytes(record_bytes);(O/(label+'-manifest.json')).write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
 counts={}
 for row in rows:counts[row['kind']]=counts.get(row['kind'],0)+1
 return {'path':str(path),'bytes':len(raw),'parsedBytes':pos,'manifest':manifest,'frames':frames,'rows':rows,'header':header,'media':[(entry,data)for entry,data in entries if entry['type']=='media'],'counts':counts}
data={label:read_native(label,path) for label,path in paths.items()}
assert all(x['bytes']==x['parsedBytes']for x in data.values()),'Native stream has unparsed bytes'
def diff(a,b,path='$'):
 if type(a)!=type(b):return[{'path':path,'before':a,'after':b,'change':'type'}]
 if isinstance(a,dict):
  out=[]
  for k in dict.fromkeys([*a,*b]):
   if k not in a:out.append({'path':path+'.'+k,'after':b[k],'change':'added'})
   elif k not in b:out.append({'path':path+'.'+k,'before':a[k],'change':'removed'})
   else:out.extend(diff(a[k],b[k],path+'.'+k))
  return out
 if isinstance(a,list):
  out=[]
  for i in range(max(len(a),len(b))):
   if i>=len(a):out.append({'path':path+f'[{i}]','after':b[i],'change':'added'})
   elif i>=len(b):out.append({'path':path+f'[{i}]','before':a[i],'change':'removed'})
   else:out.extend(diff(a[i],b[i],path+f'[{i}]'))
  return out
 return[] if a==b else[{'path':path,'before':a,'after':b,'change':'value'}]
def rowmap(value):
 result={r['kind']+':'+r['id']:r for r in value['rows']}
 assert len(result)==len(value['rows']),'Duplicate native IDs would collapse record comparison'
 return result
def compare(label,before,after):
 a=data[before];b=data[after];ar=rowmap(a);br=rowmap(b)
 differences=[]
 for key in ar:
  if key in br:differences.extend(diff(ar[key],br[key],'record['+key+']'))
  else:differences.append({'path':'record['+key+']','before':ar[key],'change':'removed-record'})
 for key in br:
  if key not in ar:differences.append({'path':'record['+key+']','after':br[key],'change':'added-record'})
 source_order=list(ar);target_order=list(br);common=set(ar)&set(br)
 details={'before':before,'after':after,'recordsBefore':len(ar),'recordsAfter':len(br),'allRecordDifferences':differences,
 'recordOrderBefore':source_order,'recordOrderAfter':target_order,'commonRecordOrderExact':[x for x in source_order if x in common]==[x for x in target_order if x in common],
 'headerDifferences':diff(a['header'],b['header']),'manifestDifferences':diff(a['manifest'],b['manifest']),
 'otherFramesBefore':[x for x in a['frames'] if x['type']not in['header','record']],
 'otherFramesAfter':[x for x in b['frames'] if x['type']not in['header','record']]}
 (O/(label+'-comparison.json')).write_text(json.dumps(details,ensure_ascii=False,indent=2))
 return details
pairs={
 'input-to-final':compare('input-to-final','input185','finalOnline'),
 'saved-to-pending':compare('saved-to-pending','finalOnline','pendingOnlineFlag'),
 'add-offline-media':compare('add-offline-media','pendingOnlineFlag','pendingOffline'),
 'fresh-roundtrip':compare('fresh-roundtrip','pendingOffline','freshReexport'),
 'source-reconnect':compare('source-reconnect','pendingOffline','sourceReconnected'),
 'target-draft-save':compare('target-draft-save','freshReexport','targetReconnected'),
}
originals={
 'hotel-carry-route-avery.png':P/'evidence/v08/atlas-evolution-185/inputs/original-media/hotel-carry-route-avery.png',
 'bench-setup-avery.png':P/'evidence/v08/atlas-evolution-185/inputs/original-media/bench-setup-avery.png',
 'media-original-route.png':P/'evidence/v08/atlas-cold-189/media-original-route.png'
}
media=[]
for label,value in data.items():
 for entry,body in value['media']:
  source=originals.get(entry['name'])
  media.append({'export':label,'id':entry['id'],'name':entry['name'],'original':str(source)if source else None,'nativeBytes':len(body),'originalBytes':source.stat().st_size if source else None,'fullBytesEqual':bool(source)and body==source.read_bytes()})
roundtrip=pairs['fresh-roundtrip']
row_diffs=roundtrip['allRecordDifferences']
source_owner=data['pendingOffline']['header']['ownerId'];target_owner=data['freshReexport']['header']['ownerId']
owner_only=all(d['path'].endswith('.userId')and d.get('before')==source_owner and d.get('after')==target_owner for d in row_diffs)
def allowed_header(d):
 if d['path']=='$.ownerId':return d.get('before')==source_owner and d.get('after')==target_owner
 if '.planDrafts[' in d['path'] and d['path'].endswith('.value.ownerId'):return d.get('before')==source_owner and d.get('after')==target_owner
 if '.planDrafts[' in d['path'] and d['path'].endswith('.key'):return d.get('before','').replace(source_owner,target_owner,1)==d.get('after')
 return False
header_owner_only=all(allowed_header(d)for d in roundtrip['headerDifferences'])
queue_checks=[]
for label,a,b in [
 ('server-unreachable','after-006-backend-off-pending-before.json','after-006-backend-off-pending-after.json'),
 ('whole-cold-offline','after-007-offline-export-before.json','after-007-offline-export-after.json')]:
 before=json.loads((E/'raw'/a).read_text())[0]['outbox'];after=json.loads((E/'raw'/b).read_text())[0]['outbox']
 queue_checks.append({'scenario':label,'count':len(before),'allOperationsOrderFieldsExact':before==after,'before':a,'after':b})
corpus=json.loads((P/'evidence/v08/atlas-cold-189/corpus-original.json').read_text());body=corpus['longBody']+corpus['revisionSuffix']
long_notes=[]
for label,value in data.items():
 found=[r for r in value['rows'] if r['kind']=='plans'and r['data'].get('name')==corpus['weekTitle']]
 if label!='input185':long_notes.append({'export':label,'planCount':len(found),'all6779Exact':bool(found)and all(r['data'].get('note')==body for r in found)})
preferences=[]
for label,value in data.items():
 prefs=[r for r in value['rows']if r['kind']=='preferences']
 initial=[r for r in data['input185']['rows']if r['kind']=='preferences']
 preferences.append({'export':label,'count':len(prefs),'allCompletePreferenceDataEqual':len(prefs)==len(initial)and all(a['id']==b['id']and a['data']==b['data']for a,b in zip(initial,prefs))})
summary={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'nativeFiles':[{'label':label,'path':value['path'],'bytes':value['bytes'],'parsedBytes':value['parsedBytes'],'records':len(value['rows']),'kinds':value['counts'],'drafts':len(value['header'].get('planDrafts',[]))}for label,value in data.items()],
 'freshRoundtrip':{'all90RecordsPresent':len(data['pendingOffline']['rows'])==len(data['freshReexport']['rows'])==90,'completeRecordDifferencesOnlyIndependentOwner':owner_only,'recordDifferenceCount':len(row_diffs),'completeHeaderDifferencesOnlyIndependentOwnerAndDraftKey':header_owner_only,'headerDifferenceCount':len(roundtrip['headerDifferences']),'exactRecordOrder':roundtrip['recordOrderBefore']==roundtrip['recordOrderAfter'],'otherFramesExact':roundtrip['otherFramesBefore']==roundtrip['otherFramesAfter']},
 'mediaFullOriginalByteComparisons':media,'sourceQueueChecks':queue_checks,'longNotes':long_notes,'preferences':preferences,
 'allDifferenceFiles':[str(O/(label+'-comparison.json'))for label in pairs],
 'legitimateDifferences':['Native container ID and creation time are renewed by every export; native manifest record-entry serialization metadata follows changed owner/header bytes. No new digest is calculated by this proof.','Independent empty-profile restore remaps row userId, header ownerId, draft ownerId and draft-key owner prefix; all original IDs, ordering, revisions, timestamps and complete record data are compared.','Offline source operations retain their original IDs/order/full payloads. Independent offline restore uses the existing offline-native-restore intent, so it does not replay source-device operation identities into the new account.','The planned 6779-character template adds a plans row and a plan_versions row. The authored offline session note appends the complete recorded suffix, and the new PNG adds one media_assets and one media_links row.','Reconnecting acknowledges queued source edits; reconnecting the restored account then saving the original83-field program draft adds its planned plan/version and updates its program. All resulting field differences are retained in full comparison files.']}
base=pairs['input-to-final'];initial_owner=data['input185']['header']['ownerId'];final_owner=data['finalOnline']['header']['ownerId']
base_changes=[d for d in base['allRecordDifferences']if d['change']!='added-record']
base_additions=[d['after']for d in base['allRecordDifferences']if d['change']=='added-record']
base_exact=all(d['path'].endswith('.userId')and d.get('before')==initial_owner and d.get('after')==final_owner for d in base_changes)
pending_before=json.loads((E/'raw/after-006-backend-off-pending-before.json').read_text())[0]['outbox']
pending_record_map=rowmap(data['pendingOnlineFlag'])
pending_payload_exact=all(pending_record_map[op['kind']+':'+op['entityId']]['data']==op['data']and pending_record_map[op['kind']+':'+op['entityId']]['revision']==op['baseRevision']+1 for op in pending_before)
media_diff=pairs['add-offline-media']['allRecordDifferences'];new_media=[d['after']for d in media_diff if d['change']=='added-record']
source_pending=json.loads((E/'raw/after-007-offline-export-before.json').read_text())[0]['outbox']
pending_keys={op['kind']+':'+op['entityId'] for op in source_pending}
source_ack_changes=pairs['source-reconnect']['allRecordDifferences']
source_ack_allowed=all(any(d['path']in['record['+key+'].createdAt','record['+key+'].updatedAt']for key in pending_keys)for d in source_ack_changes)
source_payloads=rowmap(data['sourceReconnected'])
source_ack_payloads_exact=all(source_payloads[op['kind']+':'+op['entityId']]['data']==op['data']and source_payloads[op['kind']+':'+op['entityId']]['revision']==op['baseRevision']+1 for op in source_pending)
target_changes=pairs['target-draft-save']['allRecordDifferences'];target_additions=[d['after']for d in target_changes if d['change']=='added-record']
target_changed_existing=[d for d in target_changes if d['change']!='added-record']
program_key='training_blocks:e6e487c6-9028-41a3-b911-83a2ace168a7'
target_program_only=all(d['path'].startswith('record['+program_key+'].')for d in target_changed_existing)
summary['completeSourceAndReconnection']={
 'original86RecordsAllFieldsExactExceptAssignedOwner':base_exact and len(base_changes)==86,
 'original86RecordOrderExact':base['commonRecordOrderExact'],
 'authoredTemplateAddedExactlyPlanAndVersion':sorted(r['kind']for r in base_additions)==['plan_versions','plans'],
 'actualQueuedNoteFullPayloadAndRevisionInExport':pending_payload_exact and len(pending_before)>0,
 'offlineMediaOnlyAddsAssetAndLink':all(d['change']=='added-record'for d in media_diff)and sorted(r['kind']for r in new_media)==['media_assets','media_links'],
 'sourceReconnectAllRecordDataAndRevisionsMatchQueuedPayloads':source_ack_payloads_exact,
 'sourceReconnectMetadataChangesOnlyAcknowledgedRowsTimestamps':source_ack_allowed,
 'targetOriginalDraftSaveAddsExactlyPlanAndVersion':sorted(r['kind']for r in target_additions)==['plan_versions','plans'],
 'targetExistingRecordChangesOnlyItsProgram':target_program_only,
 'allExplicitSourceAckMetadataChanges':source_ack_changes,
 'allExplicitSavedProgramChanges':target_changed_existing
}

summary['nonemptyRestoreScope']={'repeatedIn202':False,'priorImplementationEvidence':'evidence/v08/atlas-evolution-196/10-complete-native-proof.json','reason':'The unchanged nonempty refusal branch was already exercised in196. Integration202 repeats the five fresh native stages on the merged build.'}
(E/'10-complete-native-proof.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2))
failed=[]
if not all(v for k,v in summary['completeSourceAndReconnection'].items()if not k.startswith('allExplicit')):failed.append('source-and-reconnect')
if not all(summary['freshRoundtrip'][key]for key in ['all90RecordsPresent','completeRecordDifferencesOnlyIndependentOwner','completeHeaderDifferencesOnlyIndependentOwnerAndDraftKey','exactRecordOrder','otherFramesExact']):failed.append('fresh-roundtrip')
if not all(x['fullBytesEqual']for x in media):failed.append('media-bytes')
if not all(x['allOperationsOrderFieldsExact']and x['count']>0 for x in queue_checks):failed.append('source-queue')
if not all(x['all6779Exact']for x in long_notes):failed.append('long-notes')
if not all(x['allCompletePreferenceDataEqual']for x in preferences):failed.append('preferences')
summary['integration202Complete']=not failed
summary['module']='index-fZbC-Kf9.js'
(E/'10-complete-native-proof.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2))
print(json.dumps({'passed':not failed,'failed':failed,'recordCounts':{label:len(x['rows'])for label,x in data.items()},'mediaComparisons':len(media),'proof':str(E/'10-complete-native-proof.json')},ensure_ascii=False))
raise SystemExit(1 if failed else 0)
