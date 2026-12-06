#!/usr/bin/env python3
from pathlib import Path
import json,importlib.util
ROOT=Path(__file__).resolve().parents[4];OWN=ROOT/'.artifacts/atlas-evolution-78';OUT=ROOT/'evidence/v08/atlas-evolution-78';DOC=ROOT/'docs/reviews/v08/atlas-evolution-78'
spec=importlib.util.spec_from_file_location('native',DOC/'compare-native.py');native=importlib.util.module_from_spec(spec);spec.loader.exec_module(native)
results=[json.loads(x) for x in (OUT/'batch-native-output.jsonl').read_text().splitlines() if x.startswith('{')]
failed=[x for x in results if x.get('ok') is False];commands=[x for x in results if isinstance(x.get('result'),dict) and x['result'].get('code',0)!=0]
report={'actions':len((OUT/'batch-native-input.jsonl').read_text().splitlines())-1,'completed':len([x for x in results if 'id'in x]),'failures':failed,'commandFailures':commands,'closed':results[-1],'collectorNote':'The UI worker completed and closed. The original postprocessor assumed every result was a dict; a valid ARIA string raised AttributeError. This collector uses the same completed output and does not rerun UI actions.','comparisons':[]}
for name,a,b in [('compare-first-import.json',OWN/'original-native.json',OUT/'source-imported.atlas'),('compare-source-final.json',OWN/'expected-final-native.json',OUT/'source-final.atlas'),('compare-transfer-final.json',OUT/'source-final.atlas',OUT/'transfer-final.atlas')]:
 comparison=native.run(a,b);(OUT/name).write_text(json.dumps(comparison,ensure_ascii=False,indent=2));report['comparisons'].append({'file':name,**{k:comparison[k] for k in ['actualRecordCount','actualRelationshipCount','comparedLeafFields','substantiveDifferenceCount','metadataDifferenceCount','relationshipDifferences']}})
(OUT/'batch-native-result.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(json.dumps(report,ensure_ascii=False))
p=DOC/'batch-native.py';s=p.read_text();s=s.replace("commands=[x for x in results if x.get('result',{}).get('code',0)!=0]","commands=[x for x in results if isinstance(x.get('result'),dict) and x['result'].get('code',0)!=0]");p.write_text(s)
