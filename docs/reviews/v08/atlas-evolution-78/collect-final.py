#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime,timezone
import json,importlib.util
ROOT=Path(__file__).resolve().parents[4];DOC=ROOT/'docs/reviews/v08/atlas-evolution-78';EVIDENCE=ROOT/'evidence/v08/atlas-evolution-78';out=Path(json.loads((EVIDENCE/'latest-replay.json').read_text())['evidence'])
spec=importlib.util.spec_from_file_location('native',DOC/'compare-native.py');native=importlib.util.module_from_spec(spec);spec.loader.exec_module(native)
report=json.loads((out/'replay-result.json').read_text());state=json.loads((out/'planned-workflow.json').read_text());before,_=native.read(out/'workflow-before-finish.atlas');after,_=native.read(out/'workflow-after-finish.atlas');before_rows=[x['value'] for x in before if x['type']=='record'];after_rows=[x['value'] for x in after if x['type']=='record'];session_id=state['sessionId'];before_session=next(x for x in before_rows if x['id']==session_id);after_session=next(x for x in after_rows if x['id']==session_id);sets=sorted([x for x in after_rows if x['kind']=='sets' and x['data']['sessionId']==session_id],key=lambda x:x['data']['position'])
assert before_session['data']['status']=='active' and after_session['data']['status']=='completed'
assert len(sets)==state['count']
expected_rows=[]
for actual,expected in zip(sets,state['expected']):
 expected=dict(expected)
 if 'rpe' in expected:expected['effort']=expected.pop('rpe');expected['effortScale']='rpe'
 assert all(actual['data'].get(k)==v for k,v in expected.items()),{'id':actual['id'],'expected':expected,'actual':actual['data']}
 expected_rows.append({'id':actual['id'],'expectedAuthoredFields':expected,'completeActualData':actual['data']})
(out/'planned-native-field-mapping.json').write_text(json.dumps({'mapping':'The UI label RPE is stored as native effort with effortScale=rpe. No product data was changed.','rows':expected_rows},ensure_ascii=False,indent=2))
before_session['data']['status']='completed';before_session['data']['recordedAt']=after_session['data']['recordedAt'];expected_path=out/'workflow-expected-finished.json';expected_path.write_text(json.dumps(before,ensure_ascii=False,indent=2));comparison=native.run(expected_path,out/'workflow-after-finish.atlas');(out/'compare-planned-finish.json').write_text(json.dumps(comparison,ensure_ascii=False,indent=2));assert comparison['substantiveDifferenceCount']==0 and not comparison['relationshipDifferences']
report['plannedFinish']={k:comparison[k] for k in ['actualRecordCount','actualRelationshipCount','comparedLeafFields','substantiveDifferenceCount','metadataDifferenceCount','relationshipDifferences']};report['plannedFinish']['setStatuses']=[x['data']['status'] for x in sets];report['collectorNote']='All 33 UI actions completed and every runtime closed. The original collector used the visible label rpe as a native property name. The archive schema stores effort and effortScale=rpe. This collection validates the correct native fields and compares every raw field before and after Finish; no UI action rerun and no product-data change.';report['originalCollectorError']=report.pop('error',None);report['collectedAt']=datetime.now(timezone.utc).isoformat();assert not report['actionFailures'];report['result']='completed';(out/'replay-result.collected.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));(EVIDENCE/'latest-replay.json').write_text(json.dumps({'evidence':str(out),'result':'completed','report':'replay-result.collected.json'},indent=2))
p=DOC/'planned-ui.js';s=p.read_text();s=s.replace("rpe:7+(i-1)*.5,status:","effort:7+(i-1)*.5,effortScale:'rpe',status:");p.write_text(s)
print(json.dumps(report,ensure_ascii=False))
