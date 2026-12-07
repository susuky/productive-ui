pagef.goto('http://127.0.0.1:24560/#/train?new=1')
pagef.get_by_role('combobox',name='Based on',exact=True).select_option('c08a3c4f-48d7-4c65-a5af-0141d45b175f')
pagef.get_by_role('button',name='Create',exact=True).click()
pagef.get_by_role('button',name='Save workout',exact=True).wait_for()
pagef.wait_for_function('document.querySelectorAll(".routine-block").length===4')
new_session_id=pagef.url.split('session=')[1]
new_session_url=pagef.url
pagef.get_by_role('button',name='Save workout',exact=True).click()
pagef.wait_for_function('document.querySelector(\'button[aria-label="Save workout"]\')?.textContent==="Save workout"')
pagef.reload()
pagef.wait_for_function('document.querySelectorAll(".routine-block").length===4')
pagef.get_by_role('button',name='Synced',exact=True).wait_for(timeout=30000)
shot('plan-created-saved-390',pagef)
pagef.goto('http://127.0.0.1:24560/#/settings/data')
with pagef.expect_download(timeout=30000) as download:pagef.get_by_role('button',name='Create backup',exact=True).click()
download.value.save_as(str(EV/'native/plan-created.atlas'))
created=unpack_native(EV/'native/plan-created.atlas')
(EV/'native/plan-created-frames.json').write_text(json.dumps(created['records'],ensure_ascii=False,indent=2))
original_ids={f['value']['id'] for f in final_edit['records'] if f['type']=='record'}
retained=[f for f in created['records'] if f['type']=='record' and f['value']['id'] in original_ids]
original_records=[f for f in final_edit['records'] if f['type']=='record']
record_diff=all_differences(original_records,retained)
header_diff=all_differences(final_edit['records'][0],created['records'][0])
full_diff=all_differences(final_edit['records'],created['records'])
(EV/'native/plan-created-full-transition.json').write_text(json.dumps({'raw':full_diff,'completeOriginalRecords':record_diff,'completePendingHeader':header_diff},ensure_ascii=False,indent=2))
assert len(original_records)==91 and len(retained)==91 and not record_diff and not header_diff
assert created['manifest']['recordCount']==106
verify=(ROOT/'docs/reviews/v08/atlas-evolution-208/verify-delivery-plan.mjs').read_text()
verify=verify.replace("'../../../../.artifacts/atlas-evolution-208/source/packages/domain/exercise-performance.ts'","'"+str(SOURCE/'packages/domain/exercise-performance.ts')+"'")
verify=verify.replace("'../../../..//.artifacts/atlas-evolution-208/source/apps/web/src/lib/plan-application.ts'","'"+str(SOURCE/'apps/web/src/lib/plan-application.ts')+"'")
verify=verify.replace('/home/nvidia/ping/productive-ui/evidence/v08/atlas-evolution-208/native/',str(EV/'native')+'/').replace('delivery-plan-created-frames.json','plan-created-frames.json').replace('delivery-plan-application-complete.json','plan-application-complete.json').replace('76293b8c-dfcf-4d12-8160-c8c663158f3a',new_session_id)
(DOC/'verify-atlas-plan.mjs').write_text(verify)
result=run(['node','--experimental-transform-types',str(DOC/'verify-atlas-plan.mjs')])
(EV/'native/plan-operation-comparison.log').write_text(result.stdout)
assert result.returncode==0
proof={'at':datetime.now(timezone.utc).isoformat(),'entry':delivery_entry,'complete':True,'originalRecords':91,'originalAttachments':delivery_images,'initialNativeRestoreCompleteDifference':difference,'keyboardChecks':final_keyboard['checks'],'offlineReloadExact':offline_reload==typed,'reconnectedReloadExact':online_reload==typed,'completeNoteCharacters':len(online_reload),'editDifferences':edit_differences,'plan':{'sessionId':new_session_id,'records':106,'originalRecordsDifference':record_diff,'pendingHeaderDifference':header_diff,'completeOperationComparisonPassed':True}}
(EV/'complete-native-proof.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2))
print('ATLAS213_COMPLETE_NATIVE_PROOF',delivery_entry,106,flush=True)
