from pathlib import Path
import json,subprocess,copy
p=Path('evidence/v08/diagram-adapters-29')
before=json.loads((p/'reading-day-bad-literal.excalidraw').read_text())
baseline=json.loads((p/'reading-day-literal.excalidraw').read_text())
after=copy.deepcopy(before);base={e['id']:e for e in baseline['elements']}
for element in after['elements']:
 for field in ('x','y','width','height'):
  if field in element:element[field]=base[element['id']][field]
 if element['id']=='station':element['height']=480
file=p/'reading-day-fixed-literal.excalidraw';file.write_text(json.dumps(after,ensure_ascii=False,indent=2)+'\n')
changes=[];unexpected=[]
for a,b in zip(before['elements'],after['elements']):
 for field in set(a)|set(b):
  if a.get(field)!=b.get(field):
   change=dict(id=a['id'],field=field,before=a.get(field),after=b.get(field));changes.append(change)
   if field not in ('x','y','width','height'):unexpected.append(change)
assert not unexpected
cmd=['python3','skills/productive-ui/scripts/read-diagram.py',str(file),'--review','--module-root','.artifacts/diagram-adapters-29/tools','--render-dir',str(p/'excalidraw-fixed-native'),'--screenshot',str(p/'excalidraw-fixed-native.png'),'--output',str(p/'excalidraw-fixed-native.json')]
run=subprocess.run(cmd,capture_output=True,text=True);result=json.loads((p/'excalidraw-fixed-native.json').read_text())
original=json.loads((p/'original-inputs.json').read_text())
native=[r for k in ['nodes','groups','edges','labels'] for r in result['pages'][0][k] if 'source_record' in r]
checks=dict(all_non_geometry_fields_preserved=not unexpected,all_native_records_exact={r['id']:r['source_record'] for r in native}=={e['id']:e for e in after['elements']},original_long_exact=next(e for e in native if e['id']=='notes')['source_record']['originalText']==original['long'],original_spaces_exact=next(e for e in native if e['id']=='spaces')['source_record']['originalText']==original['spaces'],source_text_exact=result['source_text']==file.read_bytes().decode(),frameId_preserved=next(e for e in after['elements'] if e['id']=='volunteer')['frameId']=='station',after_findings=result['review']['0']['findings'],coverage=result['review']['0']['coverage'])
(p/'matched-excalidraw-before-after.json').write_text(json.dumps(dict(before_source=str(p/'reading-day-bad-literal.excalidraw'),after_source=str(file),command=cmd,exit_code=run.returncode,stdout=run.stdout,stderr=run.stderr,changes=changes,checks=checks),ensure_ascii=False,indent=2))
assert all(checks[k] for k in ['all_non_geometry_fields_preserved','all_native_records_exact','original_long_exact','original_spaces_exact','source_text_exact','frameId_preserved'])
assert checks['after_findings']==[]
print(json.dumps(dict(exit_code=run.returncode,checks=checks,changes=changes),ensure_ascii=False,indent=2),flush=True)
