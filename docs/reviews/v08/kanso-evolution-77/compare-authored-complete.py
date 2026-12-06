from pathlib import Path
import json,zipfile,copy,runpy
BASE=Path('/home/nvidia/ping/productive-ui');EV=Path(globals().get('EVIDENCE_DIR', BASE/'evidence/v08/kanso-evolution-77'))
cmp=runpy.run_path(str(BASE/'docs/reviews/v08/kanso-evolution-77/compare-native.py'),run_name='native_comparison')
source=json.loads(zipfile.ZipFile(EV/'input-native-complete.zip').read('workspace.json'))
actual=json.loads(zipfile.ZipFile(EV/'final-source-export.zip').read('workspace.json'))
expected=copy.deepcopy(source)
sid='21a579d0-154f-4f78-938b-3694f0daef57';rid='5ae1b972-38fa-4f81-83fb-e8bb716aa2c7'
sb={n['id']:n for n in source['notes']};ab={n['id']:n for n in actual['notes']};eb={n['id']:n for n in expected['notes']}
authored=json.loads((EV/'authored-changes-original-and-expected.json').read_text())
original_content=copy.deepcopy(sb[sid]['content'])
middle=next(b for b in eb[sid]['content']['blocks'] if b.get('content') and b['content'][0].get('text','').startswith('第二版決策：'))
middle['content'][0]['text']=middle['content'][0]['text'].replace('邀請十位鄰居','邀請十二位鄰居').replace('保留兩個臨時參加名額','保留三個臨時參加名額')
revised_content=copy.deepcopy(eb[sid]['content'])
new_blocks=[b for b in ab[sid]['content']['blocks'] if b['id'] not in {x['id'] for x in sb[sid]['content']['blocks']}]
assert len(new_blocks)==1
generated_block_id=new_blocks[0]['id']
eb[sid]['content']['blocks'].append({'id':generated_block_id,'type':'paragraph','props':{'backgroundColor':'default','textColor':'default','textAlignment':'left'},'content':[{'type':'text','text':authored['offline_append'],'styles':{}}],'children':[]})
eb[sid]['tags']=sb[sid]['tags']+['動線觀察']
eb[rid]['notebook_id']='34cc0274-7344-4c6f-a49a-9c8831f113e4'
operational=[]
for nid in [sid,rid]:
 for key in ['updated_at','list_updated_at']:
  operational.append({'path':'$.notes.'+nid+'.'+key,'source':sb[nid][key],'observed_native_value':ab[nid][key]})
  eb[nid][key]=ab[nid][key]
assert actual['sourceOrigins'][0]=='http://127.0.0.1:22977'
for key in ['sourceOrigins','exported_at']:
 operational.append({'path':'$.'+key,'source':source[key],'observed_native_value':actual[key]})
 expected[key]=actual[key]
source_versions={v['id']:v for v in source['versions']}
version_states={'original_input':original_content,'after_middle_revision':revised_content,'after_offline_append':eb[sid]['content']}
new_versions=[]
for version in actual['versions']:
 if version['id'] in source_versions:
  assert version==source_versions[version['id']]
  continue
 assert set(version)=={'id','note_id','title','content','created_at','label'}
 assert version['note_id']==sid and version['title']==sb[sid]['title'] and version['label']=='自動儲存'
 decoded=json.loads(version['content'])
 matches=[name for name,value in version_states.items() if decoded==value]
 assert matches,version['id']
 new_versions.append({'id':version['id'],'note_id':sid,'created_at':version['created_at'],'label':version['label'],'complete_decoded_content_matches':matches,'complete_native_value':version})
 expected['versions'].append(version)
assert len(source_versions)==10
assert source['links']==actual['links']
expected_differences=cmp['diff'](expected,actual)
assert not expected_differences,expected_differences
comparison=cmp['compare'](EV/'input-native-complete.zip',EV/'final-source-export.zip',EV/'native-input-to-final-source-comparison.json')
result={'source':source,'expected':expected,'actual':actual,'expected_actual_differences':expected_differences,'authored_changes':['Sunday middle: ten→twelve neighbours, two→three spare places','Sunday added exact offline field observation','Sunday tag 動線觀察 added','Reading note moved to existing handover notebook'],'observed_generated_block_id':generated_block_id,'observed_operational_fields':operational,'new_native_versions':new_versions,'all_ten_original_versions_retained_exactly':True,'all_original_ids_and_link_relationships_retained':True,'note_count':len(actual['notes']),'notebook_count':len(actual['notebooks']),'version_count':len(actual['versions'])}
(EV/'complete-source-expected-actual.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
za=zipfile.ZipFile(EV/'input-native-complete.zip');zb=zipfile.ZipFile(EV/'final-source-export.zip')
old_md=[n for n in comparison['missing_entries'] if n.endswith('.md')]
new_md=[n for n in comparison['added_entries'] if n.endswith('.md')]
assert len(old_md)==len(new_md)==1
(EV/'native-moved-markdown-comparison.json').write_text(json.dumps({'source_path':old_md[0],'actual_path':new_md[0],'complete_bytes_equal':za.read(old_md[0])==zb.read(new_md[0]),'source_complete_text':za.read(old_md[0]).decode(),'actual_complete_text':zb.read(new_md[0]).decode()},ensure_ascii=False,indent=2))
print(json.dumps({'complete_expected_actual_differences':len(expected_differences),'original_versions_unchanged':10,'new_versions':len(new_versions),'note_ids':list(ab),'relationship_equal':True,'generated_block_id':generated_block_id},ensure_ascii=False))
