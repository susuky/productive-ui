#!/usr/bin/env python3
from pathlib import Path
import json, socket
root=Path('/home/nvidia/ping/productive-ui')
doc=root/'docs/reviews/v08/atlas-experience-51'
evidence=root/'evidence/v08/atlas-experience-51'
phase8=json.loads((evidence/'phase8-finish-results.json').read_text())
assert phase8['passed'],phase8.get('error')
helper=(doc/'phase3-transfer.py').read_text()
exec(helper[helper.index('def deep_diff('):helper.index('def native_export(')],globals())
def body(name):
 rows=json.loads((evidence/name).read_text())
 return {'nonRecordEntries':[r for r in rows if r['type']!='record'],'records':{r['value']['id']:r['value'] for r in rows if r['type']=='record'}}
source=body('entry-native-source-export-complete.json')
restored=body('entry-native-restored-export-complete.json')
latest=body('final-native-source-export-complete.json')
transfer_differences=deep_diff(source,restored)
assert all(d['path'].endswith('.userId') or d['path']=='$.nonRecordEntries[0].value.ownerId' for d in transfer_differences),transfer_differences
final_differences=deep_diff(source,latest)
assert not final_differences,final_differences
(evidence/'native-complete-body-transfer-differences.json').write_text(json.dumps(transfer_differences,ensure_ascii=False,indent=2)+'\n')
(evidence/'native-complete-body-final-differences.json').write_text(json.dumps(final_differences,ensure_ascii=False,indent=2)+'\n')
types={'source':{'nonRecordEntries':source['nonRecordEntries'],'records':len(source['records'])},'restored':{'nonRecordEntries':restored['nonRecordEntries'],'records':len(restored['records'])},'final':{'nonRecordEntries':latest['nonRecordEntries'],'records':len(latest['records'])}}
(evidence/'native-body-entry-types.json').write_text(json.dumps(types,ensure_ascii=False,indent=2)+'\n')
ports=[]
for port in [21951,21952,21953,21954]:
 try:
  with socket.create_connection(('127.0.0.1',port),timeout=.2):ports.append({'port':port,'listening':True})
 except OSError:ports.append({'port':port,'listening':False})
(evidence/'owned-runtime-closure.json').write_text(json.dumps(ports,indent=2)+'\n')
assert not any(x['listening'] for x in ports),ports
code=(doc/'package-review.py').read_text().replace('phase7-resume-results.json','phase8-finish-results.json').replace('build-05.log','build-06.log')
code=code.replace('The revised heading adds no visible row.','The exercise headings use h2 immediately below the page h1. Their computed typography and raw geometry were also compared at all four sizes. These semantic changes add no visible row.')
code=code.replace('Its final native export is compared against the earlier same-account source','The complete decoded native body was compared too, including its non-record header entry: [transfer body differences]({ev}native-complete-body-transfer-differences.json) contain only ownership changes and [final body differences]({ev}native-complete-body-final-differences.json) are empty. Its final native export is compared against the earlier same-account source')
code=code.replace('The original training-heading finding remains in the initial report;','The original missing-h1 and subsequent h1-to-h3 order findings remain in their initial reports;')
code=code.replace('- The first h1 comparison used exact floating-point geometry','- The first semantic-heading audit also exposed the existing exercise h3 headings below the new h1. Those now use h2 with their original class, type size and spacing.\\n- The first h1 comparison used exact floating-point geometry')
exec(compile(code,'package-review-final','exec'),globals())
